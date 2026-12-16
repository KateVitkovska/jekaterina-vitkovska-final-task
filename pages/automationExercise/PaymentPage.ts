import { expect } from '@playwright/test';
import { BaseShopPage } from './BaseShopPage';
import type { CardDetails } from '../../utils/types';

export class PaymentPage extends BaseShopPage {
  protected readonly path = '/payment';

  readonly nameOnCardInput = this.page.locator('[data-qa="name-on-card"]');
  readonly cardNumberInput = this.page.locator('[data-qa="card-number"]');
  readonly cvcInput = this.page.locator('[data-qa="cvc"]');
  readonly expiryMonthInput = this.page.locator('[data-qa="expiry-month"]');
  readonly expiryYearInput = this.page.locator('[data-qa="expiry-year"]');
  readonly payButton = this.page.locator('[data-qa="pay-button"]');

  async assertOnPage(): Promise<void> {
    await expect(this.page).toHaveURL(/\/payment$/);
    await expect(this.payButton).toBeVisible();
  }

  /** Fills the card form and clicks "Pay and Confirm Order". */
  async payWith(card: CardDetails): Promise<void> {
    await this.nameOnCardInput.fill(card.nameOnCard);
    await this.cardNumberInput.fill(card.cardNumber);
    await this.cvcInput.fill(card.cvc);
    await this.expiryMonthInput.fill(card.expiryMonth);
    await this.expiryYearInput.fill(card.expiryYear);
    await this.payButton.click();
    await this.page.waitForURL('**/payment_done/**');
  }
}