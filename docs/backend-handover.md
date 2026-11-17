# Backend contract handover

Checked the live Swagger text at `http://13.48.171.128/api-docs/swagger-ui-init.js` on 2026-11-17. Its embedded OpenAPI is semantically identical to [the saved copy](openapi.json). It documents `GET /api/profiles/me`, which returns only the caller, and public `POST /api/auth/register`; neither supplies admin user management. No admin user-directory, admin create/edit, or account-status route is published. The frontend therefore cannot safely send those requests.

## Operations needed for the brief

Please publish the **actual method and path**, request/response examples, schema, and allowed roles for each operation below. These are requests for contract details, not proposed endpoint names.

| Operation | Contract detail needed |
| --- | --- |
| List users for Admin | Method/path; whether Admin, Trainer and Learner are included; name, email, role, account status and stable ID fields; pagination/filter parameters; empty/error shapes; Admin permission. |
| View one user | Method/path, ID format, response shape and per-role visibility. |
| Create Learner as Admin | Method/path; exact required/writable fields, password or invitation flow, validation limits, initial role/status, 201 shape, duplicate-email 409 behavior, Admin permission. Public registration must not substitute for this. |
| Edit Learner as Admin | Method/path; writable fields, partial-update rules, clearing values, 400/403/404/409 shapes, Admin permission. |
| Activate/suspend account | Method/path; exact accepted status values, transitions, body, confirmation response, and Admin permission. Clarify how suspended-account login is rejected. |
| View Admin/Trainer accounts | Whether included in list/detail and whether any edits are allowed; per-role permissions. |

The frontend will keep the learner draft form disabled and show only the signed-in profile until these operations are documented. Do not treat a hidden button as backend authorization evidence; an authorized Learner token must receive a direct HTTP 403 on an Admin route.

## Course contract questions

The live POST course example includes `title`, `description`, `objectives`, `level`, `category`, `estimatedDuration`. The PATCH example includes only changed `title` and `estimatedDuration`. Both lack formal JSON schemas. Please specify which POST fields are required, all allowed values and validation limits, whether PATCH also accepts description/objectives/level/category, whether trainer assignment is writable, how to clear a field, and whether successful create always returns a stable `_id`/`id`. Confirm that `GET /api/trainer/Courses` includes new drafts and the assigned trainer field for Admin. Until then, frontend validation remains basic and example-based.

The published contract includes `PATCH /api/courses/{id}/publish`, `/unpublish`, and `/archived`; the frontend uses these exact paths. Live 400/401/403/404/409 behaviors and persistence still need authorized disposable accounts and courses. HTTPS is needed before transmitting real credentials outside a controlled development environment.
