# Demo guide

Use only designated disposable accounts and courses. Confirm permission before any remote change. Open the local Vite HTTP URL and keep DevTools Network visible without sharing token or password values.

1. **Login and roles:** Submit the controlled form with an authorized admin account. Point out the loading label, cleared password, and profile request that supplies the role. Log out and repeat with an authorized learner; Users must be absent. **Unavailable now:** no designated accounts were supplied for this review.
2. **Admin courses:** Open Courses, choose Load courses, filter by category and status, then select a course for details. Filter changes should make no request. Draft/archived courses appear only if returned. **Unverified:** no authenticated list request was run.
3. **Authorized mutation:** On a disposable course, show the create draft or edit form and save one change. Show server confirmation before list refresh. For unpublish/archive, cancel confirmation to show no request, then confirm only if authorized. **Unavailable now:** no permission or disposable course was provided; no shared data was changed.
4. **Learner courses:** With a designated learner, Load courses under My courses, then open Published courses and Load courses. The first uses `/enrollments/me`; the second uses `/courses`. **Unverified:** no learner request was run.
5. **Backend refusal:** With an account that reproducibly receives HTTP 403, trigger that protected request. Show “Access denied.” while the session stays active. **Unavailable now:** no 403 response was captured; do not claim this demonstration succeeded.
6. **Logout:** Log out after loading data. Login returns and old data clears. Browser reload also loses the memory-only session. **Unverified in a browser:** this code path was reviewed, not executed with an account.

Record outcomes in [manual-tests.md](manual-tests.md) after authorized hands-on testing.
