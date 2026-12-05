import { test, expect } from '@playwright/test';
import { ProductPage } from '../pages/ProductPage';
import { CheckoutPage } from '../pages/CheckoutPage';
import { AdminLoginPage } from '../pages/AdminLoginPage';
import { AdminOrderPage } from '../pages/AdminOrderPage';
import { cancelOrdersViaApi } from '../fixtures/adminOrder.fixture';

test.describe('Full UI End-to-End Smoke Suite (Storefront -> Medusa Admin)', () => {
  // Save the newly created order ID via UI to automatically clean it up in the afterEach hook
  let createdOrderId = '';

  /**
   * Teardown hook: Automatically cancels the order created during the test via Admin API.
   * This restores product inventory and prevents test data pollution in the database.
   */
  test.afterEach(async ({ request }) => {
    if (createdOrderId) {
      // Call the Admin API helper to cancel the order and release reserved stock
      await cancelOrdersViaApi(request, [createdOrderId]);
      // Reset the tracking variable to ensure isolation for subsequent test runs
      createdOrderId = '';
    }
  });

  test('SMOKE-E2E-01: Customer places order via Storefront UI and Admin verifies & captures payment', async ({
    page,
    context,
  }) => {
    // Increase the timeout to 90 seconds because continuous interaction is required across both the Storefront and Admin systems
    test.setTimeout(90 * 1000);

    const storefrontUrl = (process.env.MEDUSA_STOREFRONT_URL).replace(/\/$/, '');
    const customerEmail = `smoke.e2e.${Date.now()}@testmail.io`;

    // =========================================================================
    // STAGE 1: CUSTOMERS MAKE PURCHASES ON THE STOREFRONT INTERFACE
    // =========================================================================
    await test.step('Step 1: Browse product, add to cart, and complete checkout on Storefront UI', async () => {
      const productPage = new ProductPage(page);
      const checkoutPage = new CheckoutPage(page);

      // 1. Open the Storefront page (Vietnam region) and select the first product
      await productPage.openProductFromStore('Classic T-Shirt');

      // 2. Automatically select default variant options (if required) and add to cart
      await productPage.addItemToCart();

      // 3. Assert the number (1) through HeaderComponent
      await expect(productPage.header.navCartLink).toContainText('(1)');

      // 4. Complete the 4-step checkout flow using CheckoutPage
      await checkoutPage.goto('vn');
      await checkoutPage.fillShippingAddress({
        firstName: 'Khue',
        lastName: 'Vo Ngoc Minh',
        address: '138 St. No. 2',
        postalCode: '70000',
        city: 'Ho Chi Minh',
        countryCode: 'vn',
        email: customerEmail,
        phone: '0901234567',
      });
      await checkoutPage.selectShippingMethod(0);
      await checkoutPage.selectPaymentMethod(0);
      await checkoutPage.placeOrder();

      // 4. Extract the order_... code from the confirmation URL
      createdOrderId = checkoutPage.getConfirmedOrderId();
      expect(createdOrderId).toMatch(/^order_/);
    });

    // =========================================================================
    // STAGE 2: EMPLOYEE LOGS IN TO MEDUSA ADMIN AND VERIFIES THE RECENTLY CREATED ORDER
    // =========================================================================
    await test.step('Step 2: Log in to Medusa Admin, verify order details, and capture payment', async () => {
      const adminTab = await context.newPage();
      const adminLoginPage = new AdminLoginPage(adminTab);
      const adminOrderPage = new AdminOrderPage(adminTab);

      // 1. Login to Admin page
      await adminLoginPage.goto();
      await adminLoginPage.login();
      await expect(adminTab).toHaveURL(/\/app\/orders/, { timeout: 30 * 1000 });
      await expect(adminLoginPage.dashboardHeading).toBeVisible({ timeout: 30 * 1000 });

      // 2. Navigate directly to the order details using the `createdOrderId` obtained from Stage 1
      await adminOrderPage.gotoOrderDetail(createdOrderId);

      // 3. Assert order data synced accurately from Storefront
      await expect(adminTab).toHaveURL(new RegExp(`/app/orders/${createdOrderId}`));
      await expect(adminOrderPage.getCustomerEmailLocator(customerEmail)).toBeVisible({
        timeout: 15 * 1000,
      });
      await expect(adminOrderPage.summarySectionHeading).toBeVisible();
      await expect(adminOrderPage.getFulfillmentStatusLocator('Not fulfilled')).toBeVisible();

      // 4. Capture Payment and confirm the status to Captured
      await adminOrderPage.capturePayment();
      await expect(adminOrderPage.getPaymentStatusLocator('Captured')).toBeVisible({
        timeout: 15 * 1000,
      });

      await adminTab.close();
    });
  });
});