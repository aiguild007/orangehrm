# OrangeHRM User Journeys & Test Data

Explored live against `https://opensource-demo.orangehrmlive.com/web/index.php/auth/login` (OrangeHRM OS 5.9.1), a shared public demo instance. All flows below were actually performed in a browser via playwright-cli and their results observed, not inferred from code.

## Flow 1: Login

1. Navigate to `/web/index.php/auth/login`.
2. Page shows seeded credentials directly on the login card: "Username : Admin", "Password : admin123".
3. Fill Username: `Admin`.
4. Fill Password: `admin123`.
5. Click Login.
6. Redirected to `/web/index.php/dashboard/index`. Topbar shows profile name "John Doe", but the underlying employee record (confirmed via My Info / Buzz authorship / Candidate History) is actually "John Mike Doe" (empNumber 7) — the topbar label and the linked employee's display name differ.

## Flow 2: Invalid Login

1. From the login page, fill Username: `Admin`, Password: `wrongpassword`.
2. Click Login.
3. Page stays on `/auth/login`, shows alert "Invalid credentials". Username/Password fields are cleared except the still-visible seeded hint text.

## Flow 3: Forgot Password

1. From the login page, click "Forgot your password?".
2. Redirected to `/auth/requestPasswordResetCode` — "Reset Password" form asking for Username.
3. Fill Username: `Admin`.
4. Click "Reset Password".
5. Redirected to `/auth/sendPasswordResetFailure` — "Reset password link was not sent due to an error. Please contact your administrator to reset your password."
   - This demo instance has no outbound email configured, so the reset-link email cannot be sent; the UI flow itself completes correctly up to that point.

## Flow 4: Logout

1. While logged in, click the profile name/avatar in the topbar.
2. Menu opens with: About, Support, Change Password, Logout.
3. Click Logout.
4. Redirected to `/web/index.php/auth/login`. Session is invalidated — Admin module URLs require re-login afterward.

## Flow 5: Dashboard Overview

1. After login, Dashboard (`/dashboard/index`) shows widgets: Time at Work (punch status, weekly hours), My Actions (e.g. "(1) Pending Self Review"), Quick Launch (Assign Leave, Leave List, Timesheets, Apply Leave, My Leave, My Timesheet), Buzz Latest Posts, Employees on Leave Today, Employee Distribution by Sub Unit, Employee Distribution by Location.
2. Clicking a Quick Launch tile (e.g. "Assign Leave") navigates straight to that feature's page.
3. Clicking "My Actions" → "(1) Pending Self Review" navigates to `/performance/myPerformanceReview` (see Flow 16).

## Flow 6: Admin — Manage System Users (Add / Edit / Delete)

1. Navigate Admin (sidebar) → lands on `/admin/viewSystemUsers` ("System Users" list, search filters: Username, User Role, Employee Name, Status).
2. Click "Add".
3. Add User form requires: User Role* (Admin/ESS), Employee Name* (autocomplete against existing PIM employees — a system user must be linked to an existing employee record), Status* (Enabled/Disabled), Username*, Password*, Confirm Password*.
4. Select Role "ESS", type "John" in Employee Name, pick "John Doe" from the hint list, Status "Enabled", Username `testuser.journey01`, Password/Confirm `Journey@Pass123` (password-strength indicator shows "Strong").
5. Click Save → toast "Success / Successfully Saved". Record count goes from 16 to 17.
6. Back on the list, click a row's trash-can icon → confirmation dialog "Are you Sure? The selected record will be permanently deleted." → click "Yes, Delete" → record removed, count decrements, toast not shown but list refreshes.
   - Or: click "No, Cancel" to dismiss without deleting.
7. Click a row's pencil icon → navigates to `/admin/saveSystemUser/{id}` ("Edit User") — same fields as Add, plus a "Change Password?" Yes/No toggle; Username field is pre-filled and editable.
8. Click Cancel → returns to the list unchanged.
   - Note: in this table, the first action icon is Delete and the second is Edit (order verified by clicking both).

## Flow 7: Admin — Topbar Sub-menus (Job / Organization / Qualifications)

1. On any Admin page, the topbar tabs are: User Management, Job, Organization, Qualifications, More.
2. "Job" dropdown: Job Titles, Pay Grades, Employment Status, Job Categories, Work Shifts.
3. "Organization" dropdown: General Information, Locations, Structure.
4. "Qualifications" dropdown: Skills, Education, Licenses, Languages, Memberships.
5. "More" tab: clicking it produced no visible menu items in this session — not confirmed functional (see Open Questions).

## Flow 8: PIM — Add Employee

1. Navigate PIM (sidebar) → lands on `/pim/viewEmployeeList` (Employee Information grid, large seeded dataset of ~48 employees in this shared demo at time of testing).
2. Topbar tabs: Configuration, Employee List, Add Employee, Reports.
3. Click "Add Employee". Form: profile photo upload, Employee Full Name* (First/Middle/Last), Employee Id (auto-generated, e.g. "0622", editable), "Create Login Details" checkbox (lets you create the linked system-user account in the same step).
4. Fill First Name "Journey", Last Name "TestEmployee", leave "Create Login Details" unchecked.
5. Click Save → redirected to `/pim/viewPersonalDetails/empNumber/{n}` for the new employee.
6. New employee profile shows tabs: Personal Details, Contact Details, Emergency Contacts, Dependents, Immigration, Job, Salary, Report-to, Qualifications, Memberships.
7. Personal Details tab fields: Full Name, Employee Id, Other Id, Driver's License Number/Expiry, Nationality, Marital Status, Date of Birth, Gender — plus an admin-configurable "Custom Fields" section (observed custom fields: Blood Type, "Test_Field") and an "Attachments" uploader (file name/description/size/type/date/added-by columns).
8. Job tab fields (not populated in this run, structure only): Joined Date, Job Title, Job Specification, Job Category, Sub Unit, Location, Employment Status.

## Flow 9: PIM — Search and Delete Employee

1. On Employee List, type a name into the "Employee Name" autocomplete field; after ~1s a hint dropdown appears (e.g. typing "Journey" offered "Journey TestEmployee").
2. Select the hint, click Search → grid filters to the exact match.
3. On the filtered row, the first action icon (pencil) opens the employee's Personal Details page; the second icon (trash) opens a delete-confirmation dialog ("Are you Sure? ... permanently deleted").
   - Note: this ordering is the reverse of the System Users table (Flow 6), where the first icon is Delete.
4. Confirm "Yes, Delete" → employee removed; a repeat search for the same name returns zero results.
   - The row checkbox itself was not reliably clickable via automation (an overlay icon intercepted pointer events); the action-icon buttons worked directly.

## Flow 10: Leave — Apply for Leave (Self-Service)

1. Navigate Leave (sidebar) → default landing is `/leave/viewLeaveList` (admin-level Leave List, not personal).
2. Click "Apply" tab → `/leave/applyLeave`. Fields: Leave Type* (dropdown, balance shown beside it), From Date*, To Date*, Comments.
3. Select Leave Type "CAN - Vacation" → balance shown "17.00 Day(s)".
4. Fill From Date and To Date (date inputs are masked text fields formatted `yyyy-dd-mm`; they must be cleared/selected-all before typing a new value, or the new digits get appended to the existing text and the request fails — observed a backend 422 "Unprocessable Content" from a malformed concatenated date string on the first attempt).
5. Click Apply → request created; confirmed via "My Leave" (`/leave/viewMyLeaveList`) showing the new row with status "Pending Approval (1.00)" and balance reduced to 16.00.

## Flow 11: Leave — Cancel a Pending Request (Self-Service)

1. On My Leave List, each pending row has a "Cancel" button.
2. Click "Cancel" → toast "Success / Successfully Updated", no confirmation dialog required.

## Flow 12: Leave — Admin Assign Leave (including insufficient-balance override)

1. Navigate to `/leave/assignLeave` (reachable via Dashboard Quick Launch "Assign Leave").
2. Fields: Employee Name* (autocomplete), Leave Type*, Leave Balance (read-only), From Date*, To Date*, Comments.
3. Search employee "Priya Nair", select from hint list.
4. Select Leave Type "CAN - Vacation" (one of many types available: CAN - Bereavement/FMLA/Matternity/Personal/Vacation, several "Casual Leave QA####" types, US - Bereavement/FMLA/Matternity/Personal/Vacation).
5. Fill From/To Date, click "Assign".
6. Because the employee's balance was insufficient for the request, a confirmation dialog appeared: "Confirm Leave Assignment — Employee does not have sufficient leave balance for leave request. Click OK to confirm leave assignment."
7. Click "Ok" → toast "Success / Successfully Saved". Admin can override insufficient-balance leave grants; this is not silently blocked.

## Flow 13: Leave List — Row Actions (no Approve/Reject found)

1. On `/leave/viewLeaveList` (admin view, default filtered to Pending Approval), each row has an action-menu icon.
2. Opening it shows only: Add Comment, View Leave Details, View PIM Info, Cancel Leave.
3. "View Leave Details" opens `/leave/viewLeaveRequest/{id}`, which lists the per-date breakdown; each date row's own action menu again shows only Add Comment and Cancel Leave.
4. Selecting a row's checkbox and looking at the resulting bulk-action bar shows only a "Cancel" button.
5. No Approve/Reject action was found anywhere in this session for the logged-in Admin account, despite two leave requests sitting in "Pending Approval" status throughout testing — see Open Questions.

## Flow 14: Time — Fill and Submit a Timesheet (Self-Service)

1. Navigate Time (sidebar) → lands on `/time/viewEmployeeTimesheet` (an employee-selection/pending-actions view for admins). Topbar tabs: Timesheets, Attendance, Reports, Project Info.
2. Navigate to "My Timesheet" (`/time/viewMyTimesheet`) — shows the current weekly period as a grid (days Mon–Sun) with Status "Not Submitted" and Edit/Submit buttons.
3. Click "Edit" → `/time/editTimesheet/{id}` — a blank row with a Project autocomplete and Activity dropdown, plus one numeric/time cell per day, and an "Add Row" control for additional project/activity rows.
4. Type in Project field → hints include real seeded projects (ACME Ltd, Apache Software Foundation - ASF Phase 1, The Coca-Cola Company - Coke Phase 1, Fresh Books Software Ltd, FreeWave Technologies Inc).
5. Select "ACME Ltd - ACME Ltd", then Activity "Feature Development" (other activities available: Administration, Bug Fixes, Customizations, Demonstration, Employee Relations, Handling insurance-related issues).
6. Fill Monday's hour cell with `2:00`.
7. Click Save → returns to `/time/viewMyTimesheet`, Status still shown as "Not Submitted" (page did not auto-refresh the status label).
8. Click "Submit" → toast "Success / Timesheet Submitted".

## Flow 15: Recruitment — Add a Candidate

1. Navigate Recruitment (sidebar) → lands on `/recruitment/viewCandidates`. Topbar tabs: Candidates, Vacancies.
2. Click through to "Add Candidate" (`/recruitment/addCandidate`). Fields: Full Name* (First/Middle/Last), Vacancy, Email*, Contact Number, Resume (file upload, .docx/.doc/.odt/.pdf/.rtf/.txt up to 1MB), Keywords, Date of Application, Notes, "Consent to keep data" checkbox.
3. Fill First Name "Journey", Last Name "Candidate", Email `journey.candidate01@example.com`.
4. Click Save → redirected to `/recruitment/addCandidate/{id}` showing "Application Stage" (Name, Vacancy, Hiring Manager), a "Candidate Profile" panel (fields now disabled unless an "Edit" toggle is turned on), and "Candidate History" ("{date} — {employee} added {candidate name}" — confirmed the action is attributed to "John Mike Doe", matching Flow 1's finding about account/employee identity).
5. Selecting a Vacancy from the dropdown on the detail page did not visibly persist back into the "Application Stage" summary (still showed "N/A") without an explicit save step that wasn't located.

## Flow 16: Performance — Self Review (Evaluate)

1. From Dashboard "My Actions" widget, click "(1) Pending Self Review" → `/performance/myPerformanceReview`, a "My Reviews" list (one row: Job Title "HR Manager", Sub Unit "Human Resources", Review Period 2022-01-07–2022-30-12, Self Evaluation Status "Activated", Review Status "Activated").
2. Clicking the row itself does nothing; the row's dedicated action icon (tooltip "Evaluate") must be used.
3. Click the "Evaluate" icon → `/performance/reviewEvaluate/id/{id}` — a review form with Cancel / Save / Complete buttons (two console errors were logged on this page load; not otherwise investigated).

## Flow 17: Directory — Browse Employees (Read-Only)

1. Navigate Directory (sidebar) → `/directory/viewDirectory`. Search filters: Employee Name, Job Title, Location. Presented as a simple company-directory lookup, no edit actions found.

## Flow 18: Maintenance — Admin Re-authentication Gate

1. Navigate Maintenance (sidebar) → immediately shows an "Administrator Access" interstitial: "You have requested to access a critical Administrator function in OrangeHRM and are required to validate your credentials below," with Username pre-filled/disabled ("Admin") and a Password field.
2. Fill Password `admin123`, click "Confirm" → proceeds to `/maintenance/purgeEmployee` ("Purge Records" tab, heading "Purge Employee Records").
3. Topbar tabs: Purge Records, Access Records.
4. "Access Records" tab → `/maintenance/accessEmployeeData`, heading "Download Personal Data" (a GDPR-style personal-data export tool).
5. Purge functionality was not exercised (destructive/irreversible — out of scope per this exercise's safety rules).

## Flow 19: Claim — Submit an Expense Claim (Self-Service)

1. Navigate Claim (sidebar) → lands on `/claim/viewAssignClaim` ("Employee Claims" admin view). Topbar tabs: Configuration, Submit Claim, My Claims, Employee Claims, Assign Claim.
2. Click "Submit Claim" → fields: Event* (Accommodation, Medical Reimbursement, Travel Allowance), Currency* (full ISO-style currency list), Remarks.
3. Select Event "Travel Allowance", Currency "United States Dollar", click "Create" → redirected to `/claim/submitClaim/id/{id}` with an auto-generated Reference Id (e.g. `202612180000011`), Status "Initiated", and "Expenses"/"Attachments" sections (both "No Records Found" initially).
4. Click "Add" under Expenses → dialog: Expense Type* (Accommodation, Fuel Allowance, Planned Surgery, Transport), Date* (calendar widget), Amount*, Note.
5. Select "Transport", date defaults to today, fill Amount `45.50`, click Save → dialog closes, "Total Amount (United States Dollar)" updates to 45.50.
6. Click "Submit" (bottom of page) → toast "Success / Successfully Saved". The claim moves out of the editable "Initiated" state (Employee Claims list search did not surface it afterward with default filters — not fully confirmed what status it transitions to).

## Flow 20: Buzz — Post to the Newsfeed

1. Navigate Buzz (sidebar) → `/buzz/viewBuzz`. Composer has a text box, "Post" / "Share Photos" / "Share Video" buttons, and feed-sort tabs (Most Recent Posts, Most Liked Posts, Most Commented Posts).
2. Type a message, click "Post" → new post appears at the top of "Buzz Newsfeed" immediately, authored by "John Mike Doe" (the logged-in Admin account's actual linked employee), timestamped, with "0 Likes / 0 Comments / 0 Shares" and a "Read More" truncation link.
3. Attempting to click "Like" on the new post did not reliably register via the generic selector used in this session — not confirmed whether liking updates the counter (see Open Questions).

## Flow 21: Access Control — ESS Role Restrictions (Cross-User Check)

1. Logged out of the Admin session (Flow 4) and logged in as `testuser.journey01` / `Journey@Pass123` (the ESS account created in Flow 6, linked to employee "John Doe", empNumber 418).
2. Sidebar for this ESS account shows only: Leave, Time, My Info, Performance, Dashboard, Directory, Claim, Buzz — Admin, PIM, Recruitment, and Maintenance are absent.
3. Direct URL access to an Admin page (`/admin/viewSystemUsers`) returned HTTP 403 Forbidden with a console error — enforced server-side, not just hidden in the UI.
4. Direct URL access to another employee's PIM profile (`/pim/viewPersonalDetails/empNumber/7`, i.e. the Admin's own employee record) did not 403, but rendered "No Records Found" instead of that employee's data — access is denied at the application/data layer rather than the HTTP layer for this particular route.
5. `My Info` for this account correctly resolved to its own linked employee (empNumber 418, "John Doe").
6. `Apply Leave` for this account showed "No Leave Types with Leave Balance" — this employee has no leave entitlements assigned, which is expected (nothing was assigned to empNumber 418 during testing).

---

## Test Data

### Seeded Data (shared public demo — not reproducible on demand)

This instance (`opensource-demo.orangehrmlive.com`) is a shared public OrangeHRM demo. At the time of this exploration it already contained a large body of pre-existing data, visibly created by many other automated/manual testers (e.g. system users named `ess84760838`, `johndoe1797585076821`, candidate-pipeline vacancies with random strings like "ATP83 GSg7IqSilY", and Buzz posts reading "Hello from Playwright..."). None of this is a controlled seed set with a known regeneration command — it simply reflects whatever state the shared instance was in during this session, and may change or reset at any time due to other concurrent users. Treat the following as observed-at-the-time facts, not stable fixtures:

- ~48 employee records in PIM at the start of this session.
- 16 (then 17, after Flow 6) system-user accounts.
- Leave types available: CAN - Bereavement/FMLA/Matternity/Personal/Vacation, 4× "Casual Leave QA####", US - Bereavement/FMLA/Matternity/Personal/Vacation.
- Timesheet projects: ACME Ltd, Apache Software Foundation (ASF - Phase 1), The Coca-Cola Company (Coke - Phase 1), Fresh Books Software Ltd, FreeWave Technologies Inc.
- Claim events: Accommodation, Medical Reimbursement, Travel Allowance. Claim expense types: Accommodation, Fuel Allowance, Planned Surgery, Transport.

### Test Accounts

| Account | Username | Password | Role | Linked Employee |
| ------- | -------- | -------- | ---- | ---------------- |
| Seeded demo admin | `Admin` | `admin123` | Admin | John Mike Doe (empNumber 7) — displayed as "John Doe" in the topbar |
| Created during this exploration | `testuser.journey01` | `Journey@Pass123` | ESS | John Doe (empNumber 418) |

---

## Open Questions / Needs Human Review

- **Leave approval action missing** — Two leave requests sat in "Pending Approval" throughout the session, and the logged-in Admin account never had a visible Approve/Reject control anywhere in the Leave module (list row menu, leave-request-detail row menu, or bulk-select bar all offered only Add Comment / View / Cancel). Unclear whether approval requires a different role, a configured supervisor relationship for that specific employee, or a UI element this session didn't locate. Needs a developer/admin to confirm where leave approval actually lives in this version.
- **New candidate shown as "(Deleted)" immediately** — The candidate created in Flow 15 appeared as "Journey Candidate (Deleted)" in the Candidates list moments after creation, with no delete action performed by this session. Could be genuine shared-demo interference (another concurrent tester/cleanup script), or an actual product quirk tied to the candidate having no vacancy/hiring-manager set. Not resolved.
- **Admin "More" topbar tab** — Clicking it produced no visible dropdown or navigation in this session. Unclear if it is non-functional in this build, needs a different trigger (hover vs. click), or was a timing issue.
- **Buzz Like interaction unconfirmed** — Could not confirm whether clicking "Like" on a post increments its counter; the generic click used in this session did not land on the actual like control.
- **Claim post-submit status unconfirmed** — After submitting the claim in Flow 19, it did not show up in "Employee Claims" under default (unfiltered-but-searched) filters. Whether it moved to a "Submitted"/"Pending Approval" status that requires a specific filter, or something else happened, was not confirmed.
- **Shared public instance caveat** — Because this is a shared, publicly reachable demo site, every finding above reflects a snapshot of one point in time and may not be reproducible later if other users or scheduled resets change the underlying data.
