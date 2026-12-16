import { expect, type Locator } from '@playwright/test';
import { BaseShopPage } from './BaseShopPage';
import { parsePrice } from '../../utils/price';

export class ProductsPage extends BaseShopPage {
  protected readonly path = '/products';

  readonly allProductsHeading = this.page.getByRole('heading', { name: 'All Products' });
  readonly searchedProductsHeading = this.page.getByRole('heading', { name: 'Searched Products' });
  readonly searchInput = this.page.locator('#search_product');
  readonly searchButton = this.page.locator('#submit_search');
  readonly productCards = this.page.locator('.features_items .product-image-wrapper');
  readonly productNames = this.page.locator('.features_items .productinfo p');

  // "Added!" modal shown after Add to cart
  readonly cartModal = this.page.locator('#cartModal');
  readonly continueShoppingButton = this.cartModal.getByRole('button', { name: 'Continue Shopping' });
  readonly viewCartLink = this.cartModal.getByRole('link', { name: 'View Cart' });

    /** Opens /products and waits for the product grid (the /products page response). */
  async goto(): Promise<void> {
    await this.loadPage(() => this.page.goto(this.path), /^\/products$/);
    await this.assertOnPage();
  }

  async assertOnPage(): Promise<void> {
    await expect(this.page).toHaveURL(/\/products/);
    await expect(this.productCards.first()).toBeVisible();
  }

  productCard(index: number): Locator {
    return this.productCards.nth(index);
  }

  async getProductInfo(index: number): Promise<{ name: string; price: number }> {
    const info = this.productCard(index).locator('.productinfo');
    return {
      name: (await info.locator('p').innerText()).trim(),
      price: parsePrice(await info.locator('h2').innerText()),
    };
  }

  /** Names of all product cards currently shown in the grid. */
  async getProductNames(): Promise<string[]> {
    await expect(this.productNames.first()).toBeVisible();
    const names = await this.productNames.allInnerTexts();
    return names.map((name) => name.trim());
  }


  /** Hovers over a product card and clicks Add to cart in the overlay. */
  async addProductToCart(index: number): Promise<void> {
    const card = this.productCard(index);
    await card.hover();
    await card.locator('.product-overlay .add-to-cart').click();
    await expect(this.cartModal).toBeVisible();
  }

  async continueShopping(): Promise<void> {
    await this.continueShoppingButton.click();
    await expect(this.cartModal).toBeHidden();
  }

    async viewCart(): Promise<void> {
    await this.loadPage(() => this.viewCartLink.click(), /^\/view_cart$/);
  }

  async search(keyword: string): Promise<void> {
    await this.searchInput.fill(keyword);
    await this.searchButton.click();
    await expect(this.searchedProductsHeading).toBeVisible();
  }

    async openProductDetails(index: number): Promise<void> {
    await this.loadPage(
      () => this.productCard(index).getByRole('link', { name: 'View Product' }).click(),
      /^\/product_details\/\d+$/,
    );
  }}