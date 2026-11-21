# ATLAS Technical Architecture Spec v0.1 (proposal, for founder approval)

Principle: use existing capability, configure, integrate; build custom only where the moat is. Solo founder plus AI. Quality of UI is not reduced; savings come from infrastructure choices.

## 1. Stack (proposal)

| Layer | Choice | Why |
|---|---|---|
| Backend | Django 5 + Django REST Framework, one modular monolith | Built-in admin gives the "no-code content editing, draft/review/publish" requirement almost free. Mature auth, migrations, ORM |
| Database | PostgreSQL 16, one instance | Single source of truth, JSONB for flexible claim values, row level security option |
| Background jobs | Postgres-backed queue (django-q2 or Procrastinate) | No Redis to run at beta. Add Redis only when measured need appears |
| Cache | Django cache on local memory or DB at beta; HTTP caching + Cloudflare free for role library and static | Library content is read-mostly |
| Frontend | React + Vite + TypeScript PWA, design tokens taken from prototype | Prototype screens are the visual spec. Same codebase later wraps to Android via Capacitor (Play-signed only) |
| Reverse proxy and TLS | Caddy (automatic HTTPS) | One file config |
| Packaging | Docker Compose: caddy, web, worker, postgres | Reproducible on any VPS |
| Files (evidence, CV PDFs) | Private object storage (Cloudflare R2 or Backblaze B2, S3 API) with signed URLs; local volume at alpha | Keeps VPS disk and backups small |
| Email | Transactional provider with free tier | Verify limits at selection |
| OTP/SMS | Google sign-in first at beta; BD SMS gateway for OTP at public launch | SMS cost bites before compute (Round 6 finding) |
| Monitoring | Uptime Kuma (self-host), GlitchTip or Sentry free tier, healthchecks.io for backup heartbeat | All free or near free |

Alternative considered: Next.js + Prisma. Faster UI but needs a custom admin panel, which costs weeks. Django wins on the admin requirement alone.

## 2. Data model (the expensive-to-change part, decide now)

- `user` (id uuid, locale, created, deletion_requested_at). `org_id` nullable from day one for B2B2C later.
- `claim` (append-only): id, user_id, field_key, value jsonb, proof_tier enum(self_declared, document_supported, verified), evidence_id nullable, locked bool (numbers, certificates, dates), source enum(chat, cv_upload, form, voice, import), supersedes_id, created_at. Current profile = latest non-superseded claim per field_key. Nothing is overwritten.
- `evidence` (id, user_id, file_ref, sha256, mime, size, scan_status, retention_until).
- `cv_version`: id, user_id, snapshot_of_claim_ids[], template, bullets[{text, source_claim_id}], diff_confirmed_at, export_blocked_reason. A CV bullet without a source_claim_id cannot be saved. Export requires diff_confirmed_at.
- Content: `business` (taxonomy with parent, e.g. plastics segment), `role`, `role_business_entry` (21 sections), `section_version` (status draft/review/signed_off/published, reviewer ids, confidence, last_reviewed, review_due), `figure` (value, unit, basis, reference_period, source_url, source_tier 1 to 5, published_on, checked_on, status, review_by, superseded_by, label MEASURED/ESTIMATE/CLAIM). Conflicting figures stay as separate rows shown side by side.
- `term` (glossary), `lesson` + `lesson_card`, `question_template` with parameter ranges (randomised numbers/names generated at runtime), `assessment_attempt`, `skill_gap`.
- Bilingual: every learner-facing text field stored as `{en, bn}` with `bn_status` (machine_draft, reviewed). UI strings in separate catalog. Dates, numbers, currency formatting via locale layer.
- `ai_call_log`: user_id, provider, model, purpose, tokens_in/out, cost_estimate, latency, no raw prompt text for psychometric/CV purposes (store hashes and token counts only).
- `consent_log`, `deletion_request`, `audit_log` (admin actions, content publishes).

## 3. AI abstraction and cost control

- One `LLMClient` interface, two providers behind it (paid tier only for real user data), per-purpose model routing (cheap model for chat and extraction, stronger for CV bullets).
- Controls in order: per-user daily and monthly caps, global daily cap, degrade at 80 percent, pause free tier at 100 percent, paid pool protected, alert to founder by Telegram.
- CV generation: LLM may only rephrase facts passed in as claim records; output is JSON validated against schema; a validator rejects any number, date or entity not present in the input claims; diff view mandatory.
- Prompt registry in repo, versioned, with a small regression test set (golden inputs).
- Prompt injection: uploaded CV/doc text is untrusted data, never instructions; tool outputs never executed.
- Real per-user AI cost is unknown today; measure in alpha, then set caps. No cost figure should be quoted until measured.

## 4. Security and privacy baseline (build to GDPR-style standard)

- TLS everywhere, HSTS, secure cookies, CSRF, rate limits on auth and AI endpoints.
- Tenant isolation: every query filtered by user_id in the ORM manager; Postgres RLS added as second layer; automated test that user A cannot read user B for every endpoint.
- Encryption: provider disk encryption plus application-level encryption for psychometric results and evidence files; keys outside the repo and outside the database.
- Psychometric data: never in any employer-facing code path; enforced by separate table and no export API.
- Retention and deletion: user-initiated delete removes claims, evidence, CV versions within 30 days (target, confirm with lawyer), backups age out on schedule; export-my-data endpoint.
- Processor list maintained in repo (AI provider, storage, email, SMS, hosting, analytics) and shown on the privacy page.
- Minors excluded: date-of-birth or age gate at signup.
- Logging: no CV text, no phone numbers in application logs.
- Legal items to complete before first real user (needs a Bangladesh lawyer, I cannot confirm current law): legal entity, privacy policy and terms in Bangla and English, data processing terms with AI/storage providers, consent text, breach procedure. Bangladesh data protection was ordinance-stage per the pack; the lawyer must confirm the current status.

## 5. Backup and restore (minimum that protects users' results)

- Database: nightly `pg_dump` (custom format) plus continuous WAL archiving once users exceed alpha. RPO: 24 h at alpha, 1 h at public launch. RTO target: 4 h.
- Files: object storage versioning on, plus weekly copy to a second provider/bucket.
- Backups encrypted (restic or age), stored off the VPS in a different provider account. Retention: 7 daily, 4 weekly, 6 monthly.
- Heartbeat to healthchecks.io after every backup; missing ping alerts the founder.
- Restore drill: monthly, on a scratch VPS, script `restore.sh` documented and timed. A backup never restored is not a backup.
- What must survive: users, claims, evidence, CV versions, assessment results, consent log. Content is also in the repo seed files.

## 6. Monitoring, incident response, support

- Alerts: uptime (web, API, login), 5xx rate, queue depth, disk above 80 percent, backup heartbeat, AI spend at 50/80/100 percent, failed payment webhooks.
- Severity: S1 data exposure or total outage (act at once, notify affected users, follow breach procedure), S2 major feature down, S3 degraded, S4 cosmetic. One-page runbook per S1/S2 scenario: restore from backup, rotate keys, disable AI, maintenance page.
- Support: single support inbox and Telegram channel, daily check, 24 h first response at beta, templated answers, issues logged in a tracker with version tag. AI drafts replies, human sends anything touching money, data or complaints.
- Public correction log for content errors (already in decisions).

## 7. Surge plan, in order of what breaks first

1. AI provider rate limits and cost: global cap, queue, graceful degrade message. Cheapest fix: already designed, implement early.
2. SMS OTP cost and rate limits: Google sign-in as default, OTP throttling, cap per number.
3. CV/PDF rendering CPU on the single VPS: queue with concurrency limit, pre-render templates.
4. Postgres connections: PgBouncer when needed.
5. Static and library reads: Cloudflare cache in front.
Load test before any publicity wave (already a launch gate). Vertical VPS upgrade is the first scaling step; a second web container before any microservice talk.

## 8. Cost sketch (ESTIMATE, every line needs a quote before relying on it)

Lines: AI API usage, object storage and backup, transactional email, SMS OTP (later), monitoring (free tiers), domain, Cloudflare (free), payment gateway fees (percentage of revenue). No total is stated because per-user AI cost is unmeasured. Hard ceiling remains USD 50 per month incremental; founder has said it can rise if ROI supports it. Decision rule: raise only against measured cost per active paying user.

## 9. Release process

Git repo with main and staging branches, CI running tests (including the isolation tests and CV validator tests) on every push, staging VPS or second Compose stack, manual approval to production, migration backward compatible, rollback by previous image tag, database snapshot before migration. Content ships through admin publish, not through releases.

## 10. App and PWA plan

PWA first (service worker for offline reading of lessons, install prompt). Android via Capacitor wrapper later, same API and design system. Signing: Play App Signing enabled, upload key held offline by founder with a second encrypted copy; only the Play-signed universal APK may ever be distributed outside the store. Size target 25 MB. Staged rollout 5, 20, 50, 100 percent.

## 11. Open technical decisions for founder

VPS spec and provider, final stack approval (section 1), object storage provider, email provider, SMS gateway, payment gateway quotes (SSLCommerz, aamarPay), Bangla font subset strategy, analytics tool (privacy-respecting, cookieless preferred).
