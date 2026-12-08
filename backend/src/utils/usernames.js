/* Username auto-derivation for self-registration.
   The React sign-up form collects name + email + password only, so the
   API derives a unique username from the email local part.
   Pure function — `taken` is any Set/array of existing usernames. */

function toTakenSet(taken) {
  if (taken instanceof Set) return taken;
  return new Set(Array.isArray(taken) ? taken : []);
}

function sanitizeLocalPart(email) {
  const local = String(email || "").split("@")[0];
  const cleaned = local
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9._-]/g, "")
    .slice(0, 30);
  return cleaned || "user";
}

/* "farm.raza+42@example.com" + taken {farm.raza42} → "farm.raza422" etc. */
function deriveUsername(email, taken) {
  const set = toTakenSet(taken);
  const base = sanitizeLocalPart(email);
  if (!set.has(base)) return base;
  let counter = 2;
  while (set.has(`${base}${counter}`)) counter += 1;
  return `${base}${counter}`;
}

module.exports = { deriveUsername, sanitizeLocalPart };
