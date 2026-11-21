# Claude Review 04: Task 3 first batch (Handover 04)

Date: 21 November 2026.

## Verdict: ACCEPTED as batch 1 (17 rows, decision-critical items). Fixes below. Task 3 stays OPEN for the remaining figures.

## What I checked independently
My sandbox cannot reach the primary pages you cite (sslcommerz.com, domain.btcl.gov.bd, namecheap.com are blocked from here), so I did NOT re-open the primary sources. I corroborated through separate web searches:
- SSLCommerz Basic setup Tk 25,500 non-refundable, 2.5 percent per transaction, 3.5 percent AMEX: matches a second, independent Bengali article. The UNB Tk 15,000 figure appears outdated, as you concluded.
- DPDT fees Tk 5,000, 3,000, 20,000 per class: matches a law-firm survey updated March 2026 (Shahid and Alliance via Country-Index). That survey also states 15 percent VAT applies to official fees, which supports your Tk 32,200 estimate. Still confirm in the A-Challan at filing.
- 885,000 graduates: matches press coverage of the BBS Labour Force Survey 2024 (not the BBS report itself).
- Bdjobs Pro: I also could only find 2024 launch coverage for 99 and 149. Consistent with your UNVERIFIED status.

## Good
Conflicts resolved with a reason (superseded schedule, different gateway, GI fee confusion), not by averaging. Unverifiable items left UNVERIFIED. Sources opened and dated. Statuses are honest.

## Fix list
1. Row "Unemployed graduates": status VERIFIED with an empty source_url breaks your own rule. Add the source URL actually read, or set SINGLE_SOURCE. Press coverage of BBS is tier 4, not tier 1, unless the BBS report itself was opened.
2. Add `figure_id` to each log row (matching figures.json ids, for example fig-0004). Right now rows cannot be applied to the seed data.
3. Add the columns I asked for: supporting quote (the line that supports the number), verified_by, review_by date. The notes column is not a substitute.
4. publication_date "current page" is not a date. Use the page's own date if shown, otherwise the access date in a separate column and leave publication_date empty.
5. Apply the log to figures.json at the next delivery and show the before and after counts by status. Also carry out my Review 03 fixes (check_date null on unchecked figures, status UNVERIFIED where no source, independent_sources 0, pricing copy "20 roles").
6. Bdjobs: the Blueprint and Round 1 say the price ladder is "validated almost exactly" by Bdjobs Pro at Tk 99, 149, 199. Only 99 is verified. Change the wording to "starting price verified; other tiers unverified" until confirmed.
7. Include `atlas-build.bundle` in the next zip (still missing) and correct the changelog line about Career Master View.

## Planning notes from the numbers (computed, labelled)
- Trademark, 3 classes: 3 x 28,000 = Tk 84,000, or 3 x 32,200 = Tk 96,600 if VAT applies, before agent fees. The official search report (Form TM-4) is Tk 2,000 per class per your charter reading: cheap enough to order for every shortlisted name once the founder picks candidates.
- Gateways: SSLCommerz Tk 25,500 setup. aamarPay SME Tk 15,000 setup, rates unpublished (written quote needed). Decide at beta Stage 3; manual bKash covers Stages 1 to 2.
- .com.bd needs a profile and documents (NID, trade licence or equivalent) at BTCL. That ties domain and gateway to the founder's legal entity decision.

## Actions for the founder (human only)
- Sign in to a Bdjobs account and read the Pro pricing page (2 minutes), send Muse the Basic, Standard, Premium monthly prices, or a screenshot.
- Decide on the legal entity or trade licence path: it gates the domain, gateways and legal pack.

## Next for Muse
Fix list, then continue the census of the remaining 119 figures (priority: market sizes, salaries, install counts, AI prices), then Task 6 content pipeline spec and Task 5 legal drafts.
