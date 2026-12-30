# Daymark

A responsive two-screen React and TypeScript task manager using the DummyJSON API.

## Run locally

Use Node.js 24 and npm. From the project directory run

```sh
cp .env.example .env
npm ci
npm run dev
```

Open the local URL printed by Vite and select **Try demo account**, or enter the public DummyJSON credentials `emilys` and `emilyspass`. The app needs internet access. The only environment variable is the public API base URL. Keep secrets out of Vite client variables.

- `npm test` runs Vitest and React Testing Library with mocked HTTP responses.
- `npm run build` checks application and test types and builds the static site in `dist/`.

## Project structure

```text
public/
  mark.svg                 App icon
src/
  main.tsx                 Mount React and restore the session
  App.tsx                  Shared layout and authentication gate
  components/
    Landscape.tsx          Decorative background
  pages/
    LoginPage.tsx          Credentials form and demo sign-in
    TasksPage.tsx          Task creation, filters and list
  services/
    dummyJson.ts           HTTP requests and token renewal
  store/
    useStore.ts            Zustand state and actions
  styles/
    global.css             Shared styles and responsive layout
tests/
  daymark.test.tsx         Authentication and task behavior
```

Pages call actions from `useStore`. The store calls the DummyJSON service and updates the state that the pages render.

## Design decisions

- **State** — Zustand keeps session status, tasks and asynchronous actions in a single small store. Both screens use these actions. Form fields and the selected filter stay local to their components. Counts are derived from the full task list so filters cannot skew them.
- **Session** — The API module stores access and refresh tokens in sessionStorage. This survives reloads and limits persistence to the tab session. JavaScript can read this storage, so an XSS vulnerability could expose tokens. A production backend could issue secure HttpOnly cookies instead. Passwords entered in the form are never persisted.
- **Authentication** — On reload the app fetches the profile and then the authenticated user's tasks before displaying the task screen. The first protected request after 29 minutes renews the 30-minute access token through POST /auth/refresh. Concurrent requests share the refresh. A protected 401 or failed renewal clears the session and returns to login. A generation counter discards outdated responses after logout.
- **Simulated writes** — DummyJSON returns duplicate IDs for newly created tasks and cannot update those IDs. After a successful POST each new task receives a unique negative ID and toggles locally. Existing tasks use optimistic PUT requests with rollback on failure. Reloading restores the original server list and discards simulated edits.

## Manual verification

Sign in, add two tasks, and toggle one. Check all three filters and the counts. Reload to confirm the session survives and the original server tasks return. Sign out and reload again to verify that the task list stays protected.
