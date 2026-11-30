import { KEYS, ok, bad, readList, writeList } from "../index.js";
import { backendEnabled, http } from "../http.js";
import { SEED_MAINTENANCE } from "../../../../fake-db/seedData.js";
import { nextPrefixedId } from "../../../utils/id.js";

const read = () => readList(KEYS.maintenance, SEED_MAINTENANCE);

export function getAll() {
  if (backendEnabled()) return http.get("/maintenance");
  return ok(read(), "Services loaded.");
}

export function save(input) {
  if (backendEnabled()) return http.post("/maintenance", input);
  const list = read();
  const item = { ...input };
  if (!item.id) item.id = nextPrefixedId(list, "SVC");
  list.push(item);
  if (!writeList(KEYS.maintenance, list)) {
    return bad("Storage is full — service was not saved.");
  }
  return ok(item, "Service saved.");
}

export function update(id, changes) {
  if (backendEnabled()) return http.put(`/maintenance/${id}`, changes);
  const list = read();
  const index = list.findIndex((entry) => String(entry.id) === String(id));
  if (index === -1) return bad("Service not found.");
  list[index] = { ...list[index], ...changes, id: list[index].id };
  if (!writeList(KEYS.maintenance, list)) {
    return bad("Storage is full — service was not saved.");
  }
  return ok(list[index], "Service updated.");
}

export function remove(id) {
  if (backendEnabled()) return http.del(`/maintenance/${id}`);
  const list = read();
  const next = list.filter((entry) => String(entry.id) !== String(id));
  if (next.length === list.length) return bad("Service not found.");
  if (!writeList(KEYS.maintenance, next)) {
    return bad("Storage is full — service was not removed.");
  }
  return ok(id, "Service removed.");
}

const apiDefault = { getAll, save, update, remove };
export default apiDefault;
