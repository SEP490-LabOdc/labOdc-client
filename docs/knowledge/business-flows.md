# Business flows
Paths start at the repository root. A `:123` after a path, or alone, is a line number in that file.

## Company registration and approval
1. A company registers publicly, then confirms a code (src/features/company-registration/components/CompanySignUpPage.tsx:32, src/features/company-registration/components/OtpForm.tsx:50).
2. Lab admin reviews a checklist (src/features/companies/components/CompanyApprovingForm.tsx).
   - Approval needs every required item checked (:166-168, :324).
   - Only LAB_ADMIN may act; SYSTEM_ADMIN can view but not act (:170).
   - Result: ACTIVE or UPDATE_REQUIRED.
3. For UPDATE_REQUIRED the company corrects its details at /company-register/update, using a link that carries a token (src/app/routes/company-register/update/route.tsx). How the link is sent: UNCONFIRMED.

## Project
1. A company creates it: title 3–50 characters, description 5–4000, budget above 0 and at most 10 billion VND, start at least 5 days ahead, end after start (src/features/projects/company-manage/components/ProjectsForm.tsx:27-59; owner).
2. Lab admin approves it and assigns at least one mentor, or asks for an update (src/features/projects/lab-admin/components/ProjectForm.tsx:81, :321, :395).
3. The company can edit it only while an update is required (src/features/projects/company-manage/components/ProjectForm.tsx).

## Milestone
1. The mentor creates it (src/features/projects/components/detail/MilestonesTab.tsx:100). Its budget is a percentage of the project's remaining budget (src/features/projects/milestones/components/CreateMilestoneModal.tsx:87-90).
2. The company approves or rejects it (src/features/projects/milestones/components/MilestonePageHeader.tsx:84).
3. The mentor starts it (:103), edits it when an update is required (:115), and may request an extension while it runs (:123).
4. The mentor's report goes to the lab admin, who rejects it or sends it to the company; sending is the lab admin's approval (src/features/reports/components/ReportDetailModal.tsx; owner). The company's approval of the report makes the milestone COMPLETED (odc-server `ReportServiceImpl.updateMilestoneStatus`).

## Milestone money
In src/features/projects/milestones/components/MilestoneSidebar.tsx.
1. Completed milestone: the company deposits from its wallet balance, with no checkout page expected (owner). Status becomes PAID.
2. PAID: the company releases the money (:123). It needs a mentor leader and a student leader (:159). The system calculates the split, then executes it (:166-182). Status becomes DISTRIBUTED.
3. The split between system, mentor and students comes from rates an admin configures, totalling 100% (owner; src/features/system-config/components/FeeDistributionConfigEditor.tsx:74).
4. The 10% / 20% / 70% on the screen is only a placeholder when no preview is available (src/features/projects/milestones/components/MilestoneSidebar.tsx:105-115; owner).

## Wallet
- Deposit: at least 2,000 VND, paid on an external checkout page (src/features/wallet/components/DepositDialog.tsx:37). On return, success means `code=00` and not cancelled (src/features/wallet/components/MyWalletPage.tsx:75-106).
- Withdrawal: at least 50,000 VND and at most the available balance (src/features/wallet/components/WithdrawDialog.tsx:53-54). The owner decided to keep 50,000 VND; the backend still accepts less. When the outcome of a request is unknown, the screen reloads the wallet and asks the user to check the transactions (src/features/wallet/api/withdrawOutcome.ts). A system admin approves or rejects it (src/features/withdrawals/api/mutations.ts:25-53).
- Payment provider: UNCONFIRMED.

## Dates
The backend reads dates as Vietnam local time, so they are sent without a timezone (src/shared/lib/datetime.ts:111-118; owner).
