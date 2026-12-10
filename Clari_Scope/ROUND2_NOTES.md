# ClariScope — Round 2 Notes

## (a) Completed Features List

- **Pure TypeScript Evidence Engine (`/src/engine`)**:
  - `extract.ts`: Feature lexicon, normalized page/screen counts (`1–20`, digits & words), explicit deadlines & vague event deadlines (`before Diwali` -> `Unclear`), multi-currency budgets (`$`, `₹`, `Rs`, `k budget`), client assets (`I'll send the logo`), `assertSubstring`, and `dedupeOverlaps` (longest span wins).
  - `context.ts`: Clause-scoped negation (`Explicitly Rejected`), conditional (`Conditional`), hedging (`Unclear`), `"no more than N pages"` constraint preservation, and double-negative manual review fallback.
  - `ambiguity.ts`: Curated vague terms (`modern`, `quickly/asap/soon`, `a few pages`, `simple`, `clean`, `professional`, etc.) with 2–3 concrete candidate meanings.
  - `templates.ts` & `gaps.ts`: Typed data templates for `Website`, `E-commerce`, `Mobile App`, and `UI/UX` with dependency rules (`online payment -> payment gateway`, `login -> auth method`, `content/copy/photos -> content ownership`).
  - `questions.ts`: Topic-deduplicated clarification questions grouped by `Blocks Quote`, `Blocks Design/Dev`, and `Nice to Know`, with "Why this matters" and one-click "Copy as client message".
  - `readiness.ts`: Exact status counts, plain blocker verdict (`Not ready (N blockers)` / `Ready`), open design/dev count — zero misleading percentages.
  - `shield.ts`: 5-layer Evidence Integrity Shield (exact substring, typed category, provenance, conservative fallback, human approval gate).
  - `export.ts`: 5-section Markdown brief and JSON state export.
- **Workspace UI (`/src/ui` & `/src/routes`)**:
  - **Step 1 (Paste)**: 4 sample buttons, project type selector, 20,000-char counter, plain-text input, local-only privacy indicator.
  - **Step 2 (Check)**: Integrity summary across layers 1–4 and status breakdown.
  - **Step 3 (Review)**:
    - Readiness panel with blocker links and calculation popover.
    - **Evidence Lens**: Sticky original text with slice-based highlights, bidirectional click/Enter jump, **"Add as requirement"** text selection tool (shield-validated), and scope filter tabs (`All`, `In scope`, `Pending`, `Excluded`).
    - **Human Approval Gate** on every card: `Approve`, `Reject`, `Edit`, `Clarify`, `Pending` (blocks approving `Missing` items until a concrete value is entered).
    - **Ambiguity Radar**: Radio candidate meanings + custom input, `"Needs your approval"` chip, `"The client decides, not the tool."`
    - **Living Brief**: 5 sections (`Confirmed Scope` approved-only, `Pending Decisions`, `Explicit Exclusions`, `Conditional Items`, `Open Questions`), inline edit, click-to-jump quotes.
    - **Timeline**: Read-only chronological audit log from `appendHistory()`.
  - **Step 4 (Ask)**: Grouped questions with per-question copy and `"Copy as client message"`.
  - **Step 5 (Merge)**: Visibly labeled **Round 3**.
  - **Step 6 (Export & Privacy)**: Markdown & JSON export, JSON backup import with schema validation, and confirmed "Clear all data".
  - **Routes**: `/about`, `/debug` (raw JSON + Golden Sample checks + 11 sentence checks), `/qa` (Round 3 placeholder), `/selfcheck` (Round 3 placeholder).

## (b) Technology & Implementation Details

- **Stack**: React 19, TypeScript, Tailwind CSS v4, TanStack Router (configured with `createHashHistory()` in the browser for static hosting), Vite, Vitest, ESLint, Prettier.
- **State & Persistence**: React Context + `useReducer` (`src/store/index.tsx`), autosaved to `localStorage` under `clariscope.v1` with `safeLoad()` shape validation and recovery banner (`src/store/storage.ts`).
- **Security & Privacy**: 100% client-side, zero external APIs, zero network requests, zero `innerHTML` / `dangerouslySetInnerHTML` in app code, plain-text source handling.

## (c) Changes Made to the Original Plan

1. **Roadmap re-mapped to hackathon rounds**: Core extraction, context, ambiguity, templates, gaps, questions, readiness, shield, Human Approval Gate, Living Brief, Timeline, and Export are delivered in Round 2; Reply Merge, Scope Lock, and 25-case QA/Self-Check are scoped to Round 3.
2. **Blocker defined precisely**: A blocker is an unresolved `Missing` or `Unclear` item whose template field is `blocks_quote` (deduplicated by topic), plus open `Conflict Detected` items.
3. **Shield wording tightened**: Layer 5 explicitly separates provenance (`Confirmed` = client stated it) from scope acceptance (`approved` = human put it in scope).
4. **User selects project type**: Explicit selector (`Website`, `E-commerce`, `Mobile App`, `UI/UX`) rather than guessing template domain.
5. **Offsets tied to source versions**: Every `startOffset` and `endOffset` references a specific `SourceText.version` resolved via `getSourceText(state, version)`.
6. **Fresh build with a pure TS engine**: `/src/engine` has zero UI imports and is 100% deterministic and unit-tested.

## (d) Known Limitations

- Deterministic regex patterns can miss unusual phrasing, falling back safely to `Missing` (mitigated by manual phrase selection in Evidence Lens).
- Multi-reply merging and contradiction resolution across follow-up emails are not yet active (planned for Round 3).

## (e) Three Round 3 Improvements

1. **Reply Merge with Conflict Resolution**: Side-by-side resolution for contradictory follow-ups (e.g., `5 vs 7 pages`) with Keep Earlier / Replace with New options logged to `decisionLog`.
2. **Scope Lock + Scope Change Detector + Before/After View + Client Approval Report**: Baseline locking of approved scope, automatic detection of additions/removals/modifications in new replies, and a clean client-facing approval report.
3. **25-Case QA Suite + `/selfcheck` + Contradiction & Duplicate Detectors**: Interactive 25-case validation runner across 12 categories, live `/selfcheck` diagnostics, and automated duplicate/contradiction detectors.
