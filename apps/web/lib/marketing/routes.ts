// The public marketing site (spec §16 Phase 9a; SEO remodel 2026-12-08): the only pages that are
// indexed. The sitemap, robots.txt, the bundle budget and the Lighthouse run all read this list.

import { AI_POLICIES_GUIDE, SCHOOL_GUIDES, guidePath } from "./guides";

export const MARKETING_ROUTES = [
  "/",
  "/pricing",
  "/how-it-works",
  "/about",
  "/guides",
  guidePath(AI_POLICIES_GUIDE.slug),
  ...SCHOOL_GUIDES.map((guide) => guidePath(guide.slug)),
  "/privacy",
  "/terms",
] as const;

export type MarketingRoute = (typeof MARKETING_ROUTES)[number] | `/guides/${string}`;

/** The school guides' one dynamic route, as the build output names it (the bundle budget). */
const MARKETING_PATTERNS = ["/guides/[slug]"] as const;

export function isMarketingRoute(path: string): path is MarketingRoute {
  return (
    (MARKETING_ROUTES as readonly string[]).includes(path) ||
    (MARKETING_PATTERNS as readonly string[]).includes(path)
  );
}
