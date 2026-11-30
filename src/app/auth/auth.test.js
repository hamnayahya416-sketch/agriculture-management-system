/* AuthContext tests — registration, login, logout, session persistence
   and validation error cases (demo/localStorage mode, no backend). */

import { render, act, screen } from "@testing-library/react";
import { Provider } from "react-redux";
import { configureStore } from "@reduxjs/toolkit";
import rootReducer from "../../app/redux/reducers/index.js";
import { AuthProvider, useAuth } from "./AuthContext.js";
import { SESSION_KEY, USERS_KEY, DEFAULT_ADMIN } from "./authStorage.js";

let ctx;

function Probe() {
  ctx = useAuth();
  return <div data-testid="session">{ctx.user ? ctx.user.email : "signed-out"}</div>;
}

function renderAuth() {
  const store = configureStore({
    reducer: rootReducer,
    middleware: (getDefault) =>
      getDefault({ serializableCheck: false, immutableCheck: false }),
  });
  return render(
    <Provider store={store}>
      <AuthProvider>
        <Probe />
      </AuthProvider>
    </Provider>
  );
}

/* Lets the async mount effect (seeding + session restore) settle. */
async function flush() {
  await act(async () => {});
}

beforeEach(() => {
  localStorage.clear();
  ctx = null;
});

test("seeds one default admin and starts signed out", async () => {
  renderAuth();
  await flush();
  expect(screen.getByTestId("session")).toHaveTextContent("signed-out");
  const users = JSON.parse(localStorage.getItem(USERS_KEY));
  expect(users).toHaveLength(1);
  expect(users[0].email).toBe(DEFAULT_ADMIN.email);
  /* The password is stored hashed, never in plain text. */
  expect(JSON.stringify(users)).not.toContain(DEFAULT_ADMIN.password);
});

test("login rejects a wrong password with a clear message", async () => {
  renderAuth();
  await flush();
  let result;
  await act(async () => {
    result = await ctx.login(DEFAULT_ADMIN.email, "wrong-password");
  });
  expect(result.ok).toBe(false);
  expect(result.message).toMatch(/invalid email or password/i);
  expect(ctx.user).toBeNull();
});

test("login rejects an unknown email", async () => {
  renderAuth();
  await flush();
  let result;
  await act(async () => {
    result = await ctx.login("nobody@example.com", "whatever1");
  });
  expect(result.ok).toBe(false);
  expect(result.message).toMatch(/invalid email or password/i);
});

test("login with the default admin persists the session", async () => {
  renderAuth();
  await flush();
  let result;
  await act(async () => {
    result = await ctx.login(DEFAULT_ADMIN.email, DEFAULT_ADMIN.password);
  });
  expect(result.ok).toBe(true);
  expect(ctx.user.email).toBe(DEFAULT_ADMIN.email);
  expect(ctx.user.role).toBe("admin");
  const stored = JSON.parse(localStorage.getItem(SESSION_KEY));
  expect(stored.user.email).toBe(DEFAULT_ADMIN.email);
});

test("the session survives a page refresh (fresh AuthProvider mount)", async () => {
  const first = renderAuth();
  await flush();
  await act(async () => {
    await ctx.login(DEFAULT_ADMIN.email, DEFAULT_ADMIN.password);
  });
  first.unmount();

  renderAuth(); /* fresh mount = refresh */
  await flush();
  expect(screen.getByTestId("session")).toHaveTextContent(DEFAULT_ADMIN.email);
});

test("logout clears the session and the stored token", async () => {
  renderAuth();
  await flush();
  await act(async () => {
    await ctx.login(DEFAULT_ADMIN.email, DEFAULT_ADMIN.password);
  });
  expect(ctx.user).not.toBeNull();
  await act(async () => {
    ctx.logout();
  });
  expect(ctx.user).toBeNull();
  expect(localStorage.getItem(SESSION_KEY)).toBeNull();
  expect(screen.getByTestId("session")).toHaveTextContent("signed-out");
});

test("register validates required fields", async () => {
  renderAuth();
  await flush();
  let result;
  await act(async () => {
    result = await ctx.register({ fullName: "", email: "", password: "", confirm: "" });
  });
  expect(result.ok).toBe(false);
  expect(result.errors.fullName).toMatch(/required/i);
  expect(result.errors.email).toMatch(/required/i);
  expect(result.errors.password).toMatch(/required/i);
  expect(result.errors.confirm).toMatch(/confirm/i);
});

test("register rejects an invalid email address", async () => {
  renderAuth();
  await flush();
  let result;
  await act(async () => {
    result = await ctx.register({
      fullName: "Test User",
      email: "not-an-email",
      password: "secret1",
      confirm: "secret1",
    });
  });
  expect(result.ok).toBe(false);
  expect(result.errors.email).toMatch(/valid email/i);
});

test("register enforces the minimum password length", async () => {
  renderAuth();
  await flush();
  let result;
  await act(async () => {
    result = await ctx.register({
      fullName: "Test User",
      email: "short@example.com",
      password: "12345",
      confirm: "12345",
    });
  });
  expect(result.ok).toBe(false);
  expect(result.errors.password).toMatch(/at least 6/i);
});

test("register rejects mismatched passwords", async () => {
  renderAuth();
  await flush();
  let result;
  await act(async () => {
    result = await ctx.register({
      fullName: "Test User",
      email: "match@example.com",
      password: "secret1",
      confirm: "secret2",
    });
  });
  expect(result.ok).toBe(false);
  expect(result.errors.confirm).toMatch(/do not match/i);
});

test("register rejects a duplicate email", async () => {
  renderAuth();
  await flush();
  await act(async () => {
    await ctx.register({
      fullName: "First User",
      email: "duplicate@example.com",
      password: "secret1",
      confirm: "secret1",
    });
  });
  let result;
  await act(async () => {
    result = await ctx.register({
      fullName: "Second User",
      email: "DUPLICATE@example.com", // case-insensitive duplicate
      password: "secret1",
      confirm: "secret1",
    });
  });
  expect(result.ok).toBe(false);
  expect(result.errors.email).toMatch(/already registered/i);
});

test("a successful register signs the new user in immediately", async () => {
  renderAuth();
  await flush();
  let result;
  await act(async () => {
    result = await ctx.register({
      fullName: "New Farmer",
      email: "farmer@example.com",
      password: "secret1",
      confirm: "secret1",
    });
  });
  expect(result.ok).toBe(true);
  expect(ctx.user.email).toBe("farmer@example.com");
  expect(ctx.user.role).toBe("user");
  expect(screen.getByTestId("session")).toHaveTextContent("farmer@example.com");
  /* The new account is persisted alongside the seeded admin. */
  const users = JSON.parse(localStorage.getItem(USERS_KEY));
  expect(users.map((entry) => entry.email)).toContain("farmer@example.com");
});
