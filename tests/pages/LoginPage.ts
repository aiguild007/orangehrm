import { Page, Locator } from "@playwright/test";

const LOGIN_PATH = "/web/index.php/auth/login";

export class LoginPage {
  readonly page: Page;
  readonly username: Locator;
  readonly password: Locator;
  readonly loginBtn: Locator;
  readonly alert: Locator;
  readonly forgotPasswordLink: Locator;

  constructor(page: Page) {
    this.page = page;
    this.username = page.getByRole("textbox", { name: "Username" });
    this.password = page.getByRole("textbox", { name: "Password" });
    this.loginBtn = page.getByRole("button", { name: "Login" });
    this.alert = page.getByRole("alert");
    this.forgotPasswordLink = page.getByText("Forgot your password?");
  }

  async goto() {
    await this.page.goto(LOGIN_PATH);
    await this.username.waitFor({ state: "visible" });
  }

  async login(username: string, password: string) {
    await this.username.fill(username);
    await this.password.fill(password);
    await this.loginBtn.click();
  }

  async submitEmpty() {
    await this.loginBtn.click();
  }

  requiredErrors(): Locator {
    return this.page.getByText("Required");
  }
}
