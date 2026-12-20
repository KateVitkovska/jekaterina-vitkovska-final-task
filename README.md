# Automation Exercise — Final Task

End-to-end test suite for the e-commerce practice site [automationexercise.com](https://automationexercise.com), built with **Playwright + TypeScript** as the final task of the Playwright automation course.

It covers the whole shopping flow (registration → browsing → cart → checkout → payment), product search, product details, newsletter subscription, session handling and the public REST API.

## Tech stack

| Tool | Purpose |
|---|---|
| [Playwright Test](https://playwright.dev) | Test runner, browser automation, API requests |
| TypeScript | Typed page objects, fixtures and API responses |
| [@faker-js/faker](https://fakerjs.dev) | Unique, random test data (no hardcoded credentials) |
| [Allure 3](https://allurereport.org) (`allure-playwright`, `allure-js-commons`, `allure`) | Test reporting with Epic / Feature / Story / Severity labels |
| GitHub Actions | CI pipeline with a project matrix and report artifacts |

## Project structure

```
.
├── .github/workflows/playwright.yml   # CI: project matrix, Allure + Playwright report artifacts
├── fixtures/
│   ├── baseTest.ts                    # ad blocking + shopApi fixture (base for all tests)
│   └── authenticatedShopPage.ts       # registers a user via UI, deletes it via API afterwards
├── pages/automationExercise/          # Page Object Model
│   ├── BaseShopPage.ts                # shared base: goto(), loadPage(), abstract assertOnPage()
│   ├── ShopHomePage.ts
│   ├── SignupLoginPage.ts
│   ├── AccountCreationPage.ts
│   ├── ProductsPage.ts
│   ├── ProductDetailPage.ts
│   ├── CartPage.ts
│   ├── CheckoutPage.ts
│   ├── PaymentPage.ts
│   └── PaymentConfirmationPage.ts
├── tests/
│   └── finalTask.spec.ts              # TC-SHOP-001 … TC-SHOP-010
├── utils/
│   ├── shopApiClient.ts               # typed wrapper around the REST API
│   ├── testData.ts                    # generateUser(), generateCard()
│   ├── types.ts                       # ShopUser, Product, ProductsResponse, CartRow, …
│   ├── price.ts                       # "Rs. 500" → 500
│   └── http.ts                        # which HTTP statuses count as temporary
├── allurerc.mjs                       # Allure report config (grouping, single-file output)
└── playwright.config.ts               # 'automation-exercise' project
```

## Getting started

Requirements: **Node.js 20+**.

```bash
npm ci
npx playwright install chromium
```

## Running the tests

| Command | What it does |
|---|---|
| `npm run test:ae` | Runs the `automation-exercise` project |
| `npm run test:api` | Runs only the API tests (`@api`) |
| `npm run test:ui` | Runs only the UI tests (`@ui`) |
| `npm run test:smoke` | Runs the smoke tests (`@smoke`): the two critical test cases |
| `npx playwright test --headed` | Runs with a visible browser |
| `npx playwright test --ui` | Opens Playwright UI mode (step-by-step debugging, locator picker) |
| `npx playwright test -g "TC-SHOP-001"` | Runs a single test case by name |
| `npx playwright show-report` | Opens the Playwright HTML report of the last run |

## Allure report

```bash
npm run allure:clean      # remove results of previous runs
npm run test:ae           # run the tests (writes allure-results/)
npm run allure:generate   # build the report into allure-report/
npm run allure:open       # open it in the browser
```

The report groups tests by **Epic → Feature → Story** and is generated as a **single HTML file**, so the CI artifact can be opened directly from disk.

## Test cases

Tags group the tests for selective runs: `@ui` / `@api` by layer, `@smoke` for the two test cases with critical severity.


| ID | Test | Epic | Feature | Story | Severity | Tags |
|---|---|---|---|---|---|---|
| TC-SHOP-001 | Full shopping flow: register → browse → checkout | Shopping | Checkout | Full E2E flow | critical | `@ui` `@smoke` |
| TC-SHOP-002 | Keyword search returns only matching products | Shopping | Product Search | Keyword search | normal | `@ui` |
| TC-SHOP-003 | Adding multiple products updates the cart | Shopping | Cart | Add multiple products | normal | `@ui` |
| TC-SHOP-004 | Removing a product updates the cart | Shopping | Cart | Remove product | normal | `@ui` |
| TC-SHOP-005 | Product detail page shows complete data | Shopping | Product Detail | View product info | minor | `@ui` |
| TC-SHOP-006 | `GET /api/productsList` returns a valid product list | API | Products API | List all products | critical | `@api` `@smoke` |
| TC-SHOP-007 | `POST /api/searchProduct` returns matching results | API | Products API | Search products | normal | `@api` |
| TC-SHOP-008 | `POST /api/searchProduct` without parameter returns 400 | API | Products API | Missing parameter | minor | `@api` |
| TC-SHOP-009 | Footer newsletter subscription shows success | Marketing | Newsletter | Footer subscription | minor | `@ui` |
| TC-SHOP-010 | Logged-in user is redirected away from `/login` | Auth | Session | Redirect logged-in user | minor | `@ui` |

## Design decisions

**Page Object Model.** Every page extends `BaseShopPage`, defines its locators as properties and exposes action methods plus `assertOnPage()` / assertion helpers. Locators prefer the site's `data-qa` test attributes, then roles and visible text, then IDs; CSS classes are used only where nothing better exists.

**Fixtures.**
- `baseTest` blocks ad, tracking and consent-popup domains (Google vignette ads and the consent dialog otherwise cover the page and make clicks flaky) and provides the `shopApi` fixture.
- `authenticatedShopPage` generates a user with `generateUser()`, registers it through the full UI signup form, hands the logged-in page to the test, and deletes the account via `DELETE /api/deleteAccount` afterwards. Cleanup runs in a `finally` block (so it also runs if setup fails halfway) and never hides the original error.
- TC-SHOP-001 registers its own user, because registration is part of what it tests; its account is removed in a `test.afterEach` hook.

**Wait strategies** (no `waitForTimeout` anywhere):

| Interaction | Strategy |
|---|---|
| Product grid loading after navigation | `waitForResponse` on the `/products` page response |
| Modal after "Add to cart" | `toBeVisible()` on the modal; `toBeHidden()` after "Continue Shopping" |
| Cart total after delete | `expect.poll()` on the recalculated total; `toHaveCount(0)` on the deleted row |
| Redirect after login / to home | `page.waitForURL()` |
| Footer subscription confirmation | `toBeVisible()` on the success alert |

**Temporary server errors.** The public practice site occasionally answers with `503` or `429` under load. API calls (`ShopApiClient.send()`) and link-based page loads (`BaseShopPage.loadPage()`) retry only these temporary statuses, using Playwright's `expect(...).toPass()` with backoff (1 s → 2 s → 4 s, max 20 s). Application responses (4xx, `responseCode` in the API body) are never retried, and form submissions are never reloaded, so no test can hide real behaviour or submit a form twice.

**API client.** The API always returns HTTP 200; the real status is the `responseCode` field in the JSON body, which is what the API tests assert. Requests use form data, as the API expects.

## Spec deviations and findings

While implementing the suite, the following differences between the test specification and the actual application were found. Each one is documented in the corresponding test (Allure description and Playwright annotation).

| Test | Specification says | Actual behaviour | How the test handles it |
|---|---|---|---|
| TC-SHOP-007 | Every product name contains "top" | The search matches the keyword in the product **name or category**, e.g. "Little Girls Mr. Panda Shirt" is returned for "top" | Asserts every result matches the keyword in its name **or** category |
| TC-SHOP-002 | Every visible product name contains "dress" | Same search behaviour as the API (name **or** category). Product cards don't show the category | Reads names from the UI and looks up the category of non-matching names via `/api/productsList` |
| TC-SHOP-001 | The order ID is visible on the confirmation page | The confirmation page shows **no order ID**. The number in `/payment_done/<n>` is the **order total** (e.g. `500` for Rs. 500) | Asserts the URL number equals the purchased product's price and that "Download Invoice" is shown |
| TC-SHOP-003 | The overall cart total equals the sum of both prices | The cart page has **no grand-total element** (the total appears only at checkout) | Sums the line totals and compares them with the prices noted on the products page |
| Wait strategies | Wait for `/api/productsList` when the product grid loads | The product grid already arrives in the `/products` page's HTML response | `ProductsPage.goto()` waits for the `/products` page response, the one that delivers the grid |

### CI note

automationexercise.com sometimes blocks requests from GitHub-hosted runners with **HTTP 403**. When that happens all tests fail at the first request with `HTTP 403 from https://automationexercise.com/...` — this is an infrastructure block, not a test failure, and re-running the workflow later (`gh run rerun <run-id>`) passes once the block lifts. `403` is deliberately not retried inside the tests, as it is not a temporary error.

## CI/CD

`.github/workflows/playwright.yml` runs on every push and pull request to `main` (and manually via **Run workflow**):

- a **matrix** over Playwright projects (currently `automation-exercise`)
- Chromium only, `workers: 2`, `retries: 2` on CI
- uploads three artifacts, also when tests fail: **`allure-results`**, **`allure-report`** (single HTML file) and **`playwright-report`**
