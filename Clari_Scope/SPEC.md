SPEC
Project: ClariScope, The Evidence-First Living Project Brief.
Tagline: "Every requirement has evidence. Every uncertainty has a question. Every change has a history. Every scope decision requires human approval."
Header: logo, name, tagline, shield badge "Evidence first". Footer: "ClariScope · Solo entry by Akash Maity".
Purpose: a fact-checker for client requests, not a copywriter. Every item links to the client's exact words. Nothing is guessed.

Tech: React + TypeScript + Tailwind, HashRouter, 100% client-side, no backend, no external APIs, no network requests, no LLM. /src/engine is pure TypeScript with zero UI imports; every tag has a ruleId. State = React context + useReducer, autosaved to localStorage "clariscope.v1" with safe load (try/catch, shape check, empty fallback, recovery message). Never innerHTML or dangerouslySetInnerHTML. Pasted text is plain text. No horizontal scroll at 360px. Visible keyboard focus. Empty states everywhere.

Core rule: "No verbatim quote, no Confirmed status." Confirmed = explicitly stated by the client, not agreed. A matching quote proves provenance, not scope acceptance.

6 states (color tokens in index.css; StatusBadge = icon + text): Confirmed, Unclear, Missing, Conditional, Explicitly Rejected, Conflict Detected.

Schema (src/types.ts):
Item { id, category, status, quote, startOffset, endOffset, source{type: initial|reply|manual, version}, approvalState (pending|approved|rejected|clarification), label, value, ruleId, reason, proposedResolution?, history[] }
HistoryEntry { previousValue, newValue, quote, sourceVersion, timestamp, approvalState, actor, action, reason }
SourceText { version, kind, text, createdAt }
ProjectState { projectType, sourceTexts[], items[], replies[], decisionLog[], baselines[] }
appendHistory() is append-only and used for every change. Offsets refer to the item's source version text. Use getSourceText(state, version) everywhere.

Engine modules:

- extract: features (website, web app, contact form, online payment, payment, login, sign up, user registration, blog, gallery, search, newsletter, chat, dashboard, admin panel, booking, cart, checkout, portfolio, testimonials, map, multilingual, seo, analytics); pages count (digits and one–twenty, normalized: "five pages", "7 pages", "5-page"); deadline (explicit dates/durations; vague like "before Diwali" = Unclear); budget ($500, ₹20,000, Rs 5000, 5k budget); client assets ("I'll send the logo" = asset, label "logo from client"); assertSubstring; dedupeOverlaps (longest span wins, "online payment" beats "payment").
- context: negation (don't want, do not want, no need for, without, not required, skip, exclude, never, don't need, no <feature>) = Explicitly Rejected, quote covers trigger + feature; conditional (if, maybe, might, possibly, later, depending on, once we, optional) = Conditional; hedging (not sure about, unsure, thinking about) = Unclear; "no more than 5 pages" stays a Confirmed pages constraint; double negatives = Unclear "needs manual review". Store ruleId + reason.
- ambiguity: vague terms (modern, quickly/asap/soon, a few pages, simple, clean, professional, user-friendly, fast, secure, responsive, attractive, minimal, premium, small, big), each with 2–3 concrete candidate meanings, never auto-resolved. modern = ["Minimal flat layout with generous whitespace","Bold gradients and animations","Match a reference site you provide"].
- templates: typed DATA config (rules are data, not branches) for Website, E-commerce, Mobile App, UI/UX. Each field: category, blockLevel, questionTemplate, whyItMatters, dependency rules (online payment -> payment gateway; login -> auth method).
  Website: pages, deadline, budget, payment_gateway (only if payment/checkout detected), definition_of_done = blocks_quote; design reference, hosting = blocks_design_dev; content ownership = nice_to_know (only if text mentions content/copy/photos).
  E-commerce: product count, categories, payment gateway, shipping, tax, inventory, returns, hosting, deadline, budget, design reference.
  Mobile App: platforms, screens, backend/API, auth method, push notifications, store accounts, deadline, budget.
  UI/UX: screens, deliverable format, design reference, revisions, deadline, budget.
- gaps: Missing only if no Confirmed or Unclear item covers the field. Quote null, offsets null, value "To be confirmed". Never invent values.
- questions: from Unclear + Missing, DEDUPED BY TOPIC ("a few pages" + Missing pages = ONE; "quickly" + Missing deadline = ONE). Unclear questions carry candidate meanings. Groups: Blocks Quote / Blocks Design/Dev / Nice to Know, each with "why it matters".
- readiness: counts per status, "Not ready (N blockers)" or "Ready", blocker names, "N design/dev items still open". NEVER a percentage. Blocker = Missing or Unclear item whose template field is blocks_quote.
- shield: 5 layers returning {ok, failedLayer, reason}: (1) exact substring at offsets, (2) typed category valid for template, (3) provenance recorded, (4) conservative fallback (negation/conditional/ambiguity never Confirmed), (5) human approval gate. Failures demoted to Unclear and logged via appendHistory.
- pipeline: runCheck(text, projectType) = extract -> context -> ambiguity -> gaps -> shield, producing items[] with "extracted" history entries.

GOLDEN SAMPLE (must always pass):
"We need a modern website quickly. It should have a contact form and a few pages. Add online payment. I'll send the logo."
= 4 Confirmed (website, contact form, online payment, logo from client) / 3 Unclear (modern, quickly, a few pages) / 7 Missing. "Not ready (5 blockers)". "2 design/dev items still open". Ask groups 5 / 2 / 0.
