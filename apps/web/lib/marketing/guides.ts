// The public guides (SEO remodel, Manu 2026-12-08): one page per school under /guides/ (robots.txt
// keeps /schools out of search, since that is the signed-in app), plus the AI-policy roundup.
// Plain data: the routes list, the sitemap, llms.txt and the pages all read it.
//
// `packSlug` is the school's slug in knowledge/schools/ and the schools table, where it has a
// pack; the guide shows that school's verified AI policy from the database. Null means there is
// no pack in the repo yet, so nothing about the school is stated beyond its name.

/**
 * TODO(Manu): flip to true once the guides have their prompts, deadlines and advice. Until then
 * they are served but kept out of search (noindex), the sitemap and llms.txt, so a scaffold is
 * never indexed as a thin page.
 */
export const GUIDES_PUBLISHED = false;

export interface SchoolGuide {
  /** The URL segment: /guides/{slug}. */
  slug: string;
  /** The school as applicants search for it. */
  school: string;
  /** The usual short name, for titles. */
  shortName: string;
  packSlug: string | null;
}

export const SCHOOL_GUIDES: readonly SchoolGuide[] = [
  {
    slug: "harvard-mba-essays",
    school: "Harvard Business School",
    shortName: "Harvard",
    packSlug: "harvard-business-school",
  },
  { slug: "wharton-mba-essays", school: "Wharton", shortName: "Wharton", packSlug: "wharton" },
  // TODO(Manu): Columbia has no school pack in knowledge/schools/ and isn't in the covered list
  // (app/(marketing)/_data/schools.ts). Confirm Columbia is covered before this guide goes live.
  {
    slug: "columbia-mba-essays",
    school: "Columbia Business School",
    shortName: "Columbia",
    packSlug: null,
  },
  {
    slug: "tuck-mba-essays",
    school: "Tuck School of Business at Dartmouth",
    shortName: "Tuck",
    packSlug: "dartmouth-tuck",
  },
  // TODO(Manu): Ross has no school pack in the repo and isn't in the covered list. Confirm.
  {
    slug: "ross-mba-essays",
    school: "Michigan Ross",
    shortName: "Ross",
    packSlug: null,
  },
  {
    slug: "fuqua-mba-essays",
    school: "Duke Fuqua",
    shortName: "Fuqua",
    packSlug: "duke-fuqua",
  },
  {
    slug: "johnson-mba-essays",
    school: "Cornell Johnson",
    shortName: "Johnson",
    packSlug: "cornell-johnson",
  },
  { slug: "foster-mba-essays", school: "UW Foster", shortName: "Foster", packSlug: "uw-foster" },
  // TODO(Manu): Kelley has no school pack in the repo and isn't in the covered list. Confirm.
  {
    slug: "kelley-mba-essays",
    school: "Indiana Kelley",
    shortName: "Kelley",
    packSlug: null,
  },
];

export const AI_POLICIES_GUIDE = {
  slug: "mba-ai-policies-2026-27",
  title: "MBA AI Policies for 2026–27: What Each School Allows",
} as const;

export function schoolGuide(slug: string): SchoolGuide | undefined {
  return SCHOOL_GUIDES.find((guide) => guide.slug === slug);
}

export const guidePath = (slug: string) => `/guides/${slug}` as const;
