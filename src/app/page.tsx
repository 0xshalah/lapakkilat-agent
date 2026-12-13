import type { Metadata } from "next";

import { LapakKilatSaasLandingPage } from "@/components/landing-saas/LapakKilatSaasLandingPage";
import type { SaasLandingContent } from "@/components/landing-saas/landing-saas.types";
import rawLandingSaas from "@/content/landing-saas-content.id.json";

/**
 * JSON modules widen string literals, so the payload is cast once here.
 * Components stay typed through `SaasLandingContent`.
 */
const content = rawLandingSaas as unknown as SaasLandingContent;

export const metadata: Metadata = {
  // `absolute` keeps the layout template from appending the brand twice.
  title: { absolute: content.meta.title },
  description: content.meta.description,
  alternates: { canonical: "/" },
  openGraph: {
    title: content.meta.title,
    description: content.meta.description,
    type: "website",
    locale: "id_ID",
  },
  twitter: {
    card: "summary_large_image",
    title: content.meta.title,
    description: content.meta.description,
  },
};

export default function HomePage() {
  return <LapakKilatSaasLandingPage data={content} />;
}
