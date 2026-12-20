import * as allure from 'allure-js-commons';
import { test, expect } from '../fixtures/authenticatedShopPage';
import { ShopHomePage } from '../pages/automationExercise/ShopHomePage';
import { ProductsPage } from '../pages/automationExercise/ProductsPage';
import { ProductDetailPage } from '../pages/automationExercise/ProductDetailPage';
import { CartPage } from '../pages/automationExercise/CartPage';
import { generateUser } from '../utils/testData';
import { SignupLoginPage } from '../pages/automationExercise/SignupLoginPage';
import { AccountCreationPage } from '../pages/automationExercise/AccountCreationPage';
import { CheckoutPage } from '../pages/automationExercise/CheckoutPage';
import { PaymentPage } from '../pages/automationExercise/PaymentPage';
import { PaymentConfirmationPage } from '../pages/automationExercise/PaymentConfirmationPage';
import { generateCard } from '../utils/testData';
import type { ShopUser } from '../utils/types';

test.describe('Products API', () => {
  test('TC-SHOP-006: GET /api/productsList returns a valid product list', { tag: ['@api', '@smoke'] }, async ({ shopApi }) => {
    await allure.epic('API');
    await allure.feature('Products API');
    await allure.story('List all products');
    await allure.severity('critical');

    const body = await shopApi.getProducts();

    expect(body.responseCode).toBe(200);
    expect(Array.isArray(body.products)).toBe(true);
    const products = body.products!;
    expect(products.length).toBeGreaterThan(0);

    for (const product of products) {
      expect(product, `product with id ${product.id}`).toEqual(
        expect.objectContaining({
          id: expect.any(Number),
          name: expect.any(String),
          price: expect.any(String),
          brand: expect.any(String),
          category: expect.any(Object),
        }),
      );
    }

    const ids = products.map((p) => p.id);
    expect(new Set(ids).size, 'all product ids are unique').toBe(ids.length);
  });

    test('TC-SHOP-007: POST /api/searchProduct returns matching results', { tag: '@api' }, async ({ shopApi }) => {
    await allure.epic('API');
    await allure.feature('Products API');
    await allure.story('Search products');
    await allure.severity('normal');
    await allure.description(
      'Spec deviation: the search endpoint matches the keyword against the product name ' +
        'OR its category (e.g. "Tops & Shirts"), not only the name. ' +
        'The assertion verifies that every result matches the keyword in one of the two.',
    );
    test.info().annotations.push({
      type: 'spec deviation',
      description: 'Search matches product name OR category, spec expects name only',
    });

    const keyword = 'top';
    const body = await shopApi.searchProducts(keyword);

    expect(body.responseCode).toBe(200);
    const products = body.products ?? [];
    expect(products.length).toBeGreaterThan(0);

    const containsKeyword = (text: string) => text.toLowerCase().includes(keyword);
    const nonMatching = products
      .filter((p) => !containsKeyword(p.name) && !containsKeyword(p.category.category))
      .map((p) => `${p.name} [category: ${p.category.category}]`);

    expect(nonMatching, `products matching "${keyword}" in neither name nor category`).toEqual([]);
  });

  test('TC-SHOP-008: POST /api/searchProduct without parameter returns 400', { tag: '@api' }, async ({ shopApi }) => {
    await allure.epic('API');
    await allure.feature('Products API');
    await allure.story('Missing parameter');
    await allure.severity('minor');

    const body = await shopApi.searchProductsWithoutParameter();

    expect(body.responseCode).toBe(400);
    expect(body.message).toBeTruthy();
    expect(body.message).toContain('search_product');
    expect(body.products).toBeUndefined();
  });
});

test.describe('Product search', () => {
  test('TC-SHOP-002: keyword search returns only matching products', { tag: '@ui' }, async ({ page, shopApi }) => {
    await allure.epic('Shopping');
    await allure.feature('Product Search');
    await allure.story('Keyword search');
    await allure.severity('normal');
    await allure.description(
      'Spec deviation: the site search matches the keyword against the product name OR its category. ' +
        'Product cards do not display the category, so it is looked up via /api/productsList.',
    );

    const keyword = 'dress';
    const productsPage = new ProductsPage(page);

    await productsPage.goto();
    await productsPage.search(keyword);

    const names = await productsPage.getProductNames();
    expect(names.length, 'at least one product is found').toBeGreaterThan(0);

    const { products = [] } = await shopApi.getProducts();
    const categoryByName = new Map(products.map((p) => [p.name, p.category.category]));
    const containsKeyword = (text: string) => text.toLowerCase().includes(keyword);

    const nonMatching = names
      .filter((name) => !containsKeyword(name) && !containsKeyword(categoryByName.get(name) ?? ''))
      .map((name) => `${name} [category: ${categoryByName.get(name) ?? 'unknown'}]`);

    expect(nonMatching, `products matching "${keyword}" in neither name nor category`).toEqual([]);
  });
});

test.describe('Cart', () => {
  test('TC-SHOP-003: adding multiple products updates the item count', { tag: '@ui' }, async ({ page }) => {
    await allure.epic('Shopping');
    await allure.feature('Cart');
    await allure.story('Add multiple products');
    await allure.severity('normal');

    const productsPage = new ProductsPage(page);
    const cartPage = new CartPage(page);

    await productsPage.goto();
    const first = await productsPage.getProductInfo(0);
    const second = await productsPage.getProductInfo(1);

    await productsPage.addProductToCart(0);
    await productsPage.continueShopping();
    await productsPage.addProductToCart(1);
    await productsPage.viewCart();

    await cartPage.assertOnPage();
    await expect(cartPage.productRows).toHaveCount(2);

    const rows = await cartPage.getRows();
    expect(rows).toEqual(
      expect.arrayContaining([
        { name: first.name, price: first.price, quantity: 1, total: first.price },
        { name: second.name, price: second.price, quantity: 1, total: second.price },
      ]),
    );
    expect(await cartPage.calculateCartTotal()).toBe(first.price + second.price);
  });

  test('TC-SHOP-004: removing a product updates the cart', { tag: '@ui' }, async ({ page }) => {
    await allure.epic('Shopping');
    await allure.feature('Cart');
    await allure.story('Remove product');
    await allure.severity('normal');

    const productsPage = new ProductsPage(page);
    const cartPage = new CartPage(page);

    // Precondition: seed two products via the UI
    await productsPage.goto();
    const first = await productsPage.getProductInfo(0);
    const second = await productsPage.getProductInfo(1);
    await productsPage.addProductToCart(0);
    await productsPage.continueShopping();
    await productsPage.addProductToCart(1);
    await productsPage.continueShopping();

    await cartPage.goto();
    await expect(cartPage.productRows).toHaveCount(2);

    const pageErrors: Error[] = [];
    page.on('pageerror', (error) => pageErrors.push(error));

    // Delete the first product: the row disappears and the total is recalculated
    await cartPage.deleteProduct(first.name);
    await cartPage.assertProductRemoved(first.name);
    await expect.poll(() => cartPage.calculateCartTotal()).toBe(second.price);

    // Delete the last product: the cart becomes empty
    await cartPage.deleteProduct(second.name);
    await cartPage.assertProductRemoved(second.name);
    await cartPage.assertCartEmpty();

    await expect(page).toHaveURL(/\/view_cart/);
    expect(pageErrors, 'no JavaScript errors on the page').toEqual([]);
  });
});

test.describe('Product detail', () => {
  test('TC-SHOP-005: product information page shows correct data', { tag: '@ui' }, async ({ page }) => {
    await allure.epic('Shopping');
    await allure.feature('Product Detail');
    await allure.story('View product info');
    await allure.severity('minor');

    const productsPage = new ProductsPage(page);
    const productDetailPage = new ProductDetailPage(page);

    await productsPage.goto();
    await productsPage.openProductDetails(0);

    await productDetailPage.assertOnPage();
    await productDetailPage.assertProductInfoComplete();
  });
});

test.describe('Newsletter', () => {
  test('TC-SHOP-009: subscribing from the footer shows a success message', { tag: '@ui' }, async ({ page }) => {
    await allure.epic('Marketing');
    await allure.feature('Newsletter');
    await allure.story('Footer subscription');
    await allure.severity('minor');

    const homePage = new ShopHomePage(page);
    const { email } = generateUser();

    await homePage.goto();
    await homePage.subscribe(email);
    await homePage.assertSubscribed();
  });
});

test.describe('Checkout', () => {
  let registeredUser: ShopUser | undefined;

  test.afterEach(async ({ shopApi }) => {
    if (registeredUser && (await shopApi.verifyLogin(registeredUser.email, registeredUser.password))) {
      await shopApi.deleteAccount(registeredUser.email, registeredUser.password);
    }
    registeredUser = undefined;
  });

  test('TC-SHOP-001: full shopping flow (register -> browse -> checkout)', { tag: ['@ui', '@smoke'] }, async ({ page }) => {
    await allure.epic('Shopping');
    await allure.feature('Checkout');
    await allure.story('Full E2E flow');
    await allure.severity('critical');
        await allure.description(
      'Spec deviation: the confirmation page does not display an order ID. ' +
        'The number in the /payment_done/<n> URL is the order total, so the test verifies it ' +
        'equals the price of the purchased product, plus the "Download Invoice" link.',
    );
    test.info().annotations.push({
      type: 'spec deviation',
      description: 'No order ID on the confirmation page; URL number is the order total',
    });
    test.slow();

    const user = generateUser();
    registeredUser = user;

    const homePage = new ShopHomePage(page);
    const signupLoginPage = new SignupLoginPage(page);
    const accountCreationPage = new AccountCreationPage(page);
    const productsPage = new ProductsPage(page);
    const cartPage = new CartPage(page);
    const checkoutPage = new CheckoutPage(page);
    const paymentPage = new PaymentPage(page);
    const confirmationPage = new PaymentConfirmationPage(page);

    // 1-3. Home -> Signup / Login -> New User Signup
    await homePage.goto();
    await homePage.openSignupLogin();
    await signupLoginPage.assertOnPage();
    await signupLoginPage.startSignup(user.name, user.email);

    // 4-6. Account creation form -> Account Created! -> Continue -> logged in
    await accountCreationPage.assertOnPage();
    await accountCreationPage.createAccount(user);
    await accountCreationPage.assertAccountCreated();
    await accountCreationPage.continue();
    await homePage.assertLoggedInAs(user.name);

    // 7-9. Products -> add first product -> View Cart
    await productsPage.goto();
    const product = await productsPage.getProductInfo(0);
    await productsPage.addProductToCart(0);
    await productsPage.viewCart();

    // 10. Cart -> Proceed To Checkout
    await cartPage.assertOnPage();
    await expect(cartPage.productRows).toHaveCount(1);
    await cartPage.proceedToCheckout();

    // 11. Delivery address matches registration data -> Place Order
    await checkoutPage.assertOnPage();
    await checkoutPage.assertDeliveryAddress(user);
    await checkoutPage.placeOrder();

    // 12. Card details -> Pay and Confirm Order
    await paymentPage.assertOnPage();
    await paymentPage.payWith(generateCard(user.name));

    // Expected result
    await confirmationPage.assertOrderPlaced();
    await expect(page).toHaveURL(/\/payment_done\//);
        expect(confirmationPage.getAmountFromUrl(), 'order total in the confirmation URL').toBe(product.price);
  });
});

test.describe('Session', () => {
  test('TC-SHOP-010: authenticated user is redirected away from the login page', { tag: '@ui' }, async ({
    authenticatedShopPage,
    shopUser,
  }) => {
    await allure.epic('Auth');
    await allure.feature('Session');
    await allure.story('Redirect logged-in user');
    await allure.severity('minor');

    const homePage = new ShopHomePage(authenticatedShopPage);

    await authenticatedShopPage.goto('/login');
    await authenticatedShopPage.waitForURL((url) => url.pathname === '/', { timeout: 10_000 });

    await expect(authenticatedShopPage).toHaveURL('/');
    await homePage.assertLoggedInAs(shopUser.name);
  });
});