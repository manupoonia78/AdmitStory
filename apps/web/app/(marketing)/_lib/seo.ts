// Page metadata for the marketing site (direction §9, plan §3.8). Every page gets a title, one
// plain description, its canonical URL, Open Graph and a large Twitter card. The OG image itself
// comes from ../opengraph-image.tsx by file convention, so it isn't named here.

import { APP_NAME } from "@admitstory/shared/brand";
import type { Metadata } from "next";
import type { MarketingRoute } from "@/lib/marketing/routes";

// Titles and descriptions (SEO remodel, Manu 2026-12-08: "AI won't write your essays, we will").
// Each is used as is, not through the "%s | AdmitStories" template. The site never mentions
// admissions directors or ex-AdCom members.

export const HOME_TITLE = `MBA Essay Help for T15 and T25 Applicants | ${APP_NAME}`;
export const HOME_DESCRIPTION = `AI won’t write your essays. We will. Work one on one with Manu and the ${APP_NAME} team, school by school, for Round 2.`;

export const HOW_TITLE = `How ${APP_NAME} Works: MBA Essays, School by School`;
export const HOW_DESCRIPTION =
  "One conversation about your life and work becomes essays, short answers and recommender briefs for each school, shaped with Manu and his team.";

export const PRICING_TITLE = `MBA Essay Help Pricing: $100 a School | ${APP_NAME}`;
export const PRICING_DESCRIPTION =
  "Free to start. $100 for one school, $349 for five, $699 for ten: essays, short answers and form answers for each school you apply to.";

export const ABOUT_TITLE = `About ${APP_NAME}: Manu and the Team`;

export interface PageMetadataInput {
  /** A page title ("Pricing"), or `{ absolute }` for the landing page. */
  title: string | { absolute: string };
  description: string;
  path: MarketingRoute;
  /** False keeps the page out of search (an unpublished guide); links are still followed. */
  index?: boolean;
}

export function pageMetadata({
  title,
  description,
  path,
  index = true,
}: PageMetadataInput): Metadata {
  const plainTitle = typeof title === "string" ? `${title} | ${APP_NAME}` : title.absolute;
  return {
    title,
    description,
    alternates: { canonical: path },
    ...(index ? {} : { robots: { index: false, follow: true } }),
    openGraph: {
      type: "website",
      siteName: APP_NAME,
      url: path,
      title: plainTitle,
      description,
      locale: "en",
    },
    twitter: { card: "summary_large_image", title: plainTitle, description },
  };
}
