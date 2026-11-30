/* All database relationships from the U Devs guide:
   User 1—N Crop, Crop 1—N Order/Buyer/Task/Expense,
   Worker 1—N Attendance, Equipment 1—N Maintenance.
   Deleting a parent never silently destroys financial history:
   crop references are RESTRICT, attendance follows its worker (CASCADE),
   expenses/tasks keep going with SET NULL. */

module.exports = function applyAssociations(models) {
  const {
    User,
    Crop,
    Order,
    Buyer,
    Task,
    Expense,
    Inventory,
    InventoryUsage,
    Worker,
    Attendance,
    Equipment,
    Maintenance,
  } = models;

  /* User ↔ Crop */
  User.hasMany(Crop, { foreignKey: "createdBy", as: "crops", onDelete: "SET NULL", onUpdate: "CASCADE" });
  Crop.belongsTo(User, { foreignKey: "createdBy", as: "owner" });

  /* Crop ↔ Order */
  Crop.hasMany(Order, { foreignKey: "cropId", as: "orders", onDelete: "RESTRICT", onUpdate: "CASCADE" });
  Order.belongsTo(Crop, { foreignKey: "cropId", as: "crop" });

  /* Crop ↔ Buyer */
  Crop.hasMany(Buyer, { foreignKey: "cropId", as: "buyers", onDelete: "RESTRICT", onUpdate: "CASCADE" });
  Buyer.belongsTo(Crop, { foreignKey: "cropId", as: "crop" });

  /* Crop ↔ Task */
  Crop.hasMany(Task, { foreignKey: "cropId", as: "tasks", onDelete: "SET NULL", onUpdate: "CASCADE" });
  Task.belongsTo(Crop, { foreignKey: "cropId", as: "crop" });

  /* Crop ↔ Expense */
  Crop.hasMany(Expense, { foreignKey: "cropId", as: "expenses", onDelete: "SET NULL", onUpdate: "CASCADE" });
  Expense.belongsTo(Crop, { foreignKey: "cropId", as: "crop" });

  /* Inventory ↔ usage */
  Inventory.hasMany(InventoryUsage, { foreignKey: "itemId", as: "usageHistory", onDelete: "RESTRICT", onUpdate: "CASCADE" });
  InventoryUsage.belongsTo(Inventory, { foreignKey: "itemId", as: "item" });

  /* Worker ↔ Attendance */
  Worker.hasMany(Attendance, { foreignKey: "workerId", as: "attendance", onDelete: "CASCADE", onUpdate: "CASCADE" });
  Attendance.belongsTo(Worker, { foreignKey: "workerId", as: "worker" });

  /* Equipment ↔ Maintenance */
  Equipment.hasMany(Maintenance, { foreignKey: "equipmentId", as: "services", onDelete: "RESTRICT", onUpdate: "CASCADE" });
  Maintenance.belongsTo(Equipment, { foreignKey: "equipmentId", as: "equipment" });
};
