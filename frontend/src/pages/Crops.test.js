/* Crops page integration tests (Module 1) — full CRUD through the real
   components + Redux store in demo mode: list, detail view, loading and
   empty states, form validation, edit pre-fill, delete confirmation,
   per-row permissions and cross-tab real-time sync via storage events. */

import { render, screen, fireEvent, act, waitFor, within } from "@testing-library/react";
import { Provider } from "react-redux";
import { MemoryRouter } from "react-router-dom";
import { configureStore } from "@reduxjs/toolkit";
import rootReducer from "../store/reducers/index.js";
import persistMiddleware from "../store/middleware/persistMiddleware.js";
import Crops from "./Crops.js";
import { AuthProvider } from "../context/AuthContext.js";
import { SESSION_KEY, USERS_KEY } from "../context/authStorage.js";
import { KEYS } from "../services/api/index.js";
import { GETCROPS } from "../store/actions/index.js";
import { startRealtime, stopRealtime } from "../services/realtime.js";
import { CROP_REQUEST, REQUEST } from "../store/utilities.js";
import { SEED_CROPS } from "../services/fake-db/seedData.js";

let store;

function signIn(user = {}) {
  const record = {
    id: "USR-001",
    fullName: "Administrator",
    email: "admin@agricore.com",
    role: "admin",
    displayName: "Administrator",
    ...user,
  };
  localStorage.setItem(SESSION_KEY, JSON.stringify({ user: record }));
  return record;
}

function seedUsers() {
  localStorage.setItem(
    USERS_KEY,
    JSON.stringify([
      {
        id: "USR-001",
        fullName: "Administrator",
        email: "admin@agricore.com",
        passwordHash: "unused",
        role: "admin",
      },
      {
        id: "USR-002",
        fullName: "Regular User",
        email: "user@agricore.com",
        passwordHash: "unused",
        role: "user",
      },
    ])
  );
}

function renderCrops() {
  return render(
    <Provider store={store}>
      <MemoryRouter initialEntries={["/crops"]}>
        <AuthProvider>
          <Crops />
        </AuthProvider>
      </MemoryRouter>
    </Provider>
  );
}

async function loadCrops() {
  await act(async () => {
    await store.dispatch(GETCROPS());
  });
}

function storedCrops() {
  return JSON.parse(localStorage.getItem(KEYS.crops) || "[]");
}

beforeEach(() => {
  localStorage.clear();
  seedUsers();
  signIn(); // admin session (validated against the seeded/preset users)
  store = configureStore({
    reducer: rootReducer,
    middleware: (getDefault) =>
      getDefault({ serializableCheck: false, immutableCheck: false }).concat(persistMiddleware),
  });
  startRealtime(store);
});

afterEach(() => {
  stopRealtime();
});

test("lists every seeded crop with a view action", async () => {
  renderCrops();
  await loadCrops();

  expect(await screen.findByRole("button", { name: "View Wheat" })).toBeInTheDocument();
  expect(screen.getAllByRole("row")).toHaveLength(SEED_CROPS.length + 1); // + header
  expect(screen.getByRole("button", { name: "Edit Wheat" })).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Delete Wheat" })).toBeInTheDocument();
});

test("shows the loading state while the list is being fetched", () => {
  store.dispatch(REQUEST(CROP_REQUEST.GET_CROP_REQUEST));
  renderCrops();
  const status = screen.getByRole("status");
  expect(status).toHaveTextContent(/loading crops/i);
});

test("shows the empty state when nothing matches", async () => {
  renderCrops();
  await loadCrops();
  fireEvent.change(screen.getByLabelText("Search crops"), {
    target: { value: "zzz-no-such-crop" },
  });
  expect(screen.getByText("No crops found")).toBeInTheDocument();
});

test("opens a read-only detail view for a crop", async () => {
  renderCrops();
  await loadCrops();

  fireEvent.click(screen.getByRole("button", { name: "View Wheat" }));
  const dialog = screen.getByRole("dialog", { name: /crop details/i });
  expect(within(dialog).getByText("North Field")).toBeInTheDocument();
  expect(within(dialog).getByText(/health score/i)).toBeInTheDocument();
  expect(within(dialog).getByRole("button", { name: "Edit crop" })).toBeInTheDocument();

  fireEvent.click(within(dialog).getByRole("button", { name: "Close" }));
  expect(screen.queryByRole("dialog", { name: /crop details/i })).toBeNull();
});

test("create validates required fields, then saves a new crop", async () => {
  renderCrops();
  await loadCrops();

  fireEvent.click(screen.getByRole("button", { name: "Add crop" }));
  const form = document.querySelector("form");
  expect(screen.getByPlaceholderText("e.g. Wheat")).toBeInTheDocument();

  /* Empty submit → inline errors, nothing saved. */
  fireEvent.submit(form);
  expect(screen.getByPlaceholderText("e.g. Wheat")).toHaveAttribute("aria-invalid", "true");
  expect(screen.getByPlaceholderText("e.g. North Field")).toHaveAttribute("aria-invalid", "true");
  expect(screen.getAllByText(/required/i).length).toBeGreaterThan(0);
  expect(storedCrops()).toHaveLength(SEED_CROPS.length);

  /* Fix the fields and submit again. */
  fireEvent.change(screen.getByPlaceholderText("e.g. Wheat"), {
    target: { value: "Sunflower" },
  });
  fireEvent.change(screen.getByPlaceholderText("e.g. North Field"), {
    target: { value: "East Plot" },
  });
  fireEvent.change(screen.getByLabelText(/cutting date/i), {
    target: { value: "2026-07-15" },
  });
  fireEvent.change(screen.getByPlaceholderText("e.g. 12000"), {
    target: { value: "2500" },
  });
  fireEvent.submit(document.querySelector("form"));

  expect(await screen.findByText("Sunflower")).toBeInTheDocument();
  const created = storedCrops().find((row) => row.name === "Sunflower");
  expect(created).toBeDefined();
  expect(created.field).toBe("East Plot");
  expect(created.createdBy).toBe("USR-001"); // owned by the signed-in user
});

test("update opens the form pre-filled and saves the changes", async () => {
  renderCrops();
  await loadCrops();

  fireEvent.click(screen.getByRole("button", { name: "Edit Wheat" }));
  const nameInput = screen.getByPlaceholderText("e.g. Wheat");
  expect(nameInput).toHaveValue("Wheat"); // pre-filled
  expect(screen.getByRole("button", { name: "Save changes" })).toBeInTheDocument();

  fireEvent.change(nameInput, { target: { value: "Winter Wheat" } });
  fireEvent.change(screen.getByPlaceholderText("e.g. North Field"), {
    target: { value: "North Field 2" },
  });
  fireEvent.click(screen.getByRole("button", { name: "Save changes" }));

  expect(await screen.findByText("Winter Wheat")).toBeInTheDocument();
  const updated = storedCrops().find((row) => String(row.id) === "1");
  expect(updated.name).toBe("Winter Wheat");
  expect(updated.field).toBe("North Field 2");
  expect(updated.createdBy).toBeUndefined(); // edits never reassign ownership
});

test("delete asks for confirmation and only removes after confirming", async () => {
  renderCrops();
  await loadCrops();

  fireEvent.click(screen.getByRole("button", { name: "Delete Wheat" }));
  const confirm = screen.getByRole("dialog", { name: /delete crop/i });
  expect(within(confirm).getByText(/cannot be undone/i)).toBeInTheDocument();
  /* Cancelling keeps the row. */
  fireEvent.click(within(confirm).getByRole("button", { name: "Cancel" }));
  expect(screen.getByRole("button", { name: "View Wheat" })).toBeInTheDocument();

  fireEvent.click(screen.getByRole("button", { name: "Delete Wheat" }));
  fireEvent.click(screen.getByRole("button", { name: "Delete crop" }));

  await waitFor(() => {
    expect(screen.queryByRole("button", { name: "View Wheat" })).toBeNull();
  });
  expect(storedCrops().some((row) => String(row.id) === "1")).toBe(false);
  expect(storedCrops()).toHaveLength(SEED_CROPS.length - 1);
});

test("changes made in another tab appear without a refresh (real-time)", async () => {
  renderCrops();
  await loadCrops();
  expect(screen.queryByText("Tab B Crop")).toBeNull();

  /* Simulate a second browser tab writing to localStorage… */
  const rows = storedCrops();
  rows.push({
    id: 99,
    name: "Tab B Crop",
    field: "Other Tab",
    category: "Cereal",
    healthScore: 80,
    status: "Healthy",
    cuttingDate: "2026-08-01",
    harvestQty: 1000,
    unit: "kg",
    price: 0.5,
  });
  localStorage.setItem(KEYS.crops, JSON.stringify(rows));
  const event = new Event("storage");
  Object.defineProperty(event, "key", { value: KEYS.crops });
  await act(async () => {
    window.dispatchEvent(event);
  });

  expect(await screen.findByText("Tab B Crop")).toBeInTheDocument();
});

test("a regular user may only edit and delete their own crops", async () => {
  signIn({ id: "USR-002", email: "user@agricore.com", role: "user", fullName: "Regular User" });
  /* One owned crop + one crop belonging to somebody else. */
  localStorage.setItem(
    KEYS.crops,
    JSON.stringify([
      { id: 1, name: "Wheat", field: "North Field", createdBy: "USR-002", cuttingDate: "2026-06-01" },
      { id: 2, name: "Rice", field: "East Field", createdBy: "USR-001", cuttingDate: "2026-06-02" },
    ])
  );

  renderCrops();
  await loadCrops();

  /* Own record → full actions. */
  expect(await screen.findByRole("button", { name: "Edit Wheat" })).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Delete Wheat" })).toBeInTheDocument();
  /* Somebody else's record → read only. */
  expect(screen.getByRole("button", { name: "View Rice" })).toBeInTheDocument();
  expect(screen.queryByRole("button", { name: "Edit Rice" })).toBeNull();
  expect(screen.queryByRole("button", { name: "Delete Rice" })).toBeNull();
});
