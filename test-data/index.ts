import type { CustomerInfo } from '../pages/CheckoutInformationPage';

/** Product names used by the tests. Names are stable on Sauce Demo. */
export const products = {
  backpack: 'Sauce Labs Backpack',
  bikeLight: 'Sauce Labs Bike Light',
  fleeceJacket: 'Sauce Labs Fleece Jacket',
} as const;

/** Valid checkout details. Assumption A1: any non-empty postal code is accepted. */
export const customer: CustomerInfo = {
  firstName: 'Asha',
  lastName: 'Kumar',
  postalCode: '600001',
};

/** Expected messages, copied from the live site. */
export const messages = {
  lockedOut: 'Epic sadface: Sorry, this user has been locked out.',
  noMatch: 'Epic sadface: Username and password do not match any user in this service',
  usernameRequired: 'Epic sadface: Username is required',
  passwordRequired: 'Epic sadface: Password is required',
  notLoggedIn: (path: string) =>
    `Epic sadface: You can only access '${path}' when you are logged in.`,
  firstNameRequired: 'Error: First Name is required',
  lastNameRequired: 'Error: Last Name is required',
  postalCodeRequired: 'Error: Postal Code is required',
  orderComplete: 'Thank you for your order!',
};

/** The heading of the products page. */
export const productsTitle = 'Products';
