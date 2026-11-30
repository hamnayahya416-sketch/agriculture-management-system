/* Crops reducer tests — loading flags and list updates for the four
   CRUD operations (the flags drive the loading/empty/error UI). */

import cropsReducer from "./crops/index.js";
import { CROP_REQUEST, REQUEST, SUCCESS, FAILURE } from "../utilities.js";

const initial = cropsReducer(undefined, { type: "@@INIT" });

test("starts with an empty list and no loading flags", () => {
  expect(initial.crops).toEqual([]);
  expect(initial.cropsLoading).toBe(false);
  expect(initial.addLoading).toBe(false);
  expect(initial.updateLoading).toBe(false);
  expect(initial.removeLoading).toBe(false);
  expect(initial.cropsError).toBeNull();
});

test("GET request sets the loading flag, success fills the list", () => {
  const loading = cropsReducer(initial, REQUEST(CROP_REQUEST.GET_CROP_REQUEST));
  expect(loading.cropsLoading).toBe(true);

  const list = [{ id: 1, name: "Wheat" }];
  const done = cropsReducer(loading, SUCCESS(CROP_REQUEST.GET_CROP_SUCCESS, list));
  expect(done.cropsLoading).toBe(false);
  expect(done.cropsSuccess).toBe(true);
  expect(done.crops).toEqual(list);
});

test("ADD success appends the new crop", () => {
  const withList = cropsReducer(initial, SUCCESS(CROP_REQUEST.GET_CROP_SUCCESS, [{ id: 1 }]));
  const added = cropsReducer(
    withList,
    SUCCESS(CROP_REQUEST.ADD_CROP_SUCCESS, { id: 2, name: "Rice" })
  );
  expect(added.crops).toHaveLength(2);
  expect(added.crops[1].name).toBe("Rice");
});

test("UPDATE success merges the changes into the matching row", () => {
  const withList = cropsReducer(
    initial,
    SUCCESS(CROP_REQUEST.GET_CROP_SUCCESS, [
      { id: 1, name: "Wheat", field: "North" },
      { id: 2, name: "Rice", field: "East" },
    ])
  );
  const updated = cropsReducer(
    withList,
    SUCCESS(CROP_REQUEST.UPDATE_CROP_SUCCESS, { id: 1, name: "Winter Wheat" })
  );
  expect(updated.crops[0].name).toBe("Winter Wheat");
  expect(updated.crops[0].field).toBe("North"); // untouched fields kept
  expect(updated.crops[1].name).toBe("Rice"); // other rows untouched
});

test("REMOVE success filters the row out by id", () => {
  const withList = cropsReducer(
    initial,
    SUCCESS(CROP_REQUEST.GET_CROP_SUCCESS, [{ id: 1 }, { id: 2 }])
  );
  const removed = cropsReducer(withList, SUCCESS(CROP_REQUEST.REMOVE_CROP_SUCCESS, 1));
  expect(removed.crops).toEqual([{ id: 2 }]);
});

test("FAILURE stores the message and clears the loading flag", () => {
  const loading = cropsReducer(initial, REQUEST(CROP_REQUEST.GET_CROP_REQUEST));
  const failed = cropsReducer(
    loading,
    FAILURE(CROP_REQUEST.GET_CROP_FAILURE, "Could not reach the server.")
  );
  expect(failed.cropsLoading).toBe(false);
  expect(failed.cropsFailure).toBe(true);
  expect(failed.cropsError).toBe("Could not reach the server.");
});
