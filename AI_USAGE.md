# AI usage

**Tool:** Claude Code (Anthropic) in VS Code, model Claude Opus 5.5.

I used the AI as a fast first-draft writer. I gave it the assessment brief and my own notes from exploring the site. I then checked its output against the live site and against the brief. The table lists each place I used it.

## Where I used it

| # | Area | What I asked for | What it produced | How I checked it | What I changed |
|---|---|---|---|---|---|
| 1 | Tool choice | I asked for Playwright with TypeScript. | It first tried to check Python and other tools. | — | I stopped that step and set the stack myself. |
| 2 | A1 questions and assumptions | Ten questions for the product owner, each with an assumption. | The table in section 1 of [A1_MANUAL_TEST_SUITE.md](A1_MANUAL_TEST_SUITE.md). | I checked that each assumption is used by at least one test case. | After my manual TC17 run, I had A2 rewritten as a rule a test can check: the Checkout button is disabled while the cart is empty. The first version only said "blocked". |
| 3 | A1 test cases | 20 to 25 cases with the required types: positive, negative, boundary, usability, screen size, accessibility, security. | 24 cases, TC01 to TC24. | Every expected message, price and total in the table was checked by the automated run against the live site. I also ran TC17 by hand. The AI had left it as manual only and had not run it. | My TC17 run found defect DEF-01: an empty cart can be checked out, and Finish confirms a $0.00 order. I had TC17 changed to show the real result, and a defect report added. |
| 4 | Exploratory charter | A 15-minute charter for `problem_user`. | The charter table. | The seed observations come from **my own** exploration before I used the AI: same image on every product, sorting does nothing, the Last Name field overwrites First Name. The `problem_user` run below confirmed these. | I gave the AI my notes on every user and a screenshot of the `visual_user` layout. The notes on `visual_user` and `performance_glitch_user` come from these. I kept the AI's charter layout. |
| 5 | Strategy | Under 150 words, with the biggest risk. | Section 3 of A1. | Word count: 143. | After DEF-01, I had TC17 moved from the manual list to the UI layer. The biggest risk now names DEF-01. |
| 6 | Automation framework | Page objects, fixtures, config by env vars, no sleeps, screenshot on failure, HTML and JUnit reports. | [pages/](pages/), [fixtures/](fixtures/), [config/env.ts](config/env.ts), [playwright.config.ts](playwright.config.ts). | See "Checks on the automation" below. | Fixed `tsconfig.json`: TypeScript 7 removed `moduleResolution: node`. Changed it to `nodenext`. |
| 7 | Automated tests | At least 8 tests from A1, with the 6 required ones. Each name starts with its case ID. | 21 cases automated in [tests/](tests/), 31 runs in all. | See "Checks on the automation" below. I opened the HTML report to read the results. | I added TC17 after my manual finding. It checks the expected rule and is marked with `test.fail()`. The suite stays green while DEF-01 is open, and the test tells us when the defect is fixed. |
| 8 | `performance_glitch_user` | Handle the slow login without sleeps. | TC05 with a 10-second built-in wait (A6), and higher global time limits in the config. | TC05 passed. Login took about 5 seconds. | — |
| 9 | README, CI workflow | Drafts of each. | [README.md](README.md), [.github/workflows/playwright.yml](.github/workflows/playwright.yml). | I checked that every test name in the README table matches the real test name. | I had the README updated with the TC17 test and a section on DEF-01. |
| 10 | Defect DEF-01 | I reported that an empty cart can be checked out. I asked the AI to record it and add a test. | The DEF-01 report in A1, the TC17 test, and the README section. | The AI reproduced my steps on the live site: Item total $0, Tax $0.00, Total $0.00, then "Thank you for your order!". The TC17 test fails at the Checkout button with "Expected: disabled, Received: enabled". | I found this defect, not the AI. The AI's first suite passed 30 of 30 with this defect in place. |
| 11 | This file | I asked the AI to fill in my rows from the records of my sessions. | The wording of my rows in this table. | I read each row against what I did. | — |

## Checks on the automation

I did not trust the generated code because it ran green. I ran these checks:

| Check | Command or method | Result |
|---|---|---|
| Whole suite passes | `npm test` | 31 of 31 passed (28 desktop, 3 mobile). TC17 counts as passed because it is marked as a known failure (DEF-01). |
| No flaky tests | `npx playwright test --project=desktop-chrome --repeat-each=3 --workers=6` | 84 of 84 passed. |
| A test runs alone | `npx playwright test -g TC10` | Passed. |
| Tests can fail (the most important check) | `npm run test:problem-user` runs the suite as `problem_user`. | 9 failed. Each failure matches a real defect: sort, remove, add, and the Last Name field. Each failure saved a screenshot. See the README. |
| The known failure fails at the right step | `npx playwright test -g TC17 --reporter=json` | TC17 fails at the Checkout button check, not at an earlier step. |
| No locators in test bodies | `grep` for `getByTestId`, `getByRole`, `locator(` in `tests/` | None found. |
| No fixed sleeps | `grep` for `waitForTimeout`, `setTimeout`, `sleep` | None found. |
| No users or URL in tests | `grep` for `saucedemo.com`, `_user`, `secret_sauce` in `tests/` | None found. |
| Types are correct | `npm run typecheck` | No errors. |

**Assertions I checked by hand for false passes:**

- Sorting (TC07, TC08) compares the **whole** price list to a sorted copy of the list read before sorting. It does not check only the first item. The same check also proves that no product was lost.
- TC21 (Back after logout): a check that "no products are shown" can pass before the page renders. So the test also waits for the URL to leave `/inventory.html`. That check fails if the redirect does not happen.
- TC17 (empty cart): the test checks that Checkout is **disabled**. A check that the page "stays on the cart" could pass before the page moves, and that would hide the defect. The disabled check has no such race.
- Money is compared in whole cents, not floating-point dollars. This avoids errors like `29.99 + 49.99 = 79.97999…`.
- The tax-rate check in TC14 is based on assumption A3, not a confirmed rule. The A1 file says so.
