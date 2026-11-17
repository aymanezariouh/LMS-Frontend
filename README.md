# EduLearn LMS frontend

A plain React frontend for login, role-based navigation, course browsing, and documented admin course changes. The interface uses semantic HTML and browser defaults. The saved API contract is [docs/openapi.json](docs/openapi.json), and the [requirements checklist](docs/requirements-checklist.md) records coverage and backend gaps.

## Run locally

Use Node.js `^20.19.0` or `>=22.12.0` (the installed Vite 8 requirement) and npm. This project was checked with Node `v24.11.0`.

```sh
npm install
npm run dev
```

Copy [.env.example](.env.example) to `.env` before starting Vite. It defines `VITE_API_BASE_URL=http://13.48.171.128/api`. Restart Vite after changing `.env`. The URL is public configuration; never put credentials or tokens in it. The backend uses HTTP, so an HTTPS page may block its requests as mixed content. Use the local HTTP URL printed by Vite.

```sh
npm run lint
npm run build
npm run preview
```

`preview` serves a local build; it is not deployment. There is no automated test script. Browser authentication needs designated test accounts and permission to use them. No credentials are included.

## Backend calls used

`src/services/api.js` adds the base URL, JSON headers/body, and `Authorization: Bearer <token>` for protected calls. Paths below include `/api`; the code passes the suffix, such as `/auth/login`. Response fields are from the saved OpenAPI. A previously observed live login returned only a user ID inside `data.user`, so the frontend requests the profile for the authoritative role.

| Method and path | Request | Response fields read | Use |
| --- | --- | --- | --- |
| `POST /api/auth/login` | JSON `{ email, password }` | `token` | Starts login; no Bearer token is sent. |
| `GET /api/profiles/me` | Bearer | `data.user.role`, plus profile fields | Completes login with the server role. |
| `GET /api/trainer/Courses` | Bearer | `data.courses[]` | Admin list, including drafts/archived if returned. Capital `C` matters. |
| `GET /api/courses` | None | `data.courses[]` | Learner published catalogue. |
| `GET /api/enrollments/me` | Bearer | `data.enrollments[]`, each with populated `course` | Learner's own courses. |
| `POST /api/courses` | Bearer; title, description, objectives array, level, category, estimatedDuration | `data.course` | Creates a draft. |
| `PATCH /api/courses/{id}` | Bearer; changed title and/or estimatedDuration | `data.course` | Edits a selected course. |
| `PATCH /api/courses/{id}/unpublish` | Bearer; no body | `data.course` | Sets a published course back to draft after confirmation. |
| `PATCH /api/courses/{id}/archived` | Bearer; no body | `data.course` | Archives a course after confirmation. |

The contract documents publish and other learning routes; this frontend does not call them. Backend error messages are shown when returned. A protected `401` logs out and clears private data. A `403` shows **Access denied.** and keeps the session. UI role checks help navigation; the backend must authorize every protected request.

## React flow

```text
App (session, currentView, course results, selection, mutation state)
├── LoginForm (controlled email/password; onLogin callback)
└── AppShell (navigation and logout callbacks)
    ├── ProtectedView → AdminLayout
    │   ├── UserManagement → UserBrowser, UserDetails, UserForm draft
    │   └── CourseSection → CourseForm, CourseBrowser → CourseDetails
    └── ProtectedView → LearnerLayout
        └── CourseSection → CourseBrowser → CourseDetails
```

`App` holds the session, fetched lists, current view, and selected course ID so logout can clear them together. Children receive values through props and report clicks through callbacks. `UserManagement` owns its own selection and draft form. Forms store input values with `useState`; input changes update state and rendering reads it back. List filters are calculated from the already loaded array during rendering. Changing a filter sends no request.

Login checks the server-returned profile role and rejects a profile explicitly marked with a non-active `accountStatus`. The backend remains responsible for enforcing suspension and token validity.

Requests start only from form submissions or Load/Refresh/action clicks. The course form sends documented JSON after local checks. After a confirmed mutation, the admin list loader refreshes server data. If that refresh fails, the UI reports it and closes the submitted form to prevent duplicate creation. Draft values remain when the mutation itself fails. Archive and unpublish use a native confirmation dialog.

The token and server profile live only in React memory. Browser refresh logs out. Logout aborts in-flight session requests, empties private lists and selections, and unmounts local forms/filters. Aborted old responses cannot write into a later session. No localStorage, sessionStorage, React Router, additional hooks, or API calls during render are used.

## Delivery status and limits

- Implemented: controlled login, server profile role, admin/learner separation, memory-only session, logout, course lists, local category/status filters, selection/details, create/edit course actions, confirmed unpublish/archive, loading/error/Retry, and limited admin user form scaffolding.
- The admin Users screen shows **only the signed-in profile**, clearly labelled. It is not a directory. Create/edit/status controls are disabled because Swagger has no admin user-management list, create, update, or suspension routes. Public registration is not used for admin management. The [requirements checklist](docs/requirements-checklist.md) records the missing methods, payloads, and permissions.
- Authenticated reads, mutations, learner enrolments, HTTP errors, and responsive/keyboard behavior still need hands-on verification with authorized disposable accounts. `npm run build` and `npm run lint` check code, not backend success.
- The original brief is in the external planning folder and is now mapped in the [requirements checklist](docs/requirements-checklist.md). No wireframes were found there or in this checkout. Styling and responsive layout work are unfinished; no CSS is imported. Backend authorization tests and other security evidence are unavailable. The selected backend URL is HTTP, so token transport is unencrypted; production delivery needs HTTPS.

Use the [manual test plan](docs/manual-tests.md) and [demo guide](docs/demo-guide.md) for remaining checks. The [saved OpenAPI](docs/openapi.json) is documentation, not proof that every route has been exercised.
