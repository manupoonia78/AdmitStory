// /about (SEO remodel, Manu 2026-12-08): Manu and the team. Facts only (../_copy/about.ts); the
// bio, photo and team render once Manu supplies them. Then what it won't do, and the final call.

import Image from "next/image";
import Link from "next/link";
import { HELLO_EMAIL } from "../_copy/chrome";
import { ABOUT_COPY, MANU_BIO, MANU_FULL_NAME, MANU_PHOTO, TEAM } from "../_copy/about";
import { ABOUT_TITLE, HOW_DESCRIPTION, pageMetadata } from "../_lib/seo";
import { FinalCall } from "../_sections/final-call";
import { WontDoSection } from "../_sections/wont-do";
import { TEXT_LINK } from "../_ui/cta-link";
import { PageHead } from "../_ui/page-head";
import { Section } from "../_ui/section";

export const metadata = pageMetadata({
  title: { absolute: ABOUT_TITLE },
  description: ABOUT_COPY.paragraph,
  path: "/about",
});

const BLOCK = "reveal col-span-4 border-t border-edge pt-8 sm:col-span-8 lg:col-span-4";

export default function AboutPage() {
  return (
    <>
      <PageHead
        id="about-title"
        eyebrow={ABOUT_COPY.eyebrow}
        lines={ABOUT_COPY.headingLines}
        paragraph={ABOUT_COPY.paragraph}
      />

      <Section labelledBy="about-who-title" spacing="compact" className="mt-10 lg:mt-16">
        <div className={BLOCK}>
          <h2 id="about-who-title" className="text-title text-text">
            {ABOUT_COPY.who.heading}
          </h2>
          {MANU_PHOTO ? (
            <Image
              src={MANU_PHOTO.src}
              alt={MANU_PHOTO.alt}
              width={160}
              height={160}
              className="mt-6 rounded-card"
            />
          ) : null}
          <p className="mt-4 max-w-[52ch] text-base text-text-soft">{ABOUT_COPY.who.line}</p>
          {MANU_BIO ? (
            <p className="mt-4 max-w-[52ch] text-base text-text-soft">
              {MANU_FULL_NAME ? <span className="text-text">{MANU_FULL_NAME}. </span> : null}
              {MANU_BIO}
            </p>
          ) : null}
          {TEAM.length > 0 ? (
            <ul role="list" className="mt-6 flex flex-col gap-4">
              {TEAM.map((person) => (
                <li key={person.name}>
                  <p className="text-ui text-text">
                    {person.name} <span className="text-text-soft">· {person.role}</span>
                  </p>
                  <p className="text-sm text-text-soft">{person.line}</p>
                </li>
              ))}
            </ul>
          ) : null}
        </div>
        <div className={`${BLOCK} lg:col-start-6`}>
          <h2 className="text-title text-text">{ABOUT_COPY.how.heading}</h2>
          <p className="mt-4 max-w-[52ch] text-base text-text-soft">{HOW_DESCRIPTION}</p>
          <Link href="/how-it-works" className={`${TEXT_LINK} mt-4 inline-flex`}>
            {ABOUT_COPY.how.link}
          </Link>
        </div>
        <div className={`${BLOCK} lg:col-start-10 lg:col-span-3`}>
          <h2 className="text-title text-text">{ABOUT_COPY.contact.heading}</h2>
          <a href={`mailto:${HELLO_EMAIL}`} className={`${TEXT_LINK} mt-4 inline-flex`}>
            {HELLO_EMAIL}
          </a>
        </div>
      </Section>

      <WontDoSection />
      <FinalCall />
    </>
  );
}
