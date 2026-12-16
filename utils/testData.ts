import { faker } from '@faker-js/faker';
import type { CardDetails, ShopUser } from './types';

/** Exact option values of the "Country" dropdown on the signup form. */
const COUNTRIES = [
  'India',
  'United States',
  'Canada',
  'Australia',
  'Israel',
  'New Zealand',
  'Singapore',
] as const;

/**
 * Generates a unique, random user for each call.
 * The email combines a timestamp and a random suffix, so parallel tests
 * never collide on the same account.
 */
export function generateUser(): ShopUser {
  const firstName = faker.person.firstName();
  const lastName = faker.person.lastName();
  const birthDate = faker.date.birthdate({ mode: 'age', min: 18, max: 65 });
  const uniqueSuffix = `${Date.now()}${faker.string.alphanumeric(5).toLowerCase()}`;

  return {
    title: faker.helpers.arrayElement(['Mr', 'Mrs'] as const),
    name: `${firstName} ${lastName}`,
    email: `qa.${uniqueSuffix}@example.com`,
    password: faker.internet.password({ length: 12, pattern: /[A-Za-z0-9]/ }),
    birthDay: String(birthDate.getDate()),
    birthMonth: String(birthDate.getMonth() + 1),
    birthYear: String(birthDate.getFullYear()),
    firstName,
    lastName,
    company: faker.company.name(),
    address1: faker.location.streetAddress(),
    address2: faker.location.secondaryAddress(),
    country: faker.helpers.arrayElement(COUNTRIES),
    state: faker.location.state(),
    city: faker.location.city(),
    zipcode: faker.location.zipCode('#####'),
    mobileNumber: faker.string.numeric(10),
  };
}

/** Generates random (fake) card details for the payment form. */
export function generateCard(name: string): CardDetails {
  const future = faker.date.future({ years: 5 });

  return {
    nameOnCard: name,
    cardNumber: faker.finance.creditCardNumber().replace(/\D/g, ''),
    cvc: faker.finance.creditCardCVV(),
    expiryMonth: String(future.getMonth() + 1).padStart(2, '0'),
    expiryYear: String(future.getFullYear()),
  };
}