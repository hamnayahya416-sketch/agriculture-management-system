/* Unit tests for the Module 1 ownership rules (server-side checks).
   Run: npm test  (node --test, no database required) */

const test = require("node:test");
const assert = require("node:assert/strict");
const { isOwnerOrAdmin, canModifyRow } = require("../utils/ownership.js");

const owner = { id: "user-1", role: "manager" };
const stranger = { id: "user-2", role: "manager" };
const admin = { id: "admin-1", role: "Admin" }; // API capitalises roles

test("the owner may modify their own record", () => {
  assert.equal(isOwnerOrAdmin("user-1", owner), true);
});

test("another signed-in user may not modify someone else's record", () => {
  assert.equal(isOwnerOrAdmin("user-1", stranger), false);
});

test("admins may modify any record (role check is case-insensitive)", () => {
  assert.equal(isOwnerOrAdmin("user-1", admin), true);
  assert.equal(isOwnerOrAdmin(null, admin), true);
  assert.equal(isOwnerOrAdmin(undefined, { id: "x", role: "admin" }), true);
});

test("records without an owner are admin-only", () => {
  assert.equal(isOwnerOrAdmin(null, owner), false);
  assert.equal(isOwnerOrAdmin(undefined, owner), false);
  assert.equal(isOwnerOrAdmin("", owner), false);
});

test("signed-out requests are always rejected", () => {
  assert.equal(isOwnerOrAdmin("user-1", null), false);
  assert.equal(isOwnerOrAdmin("user-1", undefined), false);
});

test("owner ids compare as strings (UUID vs string, int vs string)", () => {
  assert.equal(isOwnerOrAdmin(7, { id: "7", role: "manager" }), true);
  assert.equal(isOwnerOrAdmin("7", { id: 7, role: "manager" }), true);
});

test("canModifyRow reads createdBy off the row and user off the request", () => {
  const row = { id: 3, createdBy: "user-1" };
  assert.equal(canModifyRow(row, { user: owner }), true);
  assert.equal(canModifyRow(row, { user: stranger }), false);
  assert.equal(canModifyRow(row, { user: admin }), true);
  assert.equal(canModifyRow(row, {}), false);
  assert.equal(canModifyRow(null, { user: owner }), false);
});
