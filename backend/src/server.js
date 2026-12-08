/* Server entry point — loads the environment, connects PostgreSQL,
   creates the HTTP server, attaches Socket.IO and starts listening.

   Usage:  npm start        (node src/server.js)
           npm run dev      (nodemon src/server.js) */

require("dotenv").config();

const http = require("http");

const app = require("./app.js");
const { start: startDB } = require("./config/db.js");
const { origins } = require("./config/cors.js");
const { initRealtime } = require("./realtime.js");

const PORT = process.env.PORT || 5000;

async function start() {
  try {
    await startDB(); // authenticate() + sync — exits with a clear message on failure
  } catch (err) {
    console.error("Could not start the backend:", err.message);
    console.error(
      "Check backend/.env (DB_NAME, DB_USER, DB_PASSWORD, DB_HOST, DB_PORT) and make sure PostgreSQL is running.\n" +
        "Then run:  npm run test:db   and   npm run seed"
    );
    process.exit(1);
  }

  /* Socket.IO shares the HTTP server (Module 1 live updates). */
  const server = http.createServer(app);
  initRealtime(server, origins);

  server.listen(PORT, () => {
    console.log(`AgriCore API listening on http://localhost:${PORT}`);
    console.log(`Health check: http://localhost:${PORT}/api/health`);
    console.log(`Realtime: Socket.IO attached (crops:changed broadcasts).`);
  });
}

if (require.main === module) {
  start();
}

module.exports = { start };
