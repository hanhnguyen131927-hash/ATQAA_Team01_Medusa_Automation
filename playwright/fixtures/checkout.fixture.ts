import { test as base, expect, APIRequestContext } from '@playwright/test';
import { CheckoutPage } from '../pages/CheckoutPage';

const BACKEND_URL = process.env.MEDUSA_BACKEND_URL || 'https://atqaa-medusa-store.onrender.com';
const STOREFRONT_URL =
  process.env.MEDUSA_STOREFRONT_URL || 'https://atqaa-medusa-storefront.vercel.app';
const PUBLISHABLE_KEY = process.env.MEDUSA_PUBLISHABLE_KEY;

if (!PUBLISHABLE_KEY) {
  throw new Error(
    'The MEDUSA_PUBLISHABLE_KEY environment variable is missing! Please check Codespaces/Actions Secrets.'
  );
}

export interface SeededCart {
  cartId: string;
  regionId: string;
  countryCode: string;
  productTitle: string;
  quantity: number;
}

type CheckoutFixtures = {
  seededCart: SeededCart;
  checkoutPage: CheckoutPage;
};

/**
 * Call Medusa v2 Storefront API to create a shopping cart containing products
 */
async function createCartWithItem(request: APIRequestContext, quantity = 1): Promise<SeededCart> {
  const headers = {
    'x-publishable-api-key': PUBLISHABLE_KEY!,
    'Content-Type': 'application/json',
  };

  // 1. Select Region (prioritize Vietnam 'vn' if available)
  const regionRes = await request.get(`${BACKEND_URL}/store/regions`, { headers });
  const { regions } = await regionRes.json();
  const region =
    regions.find((r: any) => r.countries?.some((c: any) => c.iso_2 === 'vn')) || regions[0];
  const countryCode =
    region.countries?.find((c: any) => c.iso_2 === 'vn')?.iso_2 ||
    region.countries?.[0]?.iso_2 ||
    'vn';

  // 2. Take the first product with a valid variant
  const prodRes = await request.get(`${BACKEND_URL}/store/products?region_id=${region.id}`, {
    headers,
  });
  const { products } = await prodRes.json();
  const product = products.find((p: any) => p.variants?.length > 0);
  const variant = product.variants[0];

  // 3. Create new cart
  const cartRes = await request.post(`${BACKEND_URL}/store/carts`, {
    headers,
    data: { region_id: region.id },
  });
  const { cart } = await cartRes.json();

  // 4. Add item into Cart
  await request.post(`${BACKEND_URL}/store/carts/${cart.id}/line-items`, {
    headers,
    data: { variant_id: variant.id, quantity },
  });

  return {
    cartId: cart.id,
    regionId: region.id,
    countryCode,
    productTitle: product.title,
    quantity,
  };
}

export const test = base.extend<CheckoutFixtures>({
  // Fixture 1: Create a shopping cart with one product pre-loaded before each test case
  seededCart: async ({ request }, use) => {
    const cart = await createCartWithItem(request, 1);
    await use(cart);
  },

  // Fixture 2: Inject the `_medusa_cart_id` cookie into your browser and open the Checkout page directly
  checkoutPage: async ({ page, context, seededCart }, use) => {
    const storefrontHost = new URL(STOREFRONT_URL).hostname;

    await context.addCookies([
      {
        name: '_medusa_cart_id',
        value: seededCart.cartId,
        domain: storefrontHost,
        path: '/',
      },
    ]);

    const checkout = new CheckoutPage(page);
    await checkout.goto(seededCart.countryCode);

    await use(checkout);
  },
});

export { expect };