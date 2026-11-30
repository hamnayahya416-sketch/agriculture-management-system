/* INVENTORY — farm inputs. `usageHistory` is kept in its own table
   (see inventoryUsageModel) so the existing usage feature keeps working. */
module.exports = (sequelize, DataTypes) => {
  const Inventory = sequelize.define(
    "Inventory",
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      item: {
        type: DataTypes.STRING(120),
        allowNull: false,
        validate: { notEmpty: true },
      },
      type: {
        type: DataTypes.STRING(30),
        allowNull: false,
        validate: { isIn: [["Fertilizer", "Pesticide", "Seed"]] },
      },
      qty: {
        type: DataTypes.DOUBLE,
        allowNull: false,
        defaultValue: 0,
        validate: { min: 0 },
      },
      minQty: {
        type: DataTypes.DOUBLE,
        allowNull: false,
        defaultValue: 0,
        validate: { min: 0 },
      },
      unit: {
        type: DataTypes.STRING(20),
        allowNull: false,
        defaultValue: "kg",
      },
      supplier: { type: DataTypes.STRING(120), allowNull: true },
    },
    { tableName: "inventory" }
  );
  return Inventory;
};
