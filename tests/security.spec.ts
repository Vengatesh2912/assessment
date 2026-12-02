import { test, expect } from '../fixtures/test';
import { messages } from '../test-data';

test.describe('Access control', () => {
  test('TC19 after logout, opening the products page by URL shows the login page', { tag: '@smoke' }, async ({
    page,
    loggedIn: inventory,
    header,
    loginPage,
  }) => {
    await header.logout();
    await expect(loginPage.loginButton).toBeVisible();

    await inventory.goto();

    await expect(loginPage.error).toHaveText(messages.notLoggedIn('/inventory.html'));
    await expect(loginPage.loginButton).toBeVisible();
    await expect(inventory.items).toHaveCount(0);
    await expect(page).not.toHaveURL(/inventory\.html/);
  });

  const innerPages = [
    '/inventory-item.html?id=4',
    '/cart.html',
    '/checkout-step-one.html',
    '/checkout-step-two.html',
    '/checkout-complete.html',
  ];

  for (const url of innerPages) {
    test(`TC20 user who never logged in cannot open ${url} by URL`, async ({ page, loginPage }) => {
      const pathOnly = url.split('?')[0];

      await page.goto(url);

      await expect(loginPage.error).toHaveText(messages.notLoggedIn(pathOnly));
      await expect(loginPage.loginButton).toBeVisible();
      await expect(page).not.toHaveURL(new RegExp(pathOnly.replace('.', '\\.')));
    });
  }

  test('TC21 browser Back after logout does not show the products page', async ({
    page,
    loggedIn: inventory,
    header,
    loginPage,
  }) => {
    await header.logout();
    await expect(loginPage.loginButton).toBeVisible();

    await page.goBack();

    await expect(page).not.toHaveURL(/inventory\.html/);
    await expect(loginPage.loginButton).toBeVisible();
    await expect(inventory.items).toHaveCount(0);
  });
});
