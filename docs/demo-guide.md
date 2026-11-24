# Short demo guide

Start with `npm run dev` and the local HTTP URL. Use only designated accounts and disposable courses, with authorization before writes. Keep DevTools Network visible but hide credentials and token values. Record actual outcomes in [manual-tests.md](manual-tests.md).

1. **Login and roles:** Log in as an authorized Admin, show loading and the password clearing, then point to `POST /auth/login` and `GET /profiles/me`. Log out and log in as a Learner; Users and Admin Courses must be absent. **Live demonstration unavailable now:** no designated accounts were supplied.
2. **Admin courses:** Open Courses and Load courses. Show category/status filters changing locally without requests. Select a course and Refresh; its current details and trainer remain selected. Show loading, empty/error/Retry if those cases can safely be produced. **Backend list unverified.**
3. **Authorized course mutation:** On a disposable draft, edit title or duration and save; show the confirmed response and refreshed detail. Publish with confirmation. Unpublish/archive only on disposable courses and only if approved. Cancel once to show that cancellation sends no request. **Unavailable now:** no authorized disposable data; no shared record was changed.
4. **Learner space:** Show name and email, then My courses via `GET /enrollments/me` and Published courses via `GET /courses`. An empty Learner should see an empty message. **Authenticated enrolments unverified.**
5. **Backend refusal:** With a designated Learner token, make a direct HTTP request to the documented Admin course route and save a redacted HTTP 403 capture. Separately show hidden Admin UI. A mocked 403 test is only frontend evidence. **Unavailable now:** no authorized token or direct 403 evidence.
6. **Logout:** After loading data, log out. Login returns and private data clears. A refresh in the same tab keeps a logged-in session; logout removes it. **Mocked logout and session restoration tests passed; live account switch unverified.**

The Admin Users screen intentionally shows only the signed-in profile. Full directory and account changes cannot be demonstrated until the backend publishes the methods in [backend handover](backend-handover.md). The [desktop](wireframes/desktop.html) and [mobile](wireframes/mobile.html) wireframes mark that limitation.
