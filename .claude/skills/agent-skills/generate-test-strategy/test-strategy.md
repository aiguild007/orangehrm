# Test Strategy: Login, Invalid Login, Forgot Password & Logout

Input sources read before this analysis:
- `.claude\skills\agent-skills\generate-test-scenarios\test-scenarios.md` — 58 scenarios (TC-001–TC-508) across Happy Path, Business Rule, Security, Negative, Edge Case, UI State, now covering Login, Invalid Login, Forgot Password, and Logout.
- `.claude\skills\knowledge-skills\user-journeys\user-journeys.md` — Flow 1 (Login), Flow 2 (Invalid Login), Flow 3 (Forgot Password), Flow 4 (Logout), Flow 21 (Access Control), used for behavioral grounding.
- `.claude\skills\knowledge-skills\playwright-best-practices\SKILL.md` — now exists in the repo (it did not at the time of the first version of this document). It is written for a different project ("EventHub", `localhost:3000`, React-style component examples) rather than OrangeHRM, so its concrete URLs/credentials don't transfer, but its structural rules do: locator priority order, POM rules (one class per page, locators as properties, assertions stay in test files), assertion patterns, wait-strategy anti-patterns (no `waitForTimeout`, no fragile CSS chains). These were already applied when `tests/login.spec.ts` and `tests/pages/LoginPage.ts` were built and reviewed earlier this session, and are reapplied in the layer assignments below.

**Repository gap affecting this analysis (unchanged from the first version)**: this working directory still has no OrangeHRM application source code (frontend or backend) — only skill configuration, `node_modules`, and generated documentation, plus the `tests/` directory containing the Playwright specs already written for the Login/Invalid Login subset. Per the skill's rule to "reference specific functions/endpoints discovered in backend source," no such references can be made with certainty for any of the 58 scenarios. Every API-layer assignment below is based on (a) behavior actually observed live (`user-journeys.md`), and (b) general knowledge of how an auth/session feature of this shape is normally implemented. Re-validate against the real backend if/when it becomes available.

**Implementation-reality note**: this repo has no component-testing harness (no React/Vue source, no Playwright Component Testing config). Scenarios assigned "Component" below are the *ideal* layer for a codebase that had one; in this repo, if/when such a scenario is actually automated, it will practically be written as a browser-driven Playwright spec (as `tests/login.spec.ts` already does for TC-001, TC-002, TC-004, TC-300–TC-304, TC-501, TC-503–TC-505), not a true isolated component test. The "Component" label still matters — it tells a future engineer with real component-test tooling where the check belongs, and keeps it out of the E2E count for pyramid-shape purposes.

---

## 1. Distribution Table

| Layer | Count | Focus | Est. Time (full suite) |
|---|---|---|---|
| Unit | 0 | No pure, I/O-free functions could be identified without backend source — see Anti-Patterns | — |
| Component | 20 | Login/Add-User/Reset-Password form rendering, client-side validation, focus/masking/loading/error-state UI, static text, profile-menu rendering per role | ~20–25 min |
| API | 29 | Credential validation, account-status/role/session rules, reset-password enumeration & data-exposure safety, logout/session-invalidation contracts, injection & boundary robustness | ~15–20 min |
| E2E | 9 | The canonical full-stack flows: login success/failure, the reset-password request journey, logout, and the two defense-in-depth security checks that need a real browser (back-button cache, multi-tab) | ~8–10 min |
| **Total** | **58** | | **~45–55 min** |

Shape check: Component + API = 49 of 58 (84%) sit below E2E; 9 scenarios (16%) need a full browser-to-backend path. Still pyramid-shaped — adding Forgot Password and Logout grew E2E from 3 to 9 (each flow needs its own one or two full-stack smoke tests), but it grew Component and API by more (13→20, 22→29), so the top stayed proportionally narrow.

---

## 2. Layer Assignments

### 2.1 E2E (9) — full-stack, multi-page journeys only

| ID | Title | Rationale | Source |
|---|---|---|---|
| TC-001 | Successful login with valid seeded credentials | Spans form submit → backend auth → redirect → Dashboard render. Canonical login smoke test. | user-journeys.md Flow 1 |
| TC-003 | Login redirects to originally requested page after re-authentication | Unauthenticated deep-link → redirect → login → second redirect — inherently multi-page. | Derived; not yet observed live |
| TC-006 | Submitting a Reset Password request with a valid username completes the request flow | Spans form submit → backend lookup → redirect → failure-page render. The canonical Forgot Password smoke test, same role TC-001 plays for Login. | user-journeys.md Flow 3 |
| TC-007 | Logout from an active session redirects to the login page | The canonical Logout smoke test — click → server-side session end → redirect, multi-page by nature. | user-journeys.md Flow 4 |
| TC-107 | Logout redirects to the login page regardless of which module the user was on | Cheap incremental E2E on top of TC-007's fixture (different starting page); confirms the redirect target isn't accidentally page-dependent — genuinely needs a rendered, logged-in non-Dashboard page to check. | user-journeys.md Flow 4 (derived) |
| TC-209 | Back button does not visually expose cached authenticated pages after logout | bfcache/client-rendering behavior is only observable in a real browser; no API or component test can prove this. Defense-in-depth companion to TC-104 (§3.2). | Derived from Flow 4 |
| TC-300 | Login fails with correct username and incorrect password | The canonical negative-path smoke test — proves the UI surfaces the server's rejection end to end. | user-journeys.md Flow 2 |
| TC-409 | Logging out in one tab is reflected correctly in a second tab | Needs two real browser contexts sharing a session; impossible to simulate meaningfully at API or Component level. | Derived from Flow 4 |
| TC-508 | No residual authenticated UI flashes before the login page renders after logout | A cross-page rendering/timing question during an actual navigation transition — can't be meaningfully isolated to a component. | Derived from Flow 4 |

### 2.2 Component (20) — single-surface rendering / client-side state, no real backend call

| ID | Title | Rationale | Source |
|---|---|---|---|
| TC-002 | Username field focused by default on page load | Pure rendering/focus-management detail of the login form. | user-journeys.md Flow 1 |
| TC-004 | Login form submits via Enter key | Tests the Password field's keydown→submit wiring, not network behavior. | Derived |
| TC-005 | "Forgot your password?" link navigates to the Reset Password form | **Contested — see §3.1.** The link's target is verifiable by inspecting its `href`/accessible role without completing a full navigation+backend round trip; the actual navigation is exercised anyway as the first step of TC-006's E2E. | user-journeys.md Flow 3 |
| TC-103 | User Role (Admin vs ESS) determines available navigation | Rendering half only (full role-login smoke kept as E2E companion, §3.2). | user-journeys.md Flow 21 |
| TC-105 | Reset Password request requires a Username before submission | Client-side required-field validation, same pattern as the login form's own Required check. | Derived from Flow 2 pattern |
| TC-106 | Logout is reachable the same way regardless of role | **Contested — see §3.1.** The claim is "the same Logout control renders for both roles" — a profile-menu rendering fact, checkable by mounting the menu with an Admin vs. ESS role prop, not by performing two full login/logout cycles. | Derived from Flow 4 + Flow 21 |
| TC-302 | Login fails with both fields empty | Client-side required-field validation; no request should leave the browser. | Derived |
| TC-303 | Username filled, password empty | Same required-field validator, second combination. | Derived |
| TC-304 | Password filled, username empty | Same required-field validator, third combination. | Derived |
| TC-309 | Reset Password request fails with Username empty | Same client-side required-field validator as TC-105, applied to the negative case. | Derived |
| TC-401 | Username exceeding max length rejected at Add-User creation | The form's own client-side length guard. | user-journeys.md Flow 6 |
| TC-408 | Rapid double-submission of Reset Password does not duplicate the request | The button-disable-on-click UX is a component concern; true backend idempotency (if the button fails to disable) would additionally need an API check once the backend is reachable. | Derived |
| TC-500 | Login page shows seeded demo credentials as hint text | Static text rendering. | user-journeys.md Flow 1 |
| TC-501 | Invalid-credentials alert is replaced/cleared on retry, focus retained | Alert-component state transition across two renders. | user-journeys.md Flow 2 |
| TC-502 | Login button shows loading/disabled state during submission | Button-component state driven by a mockable pending-submit flag. | Derived |
| TC-503 | Password field masks input characters | Static `type="password"` rendering attribute. | user-journeys.md Flow 1/2 |
| TC-504 | "Forgot your password?" link visible in both clean and error states | Conditional-rendering check across two component states. | user-journeys.md Flow 1/2 |
| TC-505 | Footer renders consistently on login and error states | Static rendering check across two component states. | user-journeys.md Flow 1/2 |
| TC-506 | Reset Password button shows loading/disabled state | Same button-state pattern as TC-502, applied to the Reset Password form. | Derived |
| TC-507 | "Reset password link was not sent" is presented as a clear error state | Static error-state rendering, confirmed layout from Flow 3. | user-journeys.md Flow 3 |

### 2.3 API (29) — backend rule, contract, or security behavior; no full browser needed

| ID | Title | Rationale | Source |
|---|---|---|---|
| TC-008 | Re-login immediately after logout succeeds with the same credentials | **Contested — see §3.1.** The actual claim is "logout doesn't block the account," a backend-authentication-rule fact: call the logout endpoint then the login endpoint directly and assert both succeed in sequence. | Derived |
| TC-100 | Login rejected for a Disabled account | Pure account-status gate on the auth endpoint. | user-journeys.md Flow 6 |
| TC-101 | Deleted system user cannot log in | Same auth-endpoint rule, different precondition. | user-journeys.md Flow 6 |
| TC-102 | Successful login establishes a session tied to the linked employee | API-contract fact: call the "my details" endpoint with the session, assert the returned empNumber. E2E smoke kept separately (§3.2). | user-journeys.md Flow 21 |
| TC-104 | Logout fully invalidates the session server-side | Call a protected endpoint with the old session/cookie post-logout, assert rejection. E2E companion in §3.2. | user-journeys.md Flow 4 |
| TC-200 | Direct URL access to Admin while unauthenticated is blocked | Route-guard/middleware check callable directly. E2E companion in §3.2. | user-journeys.md Flow 21 |
| TC-201 | Direct URL access to Admin as ESS returns 403 | Already observed as a raw HTTP 403 — an API-contract assertion. E2E companion in §3.2. | user-journeys.md Flow 21 |
| TC-202 | Password not exposed in DOM, URL, or client-visible state | Authoritative check is the actual HTTP request/response bodies and final URL. | user-journeys.md Flow 2 |
| TC-203 | Repeated failed logins are rate-limited/lockout-protected | Firing N requests is an API concern; a real browser adds no signal. | Flagged unverified |
| TC-204 | Username enumeration not possible via error message | Compare two raw auth-endpoint responses. **Near-duplicate of TC-301 — see §3.3.** | user-journeys.md Flow 2 |
| TC-205 | Session cookie has correct security attributes | Only inspectable via the raw `Set-Cookie` header. | Flagged unverified |
| TC-206 | Forgot-password flow does not leak username existence | Compare two raw reset-request responses. **Near-duplicate of TC-310 — see §3.3.** | user-journeys.md Flow 3 |
| TC-207 | Reset Password response does not reveal Enabled/Disabled account status | Distinct axis from TC-206/TC-310 (status, not existence) — not a duplicate, keep separate. | user-journeys.md Flow 6 |
| TC-208 | Reset Password pages do not expose unrelated account data | Raw-response inspection, no rendering involved. | Derived |
| TC-210 | Reset-password token/link is single-use and time-limited | Can't be exercised on this demo (no outbound email) but belongs at API once reachable. | Flagged unverified |
| TC-301 | Login fails with incorrect username and any password | **Near-duplicate of TC-204 — see §3.3.** | user-journeys.md Flow 2 (extrapolated) |
| TC-305 | Username with leading/trailing whitespace | Backend string-handling rule. | Flagged unverified |
| TC-306 | Username casing | Same category as TC-305. | Flagged unverified |
| TC-307 | SQL-injection-style credential input | Backend-boundary security check. | Derived |
| TC-308 | Malformed/incomplete request handled gracefully | Already explicitly API-only in the scenario doc. | Derived |
| TC-310 | Reset Password for a non-existent username returns the same outcome | **Near-duplicate of TC-206 — see §3.3.** | user-journeys.md Flow 3 (extrapolated) |
| TC-311 | Direct logout URL while unauthenticated does not error | Endpoint-level graceful-handling check. | Flagged unverified |
| TC-400 | Username at maximum length accepted | Authoritative boundary is the server's own limit. | user-journeys.md Flow 6 |
| TC-402 | Session-expiry boundary behavior | Must be driven via API/session manipulation, never a real-time `sleep` (anti-pattern, §4). | Flagged unverified |
| TC-403 | Multiple simultaneous sessions | Backend session-management policy, verifiable via two API logins. | Flagged unverified |
| TC-404 | Login after linked employee is deleted | Cross-module data-integrity check, reproduced via direct delete-employee + login API calls. | user-journeys.md Flow 9 + Flow 21 |
| TC-405 | Extremely long password input | Backend input-length robustness. | Derived |
| TC-406 | Non-ASCII/Unicode username or password | Backend encoding robustness. | Flagged unverified |
| TC-407 | Reset Password username with whitespace | Backend string-handling rule, mirrors TC-305. | Flagged unverified |

---

## 3. Decision Rationale for Contested Assignments

### 3.1 New contested cases in this round

- **TC-005** (suggested E2E → Component): The scenario doc's own wording is "link navigates to the form" — but the navigation itself is already exercised as step 1 of TC-006's E2E. What's left to verify in isolation is that the link exists and targets the right route, which is a rendering fact, not a full-stack one. Per Decision Rule 5 ("could work at a lower layer? push it down"), this is pushed to Component; TC-006 already provides the E2E proof that the navigation actually works end to end.
- **TC-008** (suggested E2E → API): "Re-login after logout succeeds" sounds like a UI journey, but the actual rule under test is a backend one — does the account's ability to authenticate survive a logout? That's answerable by calling the logout and login endpoints back to back, with no UI involved. TC-007 already covers the UI-visible "logout redirects to login" half at E2E.
- **TC-106** (suggested E2E → Component): "Logout is reachable the same way for both roles" is a profile-menu rendering fact (does the menu show "Logout" for Admin and for ESS), not a requirement to run two full login→logout cycles. TC-007 (Admin) and the existing TC-103 role-based E2E smoke (§3.2) already cover an actual full-session logout for at least one role; TC-106 only needs to confirm the *menu contents* don't differ by role.
- **TC-107** (kept at E2E, not pushed down): Unlike TC-106, this scenario's actual claim — "the redirect target doesn't depend on which page you were on" — can only be falsified by rendering a real non-Dashboard page in a logged-in session and clicking Logout from there. There's no lower-layer proxy for "what does clicking this control do from a different starting page," so it stays E2E, deliberately kept cheap by reusing TC-007's fixture.

### 3.2 Defense-in-depth E2E companions (carried over + extended, not double-counted)

Critical-rule companions from the first version of this document still apply (TC-102↔My Info E2E, TC-104↔TC-209 for logout invalidation, TC-103↔role-based nav smoke, TC-200/TC-201↔unauthorized-access-via-UI smoke). New for this round:
- **Logout** now has a three-layer defense: TC-007 (E2E happy-path redirect), TC-104 (API session-invalidation contract), TC-209 (E2E bfcache/rendering check) — three different failure modes of the same "logout must actually end the session" rule, each catchable only at its own layer.
- **Forgot Password enumeration-safety** is intentionally kept API-only (TC-206, TC-207, TC-208, TC-310) rather than also getting a dedicated E2E, because every one of these checks is a raw-response comparison; TC-006 already anchors the feature with one real E2E walk-through, which is enough per Decision Rule 6 ("lowest layer that tests it adequately") — adding more E2E here would be redundant, not more defensive.

### 3.3 Near-duplicate test cases (two pairs now, not one)

- **TC-204 vs. TC-301** (carried over from the first version): same enumeration-safety claim for Login, opposite input direction. Recommend one parametrized API test, not two.
- **TC-206 vs. TC-310** (new this round): identical pattern for Forgot Password — TC-206 submits a valid-then-invalid username and compares responses; TC-310 submits only the invalid username and asserts the same generic outcome. These are the same backend contract approached from two angles. Recommend collapsing into one parametrized API test, exactly as recommended for TC-204/TC-301. TC-207 (account-status axis) is *not* part of this consolidation — it tests a different variable (Enabled vs. Disabled) and should stay a separate test.

---

## 4. Anti-Patterns Found / Flagged

1. **Ambiguous dual-layer suggestions in the input document** (carried over): TC-100, TC-101, TC-201, TC-202, TC-203 were left as "E2E / API" in `test-scenarios.md`. All resolved to API as primary (§2.3) — left unresolved, these default to E2E under time pressure, which is how ice-cream-cone suites form.
2. **Two pairs of near-duplicate test cases** (§3.3): TC-204/TC-301 and the new TC-206/TC-310. Both pairs risk double maintenance if implemented as four separate tests instead of two parametrized ones.
3. **Backend-logic scenarios that would be mis-layered as E2E if taken at face value**: TC-100, TC-101, TC-203, TC-205, TC-207, TC-208, TC-210, TC-305–TC-307, TC-403, TC-405–TC-407 are all pure credential/session/input-handling/data-exposure rules with no essential UI component. Writing these as full browser tests would repeat the classic "input validation tested at E2E" / "API error codes tested at E2E" anti-patterns this skill calls out.
4. **A time-based scenario (TC-402) must not become a real-time `sleep`-based E2E test** — drive session-expiry boundary behavior via the API/session-store layer, consistent with `playwright-best-practices`' explicit "DON'T use arbitrary sleeps" rule (§9 of that skill) and its anti-pattern table entry for `page.waitForTimeout(N)`.
5. **Zero Unit-layer coverage remains a finding, not a clean result** — unchanged from the first version: no backend source is available to confirm pure, I/O-free functions exist (e.g. a hypothetical `isAccountEligible(status)`, `normalizeUsername(input)`, or a reset-token expiry check). Revisit once real source is available; several API-layer items above (TC-100, TC-101, TC-207, TC-305, TC-306, TC-407) are strong Unit-decomposition candidates.
6. **This repo has no component-testing harness** (new finding this round, replacing the old "missing `playwright-best-practices` skill" gap, which is now resolved): all 20 Component-layer assignments above are the *ideal* target layer; until real component-test tooling exists for OrangeHRM, anything actually automated from this list will be written as a browser-driven Playwright E2E spec by necessity (as already happened for TC-002, TC-004, TC-302–TC-304, TC-501, TC-503–TC-505 in `tests/login.spec.ts`). This inflates real E2E execution time above what the "9 E2E" count in §1 implies, without changing the *strategic* layer a scenario belongs to.

---

## 5. Summary for Downstream `/generate-tests`

- Write **9** E2E spec files (TC-001, TC-003, TC-006, TC-007, TC-107, TC-209, TC-300, TC-409, TC-508) — 6 of these (TC-001, TC-002, TC-004, TC-300, TC-302–TC-304, TC-501, TC-503–TC-505) overlap with what `tests/login.spec.ts` already implements for the Login/Invalid Login slice; only TC-006, TC-007, TC-107, TC-209, TC-409, TC-508 are net-new Playwright specs for Forgot Password/Logout.
- Write **20** Component tests (practically: browser-driven specs per the §4 item 6 caveat) against the login form, Add User form, Reset Password form, and the profile/logout menu.
- Write **27** API tests (29 scenarios minus 2 after collapsing TC-204/TC-301 and TC-206/TC-310 into two parametrized tests).
- Write **0** Unit tests now; revisit once backend source is available (§4, item 5).
