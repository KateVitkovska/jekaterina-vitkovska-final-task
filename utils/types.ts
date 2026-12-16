/** Title radio buttons on the signup form ("Mr." / "Mrs."). */
export type Title = 'Mr' | 'Mrs';

/** All data needed to register a user (UI form and API createAccount). */
export interface ShopUser {
  title: Title;
  name: string;          // display name: shown as "Logged in as <name>"
  email: string;
  password: string;
  birthDay: string;      // '1'..'31'   (dropdown option values are strings)
  birthMonth: string;    // '1'..'12'
  birthYear: string;     // e.g. '1990'
  firstName: string;
  lastName: string;
  company: string;
  address1: string;
  address2: string;
  country: string;       // must be one of the site's dropdown options
  state: string;
  city: string;
  zipcode: string;
  mobileNumber: string;
}

/** Payment card details for the payment page. */
export interface CardDetails {
  nameOnCard: string;
  cardNumber: string;
  cvc: string;
  expiryMonth: string;   // 'MM'
  expiryYear: string;    // 'YYYY'
}

/** One product as returned by /api/productsList and /api/searchProduct. */
export interface Product {
  id: number;
  name: string;
  price: string;         // e.g. "Rs. 500" (string, not number!)
  brand: string;
  category: {
    usertype: { usertype: string };
    category: string;
  };
}

/**
 * Response body of the products endpoints.
 * On success: products is present. On error (e.g. 400): message is present.
 */
export interface ProductsResponse {
  responseCode: number;
  products?: Product[];
  message?: string;
}

/** Response body of endpoints that only return a status message. */
export interface ApiMessageResponse {
  responseCode: number;
  message: string;
}

/** One row of the cart table, with prices already converted to numbers. */
export interface CartRow {
  name: string;
  price: number;
  quantity: number;
  total: number;
}