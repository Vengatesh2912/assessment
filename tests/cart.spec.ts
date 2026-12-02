import { test, expect } from '../fixtures/test';
import { products } from '../test-data';

test.describe('Cart', () => {
  test('TC09 adding one item shows badge 1 and a Remove button', async ({
    loggedIn: inventory,
    header,
  }) => {
    await expect(header.cartBadge).toBeHidden();

    await inventory.addToCart(products.backpack);

    await expect(header.cartBadge).toHaveText('1');
    await expect(inventory.removeButton(products.backpack)).toBeVisible();
  });

  test('TC10 adding two items and removing one updates the badge and the cart contents', async ({
    loggedIn: inventory,
    header,
    cartPage,
  }) => {
    await inventory.addToCart(products.backpack, products.bikeLight);
    await expect(header.cartBadge).toHaveText('2');

    await inventory.removeFromCart(products.backpack);
    await expect(header.cartBadge).toHaveText('1');
    await expect(inventory.addButton(products.backpack)).toBeVisible();

    await header.openCart();
    await expect(cartPage.itemNames).toHaveText([products.bikeLight]);
  });

  test('TC11 removing the last item on the cart page empties the cart and hides the badge', async ({
    loggedIn: inventory,
    header,
    cartPage,
  }) => {
    await inventory.addToCart(products.backpack);
    await header.openCart();
    await expect(cartPage.itemNames).toHaveText([products.backpack]);

    await cartPage.removeItem(products.backpack);

    await expect(cartPage.items).toHaveCount(0);
    await expect(header.cartBadge).toBeHidden();
  });

  test('TC12 badge counts every product and is hidden again at zero', async ({
    loggedIn: inventory,
    header,
  }) => {
    const allNames = await inventory.getNames();
    await expect(header.cartBadge).toBeHidden();

    await inventory.addToCart(...allNames);
    await expect(header.cartBadge).toHaveText(String(allNames.length));

    await inventory.removeFromCart(...allNames);
    await expect(header.cartBadge).toBeHidden();
  });

  test('TC13 cart is kept after a page reload and navigation', async ({
    page,
    loggedIn: inventory,
    header,
    cartPage,
  }) => {
    await inventory.addToCart(products.backpack, products.bikeLight);
    await expect(header.cartBadge).toHaveText('2');

    await page.reload();
    await expect(header.cartBadge).toHaveText('2');

    await header.openCart();
    await expect(cartPage.itemNames).toHaveText([products.backpack, products.bikeLight]);

    await cartPage.continueShopping();
    await expect(header.cartBadge).toHaveText('2');
  });
});
