/* INVENTORY USAGE — extra table (adaptation of the guide) so the
   existing "use stock" feature stays in PostgreSQL. */
module.exports = (sequelize, DataTypes) => {
  const InventoryUsage = sequelize.define(
    "InventoryUsage",
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      itemId: {
        type: DataTypes.UUID,
        allowNull: false,
        references: { model: "inventory", key: "id" },
        onUpdate: "CASCADE",
        onDelete: "RESTRICT",
      },
      itemName: { type: DataTypes.STRING(120), allowNull: true },
      qty: {
        type: DataTypes.DOUBLE,
        allowNull: false,
        validate: { min: 0.01 },
      },
      unit: { type: DataTypes.STRING(20), allowNull: true },
      date: {
        type: DataTypes.DATEONLY,
        allowNull: false,
        validate: { notEmpty: true },
      },
      note: { type: DataTypes.TEXT, allowNull: true },
    },
    { tableName: "inventory_usage" }
  );
  return InventoryUsage;
};
