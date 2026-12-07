"use client";

import { CaretDownIcon } from "@phosphor-icons/react";
import { continuesRole, labelledLine } from "@admitstory/linters";
import type { ResumeDoc, ResumeNarrative } from "@admitstory/shared/kit";
import { Button, ChatPanel, WorkspaceLayout } from "@admitstory/ui";
import Link from "next/link";
import {
  Fragment,
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type ReactNode,
  type RefObject,
} from "react";
import { AlertMessage, StatusMessage } from "@/components/live-message";
import { useChat } from "@/lib/chat/use-chat";
import type { ResumeWorkView } from "@/lib/resume/view";
import "./resume.css";

// The Résumé page (school workspace redesign). First the conversation that matters: what story
// should the résumé tell? Then we build it from the applicant's stories, a CV they paste, or the
// résumé they uploaded. After that it's the document in the middle and a chat on the right: "put
// education first", "make the Lagos bullet lead", "cut it to one page".

type BuildFrom = "dossier" | "pasted" | "upload";

const RESUME_ASKS = [
  "Fit it on one page",
  "Lead every bullet with the result",
  "Put education first",
  "Less jargon",
];

async function errorOf(response: Response | null, fallback: string): Promise<string> {
  if (!response) return fallback;
  const body = (await response.json().catch(() => null)) as { error?: string } | null;
  return body?.error ?? fallback;
}

const field =
  "w-full rounded-control border border-control bg-field px-4 py-3 text-base text-text placeholder:text-text-faint focus-visible:border-text focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-text";

/* The narrative ---------------------------------------------------------------------------------- */

function NarrativeFields({
  narrative,
  onChange,
  compact = false,
}: {
  narrative: ResumeNarrative;
  onChange: (next: ResumeNarrative) => void;
  compact?: boolean;
}) {
  const id = useId();
  const label = compact ? "text-sm font-medium text-text" : "label";
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-1.5">
        <label htmlFor={`${id}-goal`} className={label}>
          Where you&apos;re headed after the MBA
        </label>
        <input
          id={`${id}-goal`}
          className={field}
          value={narrative.goal}
          maxLength={400}
          placeholder="Product lead in climate fintech"
          onChange={(e) => onChange({ ...narrative, goal: e.target.value })}
        />
      </div>
      <div className="flex flex-col gap-1.5">
        <label htmlFor={`${id}-thread`} className={label}>
          The one thing a reader should remember
        </label>
        <textarea
          id={`${id}-thread`}
          className={`${field} min-h-20 resize-y`}
          value={narrative.thread}
          maxLength={600}
          placeholder="I build products people in hard places actually use"
          onChange={(e) => onChange({ ...narrative, thread: e.target.value })}
        />
      </div>
      <div className="flex flex-col gap-1.5">
        <label htmlFor={`${id}-notes`} className={label}>
          Anything to lead with or leave out
        </label>
        <textarea
          id={`${id}-notes`}
          className={`${field} min-h-16 resize-y`}
          value={narrative.notes}
          maxLength={1_000}
          placeholder="Lead with the Kenya launch. Leave out the first internship."
          onChange={(e) => onChange({ ...narrative, notes: e.target.value })}
        />
      </div>
    </div>
  );
}

/* The document ----------------------------------------------------------------------------------- */

/** One US Letter page is 11 in tall on an 8.5 in sheet with 0.6 in margins (the Word export). */
const PAGE_RATIO = 11 / 8.5;
const MARGIN_RATIO = 0.6 / 8.5;
/** Below this width the sheet reflows rather than scaling the page (resume.css). */
const PAGE_MIN_WIDTH = 640;

/**
 * Where each printed page ends on the sheet, measured: the sheet is the page scaled, so its
 * content's height in page widths is the printed length. Null while it reflows on a phone.
 */
function usePageBreaks(sheet: RefObject<HTMLElement | null>, built: boolean) {
  const [fit, setFit] = useState<{ pages: number; breaks: number[] } | null>(null);
  useEffect(() => {
    const element = sheet.current;
    const content = element?.querySelector<HTMLElement>("[data-resume-content]");
    if (!element || !content) return;
    const measure = () => {
      const width = element.clientWidth;
      if (width < PAGE_MIN_WIDTH) {
        setFit(null);
        return;
      }
      const margin = width * MARGIN_RATIO;
      const usable = width * PAGE_RATIO - 2 * margin;
      const pages = Math.max(1, Math.ceil((content.offsetHeight - 1) / usable));
      const breaks = Array.from({ length: pages - 1 }, (_, i) => margin + (i + 1) * usable);
      setFit((current) =>
        current?.pages === pages && current.breaks.every((b, i) => b === breaks[i])
          ? current
          : { pages, breaks },
      );
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    observer.observe(content);
    // The page's face may arrive after first paint and rewrap every line.
    void document.fonts?.ready.then(measure);
    return () => observer.disconnect();
    // The sheet mounts with the first build; later versions re-measure through the observer.
  }, [sheet, built]);
  return fit;
}

function ResumePaper({
  doc,
  breaks,
  limit,
  sheetRef,
}: {
  doc: ResumeDoc;
  breaks: readonly number[];
  limit: number | null;
  sheetRef: RefObject<HTMLElement | null>;
}) {
  return (
    // Paper in either theme: a printed page is light (§6.3).
    <div data-theme="day" className="resume-frame mx-auto w-full max-w-[51rem] bg-transparent">
      <article
        ref={sheetRef}
        aria-label="Your résumé, as the Word file sets it"
        className="resume-sheet rounded-paper bg-sheet shadow-paper"
      >
        <div data-resume-content="">
          {doc.header.name ? <h2 className="resume-name">{doc.header.name}</h2> : null}
          {doc.header.lines.length > 0 ? (
            <p className="resume-contact">
              {doc.header.lines.map((line, i) => (
                <Fragment key={line}>
                  {i > 0 ? (
                    <span aria-hidden className="resume-sep">
                      {" "}
                      |{" "}
                    </span>
                  ) : null}
                  {line}
                </Fragment>
              ))}
            </p>
          ) : null}
          {doc.sections.map((section) => (
            <section key={section.id}>
              <h3 className="resume-heading">{section.heading}</h3>
              {section.roles.map((role, index) => {
                const continues = continuesRole(section.roles[index - 1], role);
                return (
                  <div
                    key={role.id}
                    className="resume-role"
                    data-continues={continues || undefined}
                  >
                    {continues ? null : role.title ? (
                      <p className="resume-row">
                        <strong>{role.organisation}</strong>
                        {role.location ? <span>{role.location}</span> : null}
                      </p>
                    ) : (
                      <p className="resume-row">
                        <span>
                          <strong>{role.organisation}</strong>
                          {role.location ? `, ${role.location}` : null}
                        </span>
                        {role.dates ? <span>{role.dates}</span> : null}
                      </p>
                    )}
                    {role.title ? (
                      <p className="resume-row">
                        <em>{role.title}</em>
                        {role.dates ? <span>{role.dates}</span> : null}
                      </p>
                    ) : null}
                    {role.bullets.length > 0 ? (
                      <ul className="resume-bullets">
                        {role.bullets.map((b) => (
                          <li key={b.id}>{b.text}</li>
                        ))}
                      </ul>
                    ) : null}
                  </div>
                );
              })}
              {section.lines.map((line) => {
                const labelled = labelledLine(line);
                return (
                  <p key={line}>
                    {labelled ? (
                      <>
                        <strong>{labelled.label}:</strong> {labelled.rest}
                      </>
                    ) : (
                      line
                    )}
                  </p>
                );
              })}
            </section>
          ))}
        </div>
        {limit !== null && breaks[limit - 1] !== undefined ? (
          <div aria-hidden className="resume-overflow" style={{ top: breaks[limit - 1] }} />
        ) : null}
        {breaks.map((top, i) => (
          <div
            key={top}
            role="separator"
            aria-label={`End of page ${i + 1}`}
            className={`resume-break ${limit !== null && i + 1 >= limit ? "text-risk" : "text-text-soft"}`}
            style={{ top }}
          >
            <span aria-hidden>Page {i + 2}</span>
          </div>
        ))}
      </article>
    </div>
  );
}

/** "Fits on one page", or how far it runs, against the strictest school's limit. */
function pageFitLine(pages: number, limit: number | null): { text: string; over: boolean } {
  const over = limit !== null && pages > limit;
  if (pages === 1) return { text: "Fits on one page", over };
  return { text: `Runs to ${pages} pages`, over };
}

/* The screen ------------------------------------------------------------------------------------- */

export function ResumeWork({
  initial,
  header,
}: {
  initial: ResumeWorkView;
  /** The school's tabs when opened inside a school; the page's own heading otherwise. */
  header?: ReactNode;
}) {
  const [view, setView] = useState(initial);
  const [narrative, setNarrative] = useState(initial.narrative);
  const [from, setFrom] = useState<BuildFrom>(initial.upload ? "upload" : "dossier");
  const [pasted, setPasted] = useState("");
  const [working, setWorking] = useState<"build" | "upload" | "save" | "export" | null>(null);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);
  const sheetRef = useRef<HTMLElement>(null);
  const fit = usePageBreaks(sheetRef, view.doc !== null);

  const reload = useCallback(async () => {
    const response = await fetch("/api/resume/work").catch(() => null);
    if (response?.ok) setView((await response.json()) as ResumeWorkView);
  }, []);
  const chat = useChat("resume", { initial: initial.turns, onChanged: reload });

  async function build() {
    setWorking("build");
    setError("");
    const response = await fetch("/api/resume/build", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ narrative, from, ...(from === "pasted" ? { pasted } : {}) }),
    }).catch(() => null);
    setWorking(null);
    if (!response?.ok) {
      setError(await errorOf(response, "The résumé wasn't built. Try again in a moment."));
      return;
    }
    const next = (await response.json()) as ResumeWorkView;
    setView(next);
    chat.setTurns(next.turns);
    setStatus("Your résumé is ready. Tell the chat what to change.");
  }

  async function upload(file: File) {
    setWorking("upload");
    setError("");
    const form = new FormData();
    form.set("file", file);
    form.set("kind", "resume");
    const response = await fetch("/api/uploads", { method: "POST", body: form }).catch(() => null);
    setWorking(null);
    if (!response?.ok) {
      setError(await errorOf(response, "That upload didn't go through. Try again."));
      return;
    }
    await reload();
    setFrom("upload");
    setStatus(`${file.name} is uploaded. Build from it when you're ready.`);
  }

  async function saveNarrative() {
    setWorking("save");
    const response = await fetch("/api/resume/narrative", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(narrative),
    }).catch(() => null);
    setWorking(null);
    setStatus(response?.ok ? "Narrative saved." : "");
    if (!response?.ok) setError(await errorOf(response, "That didn't save. Try again."));
  }

  async function exportWord() {
    setWorking("export");
    const response = await fetch("/api/resume/work/export", { method: "POST" }).catch(() => null);
    setWorking(null);
    if (!response?.ok) {
      setError(await errorOf(response, "The export didn't finish. Try again."));
      return;
    }
    const blob = await response.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${(view.doc?.header.name ?? "resume").replace(/\s+/g, "-").toLowerCase()}-resume.docx`;
    a.click();
    URL.revokeObjectURL(url);
  }

  if (view.state === "locked")
    return (
      <div className="mx-auto flex w-full max-w-3xl flex-col gap-4 px-5 py-14 sm:px-10">
        <p className="eyebrow">Résumé</p>
        <h1 className="text-display-2 text-text">
          A résumé that tells <em>your</em> story
        </h1>
        <p className="text-lg text-text-soft">
          The résumé builder comes with your first School Kit. It writes your MBA résumé from the
          stories you tell in Story Studio, then you shape it by chatting.
        </p>
        <div>
          <Button asChild>
            <Link href="/schools">Choose a school</Link>
          </Button>
        </div>
      </div>
    );

  const sources = (
    <fieldset className="flex flex-col gap-2">
      <legend className="label mb-3">Build it from</legend>
      {(
        [
          ["dossier", "My stories", "Everything you've told Story Studio and your dossier."],
          ["pasted", "A CV I paste", "We rewrite it for an MBA reader, keeping every fact."],
          [
            "upload",
            "My uploaded résumé",
            view.upload
              ? (view.upload.fileName ?? "Your uploaded résumé")
              : "Upload a PDF or Word file first.",
          ],
        ] as const
      ).map(([value, title, hint]) => (
        <label
          key={value}
          className={`flex cursor-pointer gap-3 rounded-card border p-5 transition-colors duration-200 active:scale-[0.99] ${
            from === value
              ? "border-text bg-depth shadow-[inset_0_0_0_0.5px_var(--text)]"
              : "border-edge hover:border-control"
          } ${value === "upload" && !view.upload ? "opacity-60" : ""}`}
        >
          <input
            type="radio"
            name="resume-from"
            value={value}
            checked={from === value}
            disabled={value === "upload" && !view.upload}
            onChange={() => setFrom(value)}
            className="mt-1 size-4 accent-text"
          />
          <span className="flex flex-col">
            <span className="text-ui text-text">{title}</span>
            <span className="text-sm text-text-soft">{hint}</span>
          </span>
        </label>
      ))}
      {from === "pasted" ? (
        <textarea
          aria-label="Your CV"
          className={`${field} mt-1 min-h-48 resize-y font-mono text-sm`}
          value={pasted}
          maxLength={40_000}
          placeholder="Paste your CV here"
          onChange={(e) => setPasted(e.target.value)}
        />
      ) : null}
      <div className="flex flex-wrap items-center gap-3 pt-1">
        <input
          ref={fileRef}
          type="file"
          accept=".pdf,.docx,.doc,.txt"
          aria-label="Upload a résumé"
          className="sr-only"
          tabIndex={-1}
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) void upload(file);
            e.target.value = "";
          }}
        />
        <Button
          variant="quiet"
          size="sm"
          disabled={working !== null}
          onClick={() => fileRef.current?.click()}
        >
          {working === "upload"
            ? "Uploading…"
            : view.upload
              ? "Upload a newer résumé"
              : "Upload a résumé"}
        </Button>
        {view.upload?.reviewed ? (
          <Link
            href="/resume/review"
            className="text-sm text-text-soft underline-offset-4 hover:text-text hover:underline"
          >
            See the line-by-line review
          </Link>
        ) : null}
      </div>
    </fieldset>
  );

  const limitLine = view.pageLimit
    ? `${view.pageLimit.schools.join(", ")} ${view.pageLimit.schools.length === 1 ? "asks" : "ask"} for ${view.pageLimit.pages} page${view.pageLimit.pages === 1 ? "" : "s"}.`
    : null;

  /* First visit: the narrative conversation, then build. */
  if (!view.doc)
    return (
      <div className="flex flex-col gap-6 p-3 sm:p-4">
        {header}
        <div className="mx-auto flex w-full max-w-5xl flex-col gap-10 px-2 py-8 sm:px-6 sm:py-10">
          <header className="flex flex-col gap-4">
            <p className="eyebrow">Résumé</p>
            <h1 className="text-display-2 text-text">
              What story should your résumé <em>tell</em>?
            </h1>
            <p className="max-w-essay text-lg text-text-soft">
              An MBA résumé isn&apos;t a list of jobs. It&apos;s evidence for one story: where
              you&apos;re going and why you&apos;ll get there. Tell us the story, and we&apos;ll
              choose and order every line to prove it.
            </p>
          </header>
          <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,22rem)] lg:gap-12">
            <section
              aria-label="Your narrative"
              className="card flex flex-col gap-5 self-start p-6 sm:p-8"
            >
              <NarrativeFields narrative={narrative} onChange={setNarrative} />
              {view.narrativeSet ? null : (
                <p className="text-sm text-text-soft">
                  We started these from your goals in the dossier. Make them yours.
                </p>
              )}
            </section>
            <div className="flex flex-col gap-5">
              {sources}
              {limitLine ? <p className="text-sm text-text-soft">{limitLine}</p> : null}
              <div>
                <Button
                  onClick={() => void build()}
                  disabled={
                    working !== null ||
                    (from === "pasted" && pasted.trim() === "") ||
                    (from === "upload" && !view.upload)
                  }
                >
                  {working === "build" ? "Building your résumé…" : "Build my résumé"}
                </Button>
              </div>
              <StatusMessage message={status} />
              <AlertMessage message={error} />
            </div>
          </div>
        </div>
      </div>
    );

  /* After the build: the story it tells above the résumé, the chat beside it. */
  const fitLine = fit ? pageFitLine(fit.pages, view.pageLimit?.pages ?? null) : null;
  const column = "mx-auto w-full max-w-[51rem]";
  return (
    <WorkspaceLayout
      header={
        header ?? (
          <header className="flex flex-wrap items-baseline justify-between gap-3 px-1 pt-1">
            <h1 className="text-display-3 text-text">Your résumé</h1>
            {limitLine ? <p className="meta text-text-soft">{limitLine}</p> : null}
          </header>
        )
      }
      document={
        <div className="flex flex-col gap-5 pb-10">
          <details className={`${column} card group`}>
            <summary className="flex cursor-pointer list-none items-center gap-4 rounded-card px-5 py-4 [&::-webkit-details-marker]:hidden">
              <span className="flex min-w-0 flex-1 flex-col gap-1">
                <span className="eyebrow">The story it tells</span>
                <span className="truncate text-ui text-text">
                  {narrative.goal.trim() || "Say where you're headed"}
                </span>
                {narrative.thread.trim() ? (
                  <span className="truncate text-sm text-text-soft">{narrative.thread}</span>
                ) : null}
              </span>
              <span className="flex shrink-0 items-center gap-1.5 text-sm text-text-soft">
                <span className="group-open:hidden">Edit</span>
                <span className="hidden group-open:inline">Close</span>
                <CaretDownIcon
                  aria-hidden
                  className="size-4 transition-transform duration-200 ease-rise group-open:rotate-180"
                />
              </span>
            </summary>
            <div className="flex flex-col gap-6 border-t border-edge px-5 pt-5 pb-6">
              <NarrativeFields narrative={narrative} onChange={setNarrative} compact />
              <div className="flex flex-wrap items-center gap-3">
                <Button
                  size="sm"
                  variant="secondary"
                  disabled={working !== null}
                  onClick={() => void saveNarrative()}
                >
                  {working === "save" ? "Saving…" : "Save the story"}
                </Button>
                <p className="text-sm text-text-soft">
                  The chat uses it for every change. Rebuild to apply it to the whole page.
                </p>
              </div>
              <details className="group/rebuild border-t border-edge pt-5">
                <summary className="flex cursor-pointer list-none items-center gap-1.5 text-sm font-medium text-text [&::-webkit-details-marker]:hidden">
                  Rebuild from scratch
                  <CaretDownIcon
                    aria-hidden
                    className="size-3.5 text-text-soft transition-transform duration-200 ease-rise group-open/rebuild:rotate-180"
                  />
                </summary>
                <div className="mt-5 flex flex-col gap-4">
                  {sources}
                  <div className="flex flex-wrap items-center gap-3">
                    <Button
                      size="sm"
                      disabled={
                        working !== null ||
                        (from === "pasted" && pasted.trim() === "") ||
                        (from === "upload" && !view.upload)
                      }
                      onClick={() => void build()}
                    >
                      {working === "build" ? "Rebuilding…" : "Rebuild with this story"}
                    </Button>
                    <p className="text-sm text-text-soft">
                      The chat keeps Undo for the old version.
                    </p>
                  </div>
                </div>
              </details>
            </div>
          </details>

          <div className={`${column} flex flex-wrap items-center justify-between gap-x-4 gap-y-2`}>
            <p className="meta text-text-soft">
              Version {view.version}
              {view.origin === "pasted"
                ? " · from your CV"
                : view.origin === "review"
                  ? " · from your upload"
                  : " · from your stories"}
              {fitLine ? (
                <>
                  {" · "}
                  <span className={fitLine.over ? "text-risk" : undefined}>{fitLine.text}</span>
                </>
              ) : null}
            </p>
            <Button
              size="sm"
              variant="secondary"
              disabled={working !== null}
              onClick={() => void exportWord()}
            >
              {working === "export" ? "Making the file…" : "Download Word"}
            </Button>
          </div>

          <ResumePaper
            doc={view.doc}
            breaks={fit?.breaks ?? []}
            limit={view.pageLimit?.pages ?? null}
            sheetRef={sheetRef}
          />

          {fitLine?.over && limitLine ? (
            <p className={`${column} text-sm text-risk`}>
              {limitLine} Ask the chat to fit it, or say what to cut.
            </p>
          ) : null}

          {view.asks.length > 0 ? (
            <section className={`${column} flex flex-col gap-3 border-l-2 border-needs pl-4`}>
              <h2 className="text-ui text-text">Details that would make it stronger</h2>
              <ul className="flex flex-col gap-1.5 text-text-soft">
                {view.asks.map((ask) => (
                  <li key={ask}>{ask}</li>
                ))}
              </ul>
              <p className="text-sm text-text-soft">Answer any of these in the chat.</p>
            </section>
          ) : null}
          <StatusMessage message={status} />
          <AlertMessage message={error} />
        </div>
      }
      coach={
        <ChatPanel
          turns={chat.turns}
          busy={chat.busy || working === "build"}
          onSend={chat.send}
          onUndo={(id) => void chat.undo(id)}
          subject="your résumé"
          suggestions={RESUME_ASKS}
          placeholder="“Put the Kenya launch up top”"
          notice={chat.error ? <span className="text-risk">{chat.error}</span> : null}
        />
      }
    />
  );
}
