# Project baseline

Measured on commit `8f627e97c87e24d34a36484fcf377bd98f483e24`, before any upgrade work. The same numbers are in [baseline.json](baseline.json).

Environment: Node v22.24.0, npm 10.9.9, Linux cloud container, no `VITE_*` variables set. Measured 2026-12-25.

## Summary

| Measure | Value |
| --- | --- |
| Build passes | yes |
| Build time, median of 3 clean builds | 25.8 s (25.8, 25.3, 26.4) |
| JavaScript files | 303 |
| JavaScript total, raw / gzip | 2577.27 kB / 826.25 kB |
| CSS total, raw / gzip | 167.71 kB / 25.08 kB |
| `stats.html` in `dist` | yes |
| TypeScript errors | 0 |
| Lint errors / warnings | 156 / 4 |
| npm audit total | 32 |
| knip unused files | 45 |
| Tests (files / count) | 0 / 0 |
| `public/logo.png` | 1475206 bytes |

## Lint by rule

| Rule | Errors | Warnings |
| --- | --- | --- |
| `@typescript-eslint/no-explicit-any` | 119 | 0 |
| `@typescript-eslint/no-unused-vars` | 12 | 0 |
| `react-refresh/only-export-components` | 10 | 0 |
| `@typescript-eslint/no-empty-object-type` | 6 | 0 |
| `react-hooks/rules-of-hooks` | 5 | 0 |
| `prefer-const` | 2 | 0 |
| `no-empty-pattern` | 1 | 0 |
| `@typescript-eslint/no-wrapper-object-types` | 1 | 0 |
| `react-hooks/exhaustive-deps` | 0 | 4 |

## npm audit by severity

The advisory database changes over time, so these counts can move without any change to the code.

| Severity | Count |
| --- | --- |
| critical | 4 |
| high | 21 |
| moderate | 5 |
| low | 2 |
| info | 0 |

## Fonts loaded at startup

From the Google Fonts links in `index.html`.

| Family | Weights |
| --- | --- |
| Inter | 400, 500, 600, 700 |
| Manrope | 400, 500, 600, 700 |
| Poppins | 300, 400, 500, 600, 700 |
| Roboto | 300, 400, 500, 700 |
| JetBrains Mono | 300, 400, 500, 600, 700 |

## knip: unused dependencies

- `@faker-js/faker`
- `next-themes`
- `xlsx`
- `baseline-browser-mapping (dev)`

## knip: unused files

- `src/components/admin/ConfirmApprovedAlert.tsx`
- `src/components/admin/InputFile.tsx`
- `src/components/file/index.tsx`
- `src/components/index.ts`
- `src/components/index.tsx`
- `src/components/layout/top-nav.tsx`
- `src/components/learn-more.tsx`
- `src/components/notifications/Notifications.tsx`
- `src/components/v2/Card/Card.tsx`
- `src/components/v2/Card/index.tsx`
- `src/components/v2/IconButton/IconButton.tsx`
- `src/components/v2/IconButton/index.tsx`
- `src/components/v2/Modal/Modal.tsx`
- `src/components/v2/Modal/index.tsx`
- `src/components/v2/Skeleton/Skeleton.tsx`
- `src/components/v2/Skeleton/index.tsx`
- `src/components/v2/Table/Table.tsx`
- `src/components/v2/Table/index.tsx`
- `src/features/admin/company-checklist-config/components/checklist-table.tsx`
- `src/features/admin/company-checklist-config/components/create-checklist-dialog.tsx`
- `src/features/admin/project/components/add-member-modal.tsx`
- `src/features/admin/tasks/index.tsx`
- `src/features/auth/auth-layout.tsx`
- `src/features/companies/pages/public/CompanyListPage/components/filters-mobile.tsx`
- `src/features/companies/pages/public/CompanySignInPage/components/login-company-form.tsx`
- `src/features/companies/pages/public/CompanySignInPage/index.tsx`
- `src/features/company-classic/components/companies-forms.tsx`
- `src/features/labAdmin/data/schema.ts`
- `src/features/my-transactions/components/index.ts`
- `src/features/projects/components/index.tsx`
- `src/features/projects/components/project-table.tsx`
- `src/features/projects/components/projects-columns.tsx`
- `src/features/projects/data/index.tsx`
- `src/features/projects/data/project-data.ts`
- `src/features/projects/data/project-mock-data.tsx`
- `src/features/projects/milestone-detail/update/components/index.tsx`
- `src/features/projects/project-candidates/components/index.tsx`
- `src/features/users/components/user-import-button.tsx`
- `src/features/users/components/users-import-dialog.tsx`
- `src/hooks/api/companies/mutations.ts`
- `src/hooks/api/projects/data.ts`
- `src/hooks/api/withdrawal/index.ts`
- `src/hooks/useAuth.ts`
- `src/types/auth.ts`
- `src/types/project.ts`

## Chunks

Every JavaScript and CSS file in `dist/assets`. Sizes are in kB (1000 bytes), gzip at level 9. File names contain a content hash, so match chunks across versions by the source column where there is one.

| File | Source | Raw kB | Gzip kB |
| --- | --- | --- | --- |
| `index-0-0-1-CQV-9xYU.js` | `index.html` | 823.01 | 232.73 |
| `BarChart-0-0-1-BcZF3xoY.js` |  | 304.63 | 93.66 |
| `index-0-0-1-DaMBBzKV.css` |  | 167.71 | 25.08 |
| `proxy-0-0-1-CqugkqTY.js` |  | 112.04 | 36.75 |
| `index-0-0-1-Bm-yUU1v.js` |  | 59.66 | 14.77 |
| `team-switcher-0-0-1-Bhv9wfJ_.js` |  | 57.54 | 14.65 |
| `index-0-0-1-BL2YRvS-.js` |  | 53.85 | 14.31 |
| `date-picker-0-0-1-B5RDCbJk.js` |  | 53.25 | 16.47 |
| `index-0-0-1-tphurHhW.js` |  | 42.92 | 11.69 |
| `index-0-0-1-CCzo2TEs.js` |  | 33.50 | 9.04 |
| `index-0-0-1-CoX7VVyR.js` | `src/routes/_authenticated/admin/index.tsx?tsr-split=component` | 32.46 | 9.43 |
| `form-0-0-1-BHwIbwx5.js` |  | 28.49 | 10.56 |
| `index-0-0-1-tVl8D0BQ.js` |  | 26.95 | 10.40 |
| `select-0-0-1-BqvFKBrP.js` |  | 22.67 | 7.92 |
| `index-0-0-1-Bxcu_7Tq.js` | `src/routes/(public)/projects/index.tsx?tsr-split=component` | 22.59 | 6.79 |
| `dropdown-menu-0-0-1-Coxc_GoZ.js` |  | 21.54 | 6.57 |
| `register-company-form-0-0-1-Bfq7SsZs.js` |  | 21.40 | 5.32 |
| `index-0-0-1-BO9shyG1.js` | `src/routes/_authenticated/lab-admin/companies/$companyId/index.tsx?tsr-split=component` | 20.83 | 5.64 |
| `index-0-0-1-DpV_9AMl.js` | `src/routes/_authenticated/lab-admin/companies/index.tsx?tsr-split=component` | 20.66 | 6.17 |
| `Combination-0-0-1-D4oTd5HH.js` |  | 20.49 | 7.40 |
| `index-0-0-1-HJ7kPshe.js` | `src/routes/_authenticated/admin/withdrawal/index.tsx?tsr-split=component` | 19.58 | 5.96 |
| `TeamFundPage-0-0-1-DM5zMsjL.js` |  | 17.18 | 5.19 |
| `index-0-0-1-BEaeYsV-.js` |  | 16.27 | 5.64 |
| `index-0-0-1-CRqWJ-pC.js` | `src/routes/_authenticated/admin/system-config/index.tsx?tsr-split=component` | 15.74 | 5.05 |
| `index-0-0-1-DOquw_uH.js` | `src/routes/company/index.tsx?tsr-split=component` | 15.70 | 3.04 |
| `route-0-0-1-AuD6R07N.js` | `src/routes/verify-otp/route.tsx?tsr-split=component` | 14.99 | 5.94 |
| `index-0-0-1-Dq4vPFKE.js` | `src/routes/_authenticated/admin/projects/index.tsx?tsr-split=component` | 14.65 | 4.83 |
| `command-0-0-1-xcMTXUWu.js` |  | 14.65 | 5.50 |
| `index-0-0-1-DNWfn5Gw.js` | `src/routes/_authenticated/company-manage/projects/index.tsx?tsr-split=component` | 14.46 | 4.77 |
| `index-0-0-1-DxWFbJO6.js` | `src/routes/(public)/terms-and-privacy/index.tsx?tsr-split=component` | 14.41 | 3.88 |
| `index-0-0-1-BPL6hr75.js` | `src/routes/_authenticated/lab-admin/projects/$projectId/index.tsx?tsr-split=component` | 13.93 | 4.82 |
| `index-0-0-1-2sStTM2p.js` | `src/routes/_authenticated/lab-admin/projects/index.tsx?tsr-split=component` | 13.67 | 4.48 |
| `index-0-0-1-CYL5hcr2.js` | `src/routes/(auth)/sign-in/index.tsx?tsr-split=component` | 12.78 | 5.74 |
| `scroll-area-0-0-1-DA1mA0ig.js` |  | 12.71 | 3.99 |
| `react-icons.esm-0-0-1-95G8jTlB.js` |  | 12.62 | 3.36 |
| `index-0-0-1-DTWAjP-5.js` | `src/routes/(public)/index.tsx?tsr-split=component` | 12.60 | 4.22 |
| `index-0-0-1-DS3qoya7.js` |  | 12.59 | 3.85 |
| `format-0-0-1-b3kmNY9R.js` |  | 12.20 | 3.29 |
| `index-0-0-1-AK7WnWZ5.js` |  | 11.54 | 3.97 |
| `index-0-0-1-D2rPlhl5.js` | `src/routes/_authenticated/lab-admin/templates/index.tsx?tsr-split=component` | 10.70 | 3.46 |
| `notification-dropdown-0-0-1-DAW3zEJh.js` |  | 9.78 | 3.81 |
| `index-0-0-1-WZMkYsQd.js` | `src/routes/_authenticated/company-manage/projects/$projectId/index.tsx?tsr-split=component` | 9.54 | 3.40 |
| `index-0-0-1-Bk7UoJPZ.js` | `src/routes/_authenticated/company-manage/index.tsx?tsr-split=component` | 9.38 | 3.30 |
| `users-table-0-0-1-C6Jluz4E.js` |  | 9.37 | 3.41 |
| `index-0-0-1-CZrP9VKm.js` |  | 8.96 | 3.03 |
| `tooltip-0-0-1-CgTmM_OQ.js` |  | 8.87 | 3.23 |
| `index-0-0-1-DLhfRh1L.js` | `src/routes/_authenticated/admin/projects/$projectId/index.tsx?tsr-split=component` | 8.86 | 3.06 |
| `index-0-0-1-DTKBNp2m.js` | `src/routes/_authenticated/admin/company-checklist-config/index.tsx?tsr-split=component` | 8.82 | 3.30 |
| `index-0-0-1-CFD6uIYh.js` |  | 8.65 | 2.99 |
| `index-0-0-1-4z2hOB5w.js` | `src/routes/_authenticated/lab-admin/requests/index.tsx?tsr-split=component` | 8.58 | 3.14 |
| `toolbar-0-0-1-BTcjyosc.js` |  | 8.51 | 3.01 |
| `index-0-0-1-CLOYW_mk.js` | `src/routes/_authenticated/company-manage/projects/create/index.tsx?tsr-split=component` | 8.18 | 3.03 |
| `index-0-0-1-CNtjGSHA.js` | `src/routes/_authenticated/admin/users/create/index.tsx?tsr-split=component` | 7.97 | 2.44 |
| `index-0-0-1-CPZb-nxs.js` |  | 7.95 | 3.06 |
| `index-0-0-1-BKjZaqk4.js` | `src/routes/_authenticated/mentor/projects/$projectId/$milestoneId/update/index.tsx?tsr-split=component` | 7.86 | 2.79 |
| `_companyId-0-0-1-BJmJfHu3.js` | `src/routes/(public)/companies/$companyId.tsx?tsr-split=component` | 7.70 | 2.42 |
| `en-US-0-0-1-DAlKPw3M.js` |  | 7.67 | 2.74 |
| `settingProfile-0-0-1-D_uhZIrc.js` |  | 7.47 | 3.14 |
| `vi-0-0-1-cBEsD_IY.js` |  | 7.46 | 2.50 |
| `candidate-detail-modal-0-0-1-DWsux4Ez.js` |  | 7.40 | 2.51 |
| `index-0-0-1-DvKdFheL.js` | `src/routes/(public)/companies/index.tsx?tsr-split=component` | 6.92 | 2.36 |
| `popover-0-0-1-BvGp8mXy.js` |  | 6.91 | 2.52 |
| `index-0-0-1-Cf_Odp54.js` | `src/routes/_authenticated/mentor/projects/index.tsx?tsr-split=component` | 6.77 | 2.63 |
| `index-0-0-1-D_w3abMm.js` |  | 6.59 | 2.51 |
| `index-0-0-1-YNnXCNgW.js` | `src/routes/_authenticated/talent/projects/index.tsx?tsr-split=component` | 6.56 | 2.58 |
| `index-0-0-1-B9BfW-gD.js` | `src/routes/_authenticated/lab-admin/index.tsx?tsr-split=component` | 6.51 | 2.35 |
| `index-0-0-1-CTcfWB2A.js` |  | 5.15 | 2.01 |
| `FileUpload-0-0-1-jVTDRMSz.js` |  | 4.95 | 2.22 |
| `alert-dialog-0-0-1-3SgZ-tfh.js` |  | 4.81 | 1.76 |
| `data-0-0-1-D7wl_OJ9.js` |  | 4.70 | 1.42 |
| `index-0-0-1-CYNKGkpj.js` | `src/routes/company-register-success/index.tsx?tsr-split=component` | 4.68 | 1.75 |
| `logo-black-text-0-0-1-CjXRRWHQ.js` |  | 4.66 | 1.74 |
| `index-0-0-1-CHOm6LDC.js` | `src/routes/_authenticated/talent/my-applications/index.tsx?tsr-split=component` | 4.60 | 1.83 |
| `index-0-0-1-D-vl09Fq.js` |  | 4.40 | 1.95 |
| `checkbox-0-0-1-BVL2Clgv.js` |  | 4.26 | 1.82 |
| `index-0-0-1-D5TF557L.js` |  | 4.25 | 1.40 |
| `add-member-modal-0-0-1-B49ZYrBR.js` |  | 4.10 | 1.71 |
| `ellipsis-0-0-1-MVfKbqb1.js` |  | 4.01 | 0.89 |
| `route-0-0-1-CT8GSXZG.js` | `src/routes/_authenticated/mentor/route.tsx?tsr-split=component` | 3.98 | 1.70 |
| `route-0-0-1-CWDG4tUN.js` | `src/routes/_authenticated/talent/route.tsx?tsr-split=component` | 3.91 | 1.69 |
| `index-0-0-1-B4xZnWND.js` | `src/routes/_authenticated/mentor/index.tsx?tsr-split=component` | 3.84 | 1.57 |
| `index-0-0-1-CM8w9T-v.js` | `src/routes/_authenticated/talent/index.tsx?tsr-split=component` | 3.84 | 1.57 |
| `index-0-0-1-B-e3yPoK.js` | `src/routes/_authenticated/admin/users/index.tsx?tsr-split=component` | 3.65 | 1.56 |
| `index-0-0-1-tkXpipUN.js` |  | 3.58 | 1.61 |
| `index-0-0-1-Boq0PJRB.js` |  | 3.56 | 1.39 |
| `avatar-0-0-1-4CVcXq1D.js` |  | 3.53 | 1.61 |
| `index-0-0-1-DtNTbPPo.js` |  | 3.50 | 1.45 |
| `index-0-0-1-bnahGhuj.js` |  | 3.49 | 1.58 |
| `tabs-0-0-1-D_POK5yV.js` |  | 3.39 | 1.44 |
| `user-profile-view-0-0-1-CciKHqas.js` |  | 3.34 | 1.37 |
| `index-0-0-1-FL41c6y3.js` | `src/routes/_authenticated/lab-admin/users/index.tsx?tsr-split=component` | 3.25 | 1.41 |
| `progress-0-0-1-BTwJ7diL.js` |  | 3.25 | 1.54 |
| `index-0-0-1-BuCft2sC.js` | `src/routes/_authenticated/company-manage/projects/$projectId/$milestoneId/index.tsx?tsr-split=component` | 3.23 | 1.19 |
| `index-0-0-1-CORA-5QV.js` | `src/routes/_authenticated/admin/projects/$projectId/$milestoneId/index.tsx?tsr-split=component` | 3.23 | 1.19 |
| `index-0-0-1-CcRkkhZw.js` | `src/routes/_authenticated/talent/projects/$projectId/$milestoneId/index.tsx?tsr-split=component` | 3.23 | 1.19 |
| `index-0-0-1-CuTJA798.js` | `src/routes/_authenticated/mentor/projects/$projectId/$milestoneId/index.tsx?tsr-split=component` | 3.23 | 1.19 |
| `index-0-0-1-IWTag2xy.js` | `src/routes/_authenticated/lab-admin/projects/$projectId/$milestoneId/index.tsx?tsr-split=component` | 3.23 | 1.19 |
| `index-0-0-1-BJufNz7_.js` | `src/routes/_authenticated/lab-admin/requests/$requestId/index.tsx?tsr-split=component` | 3.10 | 1.36 |
| `bulk-actions-0-0-1-VAWx5TDW.js` |  | 2.98 | 1.33 |
| `route-0-0-1-f7Z2wgL0.js` | `src/routes/company-register/update/route.tsx?tsr-split=component` | 2.98 | 1.46 |
| `zod-0-0-1-CQgOCJqY.js` |  | 2.85 | 1.04 |
| `report-0-0-1-DgtdjEyv.js` |  | 2.75 | 1.13 |
| `index-0-0-1-BSAbIgty.js` | `src/routes/_authenticated/mentor/projects/$projectId/index.tsx?tsr-split=component` | 2.68 | 1.02 |
| `index-0-0-1-D2NUHhku.js` | `src/routes/_authenticated/talent/projects/$projectId/index.tsx?tsr-split=component` | 2.68 | 1.02 |
| `two-column-auth-layout-0-0-1-BqfsQF3L.js` |  | 2.67 | 1.22 |
| `index-0-0-1-DG7q0QA_.js` | `src/routes/company-register/index.tsx?tsr-split=component` | 2.62 | 1.30 |
| `route-0-0-1-l54tDAI5.js` | `src/routes/(public)/route.tsx?tsr-split=component` | 2.60 | 1.16 |
| `index-0-0-1-DGJNA0OA.js` |  | 2.58 | 1.16 |
| `sheet-0-0-1-7kJLJOkA.js` |  | 2.56 | 0.87 |
| `select-dropdown-0-0-1-rUnW4pvZ.js` |  | 2.48 | 1.11 |
| `collapsible-0-0-1-BsQp3MDB.js` |  | 2.48 | 1.04 |
| `members-avatar-list-0-0-1-C9z3N7A9.js` |  | 2.42 | 0.99 |
| `dialog-0-0-1-DdkSEd2e.js` |  | 2.34 | 0.87 |
| `users-dialogs-0-0-1-CCRgwDO3.js` |  | 2.24 | 1.14 |
| `index-0-0-1-DGP8cspa.js` |  | 2.08 | 0.93 |
| `index-0-0-1-BTdHKYsg.js` | `src/routes/_authenticated/company-manage/wallet/index.tsx?tsr-split=component` | 1.93 | 0.76 |
| `index-0-0-1-DJjjmlwo.js` | `src/routes/_authenticated/mentor/wallet/index.tsx?tsr-split=component` | 1.93 | 0.76 |
| `index-0-0-1-DatGt9rV.js` | `src/routes/_authenticated/talent/wallet/index.tsx?tsr-split=component` | 1.93 | 0.76 |
| `route-0-0-1-AVBLEC8D.js` | `src/routes/_authenticated/company-manage/route.tsx?tsr-split=component` | 1.90 | 0.76 |
| `route-0-0-1-CO0_e1z_.js` | `src/routes/_authenticated/admin/route.tsx?tsr-split=component` | 1.90 | 0.76 |
| `route-0-0-1-DMzRpsSN.js` | `src/routes/_authenticated/lab-admin/route.tsx?tsr-split=component` | 1.90 | 0.76 |
| `sidebar-nav-0-0-1-Bwx6-4qe.js` |  | 1.88 | 0.91 |
| `index-0-0-1-B8zCnwhO.js` | `src/routes/_authenticated/admin/reports/index.tsx?tsr-split=component` | 1.85 | 0.72 |
| `index-0-0-1-B9-Ol2AL.js` | `src/routes/_authenticated/lab-admin/reports/index.tsx?tsr-split=component` | 1.85 | 0.72 |
| `index-0-0-1-Bjdzp6tx.js` | `src/routes/_authenticated/mentor/projects/$projectId/candidates/index.tsx?tsr-split=component` | 1.83 | 0.71 |
| `index-0-0-1-Dg7SFxr_.js` | `src/routes/_authenticated/talent/projects/$projectId/candidates/index.tsx?tsr-split=component` | 1.83 | 0.71 |
| `route-0-0-1-DpSBEmGn.js` | `src/routes/_authenticated/company-manage/settings/route.tsx?tsr-split=component` | 1.80 | 0.84 |
| `route-0-0-1-CKJqa6zT.js` | `src/routes/_authenticated/lab-admin/settings/route.tsx?tsr-split=component` | 1.78 | 0.83 |
| `route-0-0-1-B49rUvMB.js` | `src/routes/_authenticated/mentor/settings/route.tsx?tsr-split=component` | 1.78 | 0.83 |
| `route-0-0-1-_Csph-R_.js` | `src/routes/_authenticated/talent/settings/route.tsx?tsr-split=component` | 1.78 | 0.83 |
| `route-0-0-1-Db6wH5Gh.js` | `src/routes/_authenticated/admin/settings/route.tsx?tsr-split=component` | 1.77 | 0.83 |
| `index-0-0-1-GYOPJuzZ.js` | `src/routes/_authenticated/lab-admin/users/$userId/index.tsx?tsr-split=component` | 1.77 | 0.96 |
| `index-0-0-1-DLEXL9af.js` | `src/routes/_authenticated/admin/users/$userId/index.tsx?tsr-split=component` | 1.76 | 0.95 |
| `index-0-0-1-C5KwhWAZ.js` | `src/routes/_authenticated/admin/skills/index.tsx?tsr-split=component` | 1.68 | 0.66 |
| `index-0-0-1-k5w93--v.js` | `src/routes/_authenticated/lab-admin/skills/index.tsx?tsr-split=component` | 1.68 | 0.66 |
| `index-0-0-1-B3e_xWUa.js` | `src/routes/_authenticated/talent/my-transactions/index.tsx?tsr-split=component` | 1.67 | 0.66 |
| `index-0-0-1-BiHNBAZ0.js` | `src/routes/_authenticated/mentor/my-transactions/index.tsx?tsr-split=component` | 1.67 | 0.66 |
| `index-0-0-1-Dl1Cb7Il.js` | `src/routes/_authenticated/company-manage/my-transactions/index.tsx?tsr-split=component` | 1.67 | 0.66 |
| `breadcrumb-nav-0-0-1-DZOuIdJr.js` |  | 1.59 | 0.74 |
| `authenticated-layout-0-0-1-qQyd0qSA.js` |  | 1.54 | 0.81 |
| `password-input-0-0-1-CO8jt3NW.js` |  | 1.54 | 0.84 |
| `queries-0-0-1--OBha36w.js` |  | 1.49 | 0.47 |
| `AutoMoneyInput-0-0-1-B96JHQhm.js` |  | 1.48 | 0.84 |
| `index-0-0-1-BRmxvGID.js` | `src/routes/_authenticated/mentor/team-fund-distribution/index.tsx?tsr-split=component` | 1.47 | 0.60 |
| `index-0-0-1-IWEYjEk4.js` | `src/routes/_authenticated/talent/team-fund-distribution/index.tsx?tsr-split=component` | 1.47 | 0.60 |
| `mutations-0-0-1-DTLvfaUL.js` |  | 1.46 | 0.48 |
| `milestone-0-0-1-BzdkFlHV.js` |  | 1.44 | 0.72 |
| `index-0-0-1-B6GoYrjx.js` | `src/routes/_authenticated/company-manage/settings/index.tsx?tsr-split=component` | 1.43 | 0.59 |
| `index-0-0-1-BClQj5fW.js` | `src/routes/_authenticated/mentor/settings/index.tsx?tsr-split=component` | 1.43 | 0.59 |
| `index-0-0-1-BTvPUuXA.js` | `src/routes/_authenticated/admin/settings/index.tsx?tsr-split=component` | 1.43 | 0.59 |
| `index-0-0-1-C-Nrs3up.js` | `src/routes/_authenticated/talent/settings/index.tsx?tsr-split=component` | 1.43 | 0.59 |
| `index-0-0-1-DmRKWIB7.js` | `src/routes/_authenticated/lab-admin/settings/index.tsx?tsr-split=component` | 1.43 | 0.59 |
| `ReferenceField-0-0-1-DyBWo0PE.js` |  | 1.24 | 0.72 |
| `table-0-0-1-BicwvDUA.js` |  | 1.23 | 0.48 |
| `column-header-0-0-1-BCteZqbX.js` |  | 1.23 | 0.58 |
| `queries-0-0-1-CQ8mfi1e.js` |  | 1.22 | 0.54 |
| `badge-0-0-1-Dlmvdbxf.js` |  | 1.21 | 0.57 |
| `queries-0-0-1-COUKdmax.js` |  | 1.20 | 0.54 |
| `schema-0-0-1-CVNmvGwo.js` |  | 1.20 | 0.72 |
| `schema-0-0-1-bac6FFu0.js` |  | 1.20 | 0.72 |
| `StatusAlert-0-0-1-D5sPh8iF.js` |  | 1.17 | 0.59 |
| `schema-0-0-1-DXc8wAbB.js` |  | 1.13 | 0.69 |
| `index-0-0-1-CWkf0L9N.js` | `src/routes/_authenticated/admin/projects/$projectId/templates/index.tsx?tsr-split=component` | 1.12 | 0.47 |
| `index-0-0-1-Ckc_n404.js` | `src/routes/_authenticated/talent/projects/$projectId/templates/index.tsx?tsr-split=component` | 1.12 | 0.47 |
| `index-0-0-1-DTaWtp0g.js` | `src/routes/_authenticated/company-manage/projects/$projectId/templates/index.tsx?tsr-split=component` | 1.12 | 0.47 |
| `index-0-0-1-Djz1ZGlX.js` | `src/routes/_authenticated/mentor/projects/$projectId/templates/index.tsx?tsr-split=component` | 1.12 | 0.47 |
| `index-0-0-1-YZml_527.js` | `src/routes/_authenticated/lab-admin/projects/$projectId/templates/index.tsx?tsr-split=component` | 1.12 | 0.47 |
| `separator-0-0-1-Cy-OiD3P.js` |  | 1.10 | 0.59 |
| `card-0-0-1-seNc4JUX.js` |  | 1.08 | 0.44 |
| `alert-0-0-1-Bf9ZFawq.js` |  | 1.08 | 0.54 |
| `schema-0-0-1-BopSPVx2.js` |  | 1.07 | 0.62 |
| `schema-0-0-1-Dr8jUGnB.js` |  | 1.06 | 0.62 |
| `long-text-0-0-1-Bb5MwnGc.js` |  | 1.03 | 0.47 |
| `radio-group-0-0-1-VWTEF3z8.js` |  | 1.01 | 0.51 |
| `route-0-0-1-m4K7edux.js` | `src/routes/company/route.tsx?tsr-split=component` | 0.98 | 0.52 |
| `label-0-0-1-DE2G0KI4.js` |  | 0.97 | 0.59 |
| `mutations-0-0-1-BhrrTYlz.js` |  | 0.95 | 0.39 |
| `wrench-0-0-1-C8Zfv_hP.js` |  | 0.86 | 0.46 |
| `index-0-0-1-BBgdKt28.js` | `src/routes/_authenticated/talent/projects/$projectId/financials/index.tsx?tsr-split=component` | 0.86 | 0.38 |
| `index-0-0-1-BU3KI_8M.js` | `src/routes/_authenticated/company-manage/projects/$projectId/financials/index.tsx?tsr-split=component` | 0.86 | 0.38 |
| `index-0-0-1-DL38ty1s.js` | `src/routes/_authenticated/mentor/projects/$projectId/financials/index.tsx?tsr-split=component` | 0.86 | 0.38 |
| `data-0-0-1-DNQtNLWK.js` |  | 0.86 | 0.49 |
| `schema-0-0-1-BRWxhKGP.js` |  | 0.86 | 0.48 |
| `coming-soon-0-0-1-C8gp9fi7.js` |  | 0.84 | 0.54 |
| `createReactComponent-0-0-1-Br87bOvg.js` |  | 0.81 | 0.46 |
| `input-0-0-1-DmHPqSMz.js` |  | 0.81 | 0.44 |
| `mutations-0-0-1-BpWMKRCS.js` |  | 0.77 | 0.46 |
| `data-0-0-1-At_4iETt.js` |  | 0.75 | 0.30 |
| `data-0-0-1-BPsD0SP7.js` |  | 0.75 | 0.30 |
| `schema-0-0-1-DBgUy5xx.js` |  | 0.74 | 0.46 |
| `mutations-0-0-1--kThBdHN.js` |  | 0.73 | 0.31 |
| `appearance-0-0-1-BqiwI5dB.js` | `src/routes/_authenticated/admin/settings/appearance.tsx?tsr-split=component` | 0.72 | 0.32 |
| `appearance-0-0-1-Cnv9ofuB.js` | `src/routes/_authenticated/mentor/settings/appearance.tsx?tsr-split=component` | 0.72 | 0.32 |
| `appearance-0-0-1-DRKYncYa.js` | `src/routes/_authenticated/company-manage/settings/appearance.tsx?tsr-split=component` | 0.72 | 0.32 |
| `appearance-0-0-1-XuIjKdNm.js` | `src/routes/_authenticated/talent/settings/appearance.tsx?tsr-split=component` | 0.72 | 0.32 |
| `appearance-0-0-1-mMpFqmkE.js` | `src/routes/_authenticated/lab-admin/settings/appearance.tsx?tsr-split=component` | 0.72 | 0.32 |
| `confirm-dialog-0-0-1-CrF6tLMG.js` |  | 0.68 | 0.40 |
| `circle-dot-dashed-0-0-1-BDqVEqny.js` |  | 0.65 | 0.33 |
| `textarea-0-0-1-BuNmHFC2.js` |  | 0.63 | 0.38 |
| `index-0-0-1-DJ3Y1BfU.js` | `src/routes/_authenticated/lab-admin/projects/$projectId/$milestoneId/members/index.tsx?tsr-split=component` | 0.62 | 0.31 |
| `index-0-0-1-DpWWoxpI.js` | `src/routes/_authenticated/admin/projects/$projectId/$milestoneId/members/index.tsx?tsr-split=component` | 0.62 | 0.31 |
| `index-0-0-1-NXSs7IrB.js` | `src/routes/_authenticated/talent/projects/$projectId/$milestoneId/members/index.tsx?tsr-split=component` | 0.62 | 0.31 |
| `index-0-0-1-b8gFDgCg.js` | `src/routes/_authenticated/company-manage/projects/$projectId/$milestoneId/members/index.tsx?tsr-split=component` | 0.62 | 0.31 |
| `index-0-0-1-m3eNAG7q.js` | `src/routes/_authenticated/mentor/projects/$projectId/$milestoneId/members/index.tsx?tsr-split=component` | 0.62 | 0.31 |
| `queries-0-0-1-ByPa8JYt.js` |  | 0.60 | 0.33 |
| `content-section-0-0-1-B7BKT4qB.js` |  | 0.58 | 0.32 |
| `index-0-0-1-B6VegZ5p.js` |  | 0.56 | 0.35 |
| `query-keys-0-0-1-BNvdLI79.js` |  | 0.53 | 0.24 |
| `ErrorView-0-0-1-D0zH-MiQ.js` |  | 0.52 | 0.37 |
| `lock-keyhole-0-0-1-C3Def_uj.js` |  | 0.52 | 0.34 |
| `sparkles-0-0-1-BxMZnF5X.js` |  | 0.50 | 0.29 |
| `enums-0-0-1-ez-X1Krz.js` |  | 0.50 | 0.24 |
| `settings-0-0-1-DGv0gTrU.js` |  | 0.49 | 0.26 |
| `queries-0-0-1-KGAhik0S.js` |  | 0.49 | 0.32 |
| `star-0-0-1-BTCfgAhf.js` |  | 0.48 | 0.30 |
| `queries-0-0-1-LrkZWJEa.js` |  | 0.47 | 0.28 |
| `usePopUp-0-0-1-DBfkd4Rw.js` |  | 0.47 | 0.29 |
| `building-2-0-0-1-CRq_BsW0.js` |  | 0.45 | 0.25 |
| `MoneyInput-0-0-1-CaPtSeDs.js` |  | 0.44 | 0.33 |
| `index-0-0-1-CNp2ML_n.js` | `src/routes/_authenticated/admin/projects/$projectId/members/index.tsx?tsr-split=component` | 0.43 | 0.24 |
| `index-0-0-1-CeMmvWjA.js` | `src/routes/_authenticated/talent/projects/$projectId/members/index.tsx?tsr-split=component` | 0.43 | 0.24 |
| `index-0-0-1-CnXN8YiA.js` | `src/routes/_authenticated/lab-admin/projects/$projectId/members/index.tsx?tsr-split=component` | 0.43 | 0.24 |
| `index-0-0-1-DdcrVkex.js` | `src/routes/_authenticated/company-manage/projects/$projectId/members/index.tsx?tsr-split=component` | 0.43 | 0.24 |
| `index-0-0-1-sAbUTcOt.js` | `src/routes/_authenticated/mentor/projects/$projectId/members/index.tsx?tsr-split=component` | 0.43 | 0.24 |
| `index-0-0-1-iVshcsK3.js` |  | 0.41 | 0.31 |
| `account-0-0-1-Bc1N9aLE.js` | `src/routes/_authenticated/admin/settings/account.tsx?tsr-split=component` | 0.39 | 0.23 |
| `account-0-0-1-Bu9uooeG.js` | `src/routes/_authenticated/lab-admin/settings/account.tsx?tsr-split=component` | 0.39 | 0.23 |
| `account-0-0-1-CxKoJErw.js` | `src/routes/_authenticated/mentor/settings/account.tsx?tsr-split=component` | 0.39 | 0.23 |
| `account-0-0-1-D8GnQRKm.js` | `src/routes/_authenticated/company-manage/settings/account.tsx?tsr-split=component` | 0.39 | 0.23 |
| `account-0-0-1-rt0nGxBb.js` | `src/routes/_authenticated/talent/settings/account.tsx?tsr-split=component` | 0.39 | 0.23 |
| `crown-0-0-1-BrscS7pr.js` |  | 0.37 | 0.26 |
| `folder-kanban-0-0-1-BOn1Eauf.js` |  | 0.36 | 0.25 |
| `UserContext-0-0-1-BYqB-2lA.js` |  | 0.35 | 0.28 |
| `user-pen-0-0-1-CP7FM8Dc.js` |  | 0.35 | 0.27 |
| `enums-0-0-1-A7suYe7Y.js` |  | 0.34 | 0.19 |
| `file-text-0-0-1-B96_H_vJ.js` |  | 0.34 | 0.23 |
| `graduation-cap-0-0-1-Bz5gswhb.js` |  | 0.34 | 0.25 |
| `trash-2-0-0-1-Zw8ChnK6.js` |  | 0.34 | 0.22 |
| `phone-0-0-1-C53KvrN_.js` |  | 0.33 | 0.24 |
| `shield-check-0-0-1-aoFQYVHj.js` |  | 0.33 | 0.25 |
| `usePermission-0-0-1-CRQwsbpQ.js` |  | 0.32 | 0.25 |
| `user-plus-0-0-1-DCuMkDo0.js` |  | 0.32 | 0.24 |
| `show-submitted-data-0-0-1-wbCXjwDu.js` |  | 0.32 | 0.25 |
| `endOfMonth-0-0-1-DxByLHaU.js` |  | 0.32 | 0.23 |
| `users-0-0-1-CeoLT7qD.js` |  | 0.31 | 0.23 |
| `wallet-0-0-1-C_ztDwBu.js` |  | 0.29 | 0.21 |
| `pencil-0-0-1-D2VEMEtD.js` |  | 0.28 | 0.23 |
| `triangle-alert-0-0-1-CWIHe9Ol.js` |  | 0.27 | 0.22 |
| `main-0-0-1-CB2qMMZ5.js` |  | 0.27 | 0.23 |
| `map-pin-0-0-1-SKxdZssu.js` |  | 0.27 | 0.23 |
| `calendar-0-0-1-CzSy2Nya.js` |  | 0.26 | 0.21 |
| `eye-0-0-1-BBYNsKhA.js` |  | 0.26 | 0.20 |
| `funnel-0-0-1-D65z57Ed.js` |  | 0.26 | 0.22 |
| `users-round-0-0-1-BgehMzZq.js` |  | 0.26 | 0.22 |
| `circle-alert-0-0-1-DNp7EsT3.js` |  | 0.26 | 0.19 |
| `user-check-0-0-1-2nc4d94Q.js` |  | 0.25 | 0.21 |
| `globe-0-0-1-BmI3xleP.js` |  | 0.25 | 0.20 |
| `queries-0-0-1-DfXCJ60f.js` |  | 0.24 | 0.21 |
| `download-0-0-1-CkN0VhI7.js` |  | 0.24 | 0.20 |
| `index-0-0-1-BraabQWw.js` |  | 0.24 | 0.18 |
| `IconSearch-0-0-1-D1Je8lJ4.js` |  | 0.23 | 0.19 |
| `IconHistory-0-0-1-tjRH-6XG.js` |  | 0.23 | 0.20 |
| `briefcase-0-0-1-C0DDfLnc.js` |  | 0.23 | 0.20 |
| `enums-0-0-1-DGvS3TQU.js` |  | 0.23 | 0.16 |
| `dollar-sign-0-0-1-CDrpSDIn.js` |  | 0.23 | 0.20 |
| `mail-0-0-1-BW2Up8QA.js` |  | 0.22 | 0.21 |
| `circle-x-0-0-1-Ce7A_GE_.js` |  | 0.21 | 0.18 |
| `lock-0-0-1-C0Ueu3EG.js` |  | 0.21 | 0.20 |
| `info-0-0-1-BICxLOQY.js` |  | 0.21 | 0.18 |
| `rotate-ccw-0-0-1-B20ozGGT.js` |  | 0.21 | 0.19 |
| `user-0-0-1-BLunlXmn.js` |  | 0.20 | 0.19 |
| `skeleton-0-0-1-CVY-bQ12.js` |  | 0.20 | 0.18 |
| `circle-check-big-0-0-1-C_CKkj--.js` |  | 0.20 | 0.19 |
| `circle-check-0-0-1-Dgseg5Nj.js` |  | 0.18 | 0.17 |
| `trending-up-0-0-1-CwpLiN2Q.js` |  | 0.18 | 0.18 |
| `search-0-0-1-DRsbyisw.js` |  | 0.18 | 0.17 |
| `index-0-0-1-BlhdrOJz.js` |  | 0.18 | 0.16 |
| `clock-0-0-1-CL8Menb2.js` |  | 0.18 | 0.17 |
| `arrow-down-left-0-0-1-Byo7A-Z7.js` |  | 0.17 | 0.17 |
| `arrow-left-0-0-1-BQYzQhur.js` |  | 0.17 | 0.17 |
| `arrow-right-0-0-1-hkOIZyzz.js` |  | 0.17 | 0.17 |
| `index-0-0-1-D75H8Y_0.js` | `src/routes/_authenticated/company-manage/projects/$projectId/edit/index.tsx?tsr-split=component` | 0.17 | 0.17 |
| `401-0-0-1-CaL9saEx.js` | `src/routes/(errors)/401.tsx?tsr-split=component` | 0.17 | 0.15 |
| `403-0-0-1-CaL9saEx.js` | `src/routes/(errors)/403.tsx?tsr-split=component` | 0.17 | 0.15 |
| `404-0-0-1-CaL9saEx.js` | `src/routes/(errors)/404.tsx?tsr-split=component` | 0.17 | 0.15 |
| `500-0-0-1-CaL9saEx.js` | `src/routes/(errors)/500.tsx?tsr-split=component` | 0.17 | 0.15 |
| `503-0-0-1-CaL9saEx.js` | `src/routes/(errors)/503.tsx?tsr-split=component` | 0.17 | 0.15 |
| `index-0-0-1-DlNhO6WX.js` | `src/routes/(auth)/forgot-password/index.tsx?tsr-split=component` | 0.17 | 0.15 |
| `currency-0-0-1-BO_DB7iG.js` |  | 0.17 | 0.16 |
| `mutations-0-0-1-Cd9MiKXk.js` |  | 0.17 | 0.16 |
| `x-0-0-1-BrRPL62Q.js` |  | 0.16 | 0.16 |
| `plus-0-0-1-BWp93V06.js` |  | 0.16 | 0.16 |
| `use-dialog-state-0-0-1-CB_M2TEK.js` |  | 0.14 | 0.15 |
| `chevron-left-0-0-1-CrcWRlVx.js` |  | 0.14 | 0.15 |
| `chevron-right-0-0-1-BYkid7w3.js` |  | 0.14 | 0.15 |
| `circle-0-0-1--s3N0iLg.js` |  | 0.14 | 0.14 |
| `chevron-down-0-0-1-0NFnm7_Y.js` |  | 0.14 | 0.15 |
| `check-0-0-1-B1p8fDDo.js` |  | 0.13 | 0.15 |
| `index-0-0-1-BJPY3u1V.js` |  | 0.11 | 0.13 |
| `route-0-0-1-BaUs0qG0.js` | `src/routes/_authenticated/route.tsx?tsr-split=component` | 0.10 | 0.11 |
| `route-0-0-1-CR5ZmGhl.js` | `src/routes/_authenticated/mentor/projects/route.tsx?tsr-split=component` | 0.10 | 0.11 |
| `route-0-0-1-Cbu1b-55.js` | `src/routes/(public)/companies/route.tsx?tsr-split=component` | 0.10 | 0.11 |
| `route-0-0-1-CweaAknE.js` | `src/routes/(auth)/route.tsx?tsr-split=component` | 0.10 | 0.11 |
| `index-0-0-1-BdQq_4o_.js` |  | 0.06 | 0.08 |

## How to measure again

From the repository root, on the commit you want to measure:

```bash
npm ci
```

```bash
awk '/^<!-- collect:start -->$/{f=1;next} /^<!-- collect:end -->$/{f=0} f && !/^```/' docs/baseline.md > /tmp/collect.cjs
```

```bash
node /tmp/collect.cjs /tmp/after.json
```

The script runs these commands:

```bash
npm run build                      # 3 times, after removing dist, node_modules/.tmp and node_modules/.vite
npx vite build --manifest          # chunk sizes and their source files
npx tsc -b --force --pretty false
npx eslint . -f json
npm audit --json
npx knip --reporter json
git ls-files                       # test files: *.test.* and *.spec.*
```

<!-- collect:start -->
```js
// Usage: node collect.cjs <output.json>   (run from the repo root, after `npm ci`)
const fs = require('fs'), path = require('path'), zlib = require('zlib')
const { execSync } = require('child_process')
const run = (cmd) => {
  try { return { code: 0, out: execSync(cmd, { encoding: 'utf8', stdio: 'pipe', maxBuffer: 1 << 28 }) } }
  catch (e) { return { code: e.status, out: String(e.stdout) } }
}

const times = []
let buildOk = true
for (let i = 0; i < 3; i++) {
  for (const d of ['dist', 'node_modules/.tmp', 'node_modules/.vite']) fs.rmSync(d, { recursive: true, force: true })
  const start = Date.now()
  buildOk = run('npm run build').code === 0 && buildOk
  times.push(Number(((Date.now() - start) / 1000).toFixed(1)))
}

// Separate build with a manifest, so chunks can be matched by source file across versions
run('npx vite build --manifest')
const manifest = JSON.parse(fs.readFileSync('dist/.vite/manifest.json', 'utf8'))
const source = Object.fromEntries(Object.entries(manifest).map(([k, v]) => [path.basename(v.file), v]))
const chunks = fs.readdirSync('dist/assets').filter((f) => /\.(js|css)$/.test(f)).map((file) => {
  const buf = fs.readFileSync('dist/assets/' + file)
  return {
    file,
    source: source[file]?.src ?? null,
    entry: source[file]?.isEntry ?? false,
    rawBytes: buf.length,
    gzipBytes: zlib.gzipSync(buf, { level: 9 }).length,
  }
}).sort((a, b) => b.rawBytes - a.rawBytes)
const total = (ext, key) => chunks.filter((c) => c.file.endsWith(ext)).reduce((n, c) => n + c[key], 0)

const tsc = run('npx tsc -b --force --pretty false')
const lint = JSON.parse(run('npx eslint . -f json').out)
const byRule = {}
let errors = 0, warnings = 0
for (const f of lint) {
  errors += f.errorCount
  warnings += f.warningCount
  for (const m of f.messages) {
    const rule = m.ruleId ?? '(no rule)'
    byRule[rule] ??= { errors: 0, warnings: 0 }
    byRule[rule][m.severity === 2 ? 'errors' : 'warnings']++
  }
}

const audit = JSON.parse(run('npm audit --json').out).metadata.vulnerabilities
const knip = JSON.parse(run('npx knip --reporter json').out)
const names = (key) => knip.issues.flatMap((i) => (i[key] ?? []).map((d) => d.name)).sort()
const tests = run('git ls-files').out.split('\n').filter((f) => /\.(test|spec)\.[cm]?[jt]sx?$/.test(f))
const fonts = [...fs.readFileSync('index.html', 'utf8').matchAll(/fonts\.googleapis\.com\/css2\?family=([^:&"]+):wght@([\d;]+)/g)]
  .map((m) => ({ family: m[1].replace(/\+/g, ' '), weights: m[2].split(';').map(Number) }))

fs.writeFileSync(process.argv[2], JSON.stringify({
  commit: run('git rev-parse HEAD').out.trim(),
  measuredAt: new Date().toISOString(),
  node: process.version,
  npm: run('npm -v').out.trim(),
  build: { passes: buildOk, seconds: times, medianSeconds: [...times].sort((a, b) => a - b)[1] },
  bundle: {
    jsFiles: chunks.filter((c) => c.file.endsWith('.js')).length,
    jsRawBytes: total('.js', 'rawBytes'), jsGzipBytes: total('.js', 'gzipBytes'),
    cssRawBytes: total('.css', 'rawBytes'), cssGzipBytes: total('.css', 'gzipBytes'),
    statsHtmlInDist: fs.existsSync('dist/stats.html'),
    chunks,
  },
  typescriptErrors: (tsc.out.match(/error TS\d+/g) ?? []).length,
  lint: { errors, warnings, byRule },
  audit,
  knip: { unusedFiles: [...knip.files].sort(), unusedDependencies: names('dependencies'), unusedDevDependencies: names('devDependencies') },
  tests: { files: tests.length, count: tests.length ? null : 0 },
  logoPngBytes: fs.statSync('public/logo.png').size,
  startupFonts: fonts,
}, null, 2) + '\n')
```
<!-- collect:end -->
