/* CROP — integer id (the React app already uses numeric crop ids).
   `expectedQty` is also returned as `target` for the existing UI. */
module.exports = (sequelize, DataTypes) => {
  const Crop = sequelize.define(
    "Crop",
    {
      id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true,
      },
      name: {
        type: DataTypes.STRING(100),
        allowNull: false,
        validate: { notEmpty: true },
      },
      field: {
        type: DataTypes.STRING(100),
        allowNull: false,
        validate: { notEmpty: true },
      },
      plantingDate: {
        type: DataTypes.DATEONLY,
        allowNull: true,
      },
      cuttingDate: {
        type: DataTypes.DATEONLY,
        allowNull: true,
      },
      healthScore: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 50,
        validate: { min: 0, max: 100 },
      },
      status: {
        type: DataTypes.STRING(20),
        allowNull: false,
        defaultValue: "Healthy",
        validate: { isIn: [["Healthy", "Needs Attention", "Critical"]] },
      },
      expectedQty: {
        type: DataTypes.DOUBLE,
        allowNull: false,
        defaultValue: 0,
        validate: { min: 0 },
      },
      harvestQty: {
        type: DataTypes.DOUBLE,
        allowNull: false,
        defaultValue: 0,
        validate: { min: 0 },
      },
      createdBy: {
        type: DataTypes.UUID,
        allowNull: true,
      },
      /* Extra columns kept so the existing React forms keep working. */
      category: { type: DataTypes.STRING(50), allowNull: true },
      unit: { type: DataTypes.STRING(20), allowNull: false, defaultValue: "kg" },
      price: { type: DataTypes.DOUBLE, allowNull: false, defaultValue: 0 },
      produced: { type: DataTypes.DOUBLE, allowNull: false, defaultValue: 0 },
    },
    { tableName: "crops" }
  );
  return Crop;
};
