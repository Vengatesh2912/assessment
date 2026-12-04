# Section C: speaking notes

Live, 20 minutes. Aim for about 5 minutes per question, then let the interviewer ask.

---

## C1. "Checkout has been failing for some users since this morning"

"I treat it as urgent. I reply to the client within 15 minutes. I find out who is affected and what changed. I reproduce it with the affected users' conditions. I separate code, data and environment causes. I stop the impact first, then prove the root cause. I update the client on a fixed schedule the whole time."

### Step 1. Reply and ask first (first 15 minutes)

Reply at once: "Thanks, we're on it. Treating it as high priority."

Then ask:

| Question | Why I ask it |
|---|---|
| What exactly fails? Which step, and what error or screen do users see? | Cart, details, overview and payment point to different systems. |
| Is money taken when checkout fails? | Charged with no order is the worst case. It decides severity. |
| Who is affected? All users or some? Any pattern: browser, device, country, payment method, products, new or returning customers? | "Some users" means something is different about them. That is my first clue. |
| When exactly did it start? Is it still happening? | I match the start time with changes. |
| Can you send 2 or 3 examples: user, order ID, time, screenshot? | Real examples let me find the exact requests in the logs. |
| Did anything change: a release, a config change, a promotion, a new payment option? | Most incidents start with a change. |

Severity: checkout is the revenue path, so I treat it as P1 until the facts say otherwise. I agree the severity with the client.

### Step 2. Where I look

1. **Monitoring.** Checkout error rate, payment success rate, conversion and response time, by minute. I find the exact start time and compare with yesterday.
2. **Recent changes around that time.** Releases, feature flags, config changes, database changes, expired certificates, and the status pages of third parties such as the payment provider or tax service. My key question: "What changed at 08:40?"
3. **Logs and traces.** I filter by the example order IDs and the checkout endpoints. I look for error codes and the failing call, plus browser console errors for front-end problems.
4. **Test results.** The last regression run, the release pipeline, production smoke tests. If the checkout tests passed, I ask what the failing users have that our tests do not cover.
5. **Support tickets.** For more examples and patterns.

### Step 3. Reproduce and narrow down

- I reproduce it with the **failing users' conditions**: the same browser, products, country or postcode, and payment method.
- I try production with a test account, if that is allowed. I also try staging on the same release.
- **I change one thing at a time.** Does it fail in Chrome and Safari? With every product, or one? For new carts, or only old ones?
- I compare a failing request with a working one, field by field.
- I write down the shortest steps that always fail. The developers need these.

### Step 4. Product defect, data problem or environment problem?

| Type | Signs | Example |
|---|---|---|
| **Product defect** | It fails on a clean environment with clean data on the new version. It worked on the previous version. A code change touches this path. | The new release breaks the tax calculation for one country. |
| **Data problem** | Only some records fail: one product, customer or address. The same steps with other data work. | A product was saved with no price, so any cart with it fails. |
| **Environment or config problem** | It fails in one environment only, or it started without a release. Errors follow time or load, not user actions: timeouts, 5xx from a dependency. | An expired payment certificate, a wrong config value, a third party that is down, or rate limits. |

It is often a mix. For example, bad data can hit code that does not handle it. Then we need a data fix **and** a code fix.

### Step 5. Stop the impact, then find the root cause

- If a release is the likely cause, I suggest a rollback or turning off the feature flag. **I stop the impact first and find the root cause after.**
- I confirm the root cause with evidence. The failure goes away with the fix, the steps fail before and pass after, and the monitoring is back to normal.
- I ask "why did our tests miss it?" Then I add the missing regression test, test data or alert.

### Step 6. Updating the client

- **First reply within 15 minutes.** I acknowledge, give the severity, say what we are checking and when the next update comes.
- **Fixed schedule.** For a P1, every 30 to 60 minutes, even with no news: "No change yet. We ruled out X and are checking Y next."
- **Plain language.** Who is affected, how many, since when, whether money was taken, any workaround, the next step, and the next update time.
- **At the close:** the root cause in one sentence, the fix, how we checked it, and what stops it happening again. Then a short review with the team.
---

## C2. "Tell us about a recent production issue you identified"

**1. What happened and how I found it**

"We recently released role-based access control, or RBAC, on our platform. Right after the release, some customers could not do certain actions, such as updating the user metadata and user creation. The system blocked them because their role was missing a permission.

I am the only QA in our platform team. So after every release, I do two things. First, I run a sanity check on production to make sure the basic features still work. Second, I keep on moitoring the Sustenance Engineering board for customer tickets caused by our release.

This time, a customer ticket came in on that board while I was still running the sanity check. I had not yet started validating the new stories on production. I picked up the ticket straight away.

The impact is with users who have the User's admin role could not do the end user's metadata update or create any new users after the release however the issue is fixed in 25 to 20min by adding those configurations"

**2. Root cause**

"I repeated the blocked action and opened the browser's network tab. The API call for that action returned **403 Forbidden**. A 403, not a 401, means the user is logged in but not allowed. So it pointed straight to permissions, not to a login problem or a code failure.

[I then checked the role's permissions in the DB and confirmed the permission was not properly mapped.]

The root cause: during the release, the new permissions were not mapped to the right roles. [Once the mapping was added, the action worked again.]"

**3. Explaining it to the client**

"I have communicated in our team's common channel. I kept it simple. I said: 'After today's update, some users with the User admin role can't perform the User update and user creation. Their work and data are not affected. It's a missing access setting for that role, not a fault in the feature.'

When the fix was live, I checked it myself on production and confirmed with doing a round of validation on the client account with the test user, that the admin could able to create or update the user again."

**4. Stopping it happening again**

"[What I changed. For example: a role and permission check added to the release checklist, a sanity test for each role, or an API test that checks each role gets the right access.]

[Since then, it has caught … / every release since has gone out with the right permissions.]"

**5. Looking back**


- "For a release that changes access, I would test the new feature with each role first in my production sanity, not after the basic checks. The riskiest change should be checked first."
- "I would ask for the role-to-permission mapping to be a signed-off step in the release checklist, so it cannot be missed."