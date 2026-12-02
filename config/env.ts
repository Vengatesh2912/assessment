import * as dotenv from 'dotenv';
import * as path from 'path';

dotenv.config({ path: path.resolve(__dirname, '..', '.env'), quiet: true });

const toNumber = (value: string | undefined, fallback: number): number =>
  value === undefined || value === '' ? fallback : Number(value);

/**
 * All environment-specific values live here. Tests never hard-code the URL or users.
 * Every value can be overridden with an environment variable or a .env file.
 */
export const env = {
  baseURL: process.env.BASE_URL ?? 'https://www.saucedemo.com',
  // Public demo password, printed on the Sauce Demo login page.
  password: process.env.SAUCE_PASSWORD ?? 'secret_sauce',
  users: {
    standard: process.env.STANDARD_USER ?? 'standard_user',
    lockedOut: process.env.LOCKED_OUT_USER ?? 'locked_out_user',
    problem: process.env.PROBLEM_USER ?? 'problem_user',
    performanceGlitch: process.env.PERFORMANCE_GLITCH_USER ?? 'performance_glitch_user',
    error: process.env.ERROR_USER ?? 'error_user',
    visual: process.env.VISUAL_USER ?? 'visual_user',
  },
  /** The user for journeys after login (sort, cart, checkout, security). */
  customerUser: process.env.CUSTOMER_USER ?? process.env.STANDARD_USER ?? 'standard_user',
  /** Assumption A3: tax rate applied to the item total. */
  taxRate: toNumber(process.env.TAX_RATE, 0.08),
  /** Assumption A6: maximum time from Login click to the products page. */
  maxLoginMs: toNumber(process.env.MAX_LOGIN_MS, 10_000),
};
