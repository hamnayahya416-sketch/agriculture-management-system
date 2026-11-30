/* Every API answer uses the same envelope:
   success → { succeeded: true,  message, data }
   failure → { succeeded: false, message, data: null }
   The React frontend already expects exactly this shape. */

function sendOk(res, message = "Operation successful", data = null, status = 200) {
  return res.status(status).json({ succeeded: true, message, data });
}

function sendFail(res, status = 400, message = "Operation failed.", data = null) {
  return res.status(status).json({ succeeded: false, message, data });
}

/* Wraps an async route so errors go straight to the error middleware. */
function asyncHandler(fn) {
  return function wrapped(req, res, next) {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}

module.exports = { sendOk, sendFail, asyncHandler };
