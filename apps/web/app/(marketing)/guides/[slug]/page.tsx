// /guides/{school}-mba-essays (SEO remodel, Manu 2026-12-08): one school's essays for 2026–27.
// A scaffold: the school's verified AI policy comes from the database (as on /how-it-works); the
// prompts, deadlines and advice wait on Manu as TODOs, shown in development only. Kept out of
// search until GUIDES_PUBLISHED (lib/marketing/guides.ts). Never mentions admissions directors or
// ex-AdCom members.

import { APP_NAME } from "@admitstory/shared/brand";
import Link from "next/link";
import { notFound } from "next/navigation";
import { GUIDES_PUBLISHED, SCHOOL_GUIDES, guidePath, schoolGuide } from "@/lib/marketing/guides";
import { verifiedPolicies } from "@/lib/marketing/public-data";
import { AI_POLICY_FALLBACK } from "../../_copy/shared";
import { pageMetadata } from "../../_lib/seo";
import { FinalCall } from "../../_sections/final-call";
import { AiPolicyTable } from "../../_ui/ai-policy-table";
import { TEXT_LINK } from "../../_ui/cta-link";
import { PageHead } from "../../_ui/page-head";
import { SceneHead } from "../../_ui/scene-head";
import { Section } from "../../_ui/section";
import { GuideTodo } from "../_ui/todo";

export const dynamicParams = false;

export function generateStaticParams() {
  return SCHOOL_GUIDES.map((guide) => ({ slug: guide.slug }));
}

type Params = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Params) {
  const guide = schoolGuide((await params).slug);
  if (!guide) return {};
  return pageMetadata({
    title: {
      absolute: `${guide.shortName} MBA Essays 2026–27: A School-by-School Guide | ${APP_NAME}`,
    },
    description: `How to approach the ${guide.school} MBA essays for 2026–27, and what the school allows you to do with AI. MBA essay coaching, one on one with Manu and the ${APP_NAME} team.`,
    path: guidePath(guide.slug),
    index: GUIDES_PUBLISHED,
  });
}

export default async function SchoolGuidePage({ params }: Params) {
  const guide = schoolGuide((await params).slug);
  if (!guide) notFound();
  const policy = guide.packSlug
    ? (await verifiedPolicies()).filter((row) => row.schoolSlug === guide.packSlug)
    : [];
  return (
    <>
      <PageHead
        id="guide-title"
        eyebrow={`MBA essay guide · 2026–27`}
        lines={[`${guide.shortName}`, "MBA essays."]}
        paragraph={`${guide.school}, essay by essay, for the 2026–27 cycle.`}
      />

      <Section labelledBy="guide-prompts-title" spacing="compact" className="mt-10">
        <div className="col-span-4 sm:col-span-8 lg:col-span-8">
          <h2 id="guide-prompts-title" className="text-title text-text">
            The essay prompts
          </h2>
          <GuideTodo>
            {guide.packSlug
              ? `${guide.school}'s 2026–27 prompts and word limits, from its published pack (knowledge/schools/${guide.packSlug}/2026-27) once Manu confirms them.`
              : `${guide.school}'s 2026–27 prompts and word limits: no pack in the repo yet.`}
          </GuideTodo>
        </div>
      </Section>

      <Section labelledBy="guide-deadlines-title" spacing="compact">
        <div className="col-span-4 sm:col-span-8 lg:col-span-8">
          <h2 id="guide-deadlines-title" className="text-title text-text">
            Deadlines for 2026–27
          </h2>
          <GuideTodo>
            {guide.packSlug
              ? `Round deadlines and decision dates, from the published pack once Manu confirms them.`
              : `Round deadlines and decision dates: no pack in the repo yet.`}
          </GuideTodo>
        </div>
      </Section>

      <Section labelledBy="guide-approach-title" spacing="compact">
        <div className="col-span-4 sm:col-span-8 lg:col-span-8">
          <h2 id="guide-approach-title" className="text-title text-text">
            How to approach them
          </h2>
          <GuideTodo>{`Manu's advice for ${guide.shortName}: what the essays are for and the stories that suit them.`}</GuideTodo>
        </div>
      </Section>

      <Section labelledBy="guide-ai-title" theme="paper" className="rounded-frame">
        <SceneHead
          id="guide-ai-title"
          eyebrow="On the record"
          lines={[`${guide.shortName}’s`, "AI policy."]}
          size="2"
          className="col-span-4 sm:col-span-8 lg:col-span-7"
        />
        <div className="policy-sheet col-span-4 mt-12 sm:col-span-8 lg:col-span-12">
          {policy.length > 0 ? (
            <AiPolicyTable rows={policy} />
          ) : (
            <p className="policy-fallback">{AI_POLICY_FALLBACK}</p>
          )}
        </div>
        <p className="col-span-4 mt-8 sm:col-span-8 lg:col-span-12">
          <Link href={guidePath("mba-ai-policies-2026-27")} className={TEXT_LINK}>
            Every school’s AI policy
          </Link>
        </p>
      </Section>

      <FinalCall />
    </>
  );
}
