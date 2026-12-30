import { createRoot } from "react-dom/client";
import "@fontsource-variable/manrope";
import "./styles.css";
import { useStore } from "./store";
import { Login } from "./Login";
import { Tasks } from "./Tasks";
import { Landscape } from "./Landscape";

function App() {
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
          <Tasks />
        ) : (
          <Login />
        )}
      </section>
    </main>
  );
}
if (useStore.getState().status === "loading") void useStore.getState().load();
createRoot(document.getElementById("root")!).render(<App />);
