import { test, expect } from '../fixtures/test';

const ascending = (a: number, b: number) => a - b;
const descending = (a: number, b: number) => b - a;

test.describe('Product sorting', () => {
  test('TC06 default sort is name A to Z, and Z to A reverses the whole list', async ({
    loggedIn: inventory,
  }) => {
    const shownNames = await inventory.getNames();
    const aToZ = [...shownNames].sort((a, b) => a.localeCompare(b));

    await expect(inventory.activeSortOption).toHaveText('Name (A to Z)');
    await expect(inventory.itemNames).toHaveText(aToZ);

    await inventory.sortBy('za');
    await expect(inventory.itemNames).toHaveText([...aToZ].reverse());
  });

  test('TC07 sorts by price low to high across the whole list', async ({ loggedIn: inventory }) => {
    const pricesBefore = await inventory.getPrices();
    expect(pricesBefore.length, 'need more than one product to test sorting').toBeGreaterThan(1);

    await inventory.sortBy('lohi');

    await expect(inventory.activeSortOption).toHaveText('Price (low to high)');
    // Compares every price, and proves no product was lost or added.
    await expect.poll(() => inventory.getPrices()).toEqual([...pricesBefore].sort(ascending));
  });

  test('TC08 sorts by price high to low across the whole list', async ({ loggedIn: inventory }) => {
    const pricesBefore = await inventory.getPrices();
    expect(pricesBefore.length, 'need more than one product to test sorting').toBeGreaterThan(1);

    await inventory.sortBy('hilo');

    await expect(inventory.activeSortOption).toHaveText('Price (high to low)');
    await expect.poll(() => inventory.getPrices()).toEqual([...pricesBefore].sort(descending));
  });
});
