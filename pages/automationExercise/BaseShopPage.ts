import { expect, type Page, type Response } from '@playwright/test';
import { isTemporaryServerError } from '../../utils/http';

/** Shared base for every automationexercise.com page object. */
export abstract class BaseShopPage {
  /** URL path of the page, relative to baseURL (e.g. '/products'). */
  protected abstract readonly path: string;

  constructor(protected readonly page: Page) {}

  /** Opens the page directly and verifies it loaded. */
  async goto(): Promise<void> {
    await this.loadPage(() => this.page.goto(this.path));
    await this.assertOnPage();
  }

  /** Every page must define how to verify "I am on this page". */
  abstract assertOnPage(): Promise<void>;

  /**
   * Runs an action that loads a new page (goto or a link click), waits for the
   * page's HTML response and checks its HTTP status. A temporary server error
   * (429/5xx) is retried by reloading; any other error fails immediately with
   * a clear message instead of a timeout further down the test.
   */
  protected async loadPage(action: () => Promise<unknown>, pathPattern?: RegExp): Promise<void> {
    const pageResponse = this.page.waitForResponse(
      (response) =>
        response.request().isNavigationRequest() &&
        response.request().frame() === this.page.mainFrame() &&
        (!pathPattern || pathPattern.test(new URL(response.url()).pathname)),
    );
    await action();
    let response: Response = await pageResponse;

    await expect(async () => {
      if (isTemporaryServerError(response.status())) {
        const reloaded = await this.page.reload();
        if (!reloaded) throw new Error(`Reload of ${this.page.url()} returned no response`);
        response = reloaded;
      }
      expect(
        isTemporaryServerError(response.status()),
        `temporary server error: HTTP ${response.status()} from ${response.url()}`,
      ).toBe(false);
    }).toPass({ intervals: [1_000, 2_000, 4_000], timeout: 20_000 });

    expect(response.status(), `HTTP status of ${response.url()}`).toBeLessThan(400);
  }
}