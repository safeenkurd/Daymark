export interface User {
  id: number;
  firstName: string;
  lastName: string;
  image: string;
}
export interface Todo {
  id: number;
  todo: string;
  completed: boolean;
  userId: number;
}
interface Tokens {
  accessToken: string;
  refreshToken: string;
}

const base = import.meta.env.VITE_API_URL;
const sessionKey = "daymark.session";
let session: (Tokens & { renewAt: number }) | null = JSON.parse(
  sessionStorage.getItem(sessionKey) ?? "null",
);
let refreshing: Promise<void> | undefined;

export function clearSession() {
  session = null;
  refreshing = undefined;
  sessionStorage.removeItem(sessionKey);
}
function save({ accessToken, refreshToken }: Tokens) {
  session = { accessToken, refreshToken, renewAt: Date.now() + 29 * 60_000 };
  sessionStorage.setItem(sessionKey, JSON.stringify(session));
}
export const hasSession = () => Boolean(session?.accessToken);

export class Unauthorized extends Error {}
export class InvalidCredentials extends Error {}

async function request<T>(
  path: string,
  method: string,
  body?: object,
  token?: string,
): Promise<T> {
  const headers = new Headers();
  if (body) headers.set("Content-Type", "application/json");
  if (token) headers.set("Authorization", "Bearer " + token);
  const response = await fetch(base + path, {
    method,
    headers,
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(15000),
  });
  if (path === "/auth/login" && response.status === 400)
    throw new InvalidCredentials();
  if (response.status === 401) throw new Unauthorized();
  if (!response.ok) throw new Error("Request failed (" + response.status + ")");
  return response.json();
}

export async function login(username: string, password: string) {
  save(
    await request<Tokens>("/auth/login", "POST", {
      username,
      password,
      expiresInMins: 30,
    }),
  );
}

// Share a single refresh across concurrent writes. Never restore a signed-out session.
async function authorized<T>(
  path: string,
  method = "GET",
  body?: object,
): Promise<T> {
  const current = session;
  if (!current) throw new Unauthorized();
  if (Date.now() >= current.renewAt) {
    refreshing ??= request<Tokens>("/auth/refresh", "POST", {
      refreshToken: current.refreshToken,
      expiresInMins: 30,
    })
      .then((tokens) => {
        if (current === session) save(tokens);
      })
      .catch(() => {
        throw new Unauthorized();
      })
      .finally(() => {
        refreshing = undefined;
      });
    await refreshing;
  }
  if (!session) throw new Unauthorized();
  return request<T>(path, method, body, session.accessToken);
}

export const getProfile = () => authorized<User>("/auth/me");
export const listTodos = (id: number) =>
  authorized<{ todos: Todo[] }>("/auth/todos/user/" + id);
export const createTodo = (userId: number, todo: string) =>
  authorized<Todo>("/auth/todos/add", "POST", {
    userId,
    todo,
    completed: false,
  });
export const updateTodo = (id: number, completed: boolean) =>
  authorized<Todo>("/auth/todos/" + id, "PUT", { completed });
