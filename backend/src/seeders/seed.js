/* Repeatable database seed — creates the tables (when missing), the two
   development accounts and sample crops / workers / equipment.
   Usage:  npm run seed

   DEVELOPMENT CREDENTIALS (change them before any real deployment!):
     admin    / Admin@123      (role: admin)
     manager  / Manager@123    (role: manager) */

require("dotenv").config();

const bcrypt = require("bcryptjs");
const {
  sequelize,
  User,
  Crop,
  Worker,
  Equipment,
} = require("../models/index.js");
const { start: connectDB } = require("../config/db.js");

/* ------------------------------------------------------------- helpers */
function dayOffset(days) {
  const d = new Date();
  d.setHours(12, 0, 0, 0);
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

function monthOffset(months, day) {
  const d = new Date();
  d.setHours(12, 0, 0, 0);
  d.setDate(1);
  d.setMonth(d.getMonth() + months);
  const lastDay = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
  d.setDate(Math.min(Math.max(1, day), lastDay));
  return d.toISOString().slice(0, 10);
}

/* --------------------------------------------------------------- users */
const DEVELOPMENT_ACCOUNTS = [
  {
    fullName: "Admin User",
    username: "admin",
    email: "admin@agricore.local",
    password: "Admin@123",
    role: "admin",
  },
  {
    fullName: "Farm Manager",
    username: "manager",
    email: "manager@agricore.local",
    password: "Manager@123",
    role: "manager",
  },
];

async function seedUsers() {
  const summary = [];
  for (const account of DEVELOPMENT_ACCOUNTS) {
    const existing = await User.findOne({ where: { username: account.username } });
    if (existing) {
      summary.push(`${account.username} (already exists)`);
      continue;
    }
    await User.create({ ...account, password: await bcrypt.hash(account.password, 10) });
    summary.push(`${account.username} / ${account.password}`);
  }
  return summary;
}

/* --------------------------------------------------------------- crops */
const SAMPLE_CROPS = [
  { name: "Wheat", field: "North Field", category: "Cereal", plantingDate: monthOffset(-5, 10), cuttingDate: dayOffset(6), healthScore: 92, status: "Healthy", expectedQty: 120, harvestQty: 18400, unit: "kg", price: 0.45, produced: 112 },
  { name: "Rice", field: "East Field", category: "Cereal", plantingDate: monthOffset(-4, 5), cuttingDate: dayOffset(2), healthScore: 64, status: "Needs Attention", expectedQty: 105, harvestQty: 14200, unit: "kg", price: 0.65, produced: 78 },
  { name: "Maize", field: "South Field", category: "Cereal", plantingDate: monthOffset(-3, 20), cuttingDate: dayOffset(-2), healthScore: 88, status: "Healthy", expectedQty: 70, harvestQty: 9800, unit: "kg", price: 0.38, produced: 64 },
  { name: "Cotton", field: "West Field", category: "Fiber", plantingDate: monthOffset(-6, 1), cuttingDate: dayOffset(1), healthScore: 45, status: "Critical", expectedQty: 48, harvestQty: 6400, unit: "kg", price: 1.1, produced: 41 },
  { name: "Tomato", field: "Greenhouse", category: "Vegetable", plantingDate: monthOffset(-2, 12), cuttingDate: dayOffset(12), healthScore: 71, status: "Needs Attention", expectedQty: 32, harvestQty: 3200, unit: "kg", price: 0.9, produced: 26 },
  { name: "Potato", field: "North Field", category: "Vegetable", plantingDate: monthOffset(-3, 2), cuttingDate: dayOffset(20), healthScore: 95, status: "Healthy", expectedQty: 40, harvestQty: 7600, unit: "kg", price: 0.55, produced: 37 },
];

/* ------------------------------------------------------------- workers */
const SAMPLE_WORKERS = [
  { fullName: "Rafiq Ahmed", cnic: "3520112345671", phone: "+92 300 1234567", role: "Field Supervisor", dailyWage: 1800, joinDate: monthOffset(-16, 1), status: "Active", notes: "Irrigation + spraying" },
  { fullName: "Nasreen Bibi", cnic: "3520223456782", phone: "+92 321 7654321", role: "Harvest Crew", dailyWage: 1200, joinDate: monthOffset(-9, 5), status: "Active", notes: "" },
  { fullName: "Imran Ali", cnic: "3520334567893", phone: "+92 333 1122334", role: "Tractor Operator", dailyWage: 2200, joinDate: monthOffset(-24, 12), status: "Active", notes: "Licensed driver" },
  { fullName: "Sadia Hussain", cnic: "3520445678904", phone: "+92 345 5566778", role: "Greenhouse Crew", dailyWage: 1300, joinDate: monthOffset(-5, 20), status: "Active", notes: "" },
  { fullName: "Mehar Zaman", cnic: "3520556789015", phone: "+92 301 9988776", role: "Watchman", dailyWage: 1000, joinDate: monthOffset(-30, 2), status: "Active", notes: "Night shift" },
  { fullName: "Bilal Shaikh", cnic: "3520667890126", phone: "+92 322 4455661", role: "Harvest Crew", dailyWage: 1200, joinDate: monthOffset(-12, 8), status: "Inactive", notes: "On leave" },
];

/* ----------------------------------------------------------- equipment */
const SAMPLE_EQUIPMENT = [
  { name: "Massey Ferguson 385", type: "Tractor", purchaseDate: monthOffset(-36, 1), status: "Operational", lastServiceDate: dayOffset(-45), serviceIntervalDays: 60, notes: "Primary tillage" },
  { name: "New Holland CR8.90", type: "Harvester", purchaseDate: monthOffset(-24, 10), status: "Operational", lastServiceDate: dayOffset(-75), serviceIntervalDays: 90, notes: "Wheat season" },
  { name: "DripLine Turbo Pump", type: "Water Pump", purchaseDate: monthOffset(-18, 3), status: "Under Repair", lastServiceDate: dayOffset(-120), serviceIntervalDays: 60, notes: "Seal leak at North Field" },
  { name: "Seed Drill JD 1590", type: "Implement", purchaseDate: monthOffset(-20, 15), status: "Operational", lastServiceDate: dayOffset(-25), serviceIntervalDays: 60, notes: "" },
  { name: "Knapsack Sprayer Pro", type: "Sprayer", purchaseDate: monthOffset(-8, 6), status: "Idle", lastServiceDate: dayOffset(-150), serviceIntervalDays: 120, notes: "Back-up unit" },
];

/* ----------------------------------------------------------------- run */
async function seed() {
  try {
    await connectDB();

    /* Creates the tables on the first run (never drops data). */
    await sequelize.sync();

    const accounts = await seedUsers();
    const admin = await User.findOne({ where: { username: "admin" } });

    const cropCount = await Crop.count();
    if (cropCount === 0) {
      await Crop.bulkCreate(
        SAMPLE_CROPS.map((crop) => ({ ...crop, createdBy: admin ? admin.id : null }))
      );
    }

    const workerCount = await Worker.count();
    if (workerCount === 0) await Worker.bulkCreate(SAMPLE_WORKERS);

    const equipmentCount = await Equipment.count();
    if (equipmentCount === 0) await Equipment.bulkCreate(SAMPLE_EQUIPMENT);

    console.log("Seed finished.");
    console.log(`  users     : ${accounts.join(", ")}`);
    console.log(`  crops     : ${await Crop.count()}`);
    console.log(`  workers   : ${await Worker.count()}`);
    console.log(`  equipment : ${await Equipment.count()}`);
    console.log(
      "\nThese are DEVELOPMENT credentials — change them before using the app for real."
    );
    await sequelize.close();
    process.exit(0);
  } catch (err) {
    console.error("Seed failed:", err.message);
    process.exit(1);
  }
}

seed();
