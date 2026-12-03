# Sauce Demo: shop and check out test suites

This repository holds Section A of the assessment for the use case "shop and check out" on [Sauce Demo](https://www.saucedemo.com/).

| File | What it holds |
|---|---|
| [A1_MANUAL_TEST_SUITE.md](A1_MANUAL_TEST_SUITE.md) | A1: questions and assumptions, 24 test cases, the `problem_user` charter, defect DEF-01, and the strategy |
| [tests/](tests/) | A2: the Playwright automation suite |
| [ANSWERS.md](ANSWERS.md) | Section B answers |
| [AI_USAGE.md](AI_USAGE.md) | Where I used an AI tool, what I asked for, and what I checked and changed |

The suite tests only the public practice site `https://www.saucedemo.com`.

## Tech stack

- Playwright Test with TypeScript.
- Page Object Model. Locators live only in [pages/](pages/). Tests call page-object methods and locators.
- Playwright fixtures ([fixtures/test.ts](fixtures/test.ts)) create the page objects and log in.

```text
config/env.ts          Base URL, users, password, tax rate, login time limit (env vars with defaults)
fixtures/test.ts       Page-object fixtures and the "loggedIn" fixture
pages/                 Page objects (LoginPage, InventoryPage, CartPage, Checkout pages, Header)
test-data/index.ts     Products, customer details and expected messages
tests/*.spec.ts        Test specs: login, sorting, cart, checkout, security
utils/money.ts         Reads "$12.34" as cents, so totals have no rounding errors
```

## Setup

You need Node.js 18 or later. The suite was run on Node 24.

```bash
npm install
npx playwright install chromium
```

Optional: copy `.env.example` to `.env` to change the base URL, the users or the limits. Without a `.env` file, the defaults in [config/env.ts](config/env.ts) are used. The default password is the public demo password printed on the Sauce Demo login page.

| Variable | Default | Use |
|---|---|---|
| `BASE_URL` | `https://www.saucedemo.com` | Site under test |
| `SAUCE_PASSWORD` | `secret_sauce` | Password for all users |
| `STANDARD_USER`, `LOCKED_OUT_USER`, `PROBLEM_USER`, `PERFORMANCE_GLITCH_USER`, `ERROR_USER`, `VISUAL_USER` | Sauce Demo user names | Test users |
| `CUSTOMER_USER` | `standard_user` | User for every journey after login |
| `TAX_RATE` | `0.08` | Assumption A3 |
| `MAX_LOGIN_MS` | `10000` | Assumption A6 |

## Run the tests

| Command | What it does |
|---|---|
| `npm test` | Runs all tests: desktop Chrome, plus the `@smoke` tests on a mobile Chrome screen (Pixel 7) |
| `npm run test:smoke` | Runs only the `@smoke` tests (TC01, TC14, TC19) |
| `npm run test:headed` | Runs on desktop Chrome with a visible browser |
| `npx playwright test -g TC10` | Runs one test by its case ID |
| `npm run test:problem-user` | Runs the suite as `problem_user` to prove the tests catch defects (expected to fail, see below) |
| `npm run report` | Opens the HTML report |
| `npm run typecheck` | Checks the TypeScript |

### Reports and failure evidence

- HTML report: `reports/html/index.html`.
- JUnit XML: `reports/junit.xml`. CI tools can read it.
- A failed test saves a screenshot and a trace in `test-results/<test-name>/`. The HTML report links to both.
- [.github/workflows/playwright.yml](.github/workflows/playwright.yml) runs the suite in GitHub Actions and uploads the reports.

## How the requirements are met

| Requirement | How |
|---|---|
| Page Object Model, no locators in tests | All locators are in [pages/](pages/). Tests use page-object fields and methods only. |
| No fixed sleeps | No `waitForTimeout`. Tests use web-first assertions (`expect(...).toHaveText`) and `expect.poll`. `performance_glitch_user` (TC05) uses a longer built-in wait limit, not a sleep. |
| Base URL and users outside the tests | [config/env.ts](config/env.ts) reads environment variables, with defaults. |
| Each test runs alone and in any order | Playwright gives each test a new browser context. Each test sets up its own login and cart. `fullyParallel: true` mixes the order on every run. |
| Screenshot on failure, readable report | `screenshot: 'only-on-failure'`, `trace: 'retain-on-failure'`, HTML and JUnit reporters in [playwright.config.ts](playwright.config.ts). |

## Traceability: manual case to automated test

Every automated test name starts with its manual case ID. The A2 must-haves are marked ★.

| Manual case | Automated test (file › name) |
|---|---|
| TC01 ★ | `login.spec.ts` › TC01 standard user logs in and sees the products page `@smoke` |
| TC02 ★ | `login.spec.ts` › TC02 locked-out user sees the locked-out error and stays on the login page |
| TC03 | `login.spec.ts` › TC03 wrong password shows the no-match error |
| TC04 | `login.spec.ts` › TC04 empty username / empty password shows "…" (parameterized, 2 rows) |
| TC05 | `login.spec.ts` › TC05 performance glitch user reaches the products page within the time limit |
| TC06 | `sorting.spec.ts` › TC06 default sort is name A to Z, and Z to A reverses the whole list |
| TC07 ★ | `sorting.spec.ts` › TC07 sorts by price low to high across the whole list |
| TC08 ★ | `sorting.spec.ts` › TC08 sorts by price high to low across the whole list |
| TC09 | `cart.spec.ts` › TC09 adding one item shows badge 1 and a Remove button |
| TC10 ★ | `cart.spec.ts` › TC10 adding two items and removing one updates the badge and the cart contents |
| TC11 | `cart.spec.ts` › TC11 removing the last item on the cart page empties the cart and hides the badge |
| TC12 | `cart.spec.ts` › TC12 badge counts every product and is hidden again at zero |
| TC13 | `cart.spec.ts` › TC13 cart is kept after a page reload and navigation |
| TC14 ★ | `checkout.spec.ts` › TC14 full checkout: total equals item total plus tax, and the cart is empty afterwards `@smoke` |
| TC15 ★ | `checkout.spec.ts` › TC15 missing first name / last name / postal code shows "…" (parameterized, 3 rows) |
| TC16 | `checkout.spec.ts` › TC16 cancel on the overview page goes back without placing the order |
| TC17 | `checkout.spec.ts` › TC17 Checkout is disabled when the cart is empty (known defect DEF-01). Marked with `test.fail()`. |
| TC18 | Manual only. Length and format rules are not confirmed (Q1, Q5). |
| TC19 ★ | `security.spec.ts` › TC19 after logout, opening the products page by URL shows the login page `@smoke` |
| TC20 | `security.spec.ts` › TC20 user who never logged in cannot open `<url>` by URL (parameterized, 5 URLs) |
| TC21 | `security.spec.ts` › TC21 browser Back after logout does not show the products page |
| TC22 | Manual only. Message clarity needs human judgement. |
| TC23 | Partly automated: TC01, TC14 and TC19 run in the `mobile-chrome` project. The layout review is manual. |
| TC24 | Partly automated: `login.spec.ts` › TC24 user logs in with the keyboard only. Screen reader and contrast checks are manual. |
| Charter | Manual only: 15-minute `problem_user` exploratory session. |

**Totals:** 21 of 24 cases are fully or partly automated. That gives 28 desktop test runs and 3 mobile runs, 31 in all. TC17 is a known failure (DEF-01) and counts as passed.

## Known defect: DEF-01

An empty cart can be checked out, and Finish confirms a $0.00 order. I found it in a manual run of TC17. The full report is in [A1_MANUAL_TEST_SUITE.md](A1_MANUAL_TEST_SUITE.md).

The TC17 test checks the expected rule: the Checkout button is disabled when the cart is empty (assumption A2). The live site fails this check. The test is marked with `test.fail()`, so Playwright reports it as passed while it fails. This keeps the suite green and keeps the defect visible in the report.

- While DEF-01 is open, the list report shows TC17 with a ✘ and counts it as passed. The HTML report shows the `fail` note with the DEF-01 text.
- When DEF-01 is fixed, TC17 fails with "Expected to fail, but passed". Then delete the `test.fail()` line.

## Proof that the tests can fail

A test that cannot fail proves nothing. Sauce Demo's problem users act like faulty builds (assumption A10). So I ran the same suite with `CUSTOMER_USER=problem_user`. The suite must fail where `problem_user` has bugs.

Result: 19 passed, 9 failed. Each failure matches a real defect and saved a screenshot. The 19 passed include TC17. DEF-01 also happens for `problem_user`, so TC17 fails as expected.

| Failed test | What the suite caught |
|---|---|
| TC06, TC07, TC08 | The sort box does not change. The list stays in A to Z order. |
| TC10 | Remove on the products page does not work. The badge stays at 2. |
| TC12 | Only 3 of the 6 products can be added. The badge shows 3. |
| TC14, TC16 | Checkout cannot continue. The Last Name field stays empty. |
| TC15 (first name, postal code rows) | The error is always "Last Name is required", because Last Name never keeps its value. |

The TC15 "last name" row passes for `problem_user`, because Last Name is always empty there. That is the expected error, so the row is correct.

## How the suite would grow to 200 tests

To reach 200 tests, I would keep the same layers and add structure around them. Tests would be grouped in folders by feature and tagged by priority and type (`@smoke`, `@p1`, `@regression`). Pull requests would run the smoke tests. The full suite would run every night, split across CI machines with `--shard`. Most tests would stop logging in through the UI. Sauce Demo keeps the session in a `session-username` cookie and the cart in local storage, so a fixture could set these directly, or reuse a saved `storageState`. Only the login tests would use the login form. Test data builders would create users, products and customer details. Shared parts, such as the header and the menu, would stay as components. An ESLint rule (`eslint-plugin-playwright`) would block raw locators and `waitForTimeout` in specs. Calculation and validation rules would move to API or unit tests, if the client has those layers. UI tests would then cover journeys only. Firefox and WebKit projects would be added. Flaky tests would be found from CI history and traces, then fixed or quarantined with a tag and an owner.

## Known limits

- TC05 measures time in the browser. It is not a load or performance test.
- The suite runs against a shared public site. A slow or changed site can make tests fail. The traces show the cause.
- Only Chromium is installed by default. Add projects in [playwright.config.ts](playwright.config.ts) for Firefox and WebKit.
