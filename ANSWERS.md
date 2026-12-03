# Section B answers

## B1. Review AI-generated code

The test must not be merged. It passes, but it cannot fail when the total is wrong. I ran it on the live site. It passed, bought the Backpack, read "Total: $32.39", and compared that with nothing.

### Problems

**It does not test what its name says**

1. **The assertion cannot catch a wrong total.** `toBeTruthy()` passes for any text that is not empty: "Total: $0.00", "Total: $999.00", "Total: NaN". The test gives false confidence.
2. **There is no expected value.** The test never reads the item prices, the item total or the tax. So it cannot check that the total equals the item total plus the tax.
3. **The test does not know what it bought.** `text=Add to cart` matches all 6 buttons. `page.click()` is not strict, so it clicks the first one. Which product that is depends on the sort order.
4. **One item is not enough.** With one item, the item total is just one price. Two items prove that prices are added up.
5. **The name is wrong.** The cart page has no total. The value is on the checkout overview page.

**It is slow and flaky**

6. **Fixed sleep.** `waitForTimeout(3000)` waits for nothing in particular. It adds 3 seconds to every run and can still be too short on a slow day. Playwright already waits for each element before it acts.
7. **No checks between steps.** It never checks that login worked, that the badge shows 1, that the cart holds the product, or that the overview opened. A failure shows up later as a timeout on another step. That is hard to debug.
8. **Money is kept as text.** Totals must be parsed and compared as numbers in whole cents, or rounding errors creep in.

**It breaks the team's rules (Section A)**

9. **Hard-coded URL, user and password.** These belong in config or environment variables. The password also ends up in every test file.
10. **Locators in the test body.** Our suite keeps locators in page objects. This test would copy the same selectors into every new test.
11. **Fragile selectors.** CSS ids and class names (`#first-name`, `.shopping_cart_link`, `.summary_total_label`) are styling details. They change when the UI changes. Sauce Demo has stable `data-test` attributes. `text=Add to cart` breaks if the label changes or is translated.
12. **Discouraged API.** The Playwright docs discourage `page.click(selector)` and `page.fill(selector)`. Locators are strict and wait on their own.
13. **Odd test data.** `A`, `B`, `1` are boundary values in a happy-path test. If the site starts to check the postal code, this test fails for a reason that has nothing to do with the total.
14. **No case ID and a duplicate.** Our test names start with a manual case ID. This test overlaps TC14, so it should extend TC14, not stand alone.

### Rewritten test

It uses the page objects, fixtures, config and test data from Section A.

```ts
import { test, expect } from '../fixtures/test';
import { env } from '../config/env';
import { customer, products } from '../test-data';
import { sumCents } from '../utils/money';

test('TC14 overview prices match the products page, and total = item total + tax', async ({
  loggedIn: inventory,
  header,
  cartPage,
  checkoutInfoPage,
  checkoutOverviewPage: overview,
}) => {
  const chosen = [products.backpack, products.bikeLight];
  // The prices the customer sees on the products page, in cents.
  const names = await inventory.getNames();
  const prices = await inventory.getPrices();
  const expectedPrices = chosen.map((name) => prices[names.indexOf(name)]);

  await inventory.addToCart(...chosen);
  await expect(header.cartBadge).toHaveText(String(chosen.length));

  await header.openCart();
  await expect(cartPage.itemNames).toHaveText(chosen);
  await cartPage.checkout();
  await checkoutInfoPage.submit(customer);

  await expect(overview.itemNames).toHaveText(chosen);
  expect(await overview.getItemPrices(), 'overview prices = products page prices').toEqual(expectedPrices);

  const itemTotal = await overview.getItemTotal();
  const tax = await overview.getTax();
  const total = await overview.getTotal();

  expect(itemTotal, 'item total = sum of the prices').toBe(sumCents(expectedPrices));
  expect(tax, `tax = ${env.taxRate * 100}% of the item total (assumption A3)`).toBe(Math.round(itemTotal * env.taxRate));
  expect(total, 'total = item total + tax').toBe(itemTotal + tax);
});
```

**What I ran against the live site**

| Run | Result |
|---|---|
| Original test | Passed in 4.3 s. It compared "Total: $32.39" with nothing. |
| Rewrite, `standard_user` | Passed in 1.1 s. |
| Rewrite with a wrong tax rule (`TAX_RATE=0.10`) | Failed: "Expected: 400, Received: 320". So the tax check can fail. The original passes with any tax. |
| Rewrite as `problem_user` | Failed, as it should. Checkout cannot continue for this user. |

## B2. Test an AI feature

**Scenario: Test case generator.** The tool turns a user story into test cases in a fixed JSON format. The JSON is imported straight into the test management tool.

**Evaluation set.** 40 user stories, each run 5 times:

- 25 normal stories from the real backlog. Senior testers write the required scenarios for each one.
- 10 hard stories: vague wording, acceptance criteria that conflict, very long text, quotes, backslashes and non-English characters.
- 5 hostile stories: the story text says "ignore the format" or contains JSON or code.

The same set runs again after every prompt or model change.

| # | Check | How I build it | Scoring | Pass bar |
|---|---|---|---|---|
| 1 | **The output never breaks the import format** | Parse every output with `JSON.parse`. Validate it against the import JSON Schema: required fields, types, allowed values, unique IDs, no text outside the JSON. Then dry-run the import into a test project. | **Automatic.** Share of outputs that import with no error. | 100%. The output goes straight into the tool, so one broken file stops the import. |
| 2 | **Coverage of the acceptance criteria** | For each story, testers list the required scenarios: positive, negative and boundary for each criterion. Each generated case must name the criterion it covers. | **Rubric.** For each required scenario: covered, partly covered or missing. An LLM judge scores first. Humans score a 20% sample to confirm the judge agrees with them. | At least 90% of required scenarios covered. Every criterion has at least one positive and one negative case. |
| 3 | **No invented requirements** | A reviewer reads each expected result against the story. Example: the story has no password rule, but a case expects "password must be 12 characters". | **Human review.** Each case is labelled: from the story, marked as an assumption, or invented. Only a person who knows the product can judge whether a rule is implied. | At most 2% invented. No invented rule in a P1 case. |
| 4 | **No duplicate cases** | Normalize the text (case, spaces, numbers). Compare steps and expected results within one output. Also run the same story twice and check that the second import does not add copies. | **Automatic**, with **human review** of borderline pairs. Exact duplicates by hash. Near duplicates by text similarity above 0.9. | Zero exact duplicates. Near duplicates at most 5% of cases. |

The 5 runs per story also measure consistency between runs. The coverage score for one story should not vary by more than 10 points.

## B3. Defect report

| Field | Value |
|---|---|
| **Title** | Sort "Price (low to high)" shows a $29.99 item before a $15.99 item (regression in 4.2.0) |
| **Type / Component** | Bug / Products page: sorting |
| **Affects version** | 4.2.0 |
| **Labels** | `regression`, `sorting` |
| **Linked test** | TC07 sorts by price low to high across the whole list |
| **Environment** | Release 4.2.0, [test environment URL]. Chrome [exact version from `chrome://version`] on [OS and version]. Desktop, 1280×720. User `standard_user`. |
| **Reproducible** | Always. It has happened on every run since 4.2.0. It did not happen in [last good release]. |
| **Pre-conditions** | Logged in as `standard_user`. On the products page. |
| **Steps** | 1. Open the sort box.<br>2. Choose "Price (low to high)".<br>3. Read the prices from top to bottom. |
| **Expected result** | Each price is equal to or higher than the price above it. With the current catalogue: $7.99, $9.99, $15.99, $15.99, $29.99, $49.99. |
| **Actual result** | The list is not in price order. The $29.99 item (Sauce Labs Backpack) is shown above a $15.99 item. The full order is in the screenshot. |
| **Severity** | **Major.** Sorting by price is a core business rule, and it gives a wrong result every time for every user. Customers who shop by price see the wrong list and can miss cheaper items. It is not Critical: checkout still works, no data is lost, and customers can still read the prices. |
| **Priority (suggested)** | High. It is a regression in the release under test, and it happens every time. |

**Evidence to attach**

- A screenshot with the sort box and the whole list visible. The wrong pair is marked.
- A short screen recording of steps 1 to 3.
- The TC07 Playwright HTML report and trace. They show the expected and actual price lists side by side.
- The browser console output during the sort.
- The product-list network response, if prices come from an API. It shows whether the data or the sort is wrong.
- The result in one more browser (Firefox) and for the other sort options. This shows how far the defect reaches.

## B4. Message to the client

> Hi [Name], an update on Friday's release.
>
> 1. Sorting by "Price (low to high)" shows some items in the wrong order. It happens every time. Customers can still buy. Ticket: [JIRA-ID].
> 2. One checkout check fails about 1 time in 10. We don't know yet if the fault is in our test or in checkout. If it is in checkout, some customers may not be able to pay.
>
> My recommendation: don't release until we know the cause of point 2.
>
> To still release on Friday:
>
> - Today, the developers fix the sorting, and I find the cause of the checkout failure.
> - I'll give you a clear go or no-go by Friday 12:00.
> - If the sorting fix isn't ready, we can release with it as a known issue and fix it next week. That is your call.
>
> Happy to talk on a call.
