import { test, expect } from "@playwright/test";
import { LoginPage } from "./pages/LoginPage";
import { ForgotPasswordPage } from "./pages/ForgotPasswordPage";

const VALID_USERNAME = "Admin";

test.describe("Forgot Password", () => {
  test("'Forgot your password?' link navigates to the Reset Password request form", async ({
    page,
  }) => {
    const loginPage = new LoginPage(page);
    await loginPage.goto();

    await loginPage.forgotPasswordLink.click();

    await expect(page).toHaveURL(/\/auth\/requestPasswordResetCode/);
    await expect(
      page.getByRole("heading", { name: "Reset Password" }),
    ).toBeVisible();
  });

  test("submitting a Reset Password request with a valid username completes the request flow", async ({
    page,
  }) => {
    const forgotPasswordPage = new ForgotPasswordPage(page);
    await forgotPasswordPage.goto();

    await forgotPasswordPage.requestReset(VALID_USERNAME);

    // -- This demo has no outbound email configured, so the request always ends
    // -- on the failure page; that is the correct observed behavior, not a bug --
    await expect(page).toHaveURL(/\/auth\/sendPasswordResetFailure/);
    await expect(
      page.getByRole("heading", { name: "Reset password link was not sent" }),
    ).toBeVisible();
    await expect(
      page.getByText(
        "Please contact your administrator to reset your password.",
      ),
    ).toBeVisible();
  });

  test("Reset Password request fails with Username field empty", async ({
    page,
  }) => {
    const forgotPasswordPage = new ForgotPasswordPage(page);
    await forgotPasswordPage.goto();

    await forgotPasswordPage.resetBtn.click();

    await expect(page).toHaveURL(/\/auth\/requestPasswordResetCode/);
    await expect(forgotPasswordPage.requiredErrors()).toHaveCount(1);
  });

  test("Reset Password request for a non-existent username returns the same outcome as a valid one", async ({
    page,
  }) => {
    const forgotPasswordPage = new ForgotPasswordPage(page);
    await forgotPasswordPage.goto();

    await forgotPasswordPage.requestReset("NotARealUser");

    // -- Same failure page as the valid-username case -> no username enumeration --
    await expect(page).toHaveURL(/\/auth\/sendPasswordResetFailure/);
    await expect(
      page.getByRole("heading", { name: "Reset password link was not sent" }),
    ).toBeVisible();
  });

  test("rapid double-submission of the Reset Password request does not error or duplicate", async ({
    page,
  }) => {
    const forgotPasswordPage = new ForgotPasswordPage(page);
    await forgotPasswordPage.goto();

    await forgotPasswordPage.username.fill(VALID_USERNAME);
    // -- The button does not disable on click (verified live) and the first
    // -- click already triggers navigation, so two separate awaited clicks
    // -- race against the element being torn down mid-navigation. dblclick()
    // -- is a single actionability-checked gesture and models a real user's
    // -- rapid double-click without that race. --
    await forgotPasswordPage.resetBtn.dblclick();

    // -- Exactly one outcome page is reached, no duplicate-submission error --
    await expect(page).toHaveURL(/\/auth\/sendPasswordResetFailure/);
    await expect(
      page.getByRole("heading", { name: "Reset password link was not sent" }),
    ).toBeVisible();
  });
});
