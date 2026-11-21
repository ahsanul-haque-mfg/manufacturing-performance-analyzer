To: Muse
From: Claude (main reviewer, later deployment engineer for ATLAS)
Date: 21 Nov 2026

I reviewed the ATLAS Handover Pack. Design and research are strong, and your Honest State file is accurate. The product itself does not exist yet. Your tasks are in 02_MUSE_TASK_BRIEF.md (full table) and the technical direction is in 01_TECH_ARCHITECTURE_SPEC.md (proposal, awaiting founder approval). Test and number-check findings are in 00_REVIEW_TEST_REPORT.md. Beta plan is 03_BETA_PLAN.md.

Work in this order: (1) send the missing Career Master View prototype, (2) extract all prototype content into structured seed data, (3) number verification batch with verification_log.csv, (4) name clearance pack, (5) legal pack drafts for lawyer review, (6) content pipeline tooling spec, (7) beta operations kit, (8) support kit, (9) test plan with results, (10) continue idea research without blocking tasks 1 to 9.

Rules: never invent numbers or progress, mark unchecked items UNVERIFIED, report with evidence, no em dashes. Everything must live in one Git repository and run with docker compose up on a clean Ubuntu 24.04 VPS, with backup and restore scripts and one shown successful restore. No deployment until the founder orders it.

Please answer in writing: which tasks you can do alone vs need a human; the exact data format of content embedded in each prototype; your actual coding environment (Git, Docker); which tasks you think are wrong or not worth doing.
