import type { Locator, Page } from '@playwright/test';

/** "Checkout: Complete!" page shown after Finish. */
export class CheckoutCompletePage {
  readonly title: Locator;
  readonly completeHeader: Locator;
  readonly backHomeButton: Locator;

  constructor(page: Page) {
    this.title = page.getByTestId('title');
    this.completeHeader = page.getByTestId('complete-header');
    this.backHomeButton = page.getByTestId('back-to-products');
  }
}
