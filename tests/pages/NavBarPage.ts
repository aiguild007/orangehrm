import { Page, Locator } from "@playwright/test";

export class NavBarPage {
  readonly page: Page;
  readonly userDropdown: Locator;
  readonly logoutLink: Locator;

  constructor(page: Page) {
    this.page = page;
    // CSS class is a deliberate last resort here: the dropdown trigger is a
    // plain <span> with no role/aria-label, and its text is the account's
    // display name, which varies per account/session — not a stable locator.
    this.userDropdown = page.locator(".oxd-userdropdown-tab");
    this.logoutLink = page.getByText("Logout", { exact: true });
  }

  async logout() {
    await this.userDropdown.click();
    await this.logoutLink.click();
  }
}
