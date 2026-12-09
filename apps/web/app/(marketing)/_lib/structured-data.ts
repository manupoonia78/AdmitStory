// Structured data for the marketing site (direction §9; SEO remodel 2026-12-08). Organization and
// Product are on every marketing page (the layout); FAQPage is on /pricing, from the questions it
// shows. Every value here is a constant from the repo; anything not yet known is left out, never
// guessed, with a TODO saying what it waits on.

import { APP_NAME } from "@admitstory/shared/brand";
import { absoluteUrl } from "@/lib/marketing/site-url";
import { HELLO_EMAIL } from "../_copy/chrome";
import { CURRENCY, FREE_PRICE_USD, KIT_PLAN, KIT_PRICE_USD, PLAN_CARDS } from "../_data/pricing";
import type { JsonLdValue } from "../_ui/json-ld";
import { HOME_DESCRIPTION } from "./seo";

/** What the business is, in one line (Organization, llms.txt). */
export const ORGANIZATION_SUMMARY =
  "MBA essay coaching for T15 and T25 applicants, who work one on one with Manu and the team to find their stories and tell them well, school by school.";

export function organizationJsonLd(): JsonLdValue {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": absoluteUrl("/#organization"),
    name: APP_NAME,
    url: absoluteUrl("/"),
    description: ORGANIZATION_SUMMARY,
    // TODO(Manu): a square raster logo (PNG, at least 112 × 112) for search results; the SVG icon
    // stands in until then.
    logo: absoluteUrl("/icon.svg"),
    // TODO(Manu): `founder` as { "@type": "Person", name: "<Manu's full name>" } once confirmed.
    // TODO(Manu): `sameAs` with the official social profiles (LinkedIn, X, Instagram…).
    // A placeholder address isn't published as contact data.
    ...(HELLO_EMAIL.includes("TODO") ? {} : { email: HELLO_EMAIL }),
  };
}

/** Free to start, $100 a school, and the 5- and 10-school packs (lib/payments/plans.ts). */
export function productJsonLd(): JsonLdValue {
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: APP_NAME,
    description: HOME_DESCRIPTION,
    url: absoluteUrl("/pricing"),
    brand: { "@id": absoluteUrl("/#organization") },
    offers: [
      { "@type": "Offer", name: "Free", price: FREE_PRICE_USD, priceCurrency: CURRENCY },
      {
        "@type": "Offer",
        name: `${KIT_PLAN.name}, ${KIT_PLAN.unit}`,
        price: KIT_PRICE_USD,
        priceCurrency: CURRENCY,
        priceSpecification: {
          "@type": "UnitPriceSpecification",
          price: KIT_PRICE_USD,
          priceCurrency: CURRENCY,
          unitText: "school",
        },
      },
      ...PLAN_CARDS.filter((plan) => plan.was !== null).map((plan) => ({
        "@type": "Offer",
        name: `${plan.name} pack`,
        price: plan.priceUsd,
        priceCurrency: CURRENCY,
      })),
    ],
  };
}

/** FAQPage from the questions a page shows, word for word. */
export function faqJsonLd(questions: readonly { question: string; answer: string }[]): JsonLdValue {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: questions.map((entry) => ({
      "@type": "Question",
      name: entry.question,
      acceptedAnswer: { "@type": "Answer", text: entry.answer },
    })),
  };
}
