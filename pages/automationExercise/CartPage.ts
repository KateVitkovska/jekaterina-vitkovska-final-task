import { expect, type Locator } from '@playwright/test';
import { BaseShopPage } from './BaseShopPage';
import { parsePrice } from '../../utils/price';
import type { CartRow } from '../../utils/types';

export class CartPage extends BaseShopPage {
  protected readonly path = '/view_cart';

  readonly cartTable = this.page.locator('#cart_info_table');
  readonly productRows = this.cartTable.locator('tbody tr[id^="product-"]');
  readonly emptyCartMessage = this.page.locator('#empty_cart');
  readonly proceedToCheckoutButton = this.page.getByText('Proceed To Checkout');

  async assertOnPage(): Promise<void> {
    await expect(this.page).toHaveURL(/\/view_cart/);
    await expect(this.page.getByText('Shopping Cart')).toBeVisible();
  }

  rowFor(productName: string): Locator {
    return this.productRows.filter({ hasText: productName });
  }

  /** Reads every row of the cart table into typed objects. */
  async getRows(): Promise<CartRow[]> {
    const rows: CartRow[] = [];
    for (const row of await this.productRows.all()) {
      rows.push({
        name: (await row.locator('.cart_description h4').innerText()).trim(),
        price: parsePrice(await row.locator('.cart_price').innerText()),
        quantity: Number((await row.locator('.cart_quantity').innerText()).trim()),
        total: parsePrice(await row.locator('.cart_total_price').innerText()),
      });
    }
    return rows;
  }

  /** Sum of all line totals: the cart page shows no grand total of its own. */
  async calculateCartTotal(): Promise<number> {
    const rows = await this.getRows();
    return rows.reduce((sum, row) => sum + row.total, 0);
  }

  async deleteProduct(productName: string): Promise<void> {
    await this.rowFor(productName).locator('.cart_quantity_delete').click();
  }

  async assertProductRemoved(productName: string): Promise<void> {
    await expect(this.rowFor(productName)).toHaveCount(0);
  }

  async assertCartEmpty(): Promise<void> {
    await expect(this.emptyCartMessage).toBeVisible();
    await expect(this.emptyCartMessage).toContainText('Cart is empty!');
  }

  async proceedToCheckout(): Promise<void> {
    await this.proceedToCheckoutButton.click();
    await this.page.waitForURL('**/checkout');
  }
}