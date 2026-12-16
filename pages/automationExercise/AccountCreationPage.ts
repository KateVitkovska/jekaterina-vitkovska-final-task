import { expect } from '@playwright/test';
import { BaseShopPage } from './BaseShopPage';
import type { ShopUser } from '../../utils/types';

export class AccountCreationPage extends BaseShopPage {
  protected readonly path = '/signup';

  readonly heading = this.page.getByRole('heading', { name: 'Enter Account Information' });

  // Account information
  readonly titleMrRadio = this.page.locator('#id_gender1');
  readonly titleMrsRadio = this.page.locator('#id_gender2');
  readonly nameInput = this.page.locator('[data-qa="name"]');
  readonly emailInput = this.page.locator('[data-qa="email"]');
  readonly passwordInput = this.page.locator('[data-qa="password"]');
  readonly birthDaySelect = this.page.locator('[data-qa="days"]');
  readonly birthMonthSelect = this.page.locator('[data-qa="months"]');
  readonly birthYearSelect = this.page.locator('[data-qa="years"]');

  // Address information
  readonly firstNameInput = this.page.locator('[data-qa="first_name"]');
  readonly lastNameInput = this.page.locator('[data-qa="last_name"]');
  readonly companyInput = this.page.locator('[data-qa="company"]');
  readonly address1Input = this.page.locator('[data-qa="address"]');
  readonly address2Input = this.page.locator('[data-qa="address2"]');
  readonly countrySelect = this.page.locator('[data-qa="country"]');
  readonly stateInput = this.page.locator('[data-qa="state"]');
  readonly cityInput = this.page.locator('[data-qa="city"]');
  readonly zipcodeInput = this.page.locator('[data-qa="zipcode"]');
  readonly mobileNumberInput = this.page.locator('[data-qa="mobile_number"]');
  readonly createAccountButton = this.page.locator('[data-qa="create-account"]');

  // "Account Created!" page
  readonly accountCreatedHeading = this.page.locator('[data-qa="account-created"]');
  readonly continueButton = this.page.locator('[data-qa="continue-button"]');

  async assertOnPage(): Promise<void> {
    await expect(this.page).toHaveURL(/\/signup/);
    await expect(this.heading).toBeVisible();
  }

  async fillAccountForm(user: ShopUser): Promise<void> {
    await (user.title === 'Mr' ? this.titleMrRadio : this.titleMrsRadio).check();

    // Name and email are pre-filled from the signup form: verify they carried over
    await expect(this.nameInput).toHaveValue(user.name);
    await expect(this.emailInput).toHaveValue(user.email);

    await this.passwordInput.fill(user.password);
    await this.birthDaySelect.selectOption(user.birthDay);
    await this.birthMonthSelect.selectOption(user.birthMonth);
    await this.birthYearSelect.selectOption(user.birthYear);

    await this.firstNameInput.fill(user.firstName);
    await this.lastNameInput.fill(user.lastName);
    await this.companyInput.fill(user.company);
    await this.address1Input.fill(user.address1);
    await this.address2Input.fill(user.address2);
    await this.countrySelect.selectOption(user.country);
    await this.stateInput.fill(user.state);
    await this.cityInput.fill(user.city);
    await this.zipcodeInput.fill(user.zipcode);
    await this.mobileNumberInput.fill(user.mobileNumber);
  }

  /** Fills the whole form, clicks Create Account and waits for the confirmation page. */
  async createAccount(user: ShopUser): Promise<void> {
    await this.fillAccountForm(user);
    await this.createAccountButton.click();
    await this.page.waitForURL('**/account_created');
  }

  async assertAccountCreated(): Promise<void> {
    await expect(this.page).toHaveURL(/\/account_created/);
    await expect(this.accountCreatedHeading).toHaveText('Account Created!');
  }

  async continue(): Promise<void> {
    await this.loadPage(() => this.continueButton.click(), /^\/$/);
  }
}