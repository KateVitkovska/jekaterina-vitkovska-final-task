import { expect, type APIRequestContext, type APIResponse } from '@playwright/test';
import type { ApiMessageResponse, ProductsResponse, ShopUser } from './types';
import { isTemporaryServerError } from './http';

/**
 * Typed wrapper around the automationexercise.com REST API.
 *
 * Note: this API always answers with HTTP 200 — the real status lives in the
 * `responseCode` field of the JSON body.
 */
export class ShopApiClient {
  constructor(private readonly request: APIRequestContext) {}

  /** GET /api/productsList */
  async getProducts(): Promise<ProductsResponse> {
    const response = await this.send(() => this.request.get('/api/productsList'));
    return this.parse<ProductsResponse>(response);
  }

  /** POST /api/searchProduct with search_product=<keyword> */
  async searchProducts(keyword: string): Promise<ProductsResponse> {
    const response = await this.send(() =>
      this.request.post('/api/searchProduct', { form: { search_product: keyword } }),
    );
    return this.parse<ProductsResponse>(response);
  }

  /** POST /api/searchProduct with an empty body (negative case, TC-SHOP-008). */
  async searchProductsWithoutParameter(): Promise<ProductsResponse> {
    const response = await this.send(() => this.request.post('/api/searchProduct'));
    return this.parse<ProductsResponse>(response);
  }

  /** POST /api/createAccount — throws if the account was not created. */
  async createAccount(user: ShopUser): Promise<void> {
    const response = await this.send(() =>
      this.request.post('/api/createAccount', {
        form: {
          name: user.name,
          email: user.email,
          password: user.password,
          title: user.title,
          birth_date: user.birthDay,
          birth_month: user.birthMonth,
          birth_year: user.birthYear,
          firstname: user.firstName,
          lastname: user.lastName,
          company: user.company,
          address1: user.address1,
          address2: user.address2,
          country: user.country,
          zipcode: user.zipcode,
          state: user.state,
          city: user.city,
          mobile_number: user.mobileNumber,
        },
      }),
    );
    const body = await this.parse<ApiMessageResponse>(response);
    if (body.responseCode !== 201) {
      throw new Error(`createAccount failed for ${user.email}: ${body.responseCode} ${body.message}`);
    }
  }

  /** DELETE /api/deleteAccount — throws if the account was not deleted. */
  async deleteAccount(email: string, password: string): Promise<void> {
    const response = await this.send(() =>
      this.request.delete('/api/deleteAccount', { form: { email, password } }),
    );
    const body = await this.parse<ApiMessageResponse>(response);
    if (body.responseCode !== 200) {
      throw new Error(`deleteAccount failed for ${email}: ${body.responseCode} ${body.message}`);
    }
  }

  /** POST /api/verifyLogin — true if the credentials belong to an existing user. */
  async verifyLogin(email: string, password: string): Promise<boolean> {
    const response = await this.send(() =>
      this.request.post('/api/verifyLogin', { form: { email, password } }),
    );
    const body = await this.parse<ApiMessageResponse>(response);
    return body.responseCode === 200;
  }

  /**
   * Sends a request and retries it while the server answers with a 5xx error
   * (e.g. 503 Service Unavailable when the public practice site is overloaded).
   * 4xx responses and the `responseCode` in the body are never retried —
   * those are application behaviour the tests must see.
   */
  private async send(request: () => Promise<APIResponse>): Promise<APIResponse> {
    let response!: APIResponse;
    await expect(async () => {
      response = await request();
      expect(
        isTemporaryServerError(response.status()),
        `temporary server error: HTTP ${response.status()} from ${response.url()}`,
      ).toBe(false);
    }).toPass({ intervals: [1_000, 2_000, 4_000], timeout: 20_000 });
    return response;
  }

  /** Checks the HTTP layer, then parses the body as JSON. */
  private async parse<T>(response: APIResponse): Promise<T> {
    if (!response.ok()) {
      throw new Error(`HTTP ${response.status()} from ${response.url()}`);
    }
    return JSON.parse(await response.text()) as T;
  }
}