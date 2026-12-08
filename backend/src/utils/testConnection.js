/* Verifies the PostgreSQL connection and prints the server version.
   Usage:  npm run test:db  */

require("dotenv").config();

const { sequelize } = require("../config/db.js");

async function testConnection() {
  try {
    await sequelize.authenticate();
    const [rows] = await sequelize.query("SELECT version();");
    const version = rows && rows[0] ? rows[0].version : "unknown";
    console.log("✓ PostgreSQL connection successful.");
    console.log(`  ${version.trim()}`);
    const [extensions] = await sequelize.query(
      "SELECT current_database() AS db, current_user AS usr;"
    );
    if (extensions && extensions[0]) {
      console.log(`  database: ${extensions[0].db}   user: ${extensions[0].usr}`);
    }
    await sequelize.close();
    process.exit(0);
  } catch (err) {
    console.error("✗ Could not connect to PostgreSQL.");
    console.error(`  ${err.message}`);
    console.error(
      "  Check DB_NAME, DB_USER, DB_PASSWORD, DB_HOST and DB_PORT in backend/.env"
    );
    process.exit(1);
  }
}

testConnection();
