import { test, expect } from "@playwright/test";
import { LoginPage } from "./pages/LoginPage";
import { NavBarPage } from "./pages/NavBarPage";

const VALID_USERNAME = "Admin";
const VALID_PASSWORD = "admin123";
const LEAVE_LIST_PATH = "/web/index.php/leave/viewLeaveList";
const DASHBOARD_PATH = "/web/index.php/dashboard/index";

test.describe("Logout", () => {
  test("logout from an active session redirects to the login page", async ({
    page,
  }) => {
    const loginPage = new LoginPage(page);
    const navBar = new NavBarPage(page);

    // -- Step 1: Log in --
    await loginPage.goto();
    await loginPage.login(VALID_USERNAME, VALID_PASSWORD);
    await expect(page).toHaveURL(new RegExp(DASHBOARD_PATH));

    // -- Step 2: Logout via the profile menu --
    await navBar.logout();

    await expect(page).toHaveURL(/\/auth\/login/);
  });

  test("logout redirects to the login page regardless of which module the user was on", async ({
    page,
  }) => {
    const loginPage = new LoginPage(page);
    const navBar = new NavBarPage(page);

    await loginPage.goto();
    await loginPage.login(VALID_USERNAME, VALID_PASSWORD);
    await expect(page).toHaveURL(new RegExp(DASHBOARD_PATH));

    // -- Navigate away from Dashboard before logging out --
    await page.goto(LEAVE_LIST_PATH);
    await expect(page).toHaveURL(new RegExp(LEAVE_LIST_PATH));

    await navBar.logout();

    await expect(page).toHaveURL(/\/auth\/login/);
  });

  test("browser back button after logout does not leave an authenticated page rendered", async ({
    page,
  }) => {
    const loginPage = new LoginPage(page);
    const navBar = new NavBarPage(page);

    await loginPage.goto();
    await loginPage.login(VALID_USERNAME, VALID_PASSWORD);
    await navBar.logout();
    await expect(page).toHaveURL(/\/auth\/login/);

    await page.goBack();

    // -- The app detects the invalidated session and bounces back to login,
    // -- rather than staying on a cached/bfcache'd Dashboard --
    await expect(page).toHaveURL(/\/auth\/login/);
    await expect(navBar.userDropdown).toHaveCount(0);
  });

  test("logging out in one tab is reflected in a second tab sharing the same session", async ({
    page,
    context,
  }) => {
    const loginPage = new LoginPage(page);
    const navBar = new NavBarPage(page);

    await loginPage.goto();
    await loginPage.login(VALID_USERNAME, VALID_PASSWORD);
    await expect(page).toHaveURL(new RegExp(DASHBOARD_PATH));

    const secondTab = await context.newPage();
    await secondTab.goto(DASHBOARD_PATH);
    await expect(secondTab).toHaveURL(new RegExp(DASHBOARD_PATH));

    // -- Log out in the first tab --
    await navBar.logout();
    await expect(page).toHaveURL(/\/auth\/login/);

    // -- The second tab's session is now invalid; any action there should
    // -- land back on login rather than silently succeed against stale state.
    // -- The dashboard's own client-side script may redirect on the invalid
    // -- session at the same moment our goto() fires, aborting one navigation
    // -- in favor of the other — either way the session is proven invalid, so
    // -- only the final URL matters here, not which navigation "won". --
    await secondTab.goto(DASHBOARD_PATH).catch(() => {});
    await expect(secondTab).toHaveURL(/\/auth\/login/);

    await secondTab.close();
  });

  test("no authenticated UI (profile menu) remains on the page reached after logout", async ({
    page,
  }) => {
    const loginPage = new LoginPage(page);
    const navBar = new NavBarPage(page);

    await loginPage.goto();
    await loginPage.login(VALID_USERNAME, VALID_PASSWORD);
    await navBar.logout();

    // -- Proxy for "no residual authenticated UI": the profile dropdown and
    // -- the login form cannot both be present at once --
    await expect(navBar.userDropdown).toHaveCount(0);
    await expect(loginPage.username).toBeVisible();
  });

  test("re-login immediately after logout succeeds with the same valid credentials", async ({
    page,
  }) => {
    const loginPage = new LoginPage(page);
    const navBar = new NavBarPage(page);

    await loginPage.goto();
    await loginPage.login(VALID_USERNAME, VALID_PASSWORD);
    await navBar.logout();
    await expect(page).toHaveURL(/\/auth\/login/);

    await loginPage.login(VALID_USERNAME, VALID_PASSWORD);

    await expect(page).toHaveURL(new RegExp(DASHBOARD_PATH));
  });
});
