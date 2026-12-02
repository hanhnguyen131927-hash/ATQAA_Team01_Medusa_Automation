import { Page, Locator } from '@playwright/test';
import { BasePage } from './BasePage';

export class CartPage extends BasePage {
  // Locators for cart navigation, drawer container, items list, and checkout trigger
  readonly cartTriggerButton: Locator;
  readonly cartDrawer: Locator;
  readonly cartItemsTable: Locator;
  readonly subtotalText: Locator;
  readonly checkoutButton: Locator;

  constructor(page: Page) {
    super(page);
    // Locate the header cart button or link that opens the cart drawer/page
    this.cartTriggerButton = page.getByRole('button', { name: /cart/i }).or(page.getByTestId('nav-cart-link'));
    // Locate the slide-over cart drawer or dialog container
    this.cartDrawer = page.locator('div[data-testid="cart-drawer"]').or(page.getByRole('dialog'));
    // Locate the table or container displaying added line items
    this.cartItemsTable = page.locator('table').or(page.getByTestId('cart-items-table'));
    // Locate the subtotal or total price label
    this.subtotalText = page.getByText(/subtotal|total/i).first();
    // Locate the button or link to proceed to the checkout flow
    this.checkoutButton = page.getByRole('button', { name: /go to checkout|checkout/i }).or(page.getByRole('link', { name: /go to checkout|checkout/i }));
  }

  /**
   * Click the cart trigger icon/button in the navigation bar to open the cart.
   */
  async openCart(): Promise<void> {
    await this.cartTriggerButton.click();
  }

  /**
   * Wait for the checkout button to become visible and click it to start checkout.
   */
  async proceedToCheckout(): Promise<void> {
    await this.checkoutButton.waitFor({ state: 'visible' });
    await this.checkoutButton.click();
  }
}