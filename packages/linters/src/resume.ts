// The Résumé Pass's pure helpers (spec §5.10, canon RES-01): the text a bullet ends up with after
// the applicant's decision, the section order, and a one-page-fit estimate. Shared by the live
// sheet in the browser and the DOCX export on the server, so the hairline on screen and the
// exported file agree.

import type {
  BulletDecision,
  ResumeBullet,
  ResumeReview,
  ResumeSection,
} from "@admitstory/shared/kit";

const PLACEHOLDER = /\[\?(\d{1,2})\]/g;

/** A rewrite with the applicant's answers in its `[?n]` placeholders; null while any is open. */
export function fillPlaceholders(text: string, answers: readonly string[]): string | null {
  let open = false;
  const filled = text.replace(PLACEHOLDER, (_, n: string) => {
    const answer = answers[Number(n) - 1]?.trim();
    if (!answer) open = true;
    return answer ?? "";
  });
  return open ? null : filled.replace(/\s{2,}/g, " ").trim();
}

/** Placeholders `[?n]` in a rewrite, in order. */
export function placeholdersIn(text: string): number[] {
  return [...text.matchAll(PLACEHOLDER)].map((m) => Number(m[1]));
}

/**
 * What the bullet says now: the applicant's own edit, an accepted rewrite (with its placeholders
 * answered), or the original. An accepted rewrite with an unanswered placeholder keeps the
 * original, so nothing half-written is ever exported.
 */
export function bulletText(bullet: ResumeBullet, decision: BulletDecision | undefined): string {
  if (!decision || decision.status === "rejected") return bullet.original;
  if (decision.status === "edited") return decision.text.trim() || bullet.original;
  if (!bullet.rewrite) return bullet.original;
  return fillPlaceholders(bullet.rewrite.text, decision.answers) ?? bullet.original;
}

/** The sections in the suggested order (unknown ids keep their place at the end). */
export function orderedSections(review: ResumeReview, useSuggested = true): ResumeSection[] {
  if (!useSuggested) return review.sections;
  const rank = new Map(review.section_order.order.map((id, i) => [id, i]));
  return [...review.sections].sort(
    (a, b) =>
      (rank.get(a.id) ?? Number.MAX_SAFE_INTEGER) - (rank.get(b.id) ?? Number.MAX_SAFE_INTEGER),
  );
}

/**
 * Layout constants for the export template: US Letter / A4 at 10.5 pt Calibri-like text with
 * 0.6 in margins holds about 100 characters a line and 54 lines a page. An estimate, labelled as
 * one on screen ("About 1.2 pages").
 */
export const RESUME_LAYOUT = { charsPerLine: 100, linesPerPage: 54, bulletIndent: 4 } as const;

const linesFor = (text: string, indent = 0) =>
  Math.max(1, Math.ceil((text.length + indent) / RESUME_LAYOUT.charsPerLine));

/** The parts of a role the template sets, shared by the review and the working résumé. */
interface RoleLike {
  organisation: string;
  location: string | null;
}

const same = (a: string | null, b: string | null) =>
  (a ?? "").trim().toLowerCase() === (b ?? "").trim().toLowerCase();

/**
 * True when a role is a later post at the employer just above it (a promotion): the template
 * sets the organisation once and lists the titles under it, as MBA résumés do.
 */
export function continuesRole(previous: RoleLike | undefined, role: RoleLike): boolean {
  if (!previous || !same(previous.organisation, role.organisation)) return false;
  return !role.location || same(previous.location, role.location);
}

/** "Languages: English, Hindi" as a label the template sets in bold and the rest; else null. */
export function labelledLine(line: string): { label: string; rest: string } | null {
  const match = /^([^:\n]{1,32}):\s+(\S[\s\S]*)$/.exec(line.trim());
  // A label is a few words ("Technical skills"), not the first half of a sentence.
  if (!match?.[1] || !match[2] || match[1].trim().split(/\s+/).length > 4) return null;
  return { label: match[1].trim(), rest: match[2] };
}

export interface ResumeLine {
  /** "header", a section id, a role id or a bullet id. */
  ref: string;
  kind: "header" | "heading" | "role" | "bullet" | "line";
  text: string;
  /** Printed lines it takes. */
  lines: number;
}

/** The résumé as printed lines, in export order, with each bullet's current text. */
export function resumeLines(
  review: ResumeReview,
  decisions: Readonly<Record<string, BulletDecision>>,
  useSuggestedOrder = true,
): ResumeLine[] {
  const out: ResumeLine[] = [];
  if (review.header.name)
    out.push({ ref: "header", kind: "header", text: review.header.name, lines: 2 });
  if (review.header.lines.length > 0)
    out.push({ ref: "header", kind: "header", text: review.header.lines.join(" | "), lines: 1 });
  for (const section of orderedSections(review, useSuggestedOrder)) {
    // A heading has a rule under it and space above: two lines.
    out.push({ ref: section.id, kind: "heading", text: section.heading, lines: 2 });
    section.roles.forEach((role, index) => {
      const head = [role.organisation, role.title, role.dates].filter(Boolean).join(", ");
      // The organisation's line (unless it continues the role above) and the title's line.
      const rows = (continuesRole(section.roles[index - 1], role) ? 0 : 1) + (role.title ? 1 : 0);
      out.push({ ref: role.id, kind: "role", text: head, lines: Math.max(1, rows) });
      for (const bullet of role.bullets) {
        const text = bulletText(bullet, decisions[bullet.id]);
        out.push({
          ref: bullet.id,
          kind: "bullet",
          text,
          lines: linesFor(text, RESUME_LAYOUT.bulletIndent),
        });
      }
    });
    for (const line of section.lines)
      out.push({ ref: section.id, kind: "line", text: line, lines: linesFor(line) });
  }
  return out;
}

/** Estimated printed pages, to one decimal ("1.2"). */
export function estimatePages(lines: readonly ResumeLine[]): number {
  const total = lines.reduce((sum, l) => sum + l.lines, 0);
  return Math.round((total / RESUME_LAYOUT.linesPerPage) * 10) / 10;
}

/** The index of the first line that falls past `pages` pages, or -1 when everything fits. */
export function overflowIndex(lines: readonly ResumeLine[], pages: number): number {
  const budget = pages * RESUME_LAYOUT.linesPerPage;
  let used = 0;
  for (let i = 0; i < lines.length; i += 1) {
    used += lines[i]?.lines ?? 0;
    if (used > budget) return i;
  }
  return -1;
}
