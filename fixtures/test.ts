import { test as base, expect } from '@playwright/test';
import { env } from '../config/env';
import { productsTitle } from '../test-data';
import { LoginPage } from '../pages/LoginPage';
import { InventoryPage } from '../pages/InventoryPage';
import { CartPage } from '../pages/CartPage';
import { CheckoutInformationPage } from '../pages/CheckoutInformationPage';
import { CheckoutOverviewPage } from '../pages/CheckoutOverviewPage';
import { CheckoutCompletePage } from '../pages/CheckoutCompletePage';
import { Header } from '../pages/components/Header';

type Fixtures = {
  loginPage: LoginPage;
  inventoryPage: InventoryPage;
  header: Header;
  cartPage: CartPage;
  checkoutInfoPage: CheckoutInformationPage;
  checkoutOverviewPage: CheckoutOverviewPage;
  checkoutCompletePage: CheckoutCompletePage;
  /** Logs in as env.customerUser through the UI and returns the products page. */
  loggedIn: InventoryPage;
};

/**
 * Every test gets a new browser context, so cookies, local storage and the cart
 * never leak between tests. Tests can run alone and in any order.
 */
export const test = base.extend<Fixtures>({
  loginPage: async ({ page }, use) => use(new LoginPage(page)),
  inventoryPage: async ({ page }, use) => use(new InventoryPage(page)),
  header: async ({ page }, use) => use(new Header(page)),
  cartPage: async ({ page }, use) => use(new CartPage(page)),
  checkoutInfoPage: async ({ page }, use) => use(new CheckoutInformationPage(page)),
  checkoutOverviewPage: async ({ page }, use) => use(new CheckoutOverviewPage(page)),
  checkoutCompletePage: async ({ page }, use) => use(new CheckoutCompletePage(page)),

  loggedIn: async ({ loginPage, inventoryPage }, use) => {
    await loginPage.goto();
    await loginPage.login(env.customerUser, env.password);
    await expect(inventoryPage.title).toHaveText(productsTitle);
    await expect(inventoryPage.items.first()).toBeVisible();
    await use(inventoryPage);
  },
});

export { expect };
