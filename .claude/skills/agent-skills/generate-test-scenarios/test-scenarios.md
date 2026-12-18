# Test Scenarios: Login & Invalid Login, Forgot Password, Logout

Source: `user-journeys` skill — Flow 1 (Login), Flow 2 (Invalid Login), Flow 3 (Forgot Password), and Flow 4 (Logout), plus related session/security behavior observed in Flow 21 (Access Control) where it bears on authentication.

---

### TC-001: Successful login with valid seeded credentials
**Category**: Happy Path
**Priority**: P0
**Preconditions**: User is on `/web/index.php/auth/login`, not already authenticated.
**Steps**:
1. Navigate to the login page.
2. Enter Username `Admin`.
3. Enter Password `admin123`.
4. Click "Login".
**Expected Results**: User is redirected to `/web/index.php/dashboard/index`. Dashboard widgets render (Time at Work, My Actions, Quick Launch, Buzz Latest Posts, etc.). Topbar shows the logged-in user's display name.
**Business Rule**: Valid username + password for an Enabled system user grants a session and redirects to Dashboard (Flow 1).
**Suggested Layer**: E2E

### TC-002: Username field is focused by default on page load
**Category**: Happy Path
**Priority**: P2
**Preconditions**: User navigates to the login page fresh (not post-error).
**Steps**:
1. Load `/web/index.php/auth/login`.
2. Observe focus state of the Username field.
**Expected Results**: Username textbox has input focus without any additional click, allowing immediate typing.
**Business Rule**: Observed default focus behavior on initial page load (Flow 1).
**Suggested Layer**: E2E

### TC-003: Login redirects to originally requested page after re-authentication
**Category**: Happy Path
**Priority**: P2
**Preconditions**: User's session has expired or been logged out while a deep link was pending.
**Steps**:
1. As an unauthenticated user, navigate directly to a protected deep link (e.g. `/web/index.php/pim/viewEmployeeList`).
2. Confirm redirect to the login page.
3. Log in with valid credentials.
**Expected Results**: Verify whether the app returns the user to the originally requested page or always lands on Dashboard. (Behavior not yet confirmed in exploration — flag for verification.)
**Business Rule**: Not directly observed; derived from standard auth-redirect expectations to validate against actual behavior.
**Suggested Layer**: E2E

### TC-004: Login form submits via Enter key, not only button click
**Category**: Happy Path
**Priority**: P3
**Preconditions**: User is on the login page with valid credentials typed into both fields.
**Steps**:
1. Fill Username and Password.
2. Press Enter instead of clicking "Login".
**Expected Results**: Form submits and behaves identically to clicking "Login" (success or failure per credential validity).
**Business Rule**: Standard form-submission expectation; not explicitly exercised during exploration.
**Suggested Layer**: E2E

### TC-005: "Forgot your password?" link navigates to the Reset Password request form
**Category**: Happy Path
**Priority**: P1
**Preconditions**: User is on the login page (clean or post-error state).
**Steps**:
1. Click "Forgot your password?".
**Expected Results**: User is redirected to `/auth/requestPasswordResetCode`; a "Reset Password" form asking for Username is shown.
**Business Rule**: Confirmed navigation target and form (Flow 3).
**Suggested Layer**: E2E

### TC-006: Submitting a Reset Password request with a valid existing username completes the request flow
**Category**: Happy Path
**Priority**: P1
**Preconditions**: On the Reset Password request form (`/auth/requestPasswordResetCode`).
**Steps**:
1. Fill Username `Admin`.
2. Click "Reset Password".
**Expected Results**: User is redirected to `/auth/sendPasswordResetFailure`, showing "Reset password link was not sent due to an error. Please contact your administrator to reset your password." This demo instance has no outbound email configured, so the email itself cannot be verified as sent — but the request-submission flow up to that point completes without error (Flow 3).
**Business Rule**: Confirmed behavior (Flow 3); the failure message is a demo-environment limitation, not a UI bug — flagged in `user-journeys.md` so it is not mistaken for a defect.
**Suggested Layer**: E2E

### TC-007: Logout from an active session redirects to the login page
**Category**: Happy Path
**Priority**: P0
**Preconditions**: User is logged in (any role).
**Steps**:
1. Click the profile name/avatar in the topbar.
2. Click "Logout" from the opened menu (About, Support, Change Password, Logout).
**Expected Results**: User is redirected to `/web/index.php/auth/login`.
**Business Rule**: Confirmed behavior (Flow 4).
**Suggested Layer**: E2E

### TC-008: Re-login immediately after logout succeeds with the same valid credentials
**Category**: Happy Path
**Priority**: P2
**Preconditions**: User has just logged out (TC-007).
**Steps**:
1. On the login page reached after logout, enter the same account's valid Username/Password.
2. Click Login.
**Expected Results**: Login succeeds and redirects to Dashboard, same as any fresh login (Flow 1) — logout does not leave the account itself in a blocked state.
**Business Rule**: Derived; logout invalidates only the session, not the account's ability to authenticate again.
**Suggested Layer**: E2E

---

### TC-100: Login is rejected for a Disabled user account
**Category**: Business Rule
**Priority**: P0
**Preconditions**: A system user exists with Status = Disabled (e.g. seeded accounts observed as "Disabled" in Admin > System Users).
**Steps**:
1. Attempt login with a Disabled account's username and correct password.
**Expected Results**: Login is rejected (expect an "Invalid credentials" alert consistent with Flow 2, or a distinct "account disabled" message — verify which, since this was not exercised in exploration).
**Business Rule**: Admin > System Users exposes a Status field (Enabled/Disabled) per user (user-journeys Flow 6); disabled accounts should not be able to authenticate.
**Suggested Layer**: E2E / API

### TC-101: Deleted system user cannot log in
**Category**: Business Rule
**Priority**: P0
**Preconditions**: A system user account was deleted via Admin > System Users (Flow 6, delete action).
**Steps**:
1. Attempt login with the deleted account's former credentials.
**Expected Results**: Login fails with "Invalid credentials"; no residual session/access is possible.
**Business Rule**: Deleting a system user record (Flow 6) must revoke login capability entirely.
**Suggested Layer**: E2E / API

### TC-102: Successful login establishes a session tied to the linked employee record
**Category**: Business Rule
**Priority**: P1
**Preconditions**: A system user account is linked to a specific employee record (e.g. `testuser.journey01` → employee "John Doe", empNumber 418, per Flow 21).
**Steps**:
1. Log in as that system user.
2. Navigate to "My Info".
**Expected Results**: "My Info" resolves to exactly that linked employee's record (empNumber 418), not any other employee's.
**Business Rule**: Each system user maps 1:1 to an employee record, established at account creation (Flow 6) and verified in Flow 21.
**Suggested Layer**: E2E

### TC-103: User Role (Admin vs ESS) at login time determines available navigation
**Category**: Business Rule
**Priority**: P0
**Preconditions**: Two accounts exist — one with Role=Admin, one with Role=ESS.
**Steps**:
1. Log in as the Admin account; record visible sidebar modules.
2. Log out; log in as the ESS account; record visible sidebar modules.
**Expected Results**: Admin sees all modules (Admin, PIM, Leave, Time, Recruitment, My Info, Performance, Dashboard, Directory, Maintenance, Claim, Buzz). ESS sees only Leave, Time, My Info, Performance, Dashboard, Directory, Claim, Buzz (Flow 21) — Admin/PIM/Recruitment/Maintenance are absent.
**Business Rule**: Role selected on the system-user record (Flow 6) governs post-login menu visibility (Flow 21).
**Suggested Layer**: E2E

### TC-104: Logout fully invalidates the session server-side
**Category**: Business Rule
**Priority**: P0
**Preconditions**: User is logged in.
**Steps**:
1. Click profile menu → Logout (Flow 4).
2. After redirect to the login page, use the browser back button or re-navigate directly to a previously accessible URL (e.g. `/web/index.php/dashboard/index`).
**Expected Results**: The protected page is not served from a cached/authenticated state; user is redirected back to login, confirming the session was invalidated server-side, not just client-side.
**Business Rule**: Logout (Flow 4) must invalidate the session, not merely clear client-side UI state.
**Suggested Layer**: E2E

### TC-105: Reset Password request requires a Username before it can be submitted
**Category**: Business Rule
**Priority**: P1
**Preconditions**: On the Reset Password request form.
**Steps**:
1. Leave Username blank.
2. Click "Reset Password".
**Expected Results**: Verify whether client-side "Required" validation blocks submission (consistent with the login form's own Required pattern, Flow 2) or whether the request reaches the server regardless — not exercised during exploration; flag for verification.
**Business Rule**: Not confirmed; derived from the login form's established Required-field pattern.
**Suggested Layer**: Component

### TC-106: Logout is reachable the same way regardless of role (Admin or ESS)
**Category**: Business Rule
**Priority**: P2
**Preconditions**: Two accounts available — one Admin, one ESS (e.g. `testuser.journey01`).
**Steps**:
1. Log in as the Admin account, log out via the profile menu.
2. Log in as the ESS account, log out via the profile menu.
**Expected Results**: Both roles reach the exact same Logout control and both land back on the login page — logout is not role-gated.
**Business Rule**: Derived from Flow 4 combined with Flow 21's role-distinction findings.
**Suggested Layer**: E2E

### TC-107: Logout redirects to the login page regardless of which module the user was on
**Category**: Business Rule
**Priority**: P2
**Preconditions**: User is logged in and has navigated away from Dashboard into another module (e.g. Leave, PIM).
**Steps**:
1. From a non-Dashboard page, click the profile menu → Logout.
**Expected Results**: User lands on `/web/index.php/auth/login`, the same destination as logging out from Dashboard (Flow 4) — logout behavior is not dependent on the current page.
**Business Rule**: Not directly exercised during exploration (Flow 4 was only exercised from Dashboard); flag for verification.
**Suggested Layer**: E2E

---

### TC-200: Direct URL access to an Admin-only page while unauthenticated is blocked
**Category**: Security
**Priority**: P0
**Preconditions**: No active session (logged out).
**Steps**:
1. Without logging in, navigate directly to `/web/index.php/admin/viewSystemUsers`.
**Expected Results**: User is redirected to the login page rather than shown any Admin content.
**Business Rule**: Authentication is required before any protected route is reachable (baseline for Flow 1/21).
**Suggested Layer**: E2E

### TC-201: Direct URL access to an Admin-only page as an ESS user returns 403
**Category**: Security
**Priority**: P0
**Preconditions**: Logged in as an ESS-role account (e.g. `testuser.journey01`).
**Steps**:
1. Navigate directly to `/web/index.php/admin/viewSystemUsers`.
**Expected Results**: HTTP 403 Forbidden is returned; no system-user data is exposed. (Confirmed behavior — Flow 21, step 3.)
**Business Rule**: Role-based access control is enforced server-side, not only hidden in the UI (Flow 21).
**Suggested Layer**: E2E / API

### TC-202: Password is not exposed in the DOM, URL, or client-visible state after a failed attempt
**Category**: Security
**Priority**: P1
**Preconditions**: User is on the login page.
**Steps**:
1. Enter Username `Admin`, Password `wrongpassword` (Flow 2).
2. Submit and inspect the resulting page's DOM/URL/network request for the plaintext password value.
**Expected Results**: Password value is not reflected back anywhere retrievable client-side (e.g. not echoed into an error message, not present in the URL).
**Business Rule**: Baseline credential-handling expectation around the failure path documented in Flow 2.
**Suggested Layer**: E2E / API

### TC-203: Repeated failed login attempts are rate-limited or lockout-protected
**Category**: Security
**Priority**: P1
**Preconditions**: Valid username, unknown/incorrect password.
**Steps**:
1. Submit the login form with Username `Admin` and an incorrect password 5–10 times in rapid succession.
**Expected Results**: Verify whether the account/IP is throttled, locked, or CAPTCHA-gated after repeated failures — not observed during exploration; flag as unverified.
**Business Rule**: Not confirmed in exploration (Flow 2 only exercised a single failed attempt) — needs explicit verification for brute-force protection.
**Suggested Layer**: E2E / API

### TC-204: Username enumeration is not possible via the error message
**Category**: Security
**Priority**: P1
**Preconditions**: None.
**Steps**:
1. Attempt login with a username that does not exist and any password.
2. Attempt login with a username that does exist (`Admin`) and a wrong password (Flow 2).
**Expected Results**: Both cases return the identical "Invalid credentials" message (as seen in Flow 2), with no distinguishing wording that would reveal whether the username exists.
**Business Rule**: Flow 2 observed a generic "Invalid credentials" alert; this scenario confirms it is generic across both failure causes.
**Suggested Layer**: E2E

### TC-205: Session cookie/token has appropriate security attributes
**Category**: Security
**Priority**: P1
**Preconditions**: Successful login (TC-001).
**Steps**:
1. Log in successfully.
2. Inspect the session cookie issued by the server.
**Expected Results**: Cookie is marked HttpOnly and Secure (when served over HTTPS), and scoped appropriately — not observed/verified during exploration; flag for confirmation.
**Business Rule**: Baseline session-security expectation; not directly exercised during user-journey exploration.
**Suggested Layer**: API

### TC-206: Forgot-password flow does not leak whether a username exists
**Category**: Security
**Priority**: P2
**Preconditions**: None.
**Steps**:
1. On the "Forgot your password?" form (Flow 3), submit a valid existing username (`Admin`).
2. Submit a clearly non-existent username.
**Expected Results**: Compare the two responses. Flow 3 observed a generic "Reset password link was not sent due to an error" for the valid username (due to no email configured in the demo) — confirm the non-existent-username path returns an equally generic message rather than revealing existence.
**Business Rule**: Related to Flow 3's observed failure page; extends it into an enumeration check.
**Suggested Layer**: E2E

### TC-207: Reset Password request response does not reveal whether the account is Enabled or Disabled
**Category**: Security
**Priority**: P2
**Preconditions**: A Disabled system-user account exists (Admin > System Users, Flow 6).
**Steps**:
1. Submit a Reset Password request for a Disabled account's username.
2. Submit a Reset Password request for an Enabled account's username (e.g. `Admin`).
**Expected Results**: Both return the same "Reset password link was not sent due to an error" outcome observed in Flow 3 — no distinguishing wording that would reveal account status.
**Business Rule**: Extends TC-206's enumeration-safety check to account status, not just existence.
**Suggested Layer**: API

### TC-208: Reset Password request pages do not expose unrelated account data
**Category**: Security
**Priority**: P2
**Preconditions**: None.
**Steps**:
1. Submit a Reset Password request for Username `Admin`.
2. Inspect the resulting page/response for any data beyond the generic failure message (e.g. email address, employee name, internal IDs).
**Expected Results**: No account-identifying data beyond what the user already typed is reflected back.
**Business Rule**: Baseline data-exposure expectation on an unauthenticated-reachable form.
**Suggested Layer**: API

### TC-209: After logout, the browser back button does not visually expose previously cached authenticated pages
**Category**: Security
**Priority**: P1
**Preconditions**: User is logged in, has viewed a page with sensitive data (e.g. Dashboard, PIM).
**Steps**:
1. Log out (Flow 4).
2. Click the browser Back button.
**Expected Results**: The previous authenticated page is not rendered from bfcache/client cache; the app either forces a reload to the login page or the back-navigated page immediately redirects, without a visible flash of the prior authenticated content.
**Business Rule**: Distinct from TC-104 (server-side session invalidation) — this checks the client-side rendering/caching behavior specifically, since even a correctly invalidated session could still flash cached DOM before a redirect fires.
**Suggested Layer**: E2E

### TC-210: Password-reset link/token (if ever emailed) is single-use and time-limited
**Category**: Security
**Priority**: P2
**Preconditions**: Outbound email would need to be configured — not the case on this demo instance (Flow 3).
**Steps**:
1. Unable to exercise on this instance; document as a requirement to verify once email delivery is configured in an environment that supports it.
**Expected Results**: A reset link/token should expire after a reasonable time window and/or after first use.
**Business Rule**: Not observed/confirmed during exploration (Flow 3 explicitly notes no outbound email is configured on this demo) — flag for verification in an environment where the full reset flow can run end to end.
**Suggested Layer**: API

---

### TC-300: Login fails with correct username and incorrect password
**Category**: Negative
**Priority**: P0
**Preconditions**: None.
**Steps**:
1. Enter Username `Admin`, Password `wrongpassword` (Flow 2, as exercised).
2. Click Login.
**Expected Results**: Page remains on `/auth/login`; alert "Invalid credentials" is shown; password field is cleared.
**Business Rule**: Confirmed behavior (Flow 2).
**Suggested Layer**: E2E

### TC-301: Login fails with incorrect username and any password
**Category**: Negative
**Priority**: P0
**Preconditions**: None.
**Steps**:
1. Enter a non-existent Username (e.g. `NotARealUser`) and any Password.
2. Click Login.
**Expected Results**: Same "Invalid credentials" alert as TC-300 (per TC-204's enumeration-safety expectation).
**Business Rule**: Extension of Flow 2's observed generic failure message.
**Suggested Layer**: E2E

### TC-302: Login fails with both fields empty
**Category**: Negative
**Priority**: P0
**Preconditions**: None.
**Steps**:
1. Leave Username and Password blank.
2. Click Login.
**Expected Results**: Client-side "Required" validation messages appear under both fields; no request is sent to the server (or server rejects it the same way); user stays on the login page.
**Business Rule**: Both fields are implicitly required for login; not explicitly exercised during exploration — needs verification of client vs. server-side enforcement.
**Suggested Layer**: E2E

### TC-303: Login fails with Username filled and Password empty
**Category**: Negative
**Priority**: P1
**Preconditions**: None.
**Steps**:
1. Enter Username `Admin`, leave Password blank.
2. Click Login.
**Expected Results**: "Required" validation on Password; form does not submit.
**Business Rule**: Required-field validation, not explicitly exercised during exploration.
**Suggested Layer**: E2E

### TC-304: Login fails with Password filled and Username empty
**Category**: Negative
**Priority**: P1
**Preconditions**: None.
**Steps**:
1. Leave Username blank, enter Password `admin123`.
2. Click Login.
**Expected Results**: "Required" validation on Username; form does not submit.
**Business Rule**: Required-field validation, not explicitly exercised during exploration.
**Suggested Layer**: E2E

### TC-305: Login fails for a correct username with trailing/leading whitespace
**Category**: Negative
**Priority**: P2
**Preconditions**: None.
**Steps**:
1. Enter Username ` Admin ` (with leading/trailing spaces), Password `admin123`.
2. Click Login.
**Expected Results**: Verify whether the server trims whitespace (succeeds) or treats it as a literal mismatch ("Invalid credentials") — not observed during exploration.
**Business Rule**: Not confirmed; flag for verification against actual input-handling behavior.
**Suggested Layer**: API

### TC-306: Login fails for a correct password with incorrect casing in the username
**Category**: Negative
**Priority**: P2
**Preconditions**: None.
**Steps**:
1. Enter Username `admin` (lowercase) instead of `Admin`, Password `admin123`.
2. Click Login.
**Expected Results**: Determine whether username comparison is case-sensitive — not confirmed during exploration; document actual behavior once verified.
**Business Rule**: Not confirmed; flag for verification.
**Suggested Layer**: API

### TC-307: Login fails when submitted with SQL-injection-style input
**Category**: Negative
**Priority**: P1
**Preconditions**: None.
**Steps**:
1. Enter Username `' OR '1'='1` and Password `' OR '1'='1`.
2. Click Login.
**Expected Results**: Login fails with the same generic "Invalid credentials" message; no error stack trace, SQL error, or unexpected authentication bypass occurs.
**Business Rule**: Baseline injection-safety expectation on the authentication form.
**Suggested Layer**: API

### TC-308: Malformed/incomplete form submission is handled gracefully
**Category**: Negative
**Priority**: P2
**Preconditions**: None.
**Steps**:
1. Using the API layer directly (bypassing the UI), submit the login request with a missing or malformed field (e.g. omit the password parameter entirely).
**Expected Results**: Server returns a controlled validation error rather than a 500-level server error.
**Business Rule**: Baseline API-robustness expectation; not exercised through the UI-only exploration.
**Suggested Layer**: API

### TC-309: Reset Password request fails with Username field empty
**Category**: Negative
**Priority**: P1
**Preconditions**: On the Reset Password request form.
**Steps**:
1. Leave Username blank.
2. Click "Reset Password".
**Expected Results**: Required-field validation blocks submission (expected, consistent with TC-105); verify the actual behavior since it was not exercised live.
**Business Rule**: Not confirmed; flag for verification.
**Suggested Layer**: Component

### TC-310: Reset Password request for a non-existent username returns the same outcome as a valid one
**Category**: Negative
**Priority**: P1
**Preconditions**: None.
**Steps**:
1. Submit a Reset Password request for a clearly non-existent username (e.g. `NotARealUser`).
**Expected Results**: Same "Reset password link was not sent due to an error" page as the valid-username case (Flow 3) — direct negative-path confirmation of TC-206/TC-207's enumeration-safety claim.
**Business Rule**: Extension of Flow 3's observed generic failure outcome.
**Suggested Layer**: E2E

### TC-311: Navigating directly to the logout URL while already unauthenticated does not error
**Category**: Negative
**Priority**: P3
**Preconditions**: No active session (already logged out, or a fresh browser context).
**Steps**:
1. Navigate directly to the logout endpoint URL without an active session.
**Expected Results**: The app resolves gracefully to the login page rather than throwing a server error or blank page.
**Business Rule**: Not confirmed; flag for verification.
**Suggested Layer**: API

---

### TC-400: Username at maximum allowed length is accepted
**Category**: Edge Case
**Priority**: P2
**Preconditions**: Determine the system's maximum username length (from Admin > Add User field constraints, Flow 6).
**Steps**:
1. Create a system user with a username at the exact maximum allowed character length.
2. Log in with that username and its password.
**Expected Results**: Login succeeds; no truncation occurs.
**Business Rule**: Derived from the Username* field constraints on Add User (Flow 6) — exact limit not captured during exploration; verify the real bound before asserting.
**Suggested Layer**: API

### TC-401: Username exceeding the maximum allowed length is rejected at creation and therefore unusable at login
**Category**: Edge Case
**Priority**: P2
**Preconditions**: Same as TC-400.
**Steps**:
1. Attempt to create a system user with a username one character beyond the maximum length (Admin > Add User, Flow 6).
**Expected Results**: Add User form rejects it with a validation error before the account can ever exist to test login against.
**Business Rule**: Field-length validation on account creation (Flow 6), not directly exercised during exploration.
**Suggested Layer**: E2E

### TC-402: Login works correctly immediately at/after a session-expiry boundary
**Category**: Edge Case
**Priority**: P2
**Preconditions**: A known (or configurable) session-timeout duration.
**Steps**:
1. Log in successfully.
2. Remain idle until just before the session-timeout threshold; perform an action — should succeed.
3. Remain idle past the threshold; perform an action — should force re-login.
**Expected Results**: Behavior transitions cleanly at the timeout boundary with no intermediate inconsistent state.
**Business Rule**: Not observed during exploration (session-timeout duration was never exercised); flag for verification.
**Suggested Layer**: E2E

### TC-403: Multiple simultaneous login sessions for the same account
**Category**: Edge Case
**Priority**: P3
**Preconditions**: A single valid account.
**Steps**:
1. Log in as the same user from two different browser sessions/contexts concurrently.
**Expected Results**: Determine whether both sessions remain valid simultaneously or whether a new login invalidates the earlier one — not observed during exploration.
**Business Rule**: Not confirmed; flag for verification.
**Suggested Layer**: E2E

### TC-404: Logging in immediately after the linked employee record is deleted
**Category**: Edge Case
**Priority**: P1
**Preconditions**: A system user account exists, linked to an employee record that is then deleted via PIM (Flow 9).
**Steps**:
1. Delete the linked employee record (Flow 9's delete-employee flow) while its associated system-user account still exists.
2. Attempt to log in with that system-user account's credentials.
**Expected Results**: Determine actual behavior — login may fail outright, or may succeed with a broken/empty "My Info" (similar to the "No Records Found" pattern seen in Flow 21, step 4). Not exercised during exploration; this is a direct consequence of a gap between the User Management and PIM deletion flows.
**Business Rule**: Derived from the 1:1 system-user-to-employee linkage noted in Flow 6/TC-102, combined with the independent employee-delete capability in Flow 9.
**Suggested Layer**: E2E

### TC-405: Extremely long password input does not cause a server error
**Category**: Edge Case
**Priority**: P2
**Preconditions**: None.
**Steps**:
1. Enter Username `Admin` and a Password string of several thousand characters.
2. Click Login.
**Expected Results**: Server responds with a normal "Invalid credentials" failure (or a clean length-validation error) rather than a timeout or 500 error.
**Business Rule**: Baseline input-robustness expectation; not exercised during exploration.
**Suggested Layer**: API

### TC-406: Login with non-ASCII / Unicode characters in username or password
**Category**: Edge Case
**Priority**: P3
**Preconditions**: A system user created with non-ASCII characters in its username (if the Add User form permits it, Flow 6).
**Steps**:
1. Attempt to create such a user.
2. If creation succeeds, log in using the exact Unicode username/password.
**Expected Results**: Either the Add User form rejects non-ASCII input with a clear validation message, or login succeeds reliably with correct Unicode handling (no encoding corruption). Not exercised during exploration.
**Business Rule**: Not confirmed; flag for verification against Add User's actual input constraints.
**Suggested Layer**: E2E

### TC-407: Reset Password request for a username with leading/trailing whitespace
**Category**: Edge Case
**Priority**: P3
**Preconditions**: None.
**Steps**:
1. Submit a Reset Password request for Username ` Admin ` (with surrounding spaces).
**Expected Results**: Determine whether the server trims whitespace before lookup or treats it as a literal mismatch — not observed during exploration; mirrors TC-305's open question for the login form.
**Business Rule**: Not confirmed; flag for verification.
**Suggested Layer**: API

### TC-408: Rapid double-submission of the Reset Password request does not create duplicate requests or error
**Category**: Edge Case
**Priority**: P3
**Preconditions**: On the Reset Password request form with a valid username filled in.
**Steps**:
1. Double-click "Reset Password" in quick succession.
**Expected Results**: Only one request is processed (button should disable after first click, or the backend should idempotently handle duplicates); no duplicate-error state or crash — not exercised during exploration.
**Business Rule**: Not confirmed; flag for verification.
**Suggested Layer**: Component

### TC-409: Logging out in one tab is reflected correctly when the same account was open in a second tab
**Category**: Edge Case
**Priority**: P3
**Preconditions**: The same account is logged in across two browser tabs/contexts sharing the same session.
**Steps**:
1. In Tab A, log out.
2. In Tab B (still showing the old authenticated UI), perform any action (e.g. click a sidebar link).
**Expected Results**: Tab B's action fails against the now-invalidated session and redirects to login, rather than silently succeeding against stale client-side state.
**Business Rule**: Not confirmed; flag for verification — related to TC-104's server-side invalidation claim, extended to a multi-tab scenario.
**Suggested Layer**: E2E

---

### TC-500: Login page displays seeded demo credentials as on-screen hint text
**Category**: UI State
**Priority**: P3
**Preconditions**: None (demo-instance-specific).
**Steps**:
1. Load the login page.
**Expected Results**: The card displays "Username : Admin" / "Password : admin123" as static hint text above the form (confirmed in Flow 1) — verify this is demo-only configuration and not something that should appear in a production deployment.
**Business Rule**: Observed demo-instance behavior (Flow 1); flagged here to ensure it is not mistaken for intended production UX.
**Suggested Layer**: E2E

### TC-501: Invalid-credentials alert is visually distinct and dismissible/replaceable
**Category**: UI State
**Priority**: P2
**Preconditions**: A failed login has just occurred (TC-300).
**Steps**:
1. Trigger the "Invalid credentials" alert (Flow 2).
2. Re-attempt login with different values without reloading the page.
**Expected Results**: The alert is replaced or cleared appropriately on the next submission (not stacked/duplicated), and the Username field remains focused/active as observed in Flow 2.
**Business Rule**: Confirmed layout behavior from Flow 2's snapshot (alert box appears above the form fields, Username field shown as `[active]`).
**Suggested Layer**: E2E

### TC-502: Login button shows a loading/disabled state during submission
**Category**: UI State
**Priority**: P2
**Preconditions**: Valid credentials entered.
**Steps**:
1. Fill valid credentials.
2. Click Login and observe the button state before the redirect completes.
**Expected Results**: Button enters a disabled/loading state to prevent duplicate submissions while the request is in flight — not explicitly confirmed during exploration (the flow completed too quickly to verify); flag for confirmation.
**Business Rule**: Not confirmed; standard UX expectation to verify against actual implementation.
**Suggested Layer**: E2E

### TC-503: Password field masks input characters
**Category**: UI State
**Priority**: P1
**Preconditions**: None.
**Steps**:
1. Type a password into the Password field.
**Expected Results**: Characters are rendered masked (e.g. dots/asterisks), not plaintext.
**Business Rule**: Baseline expectation for the Password textbox on the login form (Flow 1/2).
**Suggested Layer**: E2E

### TC-504: "Forgot your password?" link is visible and reachable from the login state only
**Category**: UI State
**Priority**: P3
**Preconditions**: None.
**Steps**:
1. Load the login page (both the clean state from Flow 1 and the post-error state from Flow 2).
**Expected Results**: "Forgot your password?" link is present and clickable in both states, navigating to `/auth/requestPasswordResetCode` (Flow 3).
**Business Rule**: Confirmed present in both the clean (Flow 1) and error (Flow 2) snapshots.
**Suggested Layer**: E2E

### TC-505: Footer branding/version renders consistently on login and error states
**Category**: UI State
**Priority**: P3
**Preconditions**: None.
**Steps**:
1. Load the clean login page and the post-invalid-login error state.
**Expected Results**: Footer ("OrangeHRM OS 5.9.1", copyright, social links) renders identically in both states — confirmed present in both Flow 1 and Flow 2 snapshots.
**Business Rule**: Observed consistent footer rendering across both states.
**Suggested Layer**: E2E

### TC-506: Reset Password submit button shows a loading/disabled state while the request is in flight
**Category**: UI State
**Priority**: P3
**Preconditions**: Valid username entered on the Reset Password request form.
**Steps**:
1. Click "Reset Password" and observe the button state before the redirect completes.
**Expected Results**: Button enters a disabled/loading state to prevent duplicate submissions — not explicitly confirmed during exploration (the flow completed too quickly to verify, mirroring TC-502's same open question for the login form).
**Business Rule**: Not confirmed; standard UX expectation to verify against actual implementation.
**Suggested Layer**: Component

### TC-507: The "Reset password link was not sent" outcome is clearly presented as an error state with a path back to login
**Category**: UI State
**Priority**: P2
**Preconditions**: A Reset Password request has just been submitted (Flow 3).
**Steps**:
1. Observe the `/auth/sendPasswordResetFailure` page.
**Expected Results**: The message "Reset password link was not sent due to an error. Please contact your administrator to reset your password." is visibly styled as an error/failure state, and a way back to the login page is present (confirmed present — Flow 3).
**Business Rule**: Confirmed layout from Flow 3.
**Suggested Layer**: Component

### TC-508: No residual authenticated UI flashes before the login page fully renders after logout
**Category**: UI State
**Priority**: P3
**Preconditions**: User is logged in.
**Steps**:
1. Click profile menu → Logout.
2. Observe the transition moment.
**Expected Results**: No flash of the previous topbar/sidebar/profile name is visible once the login page begins rendering — not explicitly confirmed during exploration; flag for verification.
**Business Rule**: Not confirmed; standard UX expectation.
**Suggested Layer**: E2E
