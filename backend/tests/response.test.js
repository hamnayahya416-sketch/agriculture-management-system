/* Contract tests for the API envelope the Redux thunks expect:
   { succeeded, message, data }.  Run: npm test  (no database needed) */

const test = require("node:test");
const assert = require("node:assert/strict");
const { sendOk, sendFail, asyncHandler } = require("../utils/response.js");

function mockRes() {
  const res = {
    statusCode: null,
    body: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(payload) {
      this.body = payload;
      return this;
    },
  };
  return res;
}

test("sendOk answers with succeeded: true and the payload", () => {
  const res = mockRes();
  sendOk(res, "Crop created.", { id: 1 }, 201);
  assert.equal(res.statusCode, 201);
  assert.deepEqual(res.body, { succeeded: true, message: "Crop created.", data: { id: 1 } });
});

test("sendFail answers with succeeded: false and data: null", () => {
  const res = mockRes();
  sendFail(res, 403, "Not allowed.");
  assert.equal(res.statusCode, 403);
  assert.deepEqual(res.body, { succeeded: false, message: "Not allowed.", data: null });
});

test("asyncHandler forwards rejections to the error middleware", async () => {
  const boom = async () => {
    throw new Error("db down");
  };
  let forwarded = null;
  await new Promise((resolve) => {
    asyncHandler(boom)({}, mockRes(), (err) => {
      forwarded = err;
      resolve();
    });
  });
  assert.equal(forwarded.message, "db down");
});
