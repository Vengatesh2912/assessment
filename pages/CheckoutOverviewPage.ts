import type { Locator, Page } from '@playwright/test';
import { toCents } from '../utils/money';

/** Checkout step two: "Checkout: Overview". All amounts are returned in cents. */
export class CheckoutOverviewPage {
  readonly title: Locator;
  readonly itemNames: Locator;
  readonly itemPrices: Locator;
  readonly itemTotalLabel: Locator;
  readonly taxLabel: Locator;
  readonly totalLabel: Locator;
  readonly finishButton: Locator;
  readonly cancelButton: Locator;

  constructor(page: Page) {
    this.title = page.getByTestId('title');
    this.itemNames = page.getByTestId('inventory-item-name');
    this.itemPrices = page.getByTestId('inventory-item-price');
    this.itemTotalLabel = page.getByTestId('subtotal-label');
    this.taxLabel = page.getByTestId('tax-label');
    this.totalLabel = page.getByTestId('total-label');
    this.finishButton = page.getByTestId('finish');
    this.cancelButton = page.getByTestId('cancel');
  }

  async getItemPrices(): Promise<number[]> {
    await this.itemPrices.first().waitFor();
    return (await this.itemPrices.allTextContents()).map(toCents);
  }

  async getItemTotal(): Promise<number> {
    return toCents(await this.itemTotalLabel.textContent());
  }

  async getTax(): Promise<number> {
    return toCents(await this.taxLabel.textContent());
  }

  async getTotal(): Promise<number> {
    return toCents(await this.totalLabel.textContent());
  }

  async finish(): Promise<void> {
    await this.finishButton.click();
  }

  async cancel(): Promise<void> {
    await this.cancelButton.click();
  }
}
