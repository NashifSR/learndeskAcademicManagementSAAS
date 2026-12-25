# LearnDesk — Project Roadmap & To-Do List

An institute management platform for managing students, admissions, academics, staff, examinations, finances, and institutional operations.

## Status Legend

- [x] **DONE** — Implemented and confirmed.
- [ ] **PARTIAL** — Some functionality exists; completion required.
- [ ] **VERIFY** — Needs inspection in the current codebase.
- [ ] **TODO** — Not yet implemented.
- **[MVP]** — Required before the first delivery to the institute.

---

# 1. Institute Administration

| Feature | Status | Priority |
|---|---|---|
| Institute profile | [x] DONE | MVP |
| Institute dashboard | PARTIAL | MVP |
| Institute settings | VERIFY | MVP |
| Academic year/session management | VERIFY | MVP |
| Institute branding and logo | VERIFY | Later |
| Multiple institute support | VERIFY | Later |

# 2. Student Management

| Feature | Status | Priority |
|---|---|---|
| Student records | [x] DONE | MVP |
| Student admission | [x] DONE | MVP |
| Student enrollment | [x] DONE | MVP |
| Class assignment | [x] DONE | MVP |
| Batch assignment | [x] DONE | MVP |
| Student search and filtering | VERIFY | MVP |
| Student profile/details page | VERIFY | MVP |
| Student photo and document management | VERIFY | Later |
| Bulk student import (Excel) | TODO | Later |
| Student ID card generation | TODO | Later |
| Student promotion to next class | TODO | Later |
| Student academic history | VERIFY | MVP |

# 3. Academic Management

| Feature | Status | Priority |
|---|---|---|
| Class management | [x] DONE | MVP |
| Batch management | [x] DONE | MVP |
| Subject management | VERIFY | MVP |
| Teacher assignment to subjects | TODO | MVP |
| Class/batch timetable | TODO | Later |
| Curriculum and syllabus management | TODO | Later |
| Academic calendar | TODO | Later |

# 4. Staff Management

| Feature | Status | Priority |
|---|---|---|
| Staff records | [x] DONE | MVP |
| Staff designation and department | [x] DONE | MVP |
| Employment information | [x] DONE | MVP |
| Salary information fields | [x] DONE | Later |
| Teacher login accounts | PARTIAL | MVP |
| Teacher-specific access | TODO | MVP |
| Staff attendance | TODO | Later |
| Payroll processing | TODO | Later |

# 5. Examination & Results Management

| Feature | Status | Priority |
|---|---|---|
| MCQ question storage/API | PARTIAL | MVP |
| Examination creation | TODO | MVP |
| Examination scheduling | TODO | Later |
| Subject-wise marks configuration | TODO | MVP |
| Marks entry | TODO | MVP |
| MCQ test-taking interface | VERIFY | MVP |
| Automatic MCQ evaluation | VERIFY | MVP |
| Written examination evaluation | TODO | Later |
| GPA calculation | TODO | MVP |
| Merit list generation | TODO | MVP |
| Result publication | TODO | MVP |
| Printable student marksheets | TODO | MVP |
| Class result sheets | TODO | MVP |
| Admit card generation | TODO | Later |
| Certificate generation | TODO | Later |

# 6. Finance & Fee Management

| Feature | Status | Priority |
|---|---|---|
| Finance settings | VERIFY | MVP |
| Student fee structure | VERIFY | MVP |
| Student fee records | VERIFY | MVP |
| Fee collection | VERIFY | MVP |
| Payment receipts | VERIFY | MVP |
| Outstanding dues tracking | TODO | MVP |
| Fee discounts and waivers | TODO | Later |
| Income and expense tracking | VERIFY | Later |
| Financial reports | TODO | Later |

# 7. Attendance & Communication

| Feature | Status | Priority |
|---|---|---|
| Student attendance | TODO | MVP |
| Daily attendance reports | TODO | MVP |
| Monthly attendance reports | TODO | Later |
| Guardian information | VERIFY | MVP |
| Guardian login portal | TODO | Later |
| SMS notifications | TODO | Later |
| Announcements and notices | TODO | Later |

# 8. System, Authentication & Security

| Feature | Status | Priority |
|---|---|---|
| Firebase authentication | [x] DONE | MVP |
| Authenticated dashboard | [x] DONE | MVP |
| Asset ownership and access control | [x] DONE | MVP |
| Application-level authorization | PARTIAL | MVP |
| Teacher/student account linking | TODO | MVP |
| Secure examination answer handling | PARTIAL | MVP |
| Audit logs | TODO | Later |
| Database backup strategy | VERIFY | MVP |
| Mobile responsiveness | VERIFY | MVP |

---

# 9. MVP Delivery Checklist

The following features must be completed and tested before the first institute deployment.

## Institute Administration
- [ ] [MVP] Complete institute profile and settings.
- [ ] [MVP] Complete dashboard overview.
- [ ] [MVP] Academic year/session management.

## Student Management
- [x] [MVP] Student registration and records.
- [x] [MVP] Admission workflow.
- [x] [MVP] Enrollment workflow.
- [x] [MVP] Class and batch assignment.
- [ ] [MVP] Student search and profile verification.
- [ ] [MVP] Student academic history.

## Academics & Staff
- [x] [MVP] Class and batch management.
- [ ] [MVP] Subject management.
- [ ] [MVP] Teacher-to-subject assignment.
- [x] [MVP] Staff records.
- [ ] [MVP] Teacher login and access restrictions.

## Daily Operations
- [ ] [MVP] Student attendance.
- [ ] [MVP] Daily attendance reports.
- [ ] [MVP] Fee structure and collection.
- [ ] [MVP] Payment receipts.
- [ ] [MVP] Outstanding dues tracking.

## Examinations & Results
- [ ] [MVP] Examination creation.
- [ ] [MVP] Subject-wise marks configuration.
- [ ] [MVP] Marks entry.
- [ ] [MVP] MCQ examination and automatic evaluation.
- [ ] [MVP] GPA calculation.
- [ ] [MVP] Merit list generation.
- [ ] [MVP] Result publication.
- [ ] [MVP] Printable marksheets and class result sheets.

## Security & Deployment
- [ ] [MVP] Application-level access restrictions.
- [ ] [MVP] Secure examination answer handling.
- [ ] [MVP] Database backup and recovery plan.
- [ ] [MVP] Mobile responsiveness verification.
- [ ] [MVP] Complete end-to-end testing using realistic institute data.

---

# 10. Future Enhancements

These are not required for the first delivery.

- [ ] Bulk student import using Excel.
- [ ] Student and staff ID card generation.
- [ ] Automatic student promotion.
- [ ] Class timetables.
- [ ] Curriculum and syllabus management.
- [ ] Admit cards and certificates.
- [ ] Written examination evaluation.
- [ ] Payroll processing.
- [ ] Fee discounts and waivers.
- [ ] Advanced financial reports.
- [ ] Guardian login portal.
- [ ] SMS notifications.
- [ ] Announcements and notices.
- [ ] Audit logs.
- [ ] Public examination results portal.
- [ ] Institute website integration.

---

# 11. Development Principles

1. Prioritize functional institute workflows over cosmetic improvements.
2. Reuse the existing Universal Asset Engine and shared infrastructure.
3. Preserve existing functionality and backward compatibility.
4. Avoid unnecessary architectural refactoring during MVP development.
5. Implement security checks on the backend, not just in the frontend.
6. Test complete workflows, not just individual pages.
7. Keep future enhancements separate from MVP requirements.

**Primary Goal:** Deliver a stable, usable institute management system that the institute can operate in real-world conditions. Expand functionality after the first successful deployment.