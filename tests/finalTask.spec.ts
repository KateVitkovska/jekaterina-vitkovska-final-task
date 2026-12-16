import * as allure from 'allure-js-commons';
import { test, expect } from '../fixtures/baseTest';

test.describe('Products API', () => {
  test('TC-SHOP-006: GET /api/productsList returns a valid product list', async ({ shopApi }) => {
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

    test('TC-SHOP-007: POST /api/searchProduct returns matching results', async ({ shopApi }) => {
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

  test('TC-SHOP-008: POST /api/searchProduct without parameter returns 400', async ({ shopApi }) => {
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