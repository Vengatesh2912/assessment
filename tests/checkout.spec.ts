import { test, expect } from '../fixtures/test';
import { env } from '../config/env';
import { customer, messages, products, productsTitle } from '../test-data';
import { sumCents } from '../utils/money';

test.describe('Checkout', () => {
  test('TC14 full checkout: total equals item total plus tax, and the cart is empty afterwards', { tag: '@smoke' }, async ({
    loggedIn: inventory,
    header,
    cartPage,
    checkoutInfoPage,
    checkoutOverviewPage: overview,
    checkoutCompletePage,
  }) => {
    const chosen = [products.backpack, products.fleeceJacket];
    await inventory.addToCart(...chosen);
    await header.openCart();
    await expect(cartPage.itemNames).toHaveText(chosen);

    await cartPage.checkout();
    await checkoutInfoPage.submit(customer);

    await expect(overview.itemNames).toHaveText(chosen);
    const itemPrices = await overview.getItemPrices();
    const itemTotal = await overview.getItemTotal();
    const tax = await overview.getTax();
    const total = await overview.getTotal();

    expect(itemTotal, 'item total = sum of item prices').toBe(sumCents(itemPrices));
    expect(total, 'total = item total + tax').toBe(itemTotal + tax);
    // Assumption A3: tax is a fixed rate of the item total, rounded to the cent.
    expect(tax, `tax = ${env.taxRate * 100}% of item total`).toBe(Math.round(itemTotal * env.taxRate));

    await overview.finish();
    await expect(checkoutCompletePage.completeHeader).toHaveText(messages.orderComplete);
    await expect(header.cartBadge).toBeHidden();

    await header.openCart();
    await expect(cartPage.items).toHaveCount(0);
  });

  const missingFieldCases = [
    { field: 'first name', data: { ...customer, firstName: '' }, error: messages.firstNameRequired },
    { field: 'last name', data: { ...customer, lastName: '' }, error: messages.lastNameRequired },
    { field: 'postal code', data: { ...customer, postalCode: '' }, error: messages.postalCodeRequired },
  ];

  for (const { field, data, error } of missingFieldCases) {
    test(`TC15 missing ${field} shows "${error}"`, async ({
      page,
      loggedIn: inventory,
      header,
      cartPage,
      checkoutInfoPage,
    }) => {
      await inventory.addToCart(products.backpack);
      await header.openCart();
      await cartPage.checkout();

      await checkoutInfoPage.submit(data);

      await expect(checkoutInfoPage.error).toHaveText(error);
      await expect(page).toHaveURL(/checkout-step-one\.html$/);
    });
  }

  test('TC16 cancel on the overview page goes back without placing the order', async ({
    page,
    loggedIn: inventory,
    header,
    cartPage,
    checkoutInfoPage,
    checkoutOverviewPage: overview,
    checkoutCompletePage,
  }) => {
    await inventory.addToCart(products.backpack);
    await header.openCart();
    await cartPage.checkout();
    await checkoutInfoPage.submit(customer);
    await expect(overview.finishButton).toBeVisible();

    await overview.cancel();

    await expect(inventory.title).toHaveText(productsTitle);
    await expect(page).toHaveURL(/inventory\.html$/);
    await expect(checkoutCompletePage.completeHeader).toBeHidden();
    await expect(header.cartBadge).toHaveText('1');

    await header.openCart();
    await expect(cartPage.itemNames).toHaveText([products.backpack]);
  });

  // Known defect DEF-01: an empty cart can be checked out, and a $0.00 order is confirmed.
  // test.fail() reports this test as passed while it fails, so the suite stays green.
  // When DEF-01 is fixed, Playwright reports "Expected to fail, but passed". Then delete the test.fail() line.
  test('TC17 Checkout is disabled when the cart is empty (known defect DEF-01)', async ({
    loggedIn,
    header,
    cartPage,
  }) => {
    test.fail(true, 'DEF-01: an empty cart can be checked out, and a $0.00 order is confirmed.');

    await expect(header.cartBadge).toBeHidden();
    await header.openCart();
    await expect(cartPage.items).toHaveCount(0);

    await expect(cartPage.checkoutButton, 'A2: no checkout with an empty cart').toBeDisabled();
  });
});
