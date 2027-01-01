# Glossary
Paths start at the repository root.

## Roles
| Code | Meaning |
| --- | --- |
| SYSTEM_ADMIN | system administrator |
| LAB_ADMIN | lab manager |
| MENTOR | supervises a project |
| COMPANY | funds projects |
| USER | student account (owner) |
| TALENT | a student's role inside a project (owner) |
| SUPERVISOR | old name for MENTOR (owner) |

## Terms
Screens use the words in the first column, in sentence case.
| Term | In code | Meaning |
| --- | --- | --- |
| Cột mốc | milestone | paid stage of a project |
| Mentor | `MENTOR`, `mentor` | written "Mentor" on screen, not "Giảng viên" |
| Sinh viên | `TALENT`, `talent` | written "Sinh viên" on screen, not "Talent" |
| Ký quỹ | escrow | milestone money the company has deposited |
| Mẫu | template | report and document template |
| Tổng quan | dashboard | first page of each role |
| VND | | currency, written after the amount |
| Leader | `leader`, `isLeader` | lead mentor or lead student |
| Giải ngân | disbursement | release of milestone money |
| Held balance | `heldBalance` | wallet money not yet available |
| Closure request | closure-requests | request to close a project; lab admin and company review it |
| Update request | update-requests | change to a user or company awaiting approval |

## Statuses
Status names are defined in `src/hooks/api/<domain>/enums.ts` (`src/features/<feature>/api/enums.ts` once the feature has moved). For reports, "approved" means approved by the company (`COMPANY_APPROVED`); lab admin approval is `ADMIN_APPROVED` (src/features/reports/api/enums.ts:11-14).
