# Manual test plan and recorded results

Run on the local Vite HTTP URL using designated disposable accounts. Keep DevTools Network open for method/status checks, but never save passwords or tokens. Do not change shared backend records without authorization. Status means **Passed**, **Failed**, **Blocked**, or **Not run**. A mocked test is recorded separately and does not make a live scenario Passed.

| Scenario and steps | Expected result | Actual result (2026-11-17) | Status |
| --- | --- | --- | --- |
| Admin login: enter designated Admin credentials and submit. | Loading, password clears, server profile confirms Admin, Admin navigation opens. | No designated credentials supplied for this review; no real login attempted. | Blocked |
| Learner login: enter designated Learner credentials. | Name/email welcome, My courses/Published courses only; no Users. | No live login. A mocked role test passed. | Blocked |
| Invalid credentials: submit wrong password for disposable account. | Clear error, password clears, no private view. | No live login. Mocked 400 test passed. | Blocked |
| Suspended account: try designated suspended account. | Backend refuses login or profile is non-active; no session. | No designated suspended account or backend refusal evidence. | Blocked |
| Blank/malformed login fields: press Enter. | Native required/email validation prevents request. | Real browser labels/Tab were checked; invalid submit was not exercised. | Not run |
| Admin course load: open Courses and Load courses. | Real Admin list including returned draft/archived courses and trainer field. | Mocked Admin browser list loaded; no authenticated backend response. | Blocked |
| Course filters: change category/status while watching Network. | List changes locally without request; details of excluded selection remain visible. | Mocked category-filter test passed without another request; no live account check. | Blocked |
| Course selection/refresh: select course then Refresh. | Same ID selected, details updated; missing ID clears with explanation. | Mocked publish refresh preserved selection; no live refresh. | Blocked |
| Published catalogue: Guest opens `/courses` directly; Learner opens Published courses. | Courses load automatically without a token, or show an empty/error state with Retry. | Mocked guest load, Retry, and signed-in navigation passed on 2026-11-26; no live backend check. | Not run |
| Own enrolments: Learner opens My courses and Load. | Only own enrolments; no other Learner ID input. | No live Learner session. | Blocked |
| Empty enrolments: use designated Learner with none. | Clear empty message and Refresh. | No designated empty Learner. | Blocked |
| Create draft: fill form and submit with authorized disposable data. | One POST, server-confirmed draft appears after refresh. | No remote mutation attempted. | Blocked |
| Edit course: change title/duration of disposable course. | PATCH changed fields only; refreshed details stay selected. | Mocked failed edit retained text; no successful live edit. | Blocked |
| Publish draft: cancel confirmation, then confirm on disposable course. | Cancel sends nothing; confirmed PATCH and refresh show published status. | Mocked cancel sent no request; mocked publish refreshed selected detail. No live mutation. | Blocked |
| Unpublish published course: cancel, then confirm. | Cancel sends nothing; confirmed PATCH shows draft after refresh. | No remote mutation attempted. | Blocked |
| Archive course: cancel, then confirm. | Cancel sends nothing; confirmed PATCH shows archived after refresh. | No remote mutation attempted. | Blocked |
| Failed save: submit backend-rejected disposable edit. | Error near form, values retained, no success or stale list update. | Mocked HTTP 400/403/409 tests passed; no live failure. | Blocked |
| Network failure and Retry: go offline, Refresh, reconnect, Retry. | Error then recovered real list; no mock fallback. | Not exercised in browser. | Not run |
| Protected HTTP 401: expire designated token, then load. | Session and private data clear; login appears. | Mocked 401 test passed; no live expired-token check. | Blocked |
| Protected HTTP 403: use a refused protected route. | “Access denied.”; session stays; no success. | Mocked 403 test passed; no direct backend 403 proof. | Blocked |
| HTTP 404: edit an already removed disposable course. | Server error, no success or local update. | No authorized disposable mutation. | Blocked |
| HTTP 409: trigger a documented conflict. | Conflict error, form values retained. | Course mutation spec does not document 409; Admin user routes missing. | Blocked |
| Logout while list loads; then sign in as another account. | Old response never restores private data; new account starts clean. | Isolated delayed-response test passed; no live two-account scenario. | Blocked |
| Public keyboard: Tab email → password → Log in, check focus. | Labels and focus visible, natural order. | Real Brave at 1280px and 375px: labels, order and solid focus outline passed. | Passed |
| Authenticated keyboard: Tab nav, filters, forms; Enter/Space activate; Escape cancels status confirmation. | All actions usable with visible focus; cancel sends no request. | Mocked Admin form Tab order/focus and Enter-triggered Publish cancellation passed; full live keyboard path and Escape/confirm not run. | Not run |
| Public login viewport at desktop and 375px. | No horizontal overflow/clipping, usable fields. | Real Brave at 1280px and 375px: document width equalled viewport width. | Passed |
| Admin viewport at desktop and 375px. | Course list/details/edit controls fit and labels remain visible. | Real Brave with intercepted fake Admin API responses: no document overflow, edit labels visible. No real identity used. | Passed |
| Mocked Admin form keyboard at desktop and 375px: focus Title, Tab twice, Enter on Publish and dismiss confirmation. | Focus moves to duration then Save, outline visible, cancelled Publish sends no request. | Real Brave with fake API responses passed at both widths; no remote mutation. | Passed |
| Learner and Admin Users mobile view at 375px/320px. | Stacked, readable controls and no horizontal overflow. | Not visually exercised in live or mocked browser. | Not run |
| Admin Users limitation. | Only signed-in profile is labelled; save/status actions disabled. | Code reviewed; live Admin screen not opened. | Not run |
| Direct backend authorization proof: use authorized Learner token on documented Admin route, redact token. | HTTP 403 captured separately from hidden UI proof. | No authorized token or direct 403 capture. Mocked 403 is insufficient. | Blocked |

## Automated and build checks

`npm run test` uses local fake responses and no backend calls. Ten tests passed on 2026-11-17. An isolated source copy also passed `npm ci`, lint, tests and build. `git diff --check` passed. `npm audit` reported zero known vulnerabilities after updating development dependencies. A tracked-file secret-pattern review found no candidate secrets; local `.env` and research scripts are ignored. No mocked response, successful build or code review is counted as a live authenticated result.
