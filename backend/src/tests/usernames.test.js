/* Unit tests for the username auto-derivation used by self-registration.
   Run: npm test  (node --test, no database required) */

const test = require("node:test");
const assert = require("node:assert/strict");
const { deriveUsername, sanitizeLocalPart } = require("../utils/usernames.js");

test("derives a username from the email local part", () => {
  assert.equal(deriveUsername("farmer@example.com", new Set()), "farmer");
});

test("lowercases and strips characters that are not allowed", () => {
  assert.equal(deriveUsername("Farm.Raza+42@Example.com", []), "farm.raza42");
});

test("falls back to 'user' when nothing usable is left", () => {
  assert.equal(deriveUsername("@example.com", []), "user");
  assert.equal(deriveUsername("", []), "user");
  assert.equal(deriveUsername("!!!@@@", []), "user");
});

test("appends a counter when the name is already taken", () => {
  assert.equal(deriveUsername("farmer@example.com", new Set(["farmer"])), "farmer2");
  assert.equal(
    deriveUsername("farmer@example.com", new Set(["farmer", "farmer2", "farmer3"])),
    "farmer4"
  );
});

test("accepts a plain array as the taken list", () => {
  assert.equal(deriveUsername("farmer@example.com", ["farmer"]), "farmer2");
});

test("does not collide case-insensitively stored names", () => {
  assert.equal(deriveUsername("FARMER@example.com", ["farmer"]), "farmer2");
});

test("caps very long local parts", () => {
  const long = `${"a".repeat(80)}@example.com`;
  assert.equal(sanitizeLocalPart(long).length, 30);
});
