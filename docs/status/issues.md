# Known issues

**Updated:** 2026-12-27, `9219a29`, with statuses up to PR #261 (A1, C1, D1, F-01, F-03, F-04, F-14, F-41, F-42, F-43, F-48 and F-53 among those in progress)

F items come from reading the code only, not from running the app, except F-40 to F-50 (below) and F-31, which was found by a component test with a mocked API (PR #186), and F-52 (below). F-32 was found while writing those tests. F-51 was added from its GitHub issue (#234); its file lines were checked by reading the code on the branch of PR #233, and it was not reproduced in the running app. F-52 and F-53 were added from their GitHub issues (#236, #237); their file lines were checked by reading the code on the branch of PR #235. According to #236, F-52 was reproduced by a test with a mocked API; F-53 is from reading the code and was not reproduced. F-01 to F-04 and F-06 to F-09 (F-09 for the users table only) were re-checked in code by the coordinator; the other F items, apart from F-31 and F-40 to F-53, are unverified. F-54 and F-55 were added from their GitHub issues (#262, #263), and #264 was linked to F-21; their file lines are as the issues give them. F-33 to F-39 were added from their GitHub issues; their file lines were checked by reading the code (the report items again after the reports screen moved to `src/features/reports`, #210). F-40 to F-44 were added from their GitHub issues; their file lines were checked by reading the code on the branch of PR #220, which moves the templates to `src/features/system-templates`. Their behaviour was recorded by tests with a mocked API, not against the real backend. F-45 to F-50 were added from their GitHub issues; their file lines were checked by reading the code on the branch of PR #226, which moves the config screens to `src/features/system-config` and `src/features/company-checklist-config`. Their behaviour was recorded by tests with a mocked API, not against the real backend. A, B, C, D and E items keep their IDs from the [upgrade audit](../upgrade-audit/README.md); their levels were assigned when this list was written.

| Level | Open | In progress | Fixed |
| --- | --- | --- | --- |
| 🔴 high | 3 | 13 | 3 |
| 🟡 medium | 28 | 9 | 2 |
| 🟢 low | 30 | 4 | 1 |

## Open
| ID | Level | Area | Problem | Evidence (file:line) | Status | Issue / PR |
| --- | --- | --- | --- | --- | --- | --- |
| F-01 | 🔴 high | business | Wallet page catches the withdraw error and does not rethrow, so the dialog still reports success, clears and closes; the success toast shows twice | `src/features/wallet/components/MyWalletPage.tsx:149-155`; `src/features/wallet/components/WithdrawDialog.tsx:80-91` | in progress | #174 |
| F-02 | 🔴 high | business | Money input clamps to min/max on every keystroke, so typing produces wrong amounts | `src/shared/components/auto-money-input/AutoMoneyInput.tsx:118-124`; `src/features/wallet/components/WithdrawDialog.tsx:206-215`; `src/features/wallet/components/DepositDialog.tsx:96-103` | open | none |
| F-03 | 🔴 high | business | Nothing reloads after disbursement and the release button re-enables. Backend guard unknown (Q-01) | `src/hooks/api/disbursement/mutations.ts:34-48`; `src/features/projects/milestones/components/MilestoneSidebar.tsx:123,181-188` | in progress | #176 |
| F-04 | 🔴 high | business | Withdrawal approve/reject do not invalidate the list; the row stays PENDING | `src/features/withdrawals/api/mutations.ts:13-35` | in progress | #176 |
| F-05 | 🔴 high | business | Admin withdrawal list defaults to today's PENDING requests only and cannot page past 10 (Q-05) | `src/features/withdrawals/components/WithdrawalPage.tsx:24-28,38-48`; `src/features/withdrawals/components/WithdrawalTable.tsx:59-65,83` | needs owner | none |
| F-06 | 🔴 high | business | Mentor/talent see "Đã nhận tiền" when money is only in escrow (PAID) and "waiting for deposit" after DISTRIBUTED; the financials tab gets a hard-coded status | `src/features/projects/milestones/components/MentorTalentStatusView.tsx:19-39`; `src/features/projects/milestones/components/MilestoneDetailPage.tsx:79` | in progress | #178 |
| F-07 | 🔴 high | security | Any token refresh failure (timeout, network, 5xx) logs the user out and clears storage | `src/shared/api/request.ts:37-38,129-139` | in progress | #179 |
| F-08 | 🔴 high | business | Root route fetches the user without error handling, so one failure breaks every page for signed-in users | `src/app/routes/__root.tsx:25-45`; `src/features/users/hooks/useUser.ts:11-22`; `src/features/settings/components/ProfileForm.tsx:118-128` | in progress | #179 |
| F-09 | 🔴 high | business | Bulk actions are fake (2 s sleep, then success) with no API call, in 5 tables and the users multi-delete dialog | `src/features/users/components/DataTableBulkActions.tsx:26-37`; `src/features/users/components/users-multi-delete-dialog.tsx:40-48`; `src/features/companies/components/DataTableBulkActions.tsx:28`; `src/features/projects/admin/components/DataTableBulkActions.tsx:28`; `src/features/projects/lab-admin/components/DataTableBulkActions.tsx:28`; `src/features/projects/company-manage/components/DataTableBulkActions.tsx:28` | in progress | #180 |
| F-33 | 🔴 high | business | Lab admin reports screen loads only the first 10 reports; the rest cannot be reached | `src/features/reports/components/ReportsPage.tsx:14-17` | in progress | #211 |
| F-45 | 🔴 high | business | Saving the fee distribution sends only the three rates as the whole `properties` object, so any other property is left out of the request (Q-13) | `src/features/system-config/components/FeeDistributionConfigEditor.tsx:18-22,51-54`; `src/features/system-config/api/mutations.ts:40-43` | in progress | #227 |
| F-46 | 🔴 high | business | A second `fee-distribution` config can be created without rates; opening it shows a total of `NaN%` and the save button is disabled | `src/features/system-config/components/CreateConfigDialog.tsx:93-101,137-142`; `src/features/system-config/components/FeeDistributionConfigEditor.tsx:61-62,142,164`; `src/features/system-config/components/configRegistry.tsx:13` | in progress | #228 |
| A1 | 🔴 high | security | Remove unused `xlsx` and `@faker-js/faker` (both high) and `next-themes`, then update in range. #181 covers only `xlsx` and `@faker-js/faker`; `next-themes` and the update remain | [audit](../upgrade-audit/README.md) | in progress | #181 |
| A4 | 🔴 high | security | Login tokens are in `localStorage`; moving to `httpOnly` cookies needs backend changes | [audit](../upgrade-audit/README.md) | open | none |
| C1 | 🔴 high | quality | No pull request checks; a push to `main` deploys to production | [audit](../upgrade-audit/README.md); `.github/workflows/pr.yml` | in progress | #173 |
| D1 | 🔴 high | tests | No app tests | [audit](../upgrade-audit/README.md) | in progress | #185 (PR #261) |
| A2 | 🟡 medium | security | 11 `window.open(url, '_blank')` calls have no `noopener` | [audit](../upgrade-audit/README.md) | open | none |
| A3 | 🟡 medium | security | No security headers (CSP, frame protection) in `vercel.json` | [audit](../upgrade-audit/README.md) | open | none |
| F-10 | 🟡 medium | business | Fixed 10/20/70 labels next to real preview amounts; `\|\|` replaces a valid 0 | `src/features/projects/milestones/components/ConfirmReleaseDialog.tsx:59-61`; `src/features/projects/milestones/components/MilestoneFinancialsTab.tsx:71-73,129,142-144`; `src/features/projects/milestones/components/MilestoneSidebar.tsx:107-109` | open | none |
| F-11 | 🟡 medium | experience | Several failures show nothing (`console.error` only); the global handler covers only 400, 503 and ValidationError | `src/features/projects/milestones/components/MilestoneSidebar.tsx:147-149`; `src/features/withdrawals/components/WithdrawalApproveDialog.tsx:33-35`; `src/features/wallet/components/BankAccountDialog.tsx:59-60`; `src/features/projects/milestones/components/CreateMilestoneModal.tsx:129-131`; `src/shared/api/queryClient.ts:6-42` | open | none |
| F-12 | 🟡 medium | business | "Close project" calls `/complete`, with no confirmation or success/error message (Q-04) | `src/features/projects/api/mutations.ts:303-323`; `src/features/projects/components/detail/ProjectHeader.tsx:36-38,120-131` | open | none |
| F-13 | 🟡 medium | quality | Extension tab crashes without `companyId` or on an API error | `src/features/projects/milestones/components/extension-request/ExtensionTab.tsx:83,115`; `src/features/projects/milestones/api/queries.ts:106` | open | none |
| F-14 | 🟡 medium | quality | Nested query keys, so invalidation matches nothing | `src/features/projects/milestones/api/mutations.ts:52-57,79-84,104-108`; `src/hooks/api/disbursement/mutations.ts:50-67` unverified (no query key or invalidation in these lines) | in progress | #176 |
| F-15 | 🟡 medium | quality | Two hooks share a query key with different data shapes | `src/features/projects/milestones/api/queries.ts:20-42` | open | none |
| F-16 | 🟡 medium | business | `toISOString()` shifts dates by one day in Vietnam time | `src/features/settings/components/ProfileForm.tsx:93-95`; `src/features/projects/milestones/components/update/UpdateMilestoneForm.tsx:83-84,127-128` | open | none |
| F-17 | 🟡 medium | quality | A bad or expired company update link crashes the page | `src/features/company-registration/components/CompanyRegisterUpdatePage.tsx:49-56,76` | open | none |
| F-18 | 🟡 medium | business | "Founded date" shows the record creation date | `src/features/companies/components/CompanyApprovingForm.tsx:152-156` | open | none |
| F-19 | 🟡 medium | business | SYSTEM_ADMIN links go to `/admin/companies`, which does not exist; wrong locked message | `src/features/companies/components/CompanyApprovingForm.tsx:170,341,347-351`; `src/features/companies/components/companiesColumns.tsx:55` | open | none |
| F-20 | 🟡 medium | business | SUPERVISOR and COMPLETE are still used where the API uses MENTOR and COMPLETED (Q-03) | `src/features/users/components/UsersForm.tsx:64,98`; `src/features/users/utils/userSchema.ts:27`; `src/app/layouts/data/sidebarData.ts:75-76,187,343`; `src/features/projects/api/enums.ts:8` | needs owner | none |
| F-21 | 🟡 medium | experience | The redirect parameter is ignored after sign-in; "remember me" does nothing; the route guard records `window.location` instead of the guarded target | `src/features/auth/components/UserAuthForm.tsx:31,51-58`; `src/features/auth/components/CompanyAuthForm.tsx:28,51-58,121-141`; `src/app/routes/_authenticated/route.tsx:11` | open | #264 |
| F-22 | 🟡 medium | experience | Submit buttons stay enabled while sending | `src/features/projects/company-manage/components/ProjectsForm.tsx:317-319`; `src/features/projects/company-manage/components/ProjectForm.tsx:325`; `src/features/users/components/UsersForm.tsx:338` | open | none |
| F-23 | 🟡 medium | quality | 10 s timeout for all requests, including uploads and money actions | `src/shared/api/request.ts:23-26`; `src/shared/components/FileUpload.tsx:25` | open | none |
| F-24 | 🟡 medium | business | "Update bank account" calls create (POST) (Q-06) | `src/features/wallet/components/MyWalletPage.tsx:166-180,329-332`; `src/features/wallet/api/mutations.ts:19` | needs owner | none |
| F-25 | 🟡 medium | experience | Transaction history is limited to 20 rows; 3 tables get an empty `navigate`, so paging and filtering fail | `src/features/my-transactions/components/MyTransactionsPage.tsx:39-49`; `src/shared/hooks/useTableUrlState.ts:108-145`; `src/features/projects/mentor/components/MentorProjectPage.tsx:14,79-80`; `src/features/projects/talent/components/TalentProjectPage.tsx:14,57`; `src/features/projects/components/candidates/ProjectCandidates.tsx:19,56` | open | none |
| F-26 | 🟡 medium | experience | Public project search filters only the current page of 3; the skill filter button does nothing | `src/features/projects/components/list/ProjectListPage.tsx:29-32,44-57,181-184,192` | open | none |
| F-31 | 🟡 medium | experience | Escape closes the withdrawal dialog while the request is being sent | `src/features/wallet/components/WithdrawDialog.tsx:118,289` | open | #187 |
| F-34 | 🟡 medium | experience | Report search box and filters do not work | `src/features/reports/components/ReportsTable.tsx:59-63,96-118` | open | #212 |
| F-35 | 🟡 medium | experience | A 500 when sending a report to the company shows nothing | `src/features/reports/components/ReportDetailModal.tsx:39-48`; `src/shared/api/queryClient.ts:12-40` | open | #213 |
| F-36 | 🟡 medium | business | Send and reject are offered whatever the report status; send has no confirmation. Backend guard unknown | `src/features/reports/components/ReportDetailModal.tsx:34-49,115-137` | in progress | #214 |
| F-38 | 🟡 medium | business | The inactive checkbox on the skill create form is not sent. Whether the API accepts it on create is unverified | `src/features/skills/components/SkillsCreateDialog.tsx:23-26`; `src/features/skills/components/SkillsForm.tsx:88-105` | in progress | #216 |
| F-40 | 🟡 medium | business | A lab admin passes the route guard and has the menu link, but template management admits only SYSTEM_ADMIN and sends them away; the create dialog says only lab admins may create (Q-12) | `src/features/system-templates/components/TemplatesManagementPage.tsx:84,119-124,152-154`; `src/app/routes/_authenticated/lab-admin/route.tsx:12`; `src/app/layouts/data/sidebarData.ts:236-240`; `src/features/system-templates/components/CreateTemplateModal.tsx:103` | in progress | #221 |
| F-41 | 🟡 medium | quality | The template list keeps old data after create and delete: the invalidated query key does not match the key in use | `src/features/system-templates/api/mutations.ts:22-26,39-43`; `src/features/system-templates/api/queryKeys.ts:10-11` | in progress | #222 (PR #256) |
| F-42 | 🟡 medium | experience | A failed load on template management (400 or 500) shows the empty state | `src/features/system-templates/components/TemplatesManagementPage.tsx:113-115,251-267` | in progress | #223 (PR #257) |
| F-43 | 🟡 medium | quality | Searching project templates shows the error page when a template with a null `description` does not match by name. Whether the API returns null is UNCONFIRMED | `src/features/system-templates/components/TemplatesPage.tsx:156-160` | in progress | #224 (PR #258) |
| F-44 | 🟡 medium | experience | After clearing the filters on project templates, the category select still shows the old choice and choosing it again does nothing; the selects on template management keep it too. Seen in jsdom only | `src/features/system-templates/components/TemplatesPage.tsx:235,298-301`; `src/features/system-templates/components/TemplatesManagementPage.tsx:184-185,205-206,230-233` | open | #225 |
| F-47 | 🟡 medium | business | The company checklist sends blank group names, blank items and empty groups, and an emptied order field becomes 0 | `src/features/company-checklist-config/components/CompanyChecklistConfigPage.tsx:165-183,442-452` | open | #229 |
| F-48 | 🟡 medium | experience | Cancel stays active while the company checklist is saving; it looks cancelled but the change is still saved | `src/features/company-checklist-config/components/CompanyChecklistConfigPage.tsx:159-163,291-299` | in progress | #230 (PR #259) |
| F-49 | 🟡 medium | experience | If the reload after a successful save fails, the error view replaces the whole page on the system config and checklist screens | `src/features/system-config/components/SystemConfigPage.tsx:57-69`; `src/features/company-checklist-config/components/CompanyChecklistConfigPage.tsx:236-251`; `src/features/system-config/api/mutations.ts:49`; `src/features/company-checklist-config/api/mutations.ts:35-38` | open | #231 |
| F-50 | 🟡 medium | experience | System config shows the raw English axios error, shows two toasts on a 400 and has no retry for a failed list load; the checklist screen shows the same message twice on a 400 | `src/features/system-config/components/SystemConfigPage.tsx:57-69`; `src/features/system-config/components/FeeDistributionConfigEditor.tsx:56-58`; `src/features/system-config/components/CreateConfigDialog.tsx:154-156`; `src/features/company-checklist-config/components/CompanyChecklistConfigPage.tsx:198-203`; `src/shared/api/queryClient.ts:12-33` | open | #232 |
| F-51 | 🟡 medium | business | A role without a home page is sent to `/talent`, whose guard redirects it to `/talent` again. Whether the backend issues such a role is UNCONFIRMED (Q-14) | `src/shared/lib/role.ts:5-12`; `src/app/routes/_authenticated/talent/route.tsx:10-15`; `src/shared/config/constants.ts:11`; `src/features/users/api/enums.ts:7` | in progress | #234 |
| F-52 | 🟡 medium | business | A request queued during a token refresh is not marked as retried, so a second 401 starts another refresh and it is sent three times before sign-out | `src/shared/api/request.ts:83-86,96-111,113-114` | open | #236 |
| F-54 | 🟡 medium | business | Clicking "Phê duyệt" or "Gửi yêu cầu" again while the company review is being sent sends a second request. Not reproduced against the real backend | `src/features/companies/components/CompanyApprovingForm.tsx:324,382-386` | open | #262 |
| F-55 | 🟡 medium | business | With an empty checklist template search result "Phê duyệt" is enabled; clicking sends nothing and shows a raw JavaScript error. Not reproduced against the real backend | `src/features/companies/components/CompanyApprovingForm.tsx:170,347`; `src/features/companies/components/ApproveCompany.tsx:95` | open | #263 |
| F-27 | 🟢 low | experience | Dead buttons, a missing placeholder image, leftover English | `src/app/layouts/NotificationDropdown.tsx:211-218`; `src/features/companies/components/CompanyDetailPage.tsx:256,264` | open | none |
| F-28 | 🟢 low | experience | Accessibility: clickable `div`s, unlabelled icon buttons and select | `src/shared/components/FileUpload.tsx:191-195`; `src/shared/components/ImageUpload.tsx:113-114` | open | none |
| F-29 | 🟢 low | quality | Effect-synced checklist can lose ticks; `.sort` mutates cached data; three near-duplicate project modules | `src/features/companies/components/CompanyApprovingForm.tsx:81-83,270-271` | open | none |
| F-30 | 🟢 low | quality | Fee config tolerates a 0.1% error; the project page crashes if milestones fail to load; the disbursement preview is fetched for all roles | `src/features/system-config/components/FeeDistributionConfigEditor.tsx:45,62`; `src/features/projects/components/detail/ProjectDetailPage.tsx:113`; `src/features/projects/milestones/components/MilestoneSidebar.tsx:95-101` | open | none |
| F-32 | 🟢 low | experience | Quick percentage buttons can fill an amount below the minimum withdrawal | `src/features/wallet/components/WithdrawDialog.tsx:51,101-104,295` | in progress | #188 |
| F-37 | 🟢 low | quality | `/admin/reports` and `/admin/skills` show the error page | `src/app/routes/_authenticated/admin/reports/index.tsx:4-5`; `src/features/reports/components/ReportsPage.tsx:8`; `src/app/routes/_authenticated/admin/skills/index.tsx:4-5`; `src/features/skills/components/SkillsPage.tsx:12` | in progress | #215 |
| F-39 | 🟢 low | experience | Error message and dialog defects on the skills and reports screens | `src/features/skills/components/SkillsConfirmDialog.tsx:25-34,61-67`; `src/features/reports/components/DataTableRowActions.tsx:36-38`; `src/features/reports/components/RejectReportModal.tsx:40-42,123` | in progress | #217 |
| F-53 | 🟢 low | quality | On the user detail pages, a user query paused offline with no data passes no user to the profile view, which then crashes. Not reproduced | `src/features/users/admin/components/EditUserPage.tsx:27-51,68`; `src/features/users/lab-admin/components/EditUserPage.tsx:27-51,68`; `src/features/users/components/UserProfileView.tsx:53-54` | in progress | #237 (PR #260) |
| B1 | 🟢 low | dependencies | Update all minor and patch versions (2 type errors in the admin dashboard chart formatter) | [audit](../upgrade-audit/README.md) | open | none |
| B2 | 🟢 low | dependencies | Upgrade Vite 7 to 8 with its companion plugins | [audit](../upgrade-audit/README.md) | open | none |
| B3 | 🟢 low | dependencies | Upgrade TypeScript 5.8 to 6 | [audit](../upgrade-audit/README.md) | open | none |
| B4 | 🟢 low | dependencies | Upgrade to TypeScript 7; blocked until `typescript-eslint` supports it | [audit](../upgrade-audit/README.md) | open | none |
| B5 | 🟢 low | dependencies | Upgrade ESLint 9 to 10 and the React hooks plugin to 7 | [audit](../upgrade-audit/README.md) | open | none |
| B6 | 🟢 low | dependencies | Upgrade TanStack Table 8 to 9 (459 type errors in the trial) | [audit](../upgrade-audit/README.md) | open | none |
| B7 | 🟢 low | dependencies | Upgrade react-day-picker 9 to 10 | [audit](../upgrade-audit/README.md) | open | none |
| B8 | 🟢 low | dependencies | Upgrade lucide-react to 1 | [audit](../upgrade-audit/README.md) | open | none |
| B9 | 🟢 low | dependencies | Upgrade framer-motion to 15 | [audit](../upgrade-audit/README.md) | open | none |
| B10 | 🟢 low | dependencies | Upgrade `@hookform/resolvers` to 7 | [audit](../upgrade-audit/README.md) | open | none |
| B11 | 🟢 low | dependencies | Upgrade `@react-oauth/google` to 0.13 | [audit](../upgrade-audit/README.md) | open | none |
| B12 | 🟢 low | dependencies | Upgrade tooling: knip, vite-tsconfig-paths, visualizer | [audit](../upgrade-audit/README.md) | open | none |
| C2 | 🟢 low | quality | Node version is not pinned (`.nvmrc`, `engines`) | [audit](../upgrade-audit/README.md) | open | none |
| C3 | 🟢 low | quality | Old `actions/checkout@v2` and unpinned Vercel CLI version | [audit](../upgrade-audit/README.md) | open | none |
| C4 | 🟢 low | quality | `format:check` fails: the sort-imports Prettier plugin is not installed | [audit](../upgrade-audit/README.md) | open | none |
| D2 | 🟢 low | quality | 3 unused app files (the user import pair, #181, and `InputFile`, kept because `users-import-dialog.tsx` imports it; it becomes unused once #181 lands), 173 unused exports, 80 unused types | [audit](../upgrade-audit/README.md) | open | none |
| D3 | 🟢 low | quality | 141 lint errors and 4 warnings, mostly `any` | [audit](../upgrade-audit/README.md) | open | none |
| D4 | 🟢 low | quality | Stricter TypeScript flags are off | [audit](../upgrade-audit/README.md) | open | none |
| D5 | 🟢 low | quality | 24 source files over 300 lines; 68 `console.` lines | [audit](../upgrade-audit/README.md) | open | none |
| D6 | 🟢 low | quality | README describes React 18, Jest and coverage targets that do not exist | [audit](../upgrade-audit/README.md) | open | none |
| E1 | 🟢 low | performance | Main chunk is 680 kB and includes libraries that public pages do not need | [audit](../upgrade-audit/README.md) | open | none |
| E2 | 🟢 low | performance | Check that the chart chunk (`recharts`) loads only on dashboards | [audit](../upgrade-audit/README.md) | open | none |
| E3 | 🟢 low | performance | `logo.png` is 1.4 MB and is also the favicon | [audit](../upgrade-audit/README.md) | open | none |
| E4 | 🟢 low | performance | Five Google font families load at startup | [audit](../upgrade-audit/README.md) | open | none |
| E5 | 🟢 low | experience | Images do not lazy-load, some have no `alt`, and `index.html` says `lang="en"` | [audit](../upgrade-audit/README.md) | open | none |
| E6 | 🟢 low | performance | Root route fetches the current user before navigation. The audit's "including on public pages" is partly wrong: it fetches only when `user_id` exists; F-08 is the real problem | [audit](../upgrade-audit/README.md); `src/app/routes/__root.tsx:15-17` | open | none |

## Questions
| ID | Question | Answer |
| --- | --- | --- |
| Q-01 | Does the backend block a second release or re-approval? | UNCONFIRMED |
| Q-02 | Does refresh return a new refresh token? (only the access token is stored) | UNCONFIRMED |
| Q-03 | Does the backend use SUPERVISOR or MENTOR, and COMPLETE or COMPLETED? | UNCONFIRMED |
| Q-04 | Is `/complete` right for "close project"? | UNCONFIRMED |
| Q-05 | Is the today-only default on the withdrawal list intended? | UNCONFIRMED |
| Q-06 | Does `POST /wallets/bank-info` overwrite the existing account? | UNCONFIRMED |
| Q-07 | Should the approve dialog show the recipient and account? | UNCONFIRMED |
| Q-08 | Does pay-milestone return `milestoneId` at the top level? | UNCONFIRMED |
| Q-09 | How is the company update link sent? | UNCONFIRMED |
| Q-10 | What marks a milestone completed? | UNCONFIRMED |
| Q-11 | Which payment provider is used? | UNCONFIRMED |
| Q-12 | Which roles manage system templates? | LAB_ADMIN and SYSTEM_ADMIN (owner, 2026-12-29, #221) |
| Q-13 | Does the fee distribution config hold properties other than the three rates, and does the backend merge or replace them on save? | It replaces the whole object (odc-server `SystemConfigServiceImpl.update`), so the screen sends the others back (#227). Whether the live config holds others: UNCONFIRMED |
| Q-14 | Which roles can sign in, and where should a role without a home page go? | The backend seeds SYSTEM_ADMIN, LAB_ADMIN, SUPERVISOR, USER, COMPANY and MENTOR (odc-server `SeedData`). A role without a home page goes to `/unsupported-account` (owner, 2026-12-29, #234) |

## Closed
| ID | Problem | Fixed (PR) or won't fix (reason) |
| --- | --- | --- |
| none | Company description HTML was rendered without sanitising | Fixed (#166) |
| none | The "Thông tin" row menu item did not open the request details | Fixed (#166) |
| none | Cached server data was not cleared on logout | Fixed (#166) |
| none | Vulnerable axios, router and Vite versions (npm audit 32 to 10) | Fixed (#166) |
| none | The bundle report was published in `dist` | Fixed (#166) |
| none | Hooks were called conditionally in three forms | Fixed (#166) |
