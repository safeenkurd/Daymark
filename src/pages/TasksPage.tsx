import { useState } from "react";
import { LogOut, Plus, ListChecks } from "lucide-react";
import { useStore } from "../store/useStore";

const filters = ["All", "Active", "Completed"] as const;
export function TasksPage() {
  const { user, tasks, adding, error, add, toggle, logout } = useStore();
  const [filter, setFilter] = useState<(typeof filters)[number]>("All");
  const [draft, setDraft] = useState("");
  if (!user) return null;
  const done = tasks.filter((task) => task.completed).length;
  const visible = tasks.filter(
    (task) => filter === "All" || task.completed === (filter === "Completed"),
  );
  return (
    <>
      <header>
        <img src={user.image} alt="" width="34" height="34" />
        {user.firstName} {user.lastName}
        <button onClick={() => logout()}>
          <LogOut />
          Sign out
        </button>
      </header>
      <h1>My tasks</h1>
      <p aria-live="polite">
        {tasks.length - done} active · {done} completed
      </p>
      <form
        className="add"
        onSubmit={async (event) => {
          event.preventDefault();
          if (await add(draft)) {
            setDraft("");
            setFilter("All");
          }
        }}
      >
        <input
          aria-label="New task"
          placeholder="Add a new task…"
          dir="auto"
          disabled={adding}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
        />
        <button className="primary" disabled={!draft.trim() || adding}>
          <Plus />
          {adding ? "Adding…" : "Add"}
        </button>
      </form>
      {error && <p role="alert">{error}</p>}
      <nav>
        {filters.map((name) => (
          <button
            key={name}
            aria-pressed={filter === name}
            onClick={() => setFilter(name)}
          >
            {name}
          </button>
        ))}
      </nav>
      {visible.length ? (
        <ul>
          {visible.map((task) => (
            <li key={task.id}>
              <label>
                <input
                  type="checkbox"
                  checked={task.completed}
                  disabled={task.pending}
                  onChange={() => toggle(task)}
                />
                <span dir="auto">{task.todo}</span>
              </label>
            </li>
          ))}
        </ul>
      ) : (
        <p className="empty">
          <ListChecks />
          {filter === "All"
            ? "Add your first task above."
            : "No " + filter.toLowerCase() + " tasks."}
        </p>
      )}
    </>
  );
}
