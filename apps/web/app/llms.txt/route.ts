// /llms.txt (llmstxt.org; SEO remodel, Manu 2026-12-08): what AdmitStories is, for AI assistants,
// in Markdown. Built from the same constants as the pages (titles, plans, schools, guides), so it
// can't drift from the site. Never mentions admissions directors or ex-AdCom members.

import { APP_NAME } from "@admitstory/shared/brand";
import { HELLO_EMAIL } from "../(marketing)/_copy/chrome";
import { SALES_FINAL_RULE } from "../(marketing)/_data/pricing";
import { COVERED_SCHOOLS, schoolList } from "../(marketing)/_data/schools";
import { HOW_DESCRIPTION, PRICING_DESCRIPTION } from "../(marketing)/_lib/seo";
import { ORGANIZATION_SUMMARY } from "../(marketing)/_lib/structured-data";
import {
  AI_POLICIES_GUIDE,
  GUIDES_PUBLISHED,
  SCHOOL_GUIDES,
  guidePath,
} from "@/lib/marketing/guides";
import { absoluteUrl } from "@/lib/marketing/site-url";
import { SCHOOL_PLANS, dollars } from "@/lib/payments/plans";

export const dynamic = "force-static";

/** The guides' links, once they're published (lib/marketing/guides.ts). */
function guides(link: (title: string, path: string, note: string) => string): string {
  return `${link(AI_POLICIES_GUIDE.title, guidePath(AI_POLICIES_GUIDE.slug), "what each school allows applicants to do with AI")}

## School guides

${SCHOOL_GUIDES.map((guide) => link(`${guide.shortName} MBA essays`, guidePath(guide.slug), guide.school)).join("\n")}
`;
}

function llmsText(): string {
  const plans = Object.values(SCHOOL_PLANS)
    .map(
      (plan) =>
        `- ${plan.schools === 1 ? "One school" : `${plan.schools} schools`}: ${dollars(plan.priceCents)}`,
    )
    .join("\n");
  const link = (title: string, path: string, note: string) =>
    `- [${title}](${absoluteUrl(path)}): ${note}`;
  return `# ${APP_NAME}

> ${ORGANIZATION_SUMMARY}

${APP_NAME} is MBA essay coaching for applicants to T15 and T25 business schools. Its aim is to make each applicant a better teller of their own story: Story Studio draws out the moments worth telling, every essay starts from sentences the applicant actually said and shows why it is told that way, and the applicant shapes it from there. Applicants work one on one with Manu and the ${APP_NAME} team, school by school, for Round 2. ${HOW_DESCRIPTION}

## Pricing

${PRICING_DESCRIPTION}

- Free to start
${plans}

${SALES_FINAL_RULE} There is no subscription: you pay once for the schools you apply to.

## Schools covered for 2026–27

${schoolList(COVERED_SCHOOLS.map((school) => school.name))}.

## Pages

${link("How it works", "/how-it-works", "from finding your stories to telling them in each school’s essays, short answers and recommender briefs")}
${link("Pricing", "/pricing", "free to start, then per school or in packs of five and ten")}
${link("About", "/about", `Manu and the ${APP_NAME} team`)}
${GUIDES_PUBLISHED ? guides(link) : ""}
## Optional

${link("Privacy", "/privacy", "how applicant data is handled")}
${link("Terms", "/terms", "terms of service")}

Contact: ${HELLO_EMAIL}
`;
}

export function GET(): Response {
  return new Response(llmsText(), {
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
}
