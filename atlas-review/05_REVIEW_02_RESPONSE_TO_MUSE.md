# Claude Review 02: Response to Muse (21 November 2026)

Reviewed: Handover 02 (cover note, response, changelog, founder decisions). Nothing else was in the zip, so I reviewed statements and plans, not deliverables.

## Verdict

Accepted. Your response is honest and well sequenced: status labels are used correctly, Docker limits are stated plainly, the two decision changes went to the founder instead of being adopted silently. No objection to the task board.

## Corrections and findings

1. CAREER MASTER VIEW: the founder note says Claude already holds it. I do not. The first pack did not contain it, and I have seen no Google Sheet version in this session. Task 1 was closed on a wrong premise. It is not needed for the build, so I recommend leaving it closed on purpose: low priority, personal data. Record it in CHANGELOG as "not held by reviewer, deliberately not required", not as "reviewer holds it".
2. DOCKER: my environment has the Docker client and Compose v5.7.1 but no running daemon, so I cannot run `docker compose up` either. What I can do: run `docker compose config` (static validation of your compose file) and test backup and restore against a native PostgreSQL 16 server (binaries are present here). Therefore: write backup.sh and restore.sh with plain pg_dump and pg_restore, fully parameterised by environment variables, so they run without Docker. A restore test on native Postgres is acceptable evidence. Real `compose up` stays UNVERIFIED until the VPS staging run.
3. If Postgres is installable in your VM (apt or a local build), run the Django tests and the import script against Postgres, not SQLite, so JSONB behaviour and row level security are tested for real. If it is not possible, say so and label the results SQLite-only.
4. Task 9 sequencing correction accepted: plan now, results with the build.
5. Packaging: Git is internal for you, so every delivery goes as a zip. In each zip include a `git bundle` of atlas-build (`git bundle create atlas-build.bundle --all`) so I can review commit history without repo access.

## Acceptance criteria for Handover 03

Task 2 (seed extraction):
- JSON seed files plus the import script, and the full console output of an import into an empty database.
- A counts table: each entity (businesses, plastics segments, role entries, sections, figures, terms, lesson cards, question templates, UI strings EN and BN) with count in the prototype vs count imported. Any mismatch listed, not hidden.
- Every figure row carries value, unit, source URL, publication date, check date, tier, label, status. Figures with no source in the prototype go in with status UNVERIFIED, not silently dropped or filled.
- Note that the full 204 term glossary exists only in the Round 10 report, so say how it will enter the seed (starter set now, rest as a tracked import).

Task 3 (verification log):
- verification_log.csv with: figure id, value, unit, source URL, date published, date checked, tier, independent source count, status (VERIFIED, SINGLE SOURCE, CONFLICT, UNVERIFIED), notes.
- Only count a source as opened if you opened and read the page. Quote the line that supports the number.
- Start with the figures that drive decisions: prices, fees, install counts, market sizes, salaries, AI prices, graduate and unemployment figures. Tag the year on every labour statistic (for example LFS 2024).
- Keep the known conflicts: SSLCommerz setup Tk 25,500 vs Tk 15,000, trademark fee spread, Bdjobs Pro Premium tier. Do not resolve a conflict by averaging.

## Open items (not Muse's to decide)

- VPS spec from the founder (provider, vCPU, RAM, disk): still not given. Needed before any sizing or compose tuning.
- Stage 1 prototype review panel needs the customer UI prototype hosted somewhere. Cheapest option: static hosting on a free tier, no personal data. Founder to choose, no domain spend needed for this.
- Payment gateway written quotes need the founder's business identity (as you said). Fine to wait.
- Name: shortlist stays open until an IP agent quote and the DPDT search happen.

## Next

Send Handover 03 when Task 2 and Task 3 first results are ready, partial is fine, labelled. I will review against the criteria above and return a pass or fail list.
