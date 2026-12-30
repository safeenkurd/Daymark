// @vitest-environment jsdom
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { TasksPage } from "../src/pages/TasksPage";
import { LoginPage } from "../src/pages/LoginPage";
import { useStore } from "../src/store/useStore";

const state = useStore.getState;
const fetchMock = vi.fn();
const tokens = { accessToken: "access", refreshToken: "refresh" };
const task = { id: 9, todo: "Read", completed: false, userId: 1 };
function respond(data: unknown, status = 200) {
  fetchMock.mockResolvedValueOnce(Response.json(data, { status }));
}
async function signIn() {
  respond(tokens);
  respond({ id: 1, firstName: "Emily", lastName: "Johnson", image: "/avatar" });
  respond({ todos: [task] });
  await state().signIn("test", "password");
}
beforeEach(() => {
  vi.stubGlobal("fetch", fetchMock);
});
afterEach(() => {
  cleanup();
  state().logout();
  vi.useRealTimers();
  vi.unstubAllGlobals();
  fetchMock.mockReset();
});

it("shows an invalid credentials message without storing a session", async () => {
  respond({}, 400);
  const user = userEvent.setup();
  render(<LoginPage />);
  await user.type(screen.getByLabelText("Username"), "demo");
  await user.type(screen.getByLabelText("Password"), "wrong");
  await user.click(screen.getByText("Sign in"));
  expect(screen.getByRole("alert").textContent).toMatch(/Incorrect/);
  expect(sessionStorage.length).toBe(0);
});
it("authenticates profile and user task requests", async () => {
  await signIn();
  expect(state().status).toBe("ready");
  expect(fetchMock.mock.calls[2][0]).toMatch(/auth\/todos\/user\/1$/);
  for (const [, options] of fetchMock.mock.calls.slice(1))
    expect(options.headers.get("Authorization")).toBe("Bearer access");
});
it("rejects whitespace and keeps repeated server IDs independent", async () => {
  await signIn();
  expect(await state().add("   ")).toBe(false);
  respond({ ...task, todo: "A" });
  respond({ ...task, todo: "B" });
  await state().add("A");
  await state().add("B");
  await state().toggle(state().tasks[0]);
  expect(state().tasks.map((t) => t.completed)).toEqual([true, false, false]);
  expect(fetchMock).toHaveBeenCalledTimes(5);
});
it("rolls back an optimistic change after a failed PUT", async () => {
  await signIn();
  respond({}, 500);
  const pending = state().toggle(state().tasks[0]);
  expect(state().tasks[0].completed).toBe(true);
  await pending;
  expect(state().tasks[0].completed).toBe(false);
  expect(state().error).toMatch(/undone/);
});
it("clears credentials and tasks after a 401", async () => {
  await signIn();
  respond({}, 401);
  await state().add("Write");
  expect(state().status).toBe("guest");
  expect(state().tasks).toEqual([]);
  expect(sessionStorage.length).toBe(0);
});
it("renews an expiring token before writing", async () => {
  vi.useFakeTimers({ toFake: ["Date"] });
  await signIn();
  vi.setSystemTime(Date.now() + 29 * 60000);
  respond({ ...tokens, accessToken: "new" });
  respond(task);
  await state().add("Read");
  expect(fetchMock.mock.calls[3][0]).toMatch(/auth\/refresh$/);
  expect(fetchMock.mock.calls[4][1].headers.get("Authorization")).toBe(
    "Bearer new",
  );
});
it("updates counts and the filtered empty state", async () => {
  await signIn();
  const user = userEvent.setup();
  render(<TasksPage />);
  await user.click(screen.getByText("Active"));
  respond({ ...task, completed: true });
  await user.click(screen.getByRole("checkbox"));
  expect(screen.getByText("No active tasks.")).toBeTruthy();
  expect(screen.getByText("0 active · 1 completed")).toBeTruthy();
  await user.click(screen.getByText("Completed"));
  expect(screen.getByText("Read")).toBeTruthy();
});
