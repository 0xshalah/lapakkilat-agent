import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { ItemStageClient } from "@/components/app/storefront/ItemStageClient";
import { getStorefront } from "@/server/data";

type ItemPageProps = {
  params: Promise<{ slug: string; id: string }>;
};

export async function generateMetadata({ params }: ItemPageProps): Promise<Metadata> {
  const { slug, id } = await params;
  const data = getStorefront(slug);
  const item = data.items.find((candidate) => candidate.id === id);

  if (!item) {
    return {
      title: "Item tidak ditemukan | LapakKilat-Agent",
      robots: { index: false, follow: false },
    };
  }

  const title = `${item.name} | ${data.storefront.title}`;
  const description = `${item.name} kondisi ${item.conditionScore}% mulus. Tawar langsung di ${data.storefront.codLocation}, tanpa login.`;

  return {
    title,
    description,
    alternates: { canonical: `/s/${data.storefront.slug}/item/${item.id}` },
    openGraph: {
      title,
      description,
      type: "website",
      locale: "id_ID",
      images: [{ url: item.imageSrc, width: 640, height: 640, alt: item.name }],
    },
  };
}

export default async function ItemPage({ params }: ItemPageProps) {
  const { slug, id } = await params;
  const data = getStorefront(slug);
  const item = data.items.find((candidate) => candidate.id === id);

  if (!item) {
    notFound();
  }

  const activeBundle = data.bundles.find(
    (bundle) =>
      bundle.itemIds.includes(item.id) &&
      (bundle.status === "ACTIVE" || bundle.status === "PROPOSED_REROUTE"),
  );

  const partnerId = activeBundle?.itemIds.find((itemId) => itemId !== item.id);
  const partnerItem = partnerId
    ? data.items.find((candidate) => candidate.id === partnerId)
    : undefined;

  return (
    <ItemStageClient
      storefrontSlug={data.storefront.slug}
      storefrontTitle={data.storefront.title}
      codLocation={data.storefront.codLocation}
      item={item}
      partnerItem={partnerItem}
      activeBundle={activeBundle}
    />
  );
}
