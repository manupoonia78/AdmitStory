// /about (SEO remodel, Manu 2026-12-08): who AdmitStories is. Only facts from the repo are stated;
// everything else waits on Manu as a marked TODO and renders nothing while it is null, so no
// placeholder ever ships. Never mentions admissions directors or ex-AdCom members.

import { APP_NAME } from "@admitstory/shared/brand";

export const ABOUT_COPY = {
  eyebrow: `About ${APP_NAME}`,
  headingLines: ["Manu", "and the team."],
  paragraph: `AI won’t write your essays. We will. ${APP_NAME} is MBA essay help for T15 and T25 applicants: you work one on one with Manu and the team, school by school, for Round 2.`,
  who: {
    heading: "Who you work with",
    line: "Manu and his team work with you directly. One conversation about your life and work becomes each school’s essays, short answers and recommender briefs, and you shape every one of them with us.",
  },
  how: {
    heading: "How we work",
    link: "See how it works",
  },
  contact: {
    heading: "Get in touch",
  },
} as const;

/**
 * TODO(Manu): Manu's full name as it should appear in public (and in Organization `founder`).
 * Until then the page says "Manu", as the rest of the site does.
 */
export const MANU_FULL_NAME: string | null = null;

/** TODO(Manu): a short bio in Manu's words: background, why he started AdmitStories. */
export const MANU_BIO: string | null = null;

/** TODO(Manu): a photo of Manu (path under /public, with alt text). */
export const MANU_PHOTO: { src: string; alt: string } | null = null;

/** TODO(Manu): the team: names, roles and one line each, if they're to be named. */
export const TEAM: readonly { name: string; role: string; line: string }[] = [];
