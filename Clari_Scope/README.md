# ClariScope

**The Evidence-First Living Project Brief**  
_"Every requirement has evidence. Every uncertainty has a question. Every change has a history. Every scope decision requires human approval."_

Live demo: https://clariscope-round2.vercel.app

ClariScope is a 100% client-side, deterministic fact-checker for client project requests. Instead of guessing missing details or silently turning vague adjectives into confident copy, every requirement links directly to the client's exact words (`[startOffset, endOffset)`) and requires explicit human approval before entering active scope.

## How to Run

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
```

## How to Run Tests & Lint

```bash
npm test
npm run lint
```

## The 4 Built-In Samples (Paste Step)

1. **Sample A · Golden Brief (`Website`)**:  
   `"We need a modern website quickly. It should have a contact form and a few pages. Add online payment. I'll send the logo."`  
   Produces 4 Confirmed (`website`, `contact form`, `online payment`, `logo from client`), 3 Unclear (`modern`, `quickly`, `a few pages`), 7 Missing, verdict `Not ready (5 blockers)`, `2 design/dev items still open`, Ask groups `5 / 2 / 0`.
2. **Sample B · Negation & Conditional (`Website`)**:  
   `"We need a portfolio site. I do not want user registration. Add online payment if we decide to sell products. Maybe a blog later."`
3. **Sample C · E-commerce Store (`E-commerce`)**:  
   `"We need an online store for 40 products, by 15 March, budget ₹50,000. I'll send the photos."`
4. **Sample D · Hedged & Ambiguous (`Website`)**:  
   `"Not sure about login. Want something clean and professional, around five pages, ASAP."`

## Known Limitations

- Deterministic regex and curated lexicons are used instead of an LLM: unusual phrasing may not be matched automatically and falls back safely to `Missing`.
- Missed phrases can be promoted manually via **"Add as requirement"** in the Evidence Lens (validated by the 5-layer shield before saving).
- Reply Merge, Conflict Resolution, Scope Lock, and the 25-case `/qa` + `/selfcheck` runner are reserved for **Round 3**.
