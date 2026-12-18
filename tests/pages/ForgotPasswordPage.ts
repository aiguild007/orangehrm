import { Page, Locator } from "@playwright/test";

const RESET_REQUEST_PATH = "/web/index.php/auth/requestPasswordResetCode";

export class ForgotPasswordPage {
  readonly page: Page;
  readonly username: Locator;
  readonly resetBtn: Locator;
  readonly cancelBtn: Locator;

  constructor(page: Page) {
    this.page = page;
    this.username = page.getByRole("textbox", { name: "Username" });
    this.resetBtn = page.getByRole("button", { name: "Reset Password" });
    this.cancelBtn = page.getByRole("button", { name: "Cancel" });
  }

  async goto() {
    await this.page.goto(RESET_REQUEST_PATH);
    await this.username.waitFor({ state: "visible" });
  }

  async requestReset(username: string) {
    await this.username.fill(username);
    await this.resetBtn.click();
  }

  requiredErrors(): Locator {
    return this.page.getByText("Required");
  }
}
