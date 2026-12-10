<!-- README crafted with an animated SVG kit: pure SVG + CSS, no JavaScript, so it renders on GitHub. -->
<div align="center">

<a href="https://manupoonia78.github.io/#AdmitStory"><img src=".github/assets/banner.svg" width="100%" alt="AdmitStory: Learn to tell your story well. MBA essays, in your own voice."></a>

<br>

<a href="https://admitstories.com"><img src=".github/assets/btn-live.svg" height="48" alt="Visit admitstories.com"></a>
<a href="https://admitstories.com/how-it-works"><img src=".github/assets/btn-how.svg" height="48" alt="How it works"></a>
<a href="#-architecture"><img src=".github/assets/btn-arch.svg" height="48" alt="Architecture"></a>

<br><br>

<img src="https://img.shields.io/github/languages/top/manupoonia78/AdmitStory?style=flat-square&color=E8B86D&labelColor=0B1118" alt="Top language">
<img src="https://img.shields.io/github/last-commit/manupoonia78/AdmitStory?style=flat-square&color=E8B86D&labelColor=0B1118" alt="Last commit">
<img src="https://img.shields.io/github/stars/manupoonia78/AdmitStory?style=flat-square&color=E8B86D&labelColor=0B1118" alt="Stars">
<img src="https://img.shields.io/github/license/manupoonia78/AdmitStory?style=flat-square&color=E8B86D&labelColor=0B1118" alt="License">

</div>

<h3 align="center">Tell your story once. Out loud or in writing.<br>Leave with every essay, school by school, in your own voice.</h3>

<p align="center">
AdmitStories is MBA essay coaching for applicants to T15 and T25 business schools.<br>
Story Studio draws out the moments worth telling, every essay starts from <b>sentences the applicant actually said</b>,<br>
and every choice comes with its reasoning. No thousand-box forms. No invented facts.
</p>

<table align="center">
<tr>
<td align="center" width="33%">🎙️<br><b>You talk.</b><br><sub>By voice or by typing, one question at a time. Nothing is asked twice.</sub></td>
<td align="center" width="33%">🧭<br><b>You see why.</b><br><sub>Which story fits each school, and what makes it land. Every number sourced and dated.</sub></td>
<td align="center" width="33%">✍️<br><b>You tell it.</b><br><sub>Every essay keeps your words, marks them as yours, and shows each change as a diff.</sub></td>
</tr>
</table>

> [!NOTE]
> **Live at [admitstories.com](https://admitstories.com)**, covering Harvard, Stanford GSB, Wharton, MIT Sloan, Kellogg, HEC Paris, Tuck, Fuqua, Darden, Johnson, Anderson, Tepper, McCombs, Marshall, Foster and Owen for the 2026–27 cycle. See [how it works](https://admitstories.com/how-it-works) and [pricing](https://admitstories.com/pricing).

## 🧭 How it works

```mermaid
%%{init: {'theme':'base','themeVariables':{'primaryColor':'#0B1118','primaryTextColor':'#F0F6FC','primaryBorderColor':'#E8B86D','secondaryColor':'#111A24','tertiaryColor':'#0B1118','lineColor':'#F2A39A','textColor':'#8B949E','fontFamily':'ui-monospace,SFMono-Regular,Menlo,monospace','fontSize':'14px','clusterBkg':'#0B111800','clusterBorder':'#E8B86D','edgeLabelBackground':'#0B1118'}}}%%
flowchart LR
  A["🎙️ Story Studio<br/>voice or text interview"] --> B[("Story Bank<br/>+ Fact Sheet")]
  R["📄 Résumé"] --> B
  B --> C["🔍 Profile Read<br/>how admissions sees you"]
  C --> D["🎯 School Strategy<br/>what to lead with, where"]
  D --> E["🏫 School Kit<br/>essays · short answers · forms"]
  E --> F["🔁 Refine<br/>every change is a diff"]
  E --> G["📨 Recommender briefs"]
  E --> H["🎤 Interview Studio<br/>AI drills + voice mocks"]
  F --> E
```

**Principles baked into the code, not just the copy:**

- **Never invent a fact.** Anything the applicant hasn't said becomes a question, never a guess.
- **Show the reasoning.** Each essay explains why it opens where it does, with margin notes.
- **Never ghostwrite a recommendation.** The product writes _briefs_ for recommenders, not letters.
- **Source every school fact.** Each school-specific claim carries a source and a verified date.

## 🧱 Architecture

A **pnpm + Turborepo** monorepo: one Next.js app and ten focused packages.

```mermaid
%%{init: {'theme':'base','themeVariables':{'primaryColor':'#0B1118','primaryTextColor':'#F0F6FC','primaryBorderColor':'#E8B86D','secondaryColor':'#111A24','tertiaryColor':'#0B1118','lineColor':'#F2A39A','textColor':'#8B949E','fontFamily':'ui-monospace,SFMono-Regular,Menlo,monospace','fontSize':'14px','clusterBkg':'#0B111800','clusterBorder':'#E8B86D','edgeLabelBackground':'#0B1118'}}}%%
flowchart TB
  WEB["apps/web<br/>Next.js · marketing · app · admin · expert"]
  WEB --> AI["@admitstory/ai<br/>ai.run(task) · routing · budgets · evals"]
  WEB --> DB["@admitstory/db<br/>Postgres · migrations · content encryption"]
  WEB --> KB["@admitstory/kb<br/>school knowledge base · freshness"]
  WEB --> VOICE["@admitstory/voice<br/>speech-to-text · TTS · live rooms"]
  WEB --> PAY["@admitstory/payments"]
  WEB --> EM["@admitstory/emails"]
  WEB --> UI["@admitstory/ui"]
  AI --> SL["@admitstory/slots"]
  AI --> KB
  WEB --> SH["@admitstory/shared"]
  LINT["@admitstory/linters<br/>custom ESLint rules"] -.enforces.-> AI
```

<details open>
<summary><b>🤖 The AI layer</b>: one wrapper that routes, caches and meters every call</summary>
<br>

- Feature code never calls a model SDK directly. Everything goes through **`ai.run(taskName, input)`**.
- Model IDs live in exactly one file, [`packages/ai/src/routing.ts`](packages/ai/src/routing.ts), **enforced by a custom ESLint rule**.
- Every model output that feeds the UI is validated with a **Zod schema**.
- Token budgets, a cost ledger, escalation, replay and tracing are built in; **evals gate CI** (`eval:gate`).
- Retrieval over a sourced school knowledge base (`@admitstory/kb`) with embeddings.

</details>

<details>
<summary><b>🧰 Stack</b></summary>
<br>

| Concern           | Choice                                                                                |
| ----------------- | ------------------------------------------------------------------------------------- |
| App               | Next.js, React, TypeScript, Zod, Phosphor icons, Geist                                |
| Monorepo          | pnpm workspaces, Turborepo, Node ≥ 24                                                 |
| Auth              | better-auth with passkeys, Cloudflare Turnstile                                       |
| AI                | Claude via a single routed wrapper; Voyage embeddings; Langfuse tracing               |
| Voice             | Deepgram speech-to-text; Cartesia / ElevenLabs / OpenAI-compatible TTS; LiveKit rooms |
| Jobs · cache      | Inngest background jobs; Upstash Redis and rate limiting                              |
| Payments · email  | Dodo Payments; Resend with React email templates                                      |
| Docs in, docs out | `unpdf` and `mammoth` to read résumés; `docx` and `pdf-lib` to export                 |
| Observability     | Sentry, PostHog                                                                       |
| Privacy           | Application-level content encryption with rotating keys                               |

</details>

<details>
<summary><b>✅ Quality gates</b>: what every push runs</summary>
<br>

```
format:check → lint (0 warnings) → typecheck → unit tests → AI eval gate
→ routes audit → dependency audit → migrations → integration tests
→ build → Playwright e2e → Lighthouse
```

Accessibility (WCAG 2.2 AA), keyboard support, reduced motion and dark mode count as part of "done", not polish.

</details>

## 🚀 Run it locally

```bash
git clone https://github.com/manupoonia78/AdmitStory.git && cd AdmitStory
pnpm install
cp .env.example .env            # fill in what you need; see comments inside
pnpm db:local                   # local Postgres (PGlite) on :5433
pnpm db:migrate
pnpm dev
```

<details>
<summary><b>🧪 All commands</b></summary>
<br>

| Command                                                 | Does                                        |
| ------------------------------------------------------- | ------------------------------------------- |
| `pnpm dev`                                              | Run the web app                             |
| `pnpm build` / `pnpm typecheck` / `pnpm lint`           | Build, type-check, lint across the monorepo |
| `pnpm test` · `pnpm test:integration` · `pnpm test:e2e` | Unit, integration and Playwright suites     |
| `pnpm lighthouse`                                       | Performance and accessibility budget        |
| `pnpm launch:check`                                     | Pre-launch checklist                        |

</details>

<details>
<summary><b>📚 Docs</b></summary>
<br>

The full product and engineering spec is in [`AdmitStory_Build_Spec.md`](AdmitStory_Build_Spec.md), with build phases and decisions under [`docs/`](docs).

</details>

---

<p align="center"><sub>This repository has no open-source license. It is the source of a live product, shared for reading and learning.</sub></p>

---

<div align="center">

<a href="https://manupoonia78.github.io/"><img src=".github/assets/btn-portfolio.svg" height="48" alt="Interactive portfolio"></a>
<a href="https://github.com/manupoonia78"><img src=".github/assets/btn-more.svg" height="48" alt="More projects"></a>

<sub>Made by <a href="https://github.com/manupoonia78">Manu</a>. Explore every project in the <a href="https://manupoonia78.github.io/">interactive portfolio</a>.</sub>

</div>
