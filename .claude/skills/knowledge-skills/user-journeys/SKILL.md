---
name: user-journeys
description: Explores a web application end-to-end as an end user through a live browser, discovers its user flows by actually performing them, and documents them into knowledge-skills/user-flows/user-flows.md in a fixed numbered-flow-plus-test-data template. Use when asked to map, document, or refresh a web app's user journeys through hands-on exploration rather than code reading.
---

# User Flow Documentation Skill

## 1. Purpose

You are required to explore a running web application the way an end user would — by actually navigating, clicking, filling forms, and observing results in a browser — and produce a reliable, evidence-based catalogue of its user flows.

The primary output must be: `knowledge-skills/user-journeys/user-journeys.md`

This is a **live, behavioral exploration** exercise, not a code-reading exercise. Do not infer flows from source code, routing tables, or component names alone. A flow is only documented once you have actually walked through it in the browser and observed what happens. Where reading the code helps you notice a feature you haven't tried yet (e.g. a route you haven't visited), use that only as a lead to go and test — never as a substitute for testing it.

## 2. Prerequisites

Before starting, confirm you have:

- A reachable base URL for the application (ask the user if it has not been given, and if the app is not already running, whatever is needed to run it locally).
- A working browser tool (Claude in Chrome, the built-in browser, or the cloud browser — use whichever is available per the standard browser-selection rules).
- Any available test accounts or credentials (seeded accounts, or ones you create during exploration).

If no browser tool is available in this session, stop and tell the user this skill needs one.

## 3. Output Folder Check (run first, every time)

Before any exploration begins:

1. Check whether `knowledge-skills/user-journeys/` exists.
2. If it does **not** exist, create it, then proceed to full exploration (Section 4).
3. If it **already** exists, do not recreate it or ask clarifying setup questions — go straight into exploration (Section 4). If `user-journeys.md` already exists inside it, read it first so you understand what was previously documented, then re-explore the application fresh rather than assuming the old document is still accurate; update or replace sections as your new findings dictate, preserving anything still valid and not re-litigating flows that clearly have not changed.

## 4. Exploration Methodology

Explore systematically, the way a thorough new user would, not randomly:

### 4.1 Reconnaissance

- Load the base URL and identify every top-level entry point: landing page, registration, login, public pages, and any visible navigation.
- Note the overall shape of the app (is it a single app, multiple roles such as end-user vs. admin, multiple sub-domains, etc.).

### 4.2 Walk Every Discoverable Flow

For each major capability you find, actually perform it end to end, step by step, exactly as a user would, and record each concrete step (page navigated to, field filled, button clicked, result observed):

- Registration and authentication (sign up, log in, log out, password rules, session/token behavior).
- Core browse/search/filter/sort/pagination behavior on any listing page.
- The primary "create/do the main thing" flow of the app (e.g. booking, purchasing, submitting — whatever the app's core action is), including confirmation screens and references/IDs produced.
- Viewing, editing, and deleting a user's own records.
- Any admin or elevated-role flows, if such a role exists and is reachable with available credentials (creating/editing/deleting the records other users consume, etc.), including cascade effects (e.g. does deleting a parent record remove dependent records).
- Cross-user / access-control behavior: create something as one user, then attempt to view or act on it as a different user, and record what actually happens (allowed, denied, error).
- Edge and boundary interactions you can observe without guessing: empty states, validation errors, min/max limits on inputs, what happens at pagination boundaries, etc.

Use more than one test account where the app supports multiple users, so cross-user behavior (Section 4.2's access-control check) can actually be exercised and not assumed.

### 4.3 Capture Test Data As You Go

While exploring, record:

- Any seeded/pre-existing data you encounter (sample records, their key attributes, and how to (re)generate them if the app exposes a seed command — only if you actually find and can verify such a command).
- Any test accounts you used or created, including the exact credentials, in the same table format as the required documentation structure (Section 5).

## 5. Evidence and Accuracy Requirements

Accuracy takes priority over completeness or polish.

- **Never assume functionality.** If you have not personally walked through a flow and observed its result in the browser, do not document it as a confirmed flow.
- **Document only what you clearly understood.** A step belongs in a numbered flow only if you saw it happen and understood why.
- **Route anything uncertain to the open-questions section** (Section 6.3) instead of guessing, including:
  - A feature whose existence you noticed (e.g. a nav link, a button) but could not successfully exercise.
  - A result that was ambiguous, inconsistent across attempts, or that you don't understand the cause of.
  - Behavior that looked like a bug or an unfinished feature.
  - Any area blocked by missing permissions, missing test data, or an error you could not resolve.
- Never fabricate a booking reference, error message, record, or credential — use only values you actually saw or entered.
- Do not reproduce another real user's personal data; use only the test accounts/data you yourself created or were given for this exercise.

## 6. Required Documentation Structure

Produce `user-journeys.md` following this exact template shape (matching the house format already in use):

### 6.1 Title and Flow Sections

```markdown
# <Application Name> User Journeys & Test Data

## Flow 1: <Flow Name>

1. <step>
2. <step>
   ...

## Flow 2: <Flow Name>

...
```

- One `## Flow N: <Name>` heading per confirmed flow, numbered sequentially in the order a user would naturally encounter them (typically: registration/login, browse/discover, the core transactional flow, manage-my-own-records, admin/elevated flows, cross-user/security checks).
- Steps are a numbered list of concrete actions and observed outcomes, written the same terse, step-by-step way as the sample (e.g. "Navigate to /events", "Fill customer form: name, email, phone", "See confirmation card with booking reference").
- Use "Or:" sub-steps where a flow has a genuine alternate path you also verified (as in the sample's Flow 1).

### 6.2 Test Data Section

After all flows, add a horizontal rule (`---`) and then:

```markdown
## Test Data

### Seeded Data (<N> ... )

<only if verified — list what you found / how to regenerate it>

### Test Accounts

| Account | Email | Password |
| ------- | ----- | -------- |
| ...     | ...   | ...      |
```

Omit a sub-section entirely (rather than guessing) if you found no seeded data or no reusable test accounts.

### 6.3 Open Questions / Needs Human Review

Always include this final section, even if short:

```markdown
---

## Open Questions / Needs Human Review

- <area> — <what you observed>, <what is unclear and why>, <what you'd need to resolve it>
```

- One bullet (or short sub-section) per ambiguous or unverified area, written so a human reviewer can act on it without re-doing your exploration.
- If every area explored was fully understood, state that explicitly rather than omitting the section ("No open questions — all explored areas were fully understood.").

## 7. Documentation Quality Requirements

- Match the sample's terse, imperative step style — no narrative prose inside flows.
- Keep flow names short and descriptive ("Browse & Filter Events", not "The user goes to the events page and does some filtering").
- Use tables for structured data (test accounts, seeded records) exactly as in the sample.
- Keep the document self-contained and understandable without this conversation.
- Do not pad the document with flows you didn't verify just to look thorough.

## 8. Scope Boundaries

This exercise is limited to discovering and documenting user-facing flows through live exploration. Do not:

- Modify application code, configuration, or data beyond what ordinary use of the app requires (e.g. creating a booking as part of testing the booking flow is in scope; editing source files is not).
- Fix bugs or ambiguities you encounter — record them in Section 6.3 instead.
- Perform destructive, irreversible, or financially consequential actions (real payments, permanent deletion of other users' data, etc.) — use test/sandbox data and the least destructive option available.
- Attempt to bypass authentication, authorization, or access controls beyond the ordinary cross-user check described in Section 4.2.

## 9. Output and File Management

- Write to: `knowledge-skills/user-journeys/user-journeys.md`
- Create the `knowledge-skills/user-journeys/` directory first if it does not exist (Section 3).
- Do not overwrite unrelated files in that folder.
- If `user-journeys.md` already exists, treat your fresh exploration as the source of truth, but preserve still-valid prior content and avoid unnecessary loss of information (Section 3, step 3).
- Do not create multiple fragmented user-flow documents (e.g. per-feature files) unless explicitly requested — everything goes into the single `user-journeys.md`.
