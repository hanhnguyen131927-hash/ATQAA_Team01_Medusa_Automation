import { Page, Locator } from '@playwright/test';
import { BasePage } from './BasePage';

export class AdminLoginPage extends BasePage {
  readonly adminUrl: string;
  readonly emailInput: Locator;
  readonly passwordInput: Locator;
  readonly signInButton: Locator;
  readonly dashboardHeading: Locator;
  readonly errorAlert: Locator;

  constructor(page: Page) {
    super(page);
    const baseUrl = (process.env.MEDUSA_BACKEND_URL || 'https://atqaa-medusa-store.onrender.com').replace(/\/$/, '');
    this.adminUrl = `${baseUrl}/app/`;

    // Khai báo các phần tử giao diện (thêm .first() để chống strict mode violation)
    this.emailInput = page.getByPlaceholder(/email/i).or(page.locator('input[name="email"]')).first();
    this.passwordInput = page.getByPlaceholder(/password/i).or(page.locator('input[name="password"]')).first();
    this.signInButton = page.getByRole('button', { name: /sign in|continue|log in/i }).first();
    this.dashboardHeading = page.getByRole('heading', { name: /orders|dashboard/i }).first();
    this.errorAlert = page.getByRole('alert').or(page.getByText(/invalid|incorrect|failed/i)).first();
  }

  /**
   * Điều hướng tới trang đăng nhập Admin
   */
  async goto(): Promise<void> {
    await this.page.goto(this.adminUrl, { waitUntil: 'domcontentloaded' });
  }

  /**
   * Thực hiện hành động đăng nhập (lấy mặc định từ biến môi trường nếu không truyền tham số)
   */
  async login(
    email: string = process.env.MEDUSA_ADMIN_EMAIL || process.env.ADMIN_EMAIL || '',
    password: string = process.env.MEDUSA_ADMIN_PASSWORD || process.env.ADMIN_PASSWORD || ''
  ): Promise<void> {
    if (!email || !password) {
      throw new Error(
        'Thiếu thông tin đăng nhập Admin. Hãy cấu hình MEDUSA_ADMIN_EMAIL và MEDUSA_ADMIN_PASSWORD trong .env hoặc Secrets.'
      );
    }

    await this.emailInput.waitFor({ state: 'visible', timeout: 30 * 1000 });
    await this.emailInput.fill(email);
    await this.passwordInput.fill(password);
    await this.signInButton.click();
  }
}