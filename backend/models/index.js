/* Loads every model, applies the associations and exports them. */

const { sequelize } = require("../config/db");
const { DataTypes } = require("sequelize");

const models = {
  User: require("./userModel")(sequelize, DataTypes),
  Crop: require("./cropModel")(sequelize, DataTypes),
  Order: require("./orderModel")(sequelize, DataTypes),
  Buyer: require("./buyerModel")(sequelize, DataTypes),
  Task: require("./taskModel")(sequelize, DataTypes),
  Expense: require("./expenseModel")(sequelize, DataTypes),
  Inventory: require("./inventoryModel")(sequelize, DataTypes),
  InventoryUsage: require("./inventoryUsageModel")(sequelize, DataTypes),
  Worker: require("./workerModel")(sequelize, DataTypes),
  Attendance: require("./attendanceModel")(sequelize, DataTypes),
  Equipment: require("./equipmentModel")(sequelize, DataTypes),
  Maintenance: require("./maintenanceModel")(sequelize, DataTypes),
  Activity: require("./activityModel")(sequelize, DataTypes),
};

require("./associations")(models);

module.exports = { ...models, sequelize };
