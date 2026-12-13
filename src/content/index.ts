import rawLanding from "./landing-content.id.json";
import rawHero from "./hero-content.id.json";
import rawStorefront from "./storefront.id.json";
import type {
  HeroContentData,
  LandingContentData,
  PublicStorefrontData,
} from "@/domain/types";

/**
 * JSON modules widen string literals, so every export is cast once here.
 * Components import from "@/content" instead of raw JSON to stay typed.
 */
export const landingContent = rawLanding as unknown as LandingContentData;
export const heroContent = rawHero as unknown as HeroContentData;
export const publicStorefront = rawStorefront as unknown as PublicStorefrontData;

export const DEMO_SLUG = "demo-bazar-kemang";
export const SEED_SLUG = "bazar-kemang";
