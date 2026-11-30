/* TASK — farm jobs linked to a crop. */
module.exports = (sequelize, DataTypes) => {
  const Task = sequelize.define(
    "Task",
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      title: {
        type: DataTypes.STRING(150),
        allowNull: false,
        validate: { notEmpty: true },
      },
      type: {
        type: DataTypes.STRING(30),
        allowNull: false,
        validate: { isIn: [["Irrigation", "Fertilizer", "Spraying", "Labour", "Harvesting", "Other"]] },
      },
      cropId: {
        type: DataTypes.INTEGER,
        allowNull: true,
        references: { model: "crops", key: "id" },
        onUpdate: "CASCADE",
        onDelete: "SET NULL",
      },
      dueDate: {
        type: DataTypes.DATEONLY,
        allowNull: false,
        validate: { notEmpty: true },
      },
      status: {
        type: DataTypes.STRING(20),
        allowNull: false,
        defaultValue: "Pending",
        validate: { isIn: [["Pending", "Done", "Overdue"]] },
      },
      notes: { type: DataTypes.TEXT, allowNull: true },
    },
    { tableName: "tasks" }
  );
  return Task;
};
