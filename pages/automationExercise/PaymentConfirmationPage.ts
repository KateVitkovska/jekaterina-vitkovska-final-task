import { expect } from '@playwright/test';
import { BaseShopPage } from './BaseShopPage';

export class PaymentConfirmationPage extends BaseShopPage {
  protected readonly path = '/payment_done/';

  readonly orderPlacedHeading = this.page.locator('[data-qa="order-placed"]');
  readonly confirmationMessage = this.page.getByText('Congratulations! Your order has been confirmed!');
  readonly downloadInvoiceLink = this.page.getByRole('link', { name: 'Download Invoice' });
  readonly continueButton = this.page.locator('[data-qa="continue-button"]');

  async assertOnPage(): Promise<void> {
    await expect(this.page).toHaveURL(/\/payment_done\//);
    await expect(this.orderPlacedHeading).toBeVisible();
  }

    async assertOrderPlaced(): Promise<void> {
    await this.assertOnPage();
    await expect(this.orderPlacedHeading).toHaveText('Order Placed!');
    await expect(this.confirmationMessage).toBeVisible();
    await expect(this.downloadInvoiceLink).toBeVisible();
  }

  /**
   * The number at the end of the /payment_done/<n> URL.
   * On this site it is the order total (e.g. 500 for Rs. 500), not an order ID:
   * the confirmation page displays no order ID at all.
   */
  getAmountFromUrl(): number {
    const match = new URL(this.page.url()).pathname.match(/\/payment_done\/(\d+)/);
    if (!match) {
      throw new Error(`No amount in URL ${this.page.url()}`);
    }
    return Number(match[1]);
  }}