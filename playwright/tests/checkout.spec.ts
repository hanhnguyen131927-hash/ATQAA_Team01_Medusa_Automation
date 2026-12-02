import { test, expect } from '@playwright/test';
import * as fs from 'fs';
import * as path from 'path';
import { ProductPage } from '../pages/ProductPage';
import { CartPage } from '../pages/CartPage';
import { CheckoutPage, ShippingDetails } from '../pages/CheckoutPage';

test.describe('Storefront End-to-End Checkout Suite', () => {
  // Test data for target product, variants, and customer shipping details
  const targetProduct = {
    name: 'Classic T-Shirt', 
    size: 'M',              
    color: 'Black',         
  };

  const customerData: ShippingDetails = {
    firstName: 'Hong',
    lastName: 'Phan',
    address: '123 Nguyen Hue Street',
    postalCode: '70000',
    city: 'Ho Chi Minh City',
    email: `e2e.customer.${Date.now()}@testmail.com`,
  };

  test('Complete guest checkout journey and capture generated Order ID', async ({ page }) => {
    const productPage = new ProductPage(page);
    const cartPage = new CartPage(page);
    const checkoutPage = new CheckoutPage(page);

    // 1. Browse the product catalog and 2. Select the desired product
    await productPage.openProductFromStore(targetProduct.name);

    // 3. Select the desired size and color variants
    await productPage.selectVariantOption(targetProduct.size);
    await productPage.selectVariantOption(targetProduct.color);

    // 4. Add the configured product to the cart
    await productPage.addItemToCart();

    // 5. Open the cart and complete the checkout flow
    await cartPage.openCart();
    await cartPage.proceedToCheckout();

    await checkoutPage.fillShippingAddress(customerData);
    await checkoutPage.selectShippingMethod();
    await checkoutPage.selectPaymentAndReview();

    // Submit the order and verify the confirmation heading and Order ID
    const capturedOrderId = await checkoutPage.placeOrderAndCaptureId();
    await expect(page.getByRole('heading', { name: /thank you|order was placed/i })).toBeVisible();
    expect(capturedOrderId).toBeTruthy();

    // Save the generated Order ID and customer email to a temporary JSON file for Admin verification (Task 6.1.4)
    const stateDir = path.join(__dirname, '../.auth');
    fs.mkdirSync(stateDir, { recursive: true });
    fs.writeFileSync(
      path.join(stateDir, 'order-state.json'),
      JSON.stringify({ orderId: capturedOrderId, email: customerData.email }, null, 2)
    );
  });
});