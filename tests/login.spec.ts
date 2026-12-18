import { test, expect } from "@playwright/test";
import { LoginPage } from "./pages/LoginPage";

const VALID_USERNAME = "Admin";
const VALID_PASSWORD = "admin123";

test.describe("Login", () => {
  test("successful login with valid seeded credentials redirects to Dashboard", async ({
    page,
  }) => {
    const loginPage = new LoginPage(page);

    // -- Step 1: Go to login page --
    await loginPage.goto();

    // -- Step 2: Enter valid credentials and submit --
    await loginPage.login(VALID_USERNAME, VALID_PASSWORD);

    // -- Step 3: Verify redirect to Dashboard --
    await expect(page).toHaveURL(/\/dashboard\/index/);
  });

  test("username field is focused by default on page load", async ({
    page,
  }) => {
    const loginPage = new LoginPage(page);
    await loginPage.goto();

    await expect(loginPage.username).toBeFocused();
  });

  test("login form submits via Enter key, not only button click", async ({
    page,
  }) => {
    const loginPage = new LoginPage(page);
    await loginPage.goto();

    await loginPage.username.fill(VALID_USERNAME);
    await loginPage.password.fill(VALID_PASSWORD);
    await loginPage.password.press("Enter");

    await expect(page).toHaveURL(/\/dashboard\/index/);
  });

  test("password field masks input characters", async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.goto();

    await expect(loginPage.password).toHaveAttribute("type", "password");
  });

  test("login page displays seeded demo credentials as hint text", async ({
    page,
  }) => {
    const loginPage = new LoginPage(page);
    await loginPage.goto();

    await expect(page.getByText("Username : Admin")).toBeVisible();
    await expect(page.getByText("Password : admin123")).toBeVisible();
  });

  test("'Forgot your password?' link is visible on the clean login state", async ({
    page,
  }) => {
    const loginPage = new LoginPage(page);
    await loginPage.goto();

    await expect(loginPage.forgotPasswordLink).toBeVisible();
  });
});

test.describe("Invalid Login", () => {
  test("login fails with correct username and incorrect password", async ({
    page,
  }) => {
    const loginPage = new LoginPage(page);
    await loginPage.goto();

    await loginPage.login(VALID_USERNAME, "wrongpassword");

    // -- Verify: page stays on login, generic error shown, password cleared --
    await expect(page).toHaveURL(/\/auth\/login/);
    await expect(loginPage.alert).toContainText("Invalid credentials");
    await expect(loginPage.password).toBeEmpty();
  });

  test("login fails with incorrect username and shows the same generic message", async ({
    page,
  }) => {
    const loginPage = new LoginPage(page);
    await loginPage.goto();

    await loginPage.login("NotARealUser", VALID_PASSWORD);

    // -- Same wording as the wrong-password case -> no username enumeration --
    await expect(loginPage.alert).toContainText("Invalid credentials");
  });

  test("login fails with both fields empty and shows Required validation", async ({
    page,
  }) => {
    const loginPage = new LoginPage(page);
    await loginPage.goto();

    await loginPage.submitEmpty();

    await expect(page).toHaveURL(/\/auth\/login/);
    await expect(loginPage.requiredErrors()).toHaveCount(2);
  });

  test("login fails with username filled and password empty", async ({
    page,
  }) => {
    const loginPage = new LoginPage(page);
    await loginPage.goto();

    await loginPage.username.fill(VALID_USERNAME);
    await loginPage.submitEmpty();

    await expect(page).toHaveURL(/\/auth\/login/);
    await expect(loginPage.requiredErrors()).toHaveCount(1);
  });

  test("login fails with password filled and username empty", async ({
    page,
  }) => {
    const loginPage = new LoginPage(page);
    await loginPage.goto();

    await loginPage.password.fill(VALID_PASSWORD);
    await loginPage.submitEmpty();

    await expect(page).toHaveURL(/\/auth\/login/);
    await expect(loginPage.requiredErrors()).toHaveCount(1);
  });

  test("invalid-credentials alert is replaced on retry and username stays focused", async ({
    page,
  }) => {
    const loginPage = new LoginPage(page);
    await loginPage.goto();

    // -- Step 1: Trigger the alert --
    await loginPage.login(VALID_USERNAME, "wrongpassword");
    await expect(loginPage.alert).toContainText("Invalid credentials");
    await expect(loginPage.username).toBeFocused();

    // -- Step 2: Retry without reload -> exactly one alert remains, not stacked --
    await loginPage.password.fill("stillwrong");
    await loginPage.loginBtn.click();
    await expect(loginPage.alert).toHaveCount(1);
    await expect(loginPage.alert).toContainText("Invalid credentials");
  });

  test("'Forgot your password?' link remains visible after a failed login attempt", async ({
    page,
  }) => {
    const loginPage = new LoginPage(page);
    await loginPage.goto();

    await loginPage.login(VALID_USERNAME, "wrongpassword");

    await expect(loginPage.alert).toContainText("Invalid credentials");
    await expect(loginPage.forgotPasswordLink).toBeVisible();
  });
});
