# Beginner code guide

This app uses plain React components, state, functions, `if` statements, and loops. Start with these files in order:

1. `src/main.jsx` puts the app on the page inside React Router's `BrowserRouter`.
2. `src/App.jsx` chooses routes, stores the session and course lists, and handles logout.
3. `src/components/LoginForm.jsx` handles login fields and asks the server for the user's profile.
4. `src/components/AppShell.jsx` uses `NavLink` for page navigation.
5. `src/services/api.js` uses Axios to send requests and turns server errors into readable messages.
6. `src/components/AdminLayout.jsx` and `LearnerLayout.jsx` choose the content for each role.
7. `src/components/CourseSection.jsx` manages the course form and list.
8. `src/components/CourseBrowser.jsx` searches and filters the courses already loaded from the server.
9. `src/components/PublicCoursesPage.jsx` loads the catalogue when anyone opens `/courses`.

## Follow one action

When an admin clicks **Load courses**:

1. `CourseSection` calls its `onLoad` prop.
2. `App` runs `loadAdminCourses`, which calls `loadCourses` with named settings such as the API path and the state to update.
3. `apiRequest` asks the server for `/trainer/Courses`.
4. `App` stores either the returned courses or an error in React state.
5. React renders `CourseSection` again. It shows the list or the error.

The same pattern is used for login and course changes: a button calls a function, the function requests data, state changes, and React updates the screen.

## React and JavaScript used here

- A **component** is a function that returns the screen's JSX.
- A **prop** is a value or function passed from one component to another.
- `useState` remembers a value between renders. Call its setter to change that value.
- `async` and `await` wait for a server request. `try`/`catch` handles a failed request.
- `for...of` walks through a list of courses or users.
- `.map()` inside JSX turns a list into buttons or `<option>` elements. Each item needs a `key` so React can track it.
- `&&` inside JSX displays an element only when its condition is true.
- An `AbortController` cancels requests on logout so an old account's data cannot appear later.
- `sessionStorage` keeps the token and profile for the current tab. Logout removes them.
- React Router's `Route` chooses a page from the URL. `NavLink` changes pages when clicked.
- `Navigate` redirects to another route. `Outlet` shows the matching child route inside `AppShell`.
- `ProtectedView` checks the user's role before showing a page.
- `useEffect` runs the public catalogue request when its page opens. Guests can browse it without a token.

The admin user screen intentionally shows only the signed-in profile. The backend does not provide the admin user-management routes yet.
