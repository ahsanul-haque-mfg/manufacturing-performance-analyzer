# Claude Review 03: Task 2 (Handover 03)

Date: 21 November 2026. Method: I re-ran scripts/import_check.py on the delivered seed files and cross-checked content against the original prototype and research reports myself.

## Verdict: Task 2 ACCEPTED WITH FIXES (data fixes below, then closed)

## What I confirmed independently
- import_check.py runs and passes; counts match your report (5 businesses, 9 segments, 10 role entries, 136 figures, 256 terms, 19 question templates, 338 en and 338 bn UI strings).
- UI strings: 25 of 25 random English and 25 of 25 Bangla strings appear verbatim in the prototype.
- Figures: 30 of 30 randomly sampled values trace to the prototype or the reports. No sign of invented values.
- Extraction was programmatic, as claimed. Good method.

## Problems found (fix before Task 2 is closed)

1. check_date is 2026-11-21 on all 136 figures, but 93 of them have no source at all and no check took place. A check date on an unchecked figure is a false statement. Set check_date to null until Task 3 actually opens the source.
2. Status is overstated. 84 figures are SINGLE_SOURCE and 9 are CONFLICT while flagged needs_source=true (no source). A figure with no source is UNVERIFIED. Rule: SINGLE_SOURCE requires a source URL that was opened and read.
3. independent_sources = 1 on all 136, including the 93 with no source. Must be 0 or null where no source exists.
4. source_tier is null on 54 figures. Fine as UNVERIFIED, but the importer should list them as a to-do count.
5. Pricing copy: the Student plan lists "Role explorer for 20 roles", but only 5 roles exist and only 2 have entries. Product copy must match what is built. Mark as PLANNED or change the number before any public use.
6. import_check.py validates JSON structure only. It is not an import into an empty database, which was the acceptance criterion. Accepted for now since no schema exists yet. Required at build time: Django models plus a management command `import_seed`, and a console log of a clean import into an empty PostgreSQL database with a counts table.
7. Add three fields to the schema before models are written: the source quote (the line that supports the number), who verified it, and a review_by date. They are in the Numbers Standard (Round 10) but not in figures.json.
8. Handover packaging: no git bundle in the zip (requested in Review 02). Include `atlas-build.bundle` from Handover 04.
9. CHANGELOG still says "Claude already holds Career Master View". Correct it: reviewer does not hold it and does not need it.

## Open items for Task 3 (Handover 04)
- Priority order: figures that drive decisions first (pricing, fees, install counts, market sizes, salaries), then the rest.
- Expected honest outcome: most figures stay SINGLE_SOURCE or UNVERIFIED. That is fine. Do not upgrade a status without the second independent collection.
- 10 salary figures have no source anywhere. Keep them ESTIMATE and badged, or hide them from users until a source exists. Founder decides.
- Glossary: reconcile the 256 union (only 29 matched between prototype terms and the Round 10 scope). 175 terms lack Bangla definitions. Bangla first drafts by AI are acceptable if marked machine_draft and reviewed before publication.

## Order of work from here
Fix items 1 to 4 and 7 now (quick, data only), then Task 3 results, then the content pipeline spec (Task 6), the legal drafts (Task 5) and the test plan (Task 9).
