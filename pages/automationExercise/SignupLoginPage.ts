import { expect } from '@playwright/test';
import { BaseShopPage } from './BaseShopPage';

export class SignupLoginPage extends BaseShopPage {
  protected readonly path = '/login';

  // Login form (existing users)
  readonly loginHeading = this.page.getByRole('heading', { name: 'Login to your account' });
  readonly loginEmailInput = this.page.locator('[data-qa="login-email"]');
  readonly loginPasswordInput = this.page.locator('[data-qa="login-password"]');
  readonly loginButton = this.page.locator('[data-qa="login-button"]');

  // Signup form (new users)
  readonly signupHeading = this.page.getByRole('heading', { name: 'New User Signup!' });
  readonly signupNameInput = this.page.locator('[data-qa="signup-name"]');
  readonly signupEmailInput = this.page.locator('[data-qa="signup-email"]');
  readonly signupButton = this.page.locator('[data-qa="signup-button"]');

  async assertOnPage(): Promise<void> {
    await expect(this.page).toHaveURL(/\/login/);
    await expect(this.loginHeading).toBeVisible();
    await expect(this.signupHeading).toBeVisible();
  }

  /** Fills the "New User Signup!" form and submits it. */
  async startSignup(name: string, email: string): Promise<void> {
    await this.signupNameInput.fill(name);
    await this.signupEmailInput.fill(email);
    await this.signupButton.click();
    await this.page.waitForURL('**/signup');
  }

  /** Logs in an existing user and waits for the redirect to the home page. */
  async login(email: string, password: string): Promise<void> {
    await this.loginEmailInput.fill(email);
    await this.loginPasswordInput.fill(password);
    await this.loginButton.click();
    await this.page.waitForURL((url) => url.pathname === '/');
  }
}