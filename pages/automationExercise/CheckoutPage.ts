import { expect } from '@playwright/test';
import { BaseShopPage } from './BaseShopPage';
import type { ShopUser } from '../../utils/types';

export class CheckoutPage extends BaseShopPage {
  protected readonly path = '/checkout';

  readonly deliveryAddress = this.page.locator('#address_delivery');
  readonly deliveryName = this.deliveryAddress.locator('.address_firstname');
  readonly deliveryAddressLines = this.deliveryAddress.locator('.address_address1');
  readonly deliveryCityStateZip = this.deliveryAddress.locator('.address_city');
  readonly deliveryCountry = this.deliveryAddress.locator('.address_country_name');
  readonly deliveryPhone = this.deliveryAddress.locator('.address_phone');
  readonly orderCommentInput = this.page.locator('textarea[name="message"]');
  readonly placeOrderButton = this.page.getByRole('link', { name: 'Place Order' });

  async assertOnPage(): Promise<void> {
    await expect(this.page).toHaveURL(/\/checkout/);
    await expect(this.deliveryAddress).toBeVisible();
  }

  /** Verifies the delivery address matches the data entered at registration. */
  async assertDeliveryAddress(user: ShopUser): Promise<void> {
    await expect(this.deliveryName).toHaveText(`${user.title}. ${user.firstName} ${user.lastName}`);
    await expect(this.deliveryAddressLines).toHaveText([user.company, user.address1, user.address2]);
    await expect(this.deliveryCityStateZip).toHaveText(`${user.city} ${user.state} ${user.zipcode}`);
    await expect(this.deliveryCountry).toHaveText(user.country);
    await expect(this.deliveryPhone).toHaveText(user.mobileNumber);
  }

  async placeOrder(comment?: string): Promise<void> {
    if (comment) {
      await this.orderCommentInput.fill(comment);
    }
    await this.loadPage(() => this.placeOrderButton.click(), /^\/payment$/);
  }
}