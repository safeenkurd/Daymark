import { create } from "zustand";
import * as api from "../services/dummyJson";

type Task = api.Todo & { pending?: boolean };
interface State {
  status: "guest" | "signingIn" | "loading" | "failed" | "ready";
  user: api.User | null;
  tasks: Task[];
  error: string;
  adding: boolean;
  signIn: (username: string, password: string) => Promise<void>;
  load: () => Promise<void>;
  logout: (message?: string) => void;
  add: (text: string) => Promise<boolean>;
  toggle: (task: Task) => Promise<void>;
}
let generation = 0;
let nextLocalId = -1;
const initial = { user: null, tasks: [], error: "", adding: false };

export const useStore = create<State>((set, get) => {
  function fail(error: unknown, message: string) {
    if (error instanceof api.Unauthorized)
      get().logout("Your session expired. Please sign in again.");
    else set({ error: message });
  }
  function patch(id: number, changes: Partial<Task>) {
    set((state) => ({
      tasks: state.tasks.map((task) =>
        task.id === id ? { ...task, ...changes } : task,
      ),
    }));
  }
  return {
    ...initial,
    status: api.hasSession() ? "loading" : "guest",
    logout(message = "") {
      generation++;
      api.clearSession();
      set({ ...initial, status: "guest", error: message });
    },
    async signIn(username, password) {
      set({ status: "signingIn", error: "" });
      try {
        await api.login(username, password);
        await get().load();
      } catch (error) {
        const invalid =
          error instanceof api.Unauthorized ||
          error instanceof api.InvalidCredentials;
        set({
          status: "guest",
          error: invalid
            ? "Incorrect username or password."
            : "Unable to sign in. Check your connection and try again.",
        });
      }
    },
    async load() {
      const version = ++generation;
      set({ status: "loading", error: "" });
      try {
        const user = await api.getProfile();
        if (version !== generation) return;
        const { todos } = await api.listTodos(user.id);
        if (version === generation)
          set({ user, tasks: todos, status: "ready" });
      } catch (error) {
        if (version !== generation) return;
        set({ status: "failed" });
        fail(error, "Unable to load tasks. Please try again.");
      }
    },
    async add(text) {
      const { user, adding } = get();
      if (!user || adding || !text.trim()) return false;
      const version = generation;
      set({ adding: true, error: "" });
      try {
        const created = await api.createTodo(user.id, text.trim());
        if (version !== generation) return false;
        const task = { ...created, id: nextLocalId-- };
        set((state) => ({ tasks: [task, ...state.tasks], adding: false }));
        return true;
      } catch (error) {
        if (version === generation) {
          set({ adding: false });
          fail(error, "Could not add the task. Try again.");
        }
        return false;
      }
    },
    async toggle(task) {
      if (task.pending) return;
      const version = generation;
      const completed = !task.completed;
      set({ error: "" });
      // Negative IDs exist only in memory. DummyJSON cannot update these.
      if (task.id < 0) {
        patch(task.id, { completed });
        return;
      }
      patch(task.id, { completed, pending: true });
      try {
        await api.updateTodo(task.id, completed);
        if (version === generation) patch(task.id, { pending: false });
      } catch (error) {
        if (version !== generation) return;
        patch(task.id, { completed: task.completed, pending: false });
        fail(error, "Update failed. Your change was undone.");
      }
    },
  };
});
