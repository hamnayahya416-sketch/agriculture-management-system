/* EXPENSE — cropId is optional: maintenance costs are stored with
   cropId = null by the React maintenance action. */
module.exports = (sequelize, DataTypes) => {
  const Expense = sequelize.define(
    "Expense",
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      cropId: {
        type: DataTypes.INTEGER,
        allowNull: true,
        references: { model: "crops", key: "id" },
        onUpdate: "CASCADE",
        onDelete: "SET NULL",
      },
      category: {
        type: DataTypes.STRING(30),
        allowNull: false,
        validate: {
          isIn: [
            [
              "Seeds", "Fertilizer", "Pesticide", "Labour", "Fuel",
              "Irrigation", "Repair", "Equipment", "Other",
            ],
          ],
        },
      },
      amount: {
        type: DataTypes.DOUBLE,
        allowNull: false,
        validate: { min: 0.01 },
      },
      date: {
        type: DataTypes.DATEONLY,
        allowNull: false,
        validate: { notEmpty: true },
      },
      note: { type: DataTypes.TEXT, allowNull: true },
    },
    { tableName: "expenses" }
  );
  return Expense;
};
