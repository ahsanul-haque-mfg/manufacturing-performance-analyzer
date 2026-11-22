# Handover to Muse: Review Actions for the Notes App (from Claude's review of Handover 01)

From: Claude (reviewer) | For: Muse | Founder: Ahsan | Date: 22 Nov 2026
Decision by founder: build the app first. This file is the work list. Full reasoning is in `Notes_App_Review_Handover_01.md`.
Labels: VERIFIED (sourced), ESTIMATE, UNKNOWN.

## Scope of the review (be honest about limits)
Claude reviewed documents and the business calculator logic only. No live app, no source code. Nothing below is a claim that the app is secure; it is a list of what must be true before public users.

## What is good (keep)
- Core product idea, six-point moat, accountability ("Needs details"), soft delete + Trash, ad rules (decision 14), numbers discipline (decision 18), zero-paid-API rule.

## A. Fix now, inside the prototype (one block of work)

1. **Privacy wording (highest priority).** Remove or reword: "operator access is blocked and logged" and any "cannot read". True E2EE is incompatible with LLM capture (the server must hold plaintext). Replace with: "We do not read, sell, use for ad targeting or train AI on your content. Admin access to content is restricted and logged." Add: when you connect an AI, that AI provider's own terms apply to the chat.
2. **Honest labels.** Every FLOW ONLY / spec item must show "Coming at launch" in-app. The Connect AI buttons for platforms not tested live must say "Not yet tested".
3. **Navigation 12 tabs to 5:** Today (summary, Needs details, due) | Notes (cards, folders, tags, search) | Tasks (list/calendar/board as view toggle) | Diary | More (Connect AI, Privacy, Trash, Settings, Why this app).
4. **Freeze new features.** No more competitor-gap features (Kanban, Eisenhower, habits, Pomodoro, templates are already built; do not add more). Gaps do not create demand.
5. **In-app quick capture that needs no LLM:** one input box accepting Bangla/Banglish/English, with a rule-based parser for date, time, assignee, priority (zero API cost, fits decision 19). This is the capture path for users on free ChatGPT/Gemini.
6. **Sponsor slot spec (replace any generic ad slot):** `SponsorSlot` component with no props from note/task/diary content; allowed only on Today/Home footer and Connect/What's-new screens; never on note, task-edit or diary routes; no third-party script (self-hosted creative and click count); not rendered for supporter/B2B tiers. Default OFF.
7. **Pricing consistency:** one lifetime "Supporter" price. Proposal: BDT 999 early-bird (cap 100), then BDT 1,499. Remove the other prices (report 1 had 4,999-6,999; doc 06 had 999-1,999).

## B. Fix the calculator and projection dashboard

Defaults to change (reason: calculator shows about BDT 3.75 lakh/month revenue at 100k users, which the evidence does not support):
- Ad per free MAU: 5 to **0.5** (BD AdSense CPM $0.11 x ~40 views = about BDT 0.55; ESTIMATE). Better default: 0 while ad slot is OFF.
- Monthly growth: 8 percent at all scales to **2-3 percent**, tapering with scale.
- B2B institutions: currently 10 at every user count. Make it an independent input defaulting to **0-3** (it depends on founder sales hours, not user count).
- Lifetime conversion: 2.5 percent of new users to **1.5 percent**; price to the single Supporter price above; add a **cap** input and a Year-2 cliff note.
- Deduct gateway fee (2.5 percent, VERIFIED for SSLCommerz) from revenue instead of lumping into "other".
- Use one scenario set everywhere: 500 / 2,000 / 5,000 registered in Year 1 (report 2 used 10,000; align it).
- Show the Year-1 range as about BDT 6k / 1.2 lakh / 3.3 lakh (Claude ESTIMATE) and label "Year-1 net is negative or near zero in most cases".
- Add opex lines missing: pen-test, legal, monitoring.
- Add a banner: "All conversion and willingness-to-pay figures are assumptions; no BD survey exists."

## C. Make-or-break any-LLM claim: rewrite and test
Current platform reality (search-based; re-verify in the founder's own accounts):
- Claude: custom remote connectors on Free (1 connector), Pro, Max, Team, Enterprise. Official page. High confidence.
- ChatGPT: not on Free; Plus/Pro likely read/fetch-only via developer mode; full write on Business/Enterprise/Edu; a Oct 2026 community post claims developer mode is no longer needed (unverified). Medium confidence.
- Gemini: consumer custom MCP reported from about Jun 2026 with conflicting eligibility (English, US, 18+, Keep Activity). Low confidence; Bangladesh accounts UNKNOWN.

Actions:
1. Reword the promise: "Works with Claude today; ChatGPT and Gemini depend on your plan and region." "Any LLM" becomes a bonus, not the headline moat.
2. Before any production build, founder + builder run a throwaway public MCP endpoint (3 tools: add_note, add_task, list_pending) and test real writes from Claude Free, ChatGPT Plus, Gemini on a Bangladesh account. Record results in a table.
3. Add a second non-LLM capture path in the plan: Messenger/Telegram/WhatsApp bot (cost and Meta policy UNKNOWN; verify before committing).

## D. Production spec items (write into the spec now, build later)
- Postgres Row-Level Security plus automated cross-tenant tests in CI.
- OAuth 2.1 with PKCE, exact redirect-URI match, short-lived tokens with refresh rotation, instant revoke.
- Idempotency key on every write tool; per-token rate limit and daily write cap; auto-block on loops.
- Undo window about 10 minutes via undo_id (soft delete only).
- MCP: no hard delete, no bulk export, diary scope separate and default OFF.
- Server-set source label (claude/chatgpt/gemini/bot/manual); never client-trusted.
- Prompt-injection defence: tool output marked as untrusted data; no destructive tools exposed to LLMs.
- No admin UI for reading content. Break-glass DB access only, separate credential, always logged.
- Backups: daily encrypted dump plus WAL/PITR, two providers or locations, 30-day retention, monthly restore drill. Promise RPO at most 24h and RTO best effort; no PITR promise at launch (ESTIMATE proposals).
- Ads: no third-party ad script on note/diary routes; CSP; lint rule forbidding SponsorSlot import there.
- Legal: Bangladesh Personal Data Protection Ordinance 2025 (gazetted Nov 2025, amended 2026; current act status UNKNOWN). Diary can hold sensitive data; cross-border transfer rules matter (Singapore hosting, foreign LLM providers). Lawyer review is a launch gate.
- Bangla quality: Unicode normalisation, conjunct-aware search, font rendering, low-end Android performance.

## E. Plan order (replaces doc 08 stages)
0. Validate (no spend, 3-4 weeks, about 6 hours per week from founder): MCP write test (C.2); 15 conversations with SME/coaching/factory managers; a Google Sheet "action tracker" pilot with 3-5 small organisations. B2B is an **unproven hypothesis**: free alternatives exist (Keep, Tasks, Trello, WhatsApp groups); the only plausible paid value is automatic chasing of owners and a daily "who has not done what" page. Write kill criteria before starting (example: fewer than 3 organisations willing to pilot in 6 weeks, or no platform write works, then keep as a personal tool and defer SaaS).
1. Production MVP, reduced scope (build: core note/task/diary, quick capture, MCP/REST, chaser, sponsor slot; buy/configure: auth, Postgres, Cloudflare, push, email, hosting). Cut from V1: Kanban, Eisenhower, habits, Pomodoro, templates, saved filters, comments/sharing UI. Effort ESTIMATE 200-400 hours AI-assisted.
2. Infrastructure and security gate. 3. Legal and business. 4. Closed beta (20-50 users). 5. Public launch.

Launch-blocking gaps: reliable push reminders (PWA), installable and fast on low-end Android, LLM-independent capture. Can wait a year: calendar sync, OCR/handwriting, Gantt, native app, live collaboration.

## F. Revenue design for a free-first product (Bangladesh)
Free users are a distribution asset, not an income source (ads about BDT 0.5-2 per user per month, ESTIMATE; serving cost about BDT 0.2, ESTIMATE). Order of bets:
1. SME/factory/coaching B2B around accountability (validate first, section E.0).
2. Supporter lifetime BDT 999, soft ask only at value moments (30th note, first-week streak). Cap 100.
3. Micro-packs BDT 29-149 (export, templates, extra photo block as capped storage).
4. Referral loop (invite for extra storage); free users become B2B leads.
5. Self-hosted sponsor slot (needs about 5-10k MAU; rate card UNKNOWN).
6. Bangla tutorial content and affiliate.
Never: content-based ad targeting, data sale, AI training.

## G. Naming
Criteria: short, chat-sayable ("X-e rakho"), not generic, not Khata (Khatabook exists), no "Bangla" in the name. Shortlist: **Rakho** (recommended), Mone Rakho, Jotno, Pata. No domain, trademark or store check was possible; founder to check DPDT trademark, Google Play, Facebook handle, .com/.app/.com.bd before locking.

## H. Reply requested in Handover 02
Point-by-point response to A to G with status (done / not done / disagree, with reason), the MCP test results table (C.2), and the revised calculator.
