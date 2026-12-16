import { test as base, expect } from '@playwright/test';
import { ShopApiClient } from '../utils/shopApiClient';

/**
 * Ad, tracking and consent-popup domains used by automationexercise.com.
 * Blocking them keeps the page stable: no vignette ads, no consent dialog,
 * no layout shifts from ad iframes.
 */
const AD_DOMAINS =
  /googlesyndication|doubleclick|googleadservices|google-analytics|googletagmanager|fundingchoicesmessages|adservice\.google|pagead2|googletagservices/;

type ShopFixtures = {
  shopApi: ShopApiClient;
};

export const test = base.extend<ShopFixtures>({
  context: async ({ context }, use) => {
    await context.route(AD_DOMAINS, (route) => route.abort());
    await use(context);
  },

  shopApi: async ({ request }, use) => {
    await use(new ShopApiClient(request));
  },
});

export { expect };