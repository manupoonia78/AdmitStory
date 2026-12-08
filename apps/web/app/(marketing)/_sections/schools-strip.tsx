// Scene 2 (SPEC §4): the schools with a verified pack, typeset. One band between two hairlines,
// static: no logos, no scroller, no script. The names are one plain sentence (SEO remodel,
// 2026-12-08): separators drawn in CSS left crawlers and AI readers with the names run together.

import { STRIP_COPY } from "../_copy/landing";
import { COVERED_SCHOOLS, schoolList } from "../_data/schools";
import { SECTION_GRID } from "../_ui/section";

export function SchoolsStrip() {
  const names = COVERED_SCHOOLS.map((school) => school.name);
  return (
    <section aria-labelledby="schools-strip-title" className="border-y border-edge-strong">
      <div className={`${SECTION_GRID} items-center gap-y-4 py-7 xl:py-5`}>
        <h2
          id="schools-strip-title"
          className="label col-span-4 sm:col-span-8 lg:col-span-12 xl:col-span-3"
        >
          <span className="xl:block">
            {names.length} {STRIP_COPY.schools}
          </span>{" "}
          <span className="xl:block">{STRIP_COPY.verified}</span>
        </h2>
        <p className="strip-names col-span-4 sm:col-span-8 lg:col-span-12 xl:col-span-9">
          {schoolList(names)}.
        </p>
      </div>
    </section>
  );
}
