/* Socket.IO realtime for Module 1 (crops).
   Every connected client receives `crops:changed` after a successful
   create / update / delete, so all open tabs update without a refresh. */

const { Server } = require("socket.io");
const { verifyToken } = require("./utils/generateToken.js");

let io = null;

/* Attaches Socket.IO to the HTTP server. Connections must carry the same
   JWT the REST API accepts: io(url, { auth: { token } }). */
function initRealtime(httpServer, origins) {
  io = new Server(httpServer, {
    cors: { origin: origins, credentials: false },
  });

  io.use((socket, next) => {
    const token = socket.handshake.auth && socket.handshake.auth.token;
    if (!token) return next(new Error("Authentication required."));
    try {
      socket.user = verifyToken(token);
      return next();
    } catch (err) {
      return next(new Error("Invalid or expired token."));
    }
  });

  io.on("connection", (socket) => {
    socket.on("disconnect", () => {});
  });

  return io;
}

/* Broadcast a crop change to every signed-in client. Safe to call even
   when the server runs without realtime (no-op). */
function notifyCropsChanged(payload) {
  if (!io) return;
  io.emit("crops:changed", payload || {});
}

function getIO() {
  return io;
}

module.exports = { initRealtime, notifyCropsChanged, getIO };
