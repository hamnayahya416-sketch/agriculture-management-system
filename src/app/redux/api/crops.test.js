/* Crops api tests — localStorage (demo) mode: create, read, update,
   delete, not-found errors and the storage-full failure path. */

import * as cropsApi from "./crops/index.js";
import { KEYS } from "./index.js";
import { SEED_CROPS } from "../../../fake-db/seedData.js";

function stored() {
  return JSON.parse(localStorage.getItem(KEYS.crops));
}

beforeEach(() => {
  localStorage.clear();
  jest.restoreAllMocks();
});

test("getAll returns the seeded crops when storage is empty", async () => {
  const res = await cropsApi.getAll();
  expect(res.data.succeeded).toBe(true);
  expect(res.data.data).toHaveLength(SEED_CROPS.length);
  expect(res.data.data[0].name).toBe("Wheat");
});

test("save creates a crop with a generated id and persists it", async () => {
  const res = await cropsApi.save({
    name: "Barley",
    field: "North Field",
    category: "Cereal",
    healthScore: 90,
    status: "Healthy",
    cuttingDate: "2026-06-01",
    harvestQty: 4000,
    unit: "kg",
    price: 0.4,
    createdBy: "USR-002",
  });
  expect(res.data.succeeded).toBe(true);
  expect(res.data.data.id).toBeDefined();
  const rows = stored();
  expect(rows).toHaveLength(SEED_CROPS.length + 1);
  const created = rows.find((row) => row.name === "Barley");
  expect(created.createdBy).toBe("USR-002");
});

test("update changes an existing crop and keeps its id", async () => {
  const res = await cropsApi.update(1, { name: "Winter Wheat", healthScore: 99 });
  expect(res.data.succeeded).toBe(true);
  expect(res.data.data.name).toBe("Winter Wheat");
  const row = stored().find((entry) => String(entry.id) === "1");
  expect(row.name).toBe("Winter Wheat");
  expect(row.healthScore).toBe(99);
  /* untouched fields survive the merge */
  expect(row.field).toBe("North Field");
});

test("update reports a failure for an unknown id", async () => {
  const res = await cropsApi.update(9999, { name: "Ghost" });
  expect(res.data.succeeded).toBe(false);
  expect(res.data.message).toMatch(/not found/i);
});

test("remove deletes a crop and reports a failure for an unknown id", async () => {
  const ok = await cropsApi.remove(2);
  expect(ok.data.succeeded).toBe(true);
  expect(stored().some((row) => String(row.id) === "2")).toBe(false);

  const missing = await cropsApi.remove(9999);
  expect(missing.data.succeeded).toBe(false);
  expect(missing.data.message).toMatch(/not found/i);
});

test("a full localStorage quota fails gracefully instead of throwing", async () => {
  jest.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
    throw new Error("QuotaExceededError");
  });
  const res = await cropsApi.save({ name: "Lost Crop", field: "Nowhere" });
  expect(res.data.succeeded).toBe(false);
  expect(res.data.message).toMatch(/storage is full/i);
});
