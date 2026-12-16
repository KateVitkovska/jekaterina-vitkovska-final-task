import type { Page } from '@playwright/test';
import { test as base, expect } from './baseTest';
import { ShopHomePage } from '../pages/automationExercise/ShopHomePage';
import { SignupLoginPage } from '../pages/automationExercise/SignupLoginPage';
import { AccountCreationPage } from '../pages/automationExercise/AccountCreationPage';
import { generateUser } from '../utils/testData';
import type { ShopUser } from '../utils/types';

type AuthFixtures = {
  /** The freshly generated user behind authenticatedShopPage. */
  shopUser: ShopUser;
  /** A page logged in as shopUser (registered through the UI). */
  authenticatedShopPage: Page;
};

export const test = base.extend<AuthFixtures>({
  shopUser: async ({}, use) => {
    await use(generateUser());
  },

  authenticatedShopPage: async ({ page, shopUser, shopApi }, use) => {
    try {
      // Setup: register the user through the full UI signup flow
      const homePage = new ShopHomePage(page);
      const signupLoginPage = new SignupLoginPage(page);
      const accountCreationPage = new AccountCreationPage(page);

      await homePage.goto();
      await homePage.openSignupLogin();
      await signupLoginPage.startSignup(shopUser.name, shopUser.email);
      await accountCreationPage.createAccount(shopUser);
      await accountCreationPage.assertAccountCreated();
      await accountCreationPage.continue();
      await homePage.assertLoggedInAs(shopUser.name);

      // The test runs here
      await use(page);
    } finally {
      // Teardown, after each test: delete the account via DELETE /api/deleteAccount
      if (await shopApi.verifyLogin(shopUser.email, shopUser.password)) {
        await shopApi.deleteAccount(shopUser.email, shopUser.password);
      }
    }
  },
});

export { expect };