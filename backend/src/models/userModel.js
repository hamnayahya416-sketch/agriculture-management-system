/* USER — admin and manager accounts.
   Roles are stored lowercase (admin | manager); the API layer
   also accepts Admin/Manager so the React side keeps working. */
module.exports = (sequelize, DataTypes) => {
  const User = sequelize.define(
    "User",
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      fullName: {
        type: DataTypes.STRING(100),
        allowNull: false,
        validate: { notEmpty: true, len: [3, 100] },
      },
      username: {
        type: DataTypes.STRING(50),
        allowNull: false,
        unique: true,
        validate: { notEmpty: true, len: [3, 50] },
      },
      email: {
        type: DataTypes.STRING(120),
        allowNull: false,
        unique: true,
        validate: { isEmail: true, notEmpty: true },
      },
      password: {
        type: DataTypes.STRING(255),
        allowNull: false,
        validate: { len: [6, 255] },
      },
      role: {
        type: DataTypes.STRING(10),
        allowNull: false,
        defaultValue: "manager",
        validate: { isIn: [["admin", "manager"]] },
      },
    },
    {
      tableName: "users",
      defaultScope: { attributes: { exclude: ["password"] } },
      scopes: { withPassword: { attributes: { include: ["password"] } } },
      indexes: [{ unique: true, fields: ["username"] }, { unique: true, fields: ["email"] }],
    }
  );
  return User;
};
