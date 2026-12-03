# A1. Manual test suite: shop and check out

**Use case:** "As a registered customer, I want to log in, browse and sort products, add them to my cart and check out, so that I can place an order."

**Application:** Sauce Demo, <https://www.saucedemo.com/>. Shared password: `secret_sauce`.

This file has three parts: questions and assumptions, test cases with an exploratory charter, and the automation strategy. Each test case ID is also the prefix of its automated test name. The README maps one to the other.

## 1. Questions for the product owner, and assumptions

I got no answers during the assessment. Each assumption below is the rule I test against.

| # | Question for the product owner | Assumption I test against | Used in |
|---|---|---|---|
| Q1 | Is the postal code checked against a format or a country? | A1: Any non-empty value is accepted. The format is not checked. | TC14, TC15, TC18 |
| Q2 | Can a customer check out with an empty cart? | A2: No. The Checkout button is disabled while the cart is empty, so no order can be placed. The live site breaks this rule: see DEF-01. | TC17 |
| Q3 | What is the tax rate, and how is the tax rounded? | A3: Tax is 8% of the item total, rounded to the nearest cent. Total = item total + tax. | TC14 |
| Q4 | Can a customer buy more than one of the same product? | A4: No. Quantity is always 1. The highest badge value is the number of products (6). | TC12 |
| Q5 | What length and characters are allowed in the name fields? | A5: 1 to 50 characters. Letters, spaces, hyphens, apostrophes and accented letters are valid. Script text must never run. | TC18 |
| Q6 | What login time is acceptable? | A6: The products page shows within 10 seconds of clicking Login, for every valid user. | TC05 |
| Q7 | Which pages count as "inner pages"? | A7: Every page except the login page. | TC19, TC20, TC21 |
| Q8 | Which browsers, screen sizes and accessibility level must we support? | A8: Latest Chrome, Firefox and Safari. Desktop 1280×720 and mobile 375×667. WCAG 2.1 AA. | TC23, TC24 |
| Q9 | Must the cart be kept after logout and login? | A9: Yes, for the same user in the same browser. I record what happens. It is not in the automated suite. | Charter |
| Q10 | Are the problem users (problem, error, visual, performance) expected behaviour or defects? | A10: They act like faulty builds. Their bugs are defects to report. The suite must fail when it runs as these users. | TC05, charter |

## 2. Test cases

Users are from the login page. The password is `secret_sauce` for every user. Prices are from the live site on the day of testing.

| ID | Area | Type | Title | Pre-conditions | Steps | Test data | Expected result | Priority (P1–P3) | Automate? (Yes / No) and why |
|---|---|---|---|---|---|---|---|---|---|
| TC01 | Login | Positive | Standard user logs in | On the login page | 1. Enter username and password.<br>2. Click Login. | `standard_user` | Products page (`/inventory.html`) opens. Title is "Products". Products are listed. | P1 | Yes – smoke test on every build |
| TC02 | Login | Negative | Locked-out user cannot log in | On the login page | 1. Enter username and password.<br>2. Click Login. | `locked_out_user` | Error "Epic sadface: Sorry, this user has been locked out." User stays on the login page. | P1 | Yes – core business rule, stable message |
| TC03 | Login | Negative | Wrong password is rejected | On the login page | 1. Enter a valid username and a wrong password.<br>2. Click Login. | `standard_user` / `wrong` | Error "Epic sadface: Username and password do not match any user in this service". User stays on the login page. | P1 | Yes – cheap and stable |
| TC04 | Login | Boundary | Empty username or empty password | On the login page | 1. Leave username empty, enter password, click Login.<br>2. Reload. Enter username, leave password empty, click Login. | empty / `secret_sauce`; `standard_user` / empty | Step 1: "Epic sadface: Username is required". Step 2: "Epic sadface: Password is required". | P2 | Yes – one parameterized test, two rows |
| TC05 | Login | Positive (performance) | Slow user still reaches the products page in time | On the login page | 1. Log in.<br>2. Time from the click to the products list. | `performance_glitch_user` | Products page shows within 10 s (A6). Record the actual time. | P2 | Yes – uses a built-in wait with a 10 s limit, never a sleep |
| TC06 | Sort | Positive | Default sort is A to Z, and Z to A reverses it | Logged in, on the products page | 1. Read the sort box and all names.<br>2. Choose "Name (Z to A)".<br>3. Read all names. | `standard_user` | Step 1: box shows "Name (A to Z)". All names are in A–Z order. Step 3: all names are in Z–A order. No product is lost. | P2 | Yes – regression on every build |
| TC07 | Sort | Positive | Sort by price, low to high | Logged in, on the products page | 1. Note all prices.<br>2. Choose "Price (low to high)".<br>3. Read every price. | `standard_user` | Every price is equal to or higher than the one before. The same products are still listed. | P1 | Yes – the whole list must be checked, which is slow by hand |
| TC08 | Sort | Positive | Sort by price, high to low | Logged in, on the products page | 1. Note all prices.<br>2. Choose "Price (high to low)".<br>3. Read every price. | `standard_user` | Every price is equal to or lower than the one before. The same products are still listed. | P1 | Yes – same reason as TC07 |
| TC09 | Cart | Positive | Add one item from the products page | Logged in, cart empty | 1. Click "Add to cart" on the Backpack. | Sauce Labs Backpack | Badge shows 1. The button changes to "Remove". | P1 | Yes – core cart rule |
| TC10 | Cart | Positive | Add two items, remove one from the products page | Logged in, cart empty | 1. Add the Backpack.<br>2. Add the Bike Light.<br>3. Click Remove on the Backpack.<br>4. Open the cart. | Sauce Labs Backpack, Sauce Labs Bike Light | After step 2: badge is 2. After step 3: badge is 1. The cart lists only the Bike Light. | P1 | Yes – core cart rule, needed in A2 |
| TC11 | Cart | Positive | Remove the last item on the cart page | Logged in, Backpack in the cart | 1. Open the cart.<br>2. Click Remove on the Backpack. | Sauce Labs Backpack | The item leaves the cart. The badge is hidden. | P2 | Yes – second removal path in the rules |
| TC12 | Cart | Boundary | Badge from zero to all products and back | Logged in, cart empty | 1. Check the badge.<br>2. Add every product.<br>3. Remove every product. | All 6 products | Step 1: no badge (0 is not shown). Step 2: badge is 6. Step 3: no badge. | P2 | Yes – lower and upper boundary |
| TC13 | Cart | Positive | Cart is kept after reload and navigation | Logged in, cart empty | 1. Add two items.<br>2. Reload the page.<br>3. Open the cart.<br>4. Click Continue Shopping. | Backpack, Bike Light | Badge stays 2 after each step. The cart lists both items. | P3 | Yes – cheap, catches state loss |
| TC14 | Checkout | Positive (end to end) | Full checkout with correct totals | Logged in, cart empty | 1. Add the Backpack and the Fleece Jacket.<br>2. Open the cart. Click Checkout.<br>3. Enter first name, last name, postal code. Click Continue.<br>4. Check the overview amounts.<br>5. Click Finish.<br>6. Open the cart. | Asha / Kumar / 600001. Backpack $29.99, Fleece Jacket $49.99 | Step 4: Item total $79.98 = sum of the prices. Tax $6.40 (8%, A3). Total $86.38 = item total + tax. Step 5: "Thank you for your order!". Step 6: badge hidden, cart empty. | P1 | Yes – main journey, smoke test |
| TC15 | Checkout | Negative | Required checkout fields | Logged in, 1 item in the cart, on "Checkout: Your Information" | Leave one field empty. Fill the other two. Click Continue. Do this for each field. | Empty first name; empty last name; empty postal code | "Error: First Name is required"; "Error: Last Name is required"; "Error: Postal Code is required". The user stays on the page. | P1 | Yes – one parameterized test, three rows |
| TC16 | Checkout | Positive | Cancel on the overview does not place the order | Logged in, 1 item in the cart, on "Checkout: Overview" | 1. Click Cancel.<br>2. Open the cart. | Sauce Labs Backpack | Products page opens. No confirmation page. Badge is still 1. The cart still has the item. | P2 | Yes – business rule for Cancel |
| TC17 | Checkout | Boundary | Check out with an empty cart | Logged in, cart empty | 1. Open the cart.<br>2. Click Checkout.<br>3. Fill the form and continue.<br>4. Click Finish. | Asha / Kumar / 600001 | Step 1: the cart is empty. Step 2: Checkout is disabled (A2), so steps 3 and 4 cannot be done. No order is placed.<br>**Actual: fails.** The overview shows $0.00, and Finish confirms the order. See DEF-01. | P2 | Yes – automated after the manual run found DEF-01. Marked as a known failure until the fix. |
| TC18 | Checkout | Boundary | Short, long and special input in checkout fields | Logged in, on "Checkout: Your Information" | 1. Enter 1-character values. Continue.<br>2. Enter 51-character values. Continue.<br>3. Enter accented and special names. Continue.<br>4. Enter script text. Continue. | `A`; 51 × `a`; `José`, `O'Brien-Smith`, `SW1A 1AA`; `<script>alert(1)</script>` | 1-character and special names are accepted (A5). The 51-character value is rejected or cut (A5). Script text shows as plain text and never runs. Layout does not break. | P3 | No – length and format rules are unknown (Q1, Q5) |
| TC19 | Security | Negative | Products page by URL after logout | Logged in as `standard_user` | 1. Open the menu. Click Logout.<br>2. Type `/inventory.html` in the address bar. | `standard_user` | Login page shows with "Epic sadface: You can only access '/inventory.html' when you are logged in." No products are shown. | P1 | Yes – security rule, smoke test |
| TC20 | Security | Negative | Other inner pages by URL with no session | New browser session, never logged in | Open each URL directly. | `/inventory-item.html?id=4`, `/cart.html`, `/checkout-step-one.html`, `/checkout-step-two.html`, `/checkout-complete.html` | Each URL shows the login page with the "You can only access … when you are logged in." error. No inner content shows. | P1 | Yes – parameterized, five URLs |
| TC21 | Security | Negative | Browser Back after logout | Logged in, on the products page | 1. Log out.<br>2. Click the browser Back button. | `standard_user` | The login page stays. No products or cart data show. | P2 | Yes – common real-world path |
| TC22 | Usability | Usability | Login errors are clear and can be closed | On the login page | 1. Click Login with both fields empty.<br>2. Read the message. Look at the fields.<br>3. Click the X on the message.<br>4. Enter valid details and log in. | `standard_user` | The message says what is wrong. Both fields show an error state. The X closes the message and clears the error state. The user can log in without a reload. | P3 | No – clarity needs human judgement |
| TC23 | Compatibility | Browser / screen size | Shop and check out on mobile and other browsers | Mobile device or emulation at 375×667. Firefox and Safari on desktop. | 1. Do the TC01 and TC14 steps.<br>2. Check the menu, the cart icon and all buttons. | `standard_user`, iPhone SE, Pixel 7 | No sideways scroll. Every button can be seen and tapped. The cart icon and Checkout button are in their normal place. The flow completes. | P2 | Partly – TC01, TC14 and TC19 run in a mobile Chrome project. Layout review stays manual. |
| TC24 | Accessibility | Accessibility | Keyboard-only use, labels and alt text | On the login page | 1. Use only Tab, Shift+Tab, Enter and Space.<br>2. Log in, add an item, check out.<br>3. Run axe DevTools and a screen reader on each page. | `standard_user` | Every control is reached in a logical order. Focus is visible. Enter submits the login. Inputs have accessible names. Images have alt text (A8). | P2 | Partly – keyboard login is automated. Screen reader and contrast checks stay manual. |

### Exploratory charter (15 minutes): `problem_user`

| Field | Detail |
|---|---|
| Charter | Explore the shop-and-checkout journey as `problem_user`, with the products list, product details, sort, cart and checkout form, to find defects a customer would hit that the scripted cases miss. |
| Time box | 15 minutes. Session notes are written during the session. |
| Oracle | `standard_user` in a second browser window. Its behaviour is the expected result. |
| Setup | Log in as `problem_user` / `secret_sauce`. Start with an empty cart. |
| Seed observations (from my first look) | 1. Every product shows the same image.<br>2. The sort box does not change the product order.<br>3. In checkout, typing in Last Name changes First Name to the last letter typed. Last Name stays empty. Checkout cannot continue. |
| Ideas to explore | Click each product name and image. Does the right product open? Add and remove each of the 6 products from the list and from the detail page. Does every button work, and does the badge match? Type versus paste in each checkout field. Tab between fields. Try each sort option, then reload. Log out and in again. Is the cart kept (Q9)? |
| Risks to watch | Wrong product in the cart. Badge and cart out of step. An order with a wrong total. A customer stuck with no error message. |
| Output | Session notes: time used, areas covered, defects with steps and screenshots, questions, and areas still not covered. |

**Notes for other problem users.** These go in follow-up charters:

- `visual_user`: the Checkout button sits in the header at the top right. The cart icon is pushed below it (screenshot taken on the cart page). This supports TC23 as a manual layout check.
- `performance_glitch_user`: login takes several seconds. TC05 covers it with a time limit.
- `error_user`: not explored yet. It needs its own charter.

### Defect DEF-01: an empty cart can be checked out

I found this defect when I ran TC17 by hand. It happens with `standard_user`, so it is not one of the known problem-user bugs.

| Field | Detail |
|---|---|
| ID | DEF-01 |
| Title | An empty cart can be checked out, and a $0.00 order is confirmed |
| Found by | TC17, manual run |
| Environment | <https://www.saucedemo.com/>, `standard_user`, desktop Chrome. Reproduced on 3 December 2026. |
| Severity | Major. A customer gets "Thank you for your order!" for an order with no products. In a real shop this creates empty orders. |
| Priority | P2 |
| Pre-conditions | Logged in. The cart is empty. No cart badge is shown. |
| Steps | 1. Open the cart.<br>2. Click Checkout.<br>3. Enter Asha / Kumar / 600001. Click Continue.<br>4. Click Finish. |
| Expected result | Step 2: Checkout is disabled, so no order can be placed (A2). The business rules also say that Finish "places the order". An order with no products is not valid. |
| Actual result | Step 2: Checkout is enabled and opens "Checkout: Your Information".<br>Step 3: the overview lists no products. It shows Item total $0, Tax $0.00, Total $0.00.<br>Step 4: "Thank you for your order!" is shown. |
| Also seen | The item total shows `$0`. The tax and the total show `$0.00`. The money format is not the same. |
| Evidence | Automated test `checkout.spec.ts` › TC17. It fails at step 2 with "Expected: disabled, Received: enabled". It is marked with `test.fail()`, so the suite stays green while DEF-01 is open. |
| Open question | Q2 has no answer. If the product owner says an empty checkout is allowed, close DEF-01 and change TC17. |

## 3. Strategy

**UI layer (Playwright):** the P1 and P2 journeys: login and the locked-out error, sorting, cart badge and contents, full checkout, required-field errors, Cancel, the empty-cart block, and URL access after logout. These prove the rules work together in a real browser. The smoke tests (TC01, TC14, TC19) also run on a mobile screen size.

**API or unit layer (if the client has one):** tax and total calculation with rounding, the sort comparator, field validation rules, and the session check on each route. These run faster there and can cover many data combinations.

**Manual:** usability (TC22), visual layout and screen readers (TC23, TC24), rules not yet confirmed (TC18), and the `problem_user` charter.

**Biggest remaining risk:** Finish confirms an order even when the cart is empty (DEF-01). No server-side order is visible. We cannot prove that a real order was placed with the right total.
