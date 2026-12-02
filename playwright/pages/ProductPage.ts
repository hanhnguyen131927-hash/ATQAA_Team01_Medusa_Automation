import { Page, Locator } from '@playwright/test';
import { BasePage } from './BasePage';

export class ProductPage extends BasePage {
  // Locators for product listing and product detail elements
  readonly productGrid: Locator;
  readonly firstProductCard: Locator;
  readonly variantSelector: Locator;
  readonly addToCartButton: Locator;
  readonly optionGroups: Locator;

  constructor(page: Page) {
    super(page);
    // Locate the main product list grid on the store catalog page
    this.productGrid = page.locator('ul[data-testid="products-list"]').or(page.getByRole('list'));
    // Locate the first product card wrapper in the grid
    this.firstProductCard = page.getByTestId('product-wrapper').first();
    // Locate the 'Add to cart' action button on the product detail page
    this.addToCartButton = page.getByRole('button', { name: /add to cart/i });
    // Locate all variant option groups (e.g., Size, Color)
    this.optionGroups = page.getByTestId('product-options');
  }

  /**
   * Navigate to the Vietnam storefront catalog page and wait until loaded.
   */
  async openCatalog(): Promise<void> {
    await this.navigateTo('/vn/store');
    await this.waitForPageLoaded();
  }

  /**
   * Open the catalog and click on a specific product link by its name.
   * @param productName - The name (or partial name) of the product to open.
   */
  async openProductFromStore(productName: string): Promise<void> {
    await this.openCatalog();

    const productLink = this.page.getByRole('link', { name: new RegExp(productName, 'i') }).first();
    await productLink.waitFor({ state: 'visible', timeout: 20000 });
    await productLink.click();
  }

  /**
   * Click on the first available product card in the catalog.
   */
  async selectFirstProduct(): Promise<void> {
    await this.firstProductCard.waitFor({ state: 'visible' });
    await this.firstProductCard.click();
  }

  /**
   * Select a specific variant option by its exact text label (e.g., 'M', 'Black').
   * @param optionValue - The exact label of the variant option button.
   */
  async selectVariantOption(optionValue: string): Promise<void> {
    const optionButton = this.page.getByRole('button', {name: new RegExp(`^${optionValue}$`, 'i'),}).first();
    await optionButton.click();
  }

  /**
   * Add the current product to the cart.
   * Automatically selects the first available option in each variant group if required.
   */
  async addItemToCart(): Promise<void> {
      // If 'Add to cart' is disabled, iterate through all option groups to select default variants
    if (await this.addToCartButton.isDisabled()) {
      const groupCount = await this.optionGroups.count();
      for (let i = 0; i < groupCount; i++) {
        const firstOption = this.optionGroups.nth(i).getByRole('button', { disabled: false }).first();
        if (await firstOption.isVisible()) {
          await firstOption.click();
        }
      }
    }

    // Ensure the button is visible and enabled, then click to add the item
    await this.addToCartButton.waitFor({ state: 'visible' });
    await this.addToCartButton.click();
  }
}