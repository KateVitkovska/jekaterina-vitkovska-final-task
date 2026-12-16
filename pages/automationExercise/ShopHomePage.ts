import { expect } from '@playwright/test';
import { BaseShopPage } from './BaseShopPage';

export class ShopHomePage extends BaseShopPage {
  protected readonly path = '/';

  // Navigation bar
  readonly navBar = this.page.locator('.shop-menu');
  readonly navHome = this.navBar.getByRole('link', { name: 'Home' });
  readonly navProducts = this.navBar.getByRole('link', { name: 'Products' });
  readonly navCart = this.navBar.getByRole('link', { name: 'Cart' });
  readonly navSignupLogin = this.navBar.getByRole('link', { name: 'Signup / Login' });
  readonly navLogout = this.navBar.getByRole('link', { name: 'Logout' });
  readonly loggedInAs = this.navBar.getByText('Logged in as');

  // Footer subscription
  readonly subscriptionHeading = this.page.getByRole('heading', { name: 'Subscription' });
  readonly subscriptionEmailInput = this.page.locator('#susbscribe_email'); // sic: typo is in the site's HTML
  readonly subscribeButton = this.page.locator('#subscribe');
  readonly subscriptionSuccess = this.page.locator('#success-subscribe');

  async assertOnPage(): Promise<void> {
    await expect(this.page).toHaveURL('/');
    await expect(this.navHome).toBeVisible();
  }

  async openSignupLogin(): Promise<void> {
    await this.navSignupLogin.click();
    await this.page.waitForURL('**/login');
  }

  async subscribe(email: string): Promise<void> {
    await this.subscriptionHeading.scrollIntoViewIfNeeded();
    await this.subscriptionEmailInput.fill(email);
    await this.subscribeButton.click();
  }

  async assertSubscribed(): Promise<void> {
    await expect(this.subscriptionSuccess).toBeVisible();
    await expect(this.subscriptionSuccess).toContainText('You have been successfully subscribed!');
  }

  async assertLoggedInAs(name: string): Promise<void> {
    await expect(this.loggedInAs).toContainText(`Logged in as ${name}`);
  }
}