import { test as base, expect } from '@playwright/test';

/**
 * Ad, tracking and consent-popup domains used by automationexercise.com.
 * Blocking them keeps the page stable: no vignette ads, no consent dialog,
 * no layout shifts from ad iframes.
 */
const AD_DOMAINS =
  /googlesyndication|doubleclick|googleadservices|google-analytics|googletagmanager|fundingchoicesmessages|adservice\.google|pagead2|googletagservices/;

export const test = base.extend({
  context: async ({ context }, use) => {
    await context.route(AD_DOMAINS, (route) => route.abort());
    await use(context);
  },
});

export { expect };