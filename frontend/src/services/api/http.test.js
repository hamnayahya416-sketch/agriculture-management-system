/* axios client tests — every call must answer with the
   { succeeded, message, data } envelope the thunks expect, network
   failures must not throw, and a 401 only signs out when a token was
   actually sent (a failed sign-in must not trigger the sign-out flow). */

jest.mock("axios", () => {
  const request = jest.fn();
  const client = {
    request,
    interceptors: {
      request: { use: jest.fn() },
      response: { use: jest.fn() },
    },
  };
  const create = jest.fn(() => client);
  return { __esModule: true, default: { create, request } };
});

import axios from "axios";
import {
  http,
  onUnauthorized,
  getToken,
  saveSession,
  clearSession,
  backendEnabled,
} from "./http.js";

/* http.js created its axios client once, at module load. */
const client = axios.create.mock.results[0].value;

beforeEach(() => {
  localStorage.clear();
  client.request.mockReset();
});

test("the backend is disabled in the test environment (demo mode)", () => {
  expect(backendEnabled()).toBe(false);
});

test("a successful response keeps the { succeeded, message, data } shape", async () => {
  client.request.mockResolvedValue({
    data: { succeeded: true, message: "Crops loaded.", data: [{ id: 1 }] },
  });
  const res = await http.get("/crops");
  expect(client.request).toHaveBeenCalledWith(expect.objectContaining({ url: "/crops", method: "get" }));
  expect(res.data.succeeded).toBe(true);
  expect(res.data.data).toHaveLength(1);
});

test("a network failure resolves to succeeded: false instead of throwing", async () => {
  client.request.mockRejectedValue(new Error("Network Error"));
  const res = await http.get("/crops");
  expect(res.data.succeeded).toBe(false);
  expect(res.data.message).toBe("Network Error");
  expect(res.data.data).toBeNull();
});

test("a server-side error message is surfaced to the UI", async () => {
  client.request.mockRejectedValue({
    response: { status: 500, data: { message: "Database unreachable." } },
  });
  const res = await http.post("/crops", { name: "X" });
  expect(res.data.succeeded).toBe(false);
  expect(res.data.message).toBe("Database unreachable.");
});

test("401 with a stored token clears the session and notifies listeners", async () => {
  saveSession({ email: "admin@agricore.com" }, "expired-token");
  expect(getToken()).toBe("expired-token");

  const handler = jest.fn();
  const unsubscribe = onUnauthorized(handler);
  client.request.mockRejectedValue({
    response: { status: 401, data: { message: "Your session has expired." } },
  });

  const res = await http.get("/crops");
  unsubscribe();

  expect(res.data.succeeded).toBe(false);
  expect(res.data.message).toBe("Your session has expired.");
  expect(handler).toHaveBeenCalledTimes(1);
  expect(getToken()).toBeNull();
});

test("401 without a token (failed sign-in) does not run the sign-out flow", async () => {
  clearSession();
  const handler = jest.fn();
  const unsubscribe = onUnauthorized(handler);
  client.request.mockRejectedValue({
    response: { status: 401, data: { message: "Invalid email or password." } },
  });

  const res = await http.post("/users/login", { username: "a@b.c", password: "nope" });
  unsubscribe();

  expect(res.data.succeeded).toBe(false);
  expect(res.data.message).toBe("Invalid email or password.");
  expect(handler).not.toHaveBeenCalled();
});

test("the session record keeps the JWT used by the request interceptor", () => {
  saveSession({ email: "admin@agricore.com" }, "jwt-123");
  expect(getToken()).toBe("jwt-123");
  expect(JSON.parse(localStorage.getItem("agricore_session")).token).toBe("jwt-123");
  clearSession();
  expect(getToken()).toBeNull();
});
