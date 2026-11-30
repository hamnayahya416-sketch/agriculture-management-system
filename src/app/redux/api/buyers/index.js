import { KEYS, ok, bad, readList, writeList } from "../index.js";
import { backendEnabled, http, absoluteUrl } from "../http.js";
import { SEED_BUYERS } from "../../../../fake-db/seedData.js";
import { nextPrefixedId } from "../../../utils/id.js";
import { digitsOf } from "../../../utils/validators.js";

const read = () => readList(KEYS.buyers, SEED_BUYERS);

function cnicTaken(list, cnic, ignoreId) {
  return list.some(
    (entry) => digitsOf(entry.cnic) === cnic && String(entry.id) !== String(ignoreId || "")
  );
}


/* ---- backend helpers: server stores /images/..., the UI wants full URLs */
function fromServer(row) {
  if (!row) return row;
  return { ...row, imageBase64: row.imageBase64 ? absoluteUrl(row.imageBase64) : null };
}

function dataUrlToFile(dataUrl) {
  if (!dataUrl || typeof dataUrl !== "string" || !dataUrl.startsWith("data:")) return null;
  const comma = dataUrl.indexOf(",");
  if (comma === -1) return null;
  const mime = (dataUrl.slice(0, comma).match(/data:([^;]+)/) || [])[1] || "image/jpeg";
  const bin = atob(dataUrl.slice(comma + 1));
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i += 1) bytes[i] = bin.charCodeAt(i);
  const ext = mime.includes("png") ? "png" : "jpg";
  return new File([bytes], "buyer-" + Date.now() + "." + ext, { type: mime });
}

function toFormData(payload) {
  const fd = new FormData();
  Object.keys(payload).forEach((key) => {
    const value = payload[key];
    if (value === undefined || value === null) return;
    fd.append(key, String(value));
  });
  return fd;
}

/* Photo only travels when the form still holds a freshly picked data: URL;
   an already stored http(s) URL keeps the previous file on the server. */
function saveOnServer(input) {
  const cnic = digitsOf(input && input.cnic);
  if (cnic.length !== 13) return bad("CNIC must be exactly 13 digits.");
  const { imageBase64, ...rest } = input;
  const fd = toFormData({ ...rest, cnic });
  const file = dataUrlToFile(imageBase64);
  if (file) fd.append("photo", file);
  return http.postForm("/buyers", fd).then((res) =>
    res.data.succeeded ? { ...res, data: { ...res.data, data: fromServer(res.data.data) } } : res
  );
}

function updateOnServer(id, changes) {
  const { imageBase64, ...rest } = changes;
  const fd = toFormData(rest);
  const file = dataUrlToFile(imageBase64);
  if (file) fd.append("photo", file);
  return http.putForm("/buyers/" + id, fd).then((res) =>
    res.data.succeeded ? { ...res, data: { ...res.data, data: fromServer(res.data.data) } } : res
  );
}

export function getAll() {
  if (backendEnabled()) {
    return http.get("/buyers").then((res) =>
      res.data.succeeded
        ? { ...res, data: { ...res.data, data: (res.data.data || []).map(fromServer) } }
        : res
    );
  }
  return ok(read(), "Buyers loaded.");
}

/* Duplicate CNIC check happens here, before anything is stored. */
export function save(input) {
  if (backendEnabled()) return saveOnServer(input);
  const list = read();
  const cnic = digitsOf(input && input.cnic);
  if (cnic.length !== 13) return bad("CNIC must be exactly 13 digits.");
  if (cnicTaken(list, cnic)) return bad("A buyer with this CNIC already exists.");
  const buyer = { ...input, cnic };
  if (!buyer.id) buyer.id = nextPrefixedId(list, "BYR");
  list.unshift(buyer);
  if (!writeList(KEYS.buyers, list)) {
    return bad("Storage is full — buyer was not saved.");
  }
  return ok(buyer, "Buyer saved.");
}

export function update(id, changes) {
  if (backendEnabled()) return updateOnServer(id, changes);
  const list = read();
  const index = list.findIndex((entry) => String(entry.id) === String(id));
  if (index === -1) return bad("Buyer not found.");
  const merged = { ...list[index], ...changes, id: list[index].id };
  if (merged.cnic !== undefined) {
    const cnic = digitsOf(merged.cnic);
    if (cnic.length !== 13) return bad("CNIC must be exactly 13 digits.");
    if (cnicTaken(list, cnic, id)) return bad("A buyer with this CNIC already exists.");
    merged.cnic = cnic;
  }
  list[index] = merged;
  if (!writeList(KEYS.buyers, list)) {
    return bad("Storage is full — buyer was not saved.");
  }
  return ok(merged, "Buyer updated.");
}

export function remove(id) {
  if (backendEnabled()) return http.del(`/buyers/${id}`);
  const list = read();
  const next = list.filter((entry) => String(entry.id) !== String(id));
  if (next.length === list.length) return bad("Buyer not found.");
  if (!writeList(KEYS.buyers, next)) {
    return bad("Storage is full — buyer was not removed.");
  }
  return ok(id, "Buyer removed.");
}

const apiDefault = { getAll, save, update, remove };
export default apiDefault;
