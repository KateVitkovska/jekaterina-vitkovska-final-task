import type { Page } from '@playwright/test';

/** Shared base for every automationexercise.com page object. */
export abstract class BaseShopPage {
  /** URL path of the page, relative to baseURL (e.g. '/products'). */
  protected abstract readonly path: string;

  constructor(protected readonly page: Page) {}

  /** Opens the page directly and verifies it loaded. */
  async goto(): Promise<void> {
    await this.page.goto(this.path);
    await this.assertOnPage();
  }

  /** Every page must define how to verify "I am on this page". */
  abstract assertOnPage(): Promise<void>;
}