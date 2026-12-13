import type { Metadata } from "next";

import { BuyerMicroStorefront } from "@/components/app/storefront/BuyerMicroStorefront";
import { getStorefront } from "@/server/data";

type StorefrontPageProps = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ src?: string | string[]; bundle?: string | string[] }>;
};

function firstParam(value: string | string[] | undefined): string | null {
  if (!value) return null;
  const raw = Array.isArray(value) ? value[0] : value;
  const trimmed = raw?.trim();
  return trimmed ? trimmed : null;
}

export async function generateMetadata({ params }: StorefrontPageProps): Promise<Metadata> {
  const { slug } = await params;
  const data = getStorefront(slug);
  const title = `${data.storefront.title} | Etalase Bazar`;
  const description = `Tawar langsung ${data.items.length} item preloved di ${data.storefront.codLocation}. Zero login, COD di lokasi, stok real-time.`;

  return {
    title,
    description,
    alternates: { canonical: `/s/${data.storefront.slug}` },
    openGraph: {
      title,
      description,
      type: "website",
      locale: "id_ID",
    },
  };
}

export default async function StorefrontPage({ params, searchParams }: StorefrontPageProps) {
  const [{ slug }, query] = await Promise.all([params, searchParams]);
  const data = getStorefront(slug);

  return (
    <BuyerMicroStorefront
      data={data}
      deepLinkSource={firstParam(query.src)}
      deepLinkBundleId={firstParam(query.bundle)}
    />
  );
}
