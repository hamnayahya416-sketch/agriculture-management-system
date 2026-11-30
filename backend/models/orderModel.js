/* ORDER — belongs to a crop. `total` is calculated by the controller
   when the client does not send it. */
module.exports = (sequelize, DataTypes) => {
  const Order = sequelize.define(
    "Order",
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      cropId: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: { model: "crops", key: "id" },
        onUpdate: "CASCADE",
        onDelete: "RESTRICT",
      },
      quantity: {
        type: DataTypes.DOUBLE,
        allowNull: false,
        validate: { min: 1 },
      },
      orderDate: {
        type: DataTypes.DATEONLY,
        allowNull: false,
        validate: { notEmpty: true },
      },
      status: {
        type: DataTypes.STRING(20),
        allowNull: false,
        defaultValue: "Pending",
        validate: { isIn: [["Pending", "Delivered", "Cancelled", "Processing", "Packed"]] },
      },
      /* Extra columns used by the existing React order form. */
      customer: { type: DataTypes.STRING(120), allowNull: true },
      email: { type: DataTypes.STRING(120), allowNull: true },
      phone: { type: DataTypes.STRING(30), allowNull: true },
      unit: { type: DataTypes.STRING(20), allowNull: true },
      price: { type: DataTypes.DOUBLE, allowNull: true },
      total: { type: DataTypes.DOUBLE, allowNull: true },
      delivery: { type: DataTypes.STRING(40), allowNull: true },
      address: { type: DataTypes.STRING(200), allowNull: true },
      notes: { type: DataTypes.TEXT, allowNull: true },
      image: { type: DataTypes.TEXT, allowNull: true },
    },
    { tableName: "orders" }
  );
  return Order;
};
