# ATLAS Pack: Review, Test and Verification Report

Date: 21 November 2026. Reviewer: Claude. Scope: what was actually tested or checked in this session, nothing more.

## 1. Prototype smoke test (automated, headless Chromium)

Method: all four HTML files loaded at desktop (1366x800) and mobile (390x844). Console and page errors captured. Customer UI onboarding driven in Bangla.

| File | Loads | JS errors | Horizontal overflow (mobile) |
|---|---|---|---|
| atlas-customer-ui-prototype | Yes | 0 | None |
| atlas-full-architecture-blueprint | Yes | 0 | None |
| battery-operations-role-explorer | Yes | 0 | None |
| psychometric-test-evaluation | Yes | 0 | None |

Customer UI flow: language choice, simulated sign-in, 3 onboarding questions, first analysis screen, assessment generation all worked in Bangla with no error. Role titles and business terms stay in English inside Bangla screens (acceptable as industry terms, but decide a policy, see section 5).

NOT tested: screen-by-screen visual QA of all five doors, real-device browsers, accessibility, performance on low-end Android, the one native lesson end to end, glossary content. This was a smoke test, not full QA. Fonts load from Google Fonts (self-host before production).

## 2. Number checks (sample of decision-critical figures, web verified today)

| Claim in pack | Result | Action |
|---|---|---|
| 885,000 unemployed graduates | Matches BBS Labour Force Survey 2024 as reported Sep 2025 (Prothom Alo, Asia News Network). It is 2024 data, not current | Label "LFS 2024" wherever shown |
| Bdjobs Pro Tk 99 / 149 / 199 | 99 and 149 confirmed from 2024 launch coverage (Future Startup). Premium price not confirmed by my search; launch-era data, may have changed | Re-verify on bdjobs.com before using as price anchor |
| SSLCommerz Tk 25,500 setup + 2.5% | 2.5% card rate corroborated. Setup fee CONFLICTS: UNB says Tk 15,000. No official page found | Get a written quote from SSLCommerz and aamarPay. Do not budget on either figure |
| Trademark Tk 28,000 per class | Muse's breakdown (filing 5,000 + journal 3,000 + registration 20,000) is lifecycle total, and filing Tk 5,000 matches an independent source. Other sources list 15,000 filing, so fees conflict | Confirm on DPDT eservice portal. Treat 28,000 as ESTIMATE |
| NextJobz 100,000+ vs 440,000 installs | Not a contradiction: Play band vs AppBrain estimate, both labelled in the pack | Use "100,000+ (Play band)" as headline, 440k only as ESTIMATE |

Not yet verified: every other figure in the 10 reports (market sizes, traffic, salaries, plastics segments, battery market, AI prices). Full verification is a separate batch job, assigned in the Muse brief with a required log format. I did not read all 10 reports end to end; I read Round 10's first part and sampled the rest.

## 3. Name and trademark

- Pothly, Pothora, CareerPoth: no matching career-product or trademark hits in my US-indexed web search. This is NOT clearance. It covers neither the DPDT register, nor app stores, nor common-law use, nor domains (DNS lookups from this sandbox failed, so domain availability is unknown).
- ATLAS collision is real (blueprint lists four career products with the name).
- Recommendation: drop ATLAS as public brand. Pick the final name only after (a) DPDT search by a local IP agent in the relevant classes, (b) domain and Play Store name check, (c) a quick Bangla pronunciation and meaning check with 10 native speakers. "Poth" means path in Bangla, which suits the product; verify that none of the shortlist reads awkwardly or collides with a Bangladeshi company.
- Keep "ATLAS" as internal code name. Use it in the repo and docs only.

## 4. Readiness verdict (updated)

Live readiness: zero, as Muse stated. Design and content: strong. The biggest hidden gap: all content lives inside HTML/JS, not as structured data. Production needs it as importable records (role, business, section, figure, term, lesson, question) with versions and sources. This is the first Muse task.

## 5. Decisions needed from founder (small)

1. Language policy: keep role titles and business terms in English inside Bangla UI (my recommendation: yes, with Bangla gloss on first use).
2. Frontend direction for beta: re-implement prototype screens as a proper app (recommended) vs wrap the prototype JS. Wrapping saves time now but the prototype is a 450 KB single-file script, hard to maintain.
3. VPS spec: please state provider, vCPU, RAM, disk. Sizing below assumes 2 vCPU, 4 GB, 80 GB, which is unconfirmed.
