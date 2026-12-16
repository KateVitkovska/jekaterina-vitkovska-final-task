import { expect } from '@playwright/test';
import { BaseShopPage } from './BaseShopPage';

export class ProductDetailPage extends BaseShopPage {
  protected readonly path = '/product_details/1';

  readonly productInfo = this.page.locator('.product-information');
  readonly name = this.productInfo.locator('h2');
  readonly category = this.productInfo.locator('p', { hasText: 'Category:' });
  readonly price = this.productInfo.locator('span > span');
  readonly availability = this.productInfo.locator('p', { hasText: 'Availability:' });
  readonly condition = this.productInfo.locator('p', { hasText: 'Condition:' });
  readonly brand = this.productInfo.locator('p', { hasText: 'Brand:' });
  readonly quantityInput = this.page.locator('#quantity');
  readonly addToCartButton = this.productInfo.getByRole('button', { name: 'Add to cart' });

  async assertOnPage(): Promise<void> {
    await expect(this.page).toHaveURL(/\/product_details\/\d+/);
    await expect(this.productInfo).toBeVisible();
  }

  /** Verifies every product field is present and has a non-empty value. */
  async assertProductInfoComplete(): Promise<void> {
    await expect(this.name).toHaveText(/\S+/);
    await expect(this.category).toHaveText(/Category:\s*\S+/);
    await expect(this.price).toHaveText(/Rs\.\s*\d+/);
    await expect(this.availability).toHaveText(/Availability:\s*\S+/);
    await expect(this.condition).toHaveText(/Condition:\s*\S+/);
    await expect(this.brand).toHaveText(/Brand:\s*\S+/);
    await expect(this.addToCartButton).toBeVisible();
  }
}