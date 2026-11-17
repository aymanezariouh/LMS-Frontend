# Manual test plan

Run on the local Vite HTTP URL with designated disposable admin and learner accounts. Use browser DevTools Network to check methods and responses. Never paste passwords or tokens into a report. Do not change shared backend records without permission. **No authenticated or mutation scenario below was independently executed during the 17 Nov accessibility review.** The owner previously said the five guided course checks were "all good"; individual observations were not recorded, so the rows below do not treat that report as independent evidence.

| Scenario and steps | Expected result | Actual result | Status |
| --- | --- | --- | --- |
| Admin login: enter authorized admin credentials; submit. | Loading label, cleared password, successful login/profile requests, admin navigation. | No designated credentials or authorization supplied for this review. | Blocked |
| Learner login: enter authorized learner credentials; submit. | Learner sees My courses and Published courses, never Users. | No designated credentials or authorization supplied. | Blocked |
| Invalid credentials: submit a wrong password for a disposable account. | Clear server error, password clears, no session. | No login request attempted. | Blocked |
| Suspended account: sign in with a designated suspended account. | No protected view opens; backend refusal or a non-active profile produces an explanatory error. | No suspended test account or backend evidence available. | Blocked |
| Login field validation: submit blank fields and malformed email. | Native required/email validation stops the request. | Browser interaction not run. | Not run |
| Logout: sign in, load data, open a form, then log out. | Login appears; token, lists, selection, filters, and form draft clear. | Browser interaction not run. | Blocked |
| Account change and late response: throttle a course request, log out, sign in as another account. | Old response never restores private data. | Requires two authorized accounts; not run. | Blocked |
| Admin list and filters: Load courses, choose category/status options, inspect Network. | Server list includes available draft/archived records; filters change results without another request. | Authenticated list not run. | Blocked |
| Course selection: choose a course, Refresh, then set a filter that excludes it. | Details match the refreshed course and stay visible with an outside-filters message. | Owner previously reported the guided checks were "all good"; no individual result or browser evidence recorded in this review. | Not run |
| Published catalogue: learner opens Published courses and chooses Load courses. | Only backend published courses appear, or an empty message. | Browser interaction not run. | Blocked |
| Learner enrolments: learner opens My courses and chooses Load courses. | Only their enrolments appear; no other learner ID input. | Browser interaction not run. | Blocked |
| Empty enrolments: use a designated learner with none. | “No courses were returned.” appears, with Refresh available. | No designated empty learner account. | Blocked |
| Create course: admin fills fields and chooses Create draft. | One POST; confirmed draft appears after list refresh. Failed request retains inputs. | Would change shared backend data; no disposable account or authorization. | Blocked |
| Edit course: select a disposable course, change title/duration, save. | PATCH sends only changed fields; list refreshes only after success. | Would change shared backend data; not attempted. | Blocked |
| Unpublish: select a disposable published course; cancel once, then confirm. | Cancel sends nothing; confirm sends PATCH; status becomes draft after confirmation. | Would change shared backend data; not attempted. | Blocked |
| Archive: select a disposable course; cancel once, then confirm. | Cancel sends nothing; confirm sends PATCH; status becomes archived after confirmation. | Would change shared backend data; not attempted. | Blocked |
| Network failure and Retry: go offline, Refresh, reconnect, Retry. | Clear network error then recovered real list; no mock fallback. | Offline browser test not run. | Not run |
| HTTP 400: use an authorized disposable course and a backend-rejected value. | Server validation message, no false success, form values retained. | No safe test record or authorized mutation. | Blocked |
| HTTP 401: expire/revoke a designated token, then load a protected list. | Session and private data clear; login appears. | Token-expiry scenario not run. | Blocked |
| HTTP 403: use an authorized account refused by a protected route. | “Access denied.” appears; session remains; no success message. | No backend 403 response captured. | Blocked |
| HTTP 404: edit an already removed disposable course. | Server error shown; no success or local update. | No safe test record or authorized mutation. | Blocked |
| HTTP 409: trigger a documented conflict where supported. | Server conflict message; entered values retained; no success. | Course mutation contract does not document 409; admin user routes are missing. | Blocked |
| Public login keyboard: Tab through email, password and Log in; use Shift+Tab to reverse; submit empty fields with Enter. | Labels are announced for both fields, focus has a visible outline, and native validation prevents an empty request. | Code and labels reviewed; browser host unavailable and Windows browser control stopped before interaction. | Blocked |
| Authenticated keyboard: Tab through nav, filters, buttons and forms; Enter/Space activate buttons. Open an archive/unpublish confirmation, use Escape to cancel, then Enter to confirm on a disposable course. | Focus remains visible, current nav remains focusable, native confirmation can be accepted or cancelled by keyboard; cancellation sends no request. | Static review only; no authorized browser run or mutation. | Blocked |
| Public login at desktop and 375 px: inspect labels, form controls, focus and page width. | No horizontal scrollbar, clipped text or unusable controls. | Minimal responsive CSS added; browser host unavailable, so no visual viewport test occurred. | Blocked |
| Authenticated narrow screens: inspect lists, details, filters and forms at 375 px and 320 px. | Controls stack/wrap; no horizontal clipping or inaccessible actions. | Static CSS review only; authenticated browser view not run. | Blocked |
| Admin Users limitation: open Users and inspect controls. | Only signed-in profile is labelled; no full directory or enabled account mutation. | Code review confirms structure; browser interaction not run. | Not run |

## Verified separately

`npm run lint` and `npm run build` passed on 2026-11-17. The build transformed 29 modules. `git diff --check` also passed. These checks do **not** prove any authenticated flow, HTTP error response, keyboard behavior, or narrow-screen layout.
