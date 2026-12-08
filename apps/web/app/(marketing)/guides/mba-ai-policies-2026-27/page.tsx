// /guides/mba-ai-policies-2026-27 (SEO remodel, Manu 2026-12-08): what each school allows
// applicants to do with AI, from the verified policies in the database (the same rows and table
// as /how-it-works#ai-policies). Kept out of search until GUIDES_PUBLISHED.

import { APP_NAME } from "@admitstory/shared/brand";
import { AI_POLICIES_GUIDE, GUIDES_PUBLISHED, guidePath } from "@/lib/marketing/guides";
import { verifiedPolicies } from "@/lib/marketing/public-data";
import { HOW_PAGE_COPY } from "../../_copy/how-it-works";
import { AI_POLICY_FALLBACK } from "../../_copy/shared";
import { pageMetadata } from "../../_lib/seo";
import { FinalCall } from "../../_sections/final-call";
import { AiPolicyTable } from "../../_ui/ai-policy-table";
import { PageHead } from "../../_ui/page-head";
import { Section } from "../../_ui/section";
import { GuideTodo } from "../_ui/todo";

export const metadata = pageMetadata({
  title: { absolute: `${AI_POLICIES_GUIDE.title} | ${APP_NAME}` },
  description:
    "Each MBA program's 2026–27 policy on applicants using AI, as published on the school's own website, with the date we checked it.",
  path: guidePath(AI_POLICIES_GUIDE.slug),
  index: GUIDES_PUBLISHED,
});

export default async function AiPoliciesGuidePage() {
  const policies = await verifiedPolicies();
  return (
    <>
      <PageHead
        id="ai-guide-title"
        eyebrow="Guide · 2026–27"
        lines={["MBA AI policies,", "school by school."]}
        paragraph={HOW_PAGE_COPY.policies.paragraph}
      />
      <Section labelledBy="ai-guide-table-title" theme="paper" className="mt-12 rounded-frame">
        <h2 id="ai-guide-table-title" className="sr-only">
          {HOW_PAGE_COPY.policies.caption}
        </h2>
        <div className="policy-sheet col-span-4 sm:col-span-8 lg:col-span-12">
          {policies.length === 0 ? (
            <p className="policy-fallback">{AI_POLICY_FALLBACK}</p>
          ) : (
            <AiPolicyTable rows={policies} />
          )}
        </div>
        <div className="col-span-4 sm:col-span-8 lg:col-span-12">
          <GuideTodo>
            Columbia, Ross and Kelley have guides but no pack, so no verified policy: add them, or
            confirm they stay out.
          </GuideTodo>
          <GuideTodo>
            An introduction in Manu&apos;s words: what the policies mean for how you write.
          </GuideTodo>
        </div>
      </Section>
      <FinalCall />
    </>
  );
}
