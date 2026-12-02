import { test, expect } from '../fixtures/test';
import { env } from '../config/env';
import { messages, productsTitle } from '../test-data';

test.describe('Login', () => {
  test('TC01 standard user logs in and sees the products page', { tag: '@smoke' }, async ({
    page,
    loginPage,
    inventoryPage,
  }) => {
    await loginPage.goto();
    await loginPage.login(env.users.standard, env.password);

    await expect(page).toHaveURL(/\/inventory\.html$/);
    await expect(inventoryPage.title).toHaveText(productsTitle);
    await expect(inventoryPage.items.first()).toBeVisible();
  });

  test('TC02 locked-out user sees the locked-out error and stays on the login page', async ({
    page,
    loginPage,
  }) => {
    await loginPage.goto();
    await loginPage.login(env.users.lockedOut, env.password);

    await expect(loginPage.error).toHaveText(messages.lockedOut);
    await expect(loginPage.loginButton).toBeVisible();
    await expect(page).not.toHaveURL(/inventory/);
  });

  test('TC03 wrong password shows the no-match error', async ({ page, loginPage }) => {
    await loginPage.goto();
    await loginPage.login(env.users.standard, `${env.password}-wrong`);

    await expect(loginPage.error).toHaveText(messages.noMatch);
    await expect(page).not.toHaveURL(/inventory/);
  });

  const requiredFieldCases = [
    { field: 'username', username: '', password: env.password, error: messages.usernameRequired },
    { field: 'password', username: env.users.standard, password: '', error: messages.passwordRequired },
  ];

  for (const { field, username, password, error } of requiredFieldCases) {
    test(`TC04 empty ${field} shows "${error}"`, async ({ page, loginPage }) => {
      await loginPage.goto();
      await loginPage.login(username, password);

      await expect(loginPage.error).toHaveText(error);
      await expect(page).not.toHaveURL(/inventory/);
    });
  }

  test('TC05 performance glitch user reaches the products page within the time limit', async ({
    loginPage,
    inventoryPage,
  }) => {
    await loginPage.goto();
    const started = Date.now();
    await loginPage.login(env.users.performanceGlitch, env.password);

    // Built-in wait with the agreed limit (assumption A6). No fixed sleep.
    await expect(inventoryPage.title).toHaveText(productsTitle, { timeout: env.maxLoginMs });
    test.info().annotations.push({
      type: 'login time (ms)',
      description: String(Date.now() - started),
    });
  });
});

test.describe('Accessibility', () => {
  test('TC24 user logs in with the keyboard only', async ({ page, loginPage, inventoryPage }) => {
    await loginPage.goto();

    await page.keyboard.press('Tab');
    await expect(loginPage.username).toBeFocused();
    await page.keyboard.type(env.users.standard);

    await page.keyboard.press('Tab');
    await expect(loginPage.password).toBeFocused();
    await page.keyboard.type(env.password);

    await page.keyboard.press('Enter');
    await expect(inventoryPage.title).toHaveText(productsTitle);
  });
});
