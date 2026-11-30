/* MAINTENANCE — a service entry for one machine.
   `technician` (React) is stored as `performedBy` (PDF);
   `description` is filled from type + notes when the client omits it. */
module.exports = (sequelize, DataTypes) => {
  const Maintenance = sequelize.define(
    "Maintenance",
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      equipmentId: {
        type: DataTypes.UUID,
        allowNull: false,
        references: { model: "equipment", key: "id" },
        onUpdate: "CASCADE",
        onDelete: "RESTRICT",
      },
      date: {
        type: DataTypes.DATEONLY,
        allowNull: false,
        validate: { notEmpty: true },
      },
      description: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      cost: {
        type: DataTypes.DOUBLE,
        allowNull: false,
        defaultValue: 0,
        validate: { min: 0 },
      },
      performedBy: {
        type: DataTypes.STRING(120),
        allowNull: false,
        validate: { notEmpty: true },
      },
      /* Extra columns used by the existing React service form. */
      type: { type: DataTypes.STRING(40), allowNull: true },
      notes: { type: DataTypes.TEXT, allowNull: true },
    },
    { tableName: "maintenance" }
  );
  return Maintenance;
};
