import { useStore } from "./store/useStore";
import { LoginPage } from "./pages/LoginPage";
import { TasksPage } from "./pages/TasksPage";
import { Landscape } from "./components/Landscape";

export function App() {
  const { status, error, load, logout } = useStore();
  return (
    <main>
      <Landscape />
      <section className={"panel " + status}>
        <div className="brand">
          <img width="36" src="/mark.svg" alt="" />
          Daymark
        </div>
        {status === "loading" ? (
          <p role="status">Loading your tasks…</p>
        ) : status === "failed" ? (
          <>
            <p role="alert">{error}</p>
            <button className="primary" onClick={load}>
              Try again
            </button>
            <button onClick={() => logout()}>Sign out</button>
          </>
        ) : status === "ready" ? (
          <TasksPage />
        ) : (
          <LoginPage />
        )}
      </section>
    </main>
  );
}
