import { Page, Locator, expect } from '@playwright/test';
import { BasePage } from './BasePage';

/**
 * Interface representing customer shipping and contact information.
 */
export interface ShippingDetails {
  firstName: string;
  lastName: string;
  address: string;
  postalCode: string;
  city: string;
  email: string;
  phone?: string;
}

export class CheckoutPage extends BasePage {
  // Locators for shipping address form fields
  readonly firstNameInput: Locator;
  readonly lastNameInput: Locator;
  readonly addressInput: Locator;
  readonly postalCodeInput: Locator;
  readonly cityInput: Locator;
  readonly emailInput: Locator;
  readonly continueToDeliveryButton: Locator;

  // Locators for delivery/shipping method selection
  readonly shippingMethodRadio: Locator;
  readonly continueToPaymentButton: Locator;

  // Locators for payment method selection and review step
  readonly paymentMethodRadio: Locator;
  readonly continueToReviewButton: Locator;

  // Locators for final order submission and confirmation details
  readonly placeOrderButton: Locator;
  readonly orderConfirmationHeading: Locator;
  readonly orderIdText: Locator;

  constructor(page: Page) {
    super(page);
    // Shipping address input fields
    this.firstNameInput = page.getByTestId('shipping-first-name-input').or(page.getByLabel(/first name/i));
    this.lastNameInput = page.getByTestId('shipping-last-name-input').or(page.getByLabel(/last name/i));
    this.addressInput = page.getByTestId('shipping-address-input').or(page.getByLabel(/address/i).first());
    this.postalCodeInput = page.getByTestId('shipping-postal-code-input').or(page.getByLabel(/postal code|zip/i));
    this.cityInput = page.getByTestId('shipping-city-input').or(page.getByLabel(/city/i));
    this.emailInput = page.getByTestId('shipping-email-input').or(page.getByLabel(/email/i));
    this.continueToDeliveryButton = page.getByTestId('submit-address-button').or(page.getByRole('button', { name: /continue to delivery/i }));

    // Delivery option radio and next step trigger
    this.shippingMethodRadio = page.getByTestId('delivery-option-radio').first().or(page.getByRole('radio').first());
    this.continueToPaymentButton = page.getByTestId('submit-delivery-option-button').or(page.getByRole('button', { name: /continue to payment/i }));

    // Payment method radio and review step trigger
    this.paymentMethodRadio = page.getByTestId('payment-method-radio').first().or(page.getByRole('radio').first());
    this.continueToReviewButton = page.getByTestId('submit-payment-button').or(page.getByRole('button', { name: /continue to review/i }));

    // Order submission button and post-checkout confirmation elements
    this.placeOrderButton = page.getByTestId('submit-order-button').or(page.getByRole('button', { name: /place order/i }));
    this.orderConfirmationHeading = page.getByRole('heading', { name: /thank you|order was placed/i });
    this.orderIdText = page.getByTestId('order-id').or(page.getByTestId('order-display-id')).or(page.locator('span:has-text("order_")')).first();
  }

  /**
   * Populate the customer shipping address form and proceed to the delivery step.
   * @param details - Object containing customer name, address, city, postal code, and email.
   */
  async fillShippingAddress(details: ShippingDetails): Promise<void> {
    await this.fillInput(this.firstNameInput, details.firstName);
    await this.fillInput(this.lastNameInput, details.lastName);
    await this.fillInput(this.addressInput, details.address);
    await this.fillInput(this.postalCodeInput, details.postalCode);
    await this.fillInput(this.cityInput, details.city);
    await this.fillInput(this.emailInput, details.email);
    await this.clickElement(this.continueToDeliveryButton);
  }

  /**
   * Select the first available shipping/delivery method and proceed to payment.
   */
  async selectShippingMethod(): Promise<void> {
    await this.clickElement(this.shippingMethodRadio);
    await this.clickElement(this.continueToPaymentButton);
  }

  /**
   * Select a payment method (if displayed) and proceed to the final order review step.
   */
  async selectPaymentAndReview(): Promise<void> {
    if (await this.paymentMethodRadio.isVisible()) {
      await this.clickElement(this.paymentMethodRadio);
    }
    if (await this.continueToReviewButton.isVisible()) {
      await this.clickElement(this.continueToReviewButton);
    }
  }

  /**
   * Submit the order, wait for the confirmation page to load, and extract the generated Order ID.
   * @returns The formatted Medusa Order ID (e.g., 'order_01J...').
   */
  async placeOrderAndCaptureId(): Promise<string> {
    await this.clickElement(this.placeOrderButton);
    await expect(this.orderConfirmationHeading).toBeVisible({ timeout: 30 * 1000 });

    const rawOrderText = await this.orderIdText.innerText();
    const match = rawOrderText.match(/order_[a-zA-Z0-9]+/);
    return match ? match[0] : rawOrderText.trim();
  }
}