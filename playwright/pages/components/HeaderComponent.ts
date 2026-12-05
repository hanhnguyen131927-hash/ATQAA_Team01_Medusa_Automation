import { Locator, Page } from '@playwright/test';

export class HeaderComponent {
  readonly page: Page;
  readonly navCartLink: Locator;
  readonly menuButton: Locator;
  readonly storeLink: Locator;
  readonly accountLink: Locator;

  constructor(page: Page) {
    this.page = page;
    this.navCartLink = page.getByTestId('nav-cart-link');
    this.menuButton = page.getByTestId('nav-menu-button');
    this.storeLink = page.getByTestId('nav-store-link');
    this.accountLink = page.getByTestId('nav-account-link');
  }

  /**
   * Click the shopping cart link in the header to navigate to the Cart page
   */
  async openCart(): Promise<void> {
    await this.navCartLink.click();
  }

  /**
   * Wait for the shopping cart in the header 
   * to update to a quantity other than 0 (synchronization without using expect)
   */
  async waitForCartNotEmpty(): Promise<void> {
    await this.page
      .locator('[data-testid="nav-cart-link"]:not(:has-text("Cart (0)"))')
      .waitFor({ state: 'visible' });
  }

  /**
   * Wait for the shopping cart to display the correct quantity of products you want
   */
  async waitForCartCount(count: number): Promise<void> {
    await this.page
      .locator(`[data-testid="nav-cart-link"]:has-text("Cart (${count})")`)
      .waitFor({ state: 'visible' });
  }
}