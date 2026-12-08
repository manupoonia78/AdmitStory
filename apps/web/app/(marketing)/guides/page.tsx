// /guides (SEO remodel, Manu 2026-12-08): the school guides and the AI-policy roundup. Kept out of
// search until GUIDES_PUBLISHED (lib/marketing/guides.ts).

import { APP_NAME } from "@admitstory/shared/brand";
import Link from "next/link";
import {
  AI_POLICIES_GUIDE,
  GUIDES_PUBLISHED,
  SCHOOL_GUIDES,
  guidePath,
} from "@/lib/marketing/guides";
import { pageMetadata } from "../_lib/seo";
import { FinalCall } from "../_sections/final-call";
import { PageHead } from "../_ui/page-head";
import { Section } from "../_ui/section";

export const metadata = pageMetadata({
  title: { absolute: `MBA Essay Guides by School, 2026–27 | ${APP_NAME}` },
  description:
    "School-by-school MBA essay guides for 2026–27, and what each school allows applicants to do with AI.",
  path: "/guides",
  index: GUIDES_PUBLISHED,
});

const ROW =
  "flex min-h-14 items-baseline justify-between gap-6 border-t border-edge py-5 text-title text-text transition-colors duration-(--dur-hover) hover:text-text-80";

export default function GuidesPage() {
  return (
    <>
      <PageHead
        id="guides-title"
        eyebrow="Guides · 2026–27"
        lines={["MBA essays,", "school by school."]}
        paragraph="What each school asks, and what it allows you to do with AI."
      />
      <Section labelledBy="guides-schools-title" spacing="compact" className="mt-10">
        <h2 id="guides-schools-title" className="label col-span-4 sm:col-span-8 lg:col-span-3">
          School guides
        </h2>
        <ul
          role="list"
          className="col-span-4 border-b border-edge sm:col-span-8 lg:col-span-8 lg:col-start-5"
        >
          {SCHOOL_GUIDES.map((guide) => (
            <li key={guide.slug}>
              <Link href={guidePath(guide.slug)} className={ROW}>
                <span>{guide.shortName} MBA essays</span>
                <span className="text-sm text-text-soft">{guide.school}</span>
              </Link>
            </li>
          ))}
        </ul>
      </Section>
      <Section labelledBy="guides-ai-title" spacing="compact">
        <h2 id="guides-ai-title" className="label col-span-4 sm:col-span-8 lg:col-span-3">
          AI policies
        </h2>
        <ul
          role="list"
          className="col-span-4 border-b border-edge sm:col-span-8 lg:col-span-8 lg:col-start-5"
        >
          <li>
            <Link href={guidePath(AI_POLICIES_GUIDE.slug)} className={ROW}>
              <span>{AI_POLICIES_GUIDE.title}</span>
            </Link>
          </li>
        </ul>
      </Section>
      <FinalCall />
    </>
  );
}
