/* EQUIPMENT — machines on the farm.
   "Operational" is accepted alongside the guide's "Active" because the
   existing React app already uses it. */
module.exports = (sequelize, DataTypes) => {
  const Equipment = sequelize.define(
    "Equipment",
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      name: {
        type: DataTypes.STRING(120),
        allowNull: false,
        validate: { notEmpty: true },
      },
      type: {
        type: DataTypes.STRING(60),
        allowNull: false,
        validate: { notEmpty: true },
      },
      purchaseDate: {
        type: DataTypes.DATEONLY,
        allowNull: true,
      },
      status: {
        type: DataTypes.STRING(20),
        allowNull: false,
        defaultValue: "Operational",
        validate: { isIn: [["Operational", "Active", "Under Repair", "Idle"]] },
      },
      lastServiceDate: {
        type: DataTypes.DATEONLY,
        allowNull: true,
      },
      serviceIntervalDays: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 60,
        validate: { min: 1, max: 365 },
      },
      notes: { type: DataTypes.TEXT, allowNull: true },
    },
    { tableName: "equipment" }
  );
  return Equipment;
};
