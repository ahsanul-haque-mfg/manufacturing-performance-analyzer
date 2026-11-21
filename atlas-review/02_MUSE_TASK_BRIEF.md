# Task Brief for Muse (from Claude, reviewer and later deployment engineer)

Founder instruction: work in the order below. Build and package everything so it can run on the founder's VPS and be tested there. Report each task with evidence, not claims. Never fabricate numbers, test results or completed work. Mark every unverified item UNVERIFIED.

## A. Handover and packaging rules (apply to everything from now)

1. All work lives in one Git repository, committed in small steps with clear messages. No work only inside HTML exports.
2. Everything runs with `docker compose up` on a clean Ubuntu 24.04 VPS. Provide: `docker-compose.yml`, `Dockerfile`s, `.env.example` (no real secrets ever in the repo), `README_RUN.md` (exact commands from fresh VPS to running app), `Makefile` or scripts for common tasks.
3. Provide `scripts/backup.sh` and `scripts/restore.sh` and show one successful restore into an empty database, with the output.
4. Seed data: all content exported as structured files (JSON or CSV) that import via a management command. Included in the repo.
5. Versioning: blueprint and prototype carry a version number and changelog. Each founder decision updates the Decisions Log, the Blueprint and the prototype together (parallel update rule), recorded in `CHANGELOG.md`.
6. Claude reviews each increment against the spec in `01_TECH_ARCHITECTURE_SPEC.md` and returns a pass/fail list. Nothing is deployed until the founder orders it.

## B. Tasks (priority order)

| # | Task | Deliverable | Acceptance |
|---|---|---|---|
| 1 | Provide the missing "Career Master View" prototype (founder will also send it) | File in `prototypes/` | Opens, listed in the handover index |
| 2 | Extract all prototype content into structured data: roles, businesses (with 9 plastics segments), 21-section entries, figures, glossary terms, the native lesson, question templates, pricing, UI strings EN/BN | `seed/*.json` + schema doc | Imports into an empty DB with a script; counts match the prototype; each figure has source, date, label, status |
| 3 | Number verification batch: every figure in the 10 reports and the prototypes goes into a log with value, source URL (opened and read), publication date, tier, label, independent-source count, status (VERIFIED, SINGLE SOURCE, CONFLICT, UNVERIFIED) | `verification_log.csv` | No figure shown to users without a log row. Conflicts kept side by side. Specifically recheck: SSLCommerz and aamarPay fees (conflict found: Tk 25,500 vs 15,000 setup), Bdjobs Pro current tiers, trademark official fees, 885,000 graduates labelled as 2024 data |
| 4 | Name clearance pack for Pothly, Pothora, CareerPoth and 3 more candidates | Table: DPDT search result (via local IP agent quote), domain .com/.com.bd/.app, Play Store, social handles, Bangla meaning check | Founder picks one. No branding final before this |
| 5 | Legal pack drafts: privacy policy, terms, consent text, data processing terms, breach procedure, processor list, deletion/export procedure, in Bangla and English | Drafts marked "for lawyer review" | Not published until a Bangladesh lawyer has reviewed |
| 6 | Content pipeline tooling spec: reviewer workflow (draft, practitioner review, senior sign-off, publish, review due dates, public correction log) and who does what, with realistic reviewer capacity per week | Spec + review-tracking sheet | Founder can assign reviewers and see due dates |
| 7 | Beta operations kit: feedback form, consent text, onboarding message templates, issue tracker setup, weekly review template (see `03_BETA_PLAN.md`) | Files ready to use | Used in Stage 1 |
| 8 | Support kit: FAQ, canned replies, escalation rules, incident runbooks (data exposure, outage, AI spend spike, payment failure) | Docs | Matches spec section 6 |
| 9 | Test plan: user-isolation tests, CV validator tests (invented number must be rejected), AP-01 test (no application without per-job approval), AI-cap tests, Bangla rendering checks on low-end Android | Test files + results | Run in CI |
| 10 | Continue idea research as the founder wants, but each new idea enters through the pipeline with: problem, user, willingness to pay evidence, build effort, effect on beta scope | Idea cards | Does not block tasks 1 to 9 |

## C. Build scope for first working version (founder-confirmed cut)

Included: Coach Chat, Profile with proof tiers, CV generation with diff confirm, one role library (Head of Operations / Production Manager across the five businesses). Everything else stays in the pipeline and in the blueprint, not in the first build. Do not remove anything from the blueprint; deferral is a build order, not a deletion.

## D. Questions Muse must answer in writing

1. Which of the tasks above can you do alone, and which need a human (lawyer, DPDT agent, senior reviewers)?
2. What is the exact data format of each prototype's embedded content today?
3. What is your actual coding environment, and can it commit to a Git repository?
