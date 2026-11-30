/* BUYER — CNIC is unique and stored as 13 digits.
   photoUrl points at a file inside backend/public/Images. */
module.exports = (sequelize, DataTypes) => {
  const Buyer = sequelize.define(
    "Buyer",
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      name: {
        type: DataTypes.STRING(100),
        allowNull: false,
        validate: {
          notEmpty: true,
          is: { args: /^[A-Za-z]+(?:[ ]+[A-Za-z]+)*$/, msg: "Name must contain only letters and spaces." },
          len: { args: [3, 100], msg: "Name must be at least 3 characters long." },
        },
      },
      cnic: {
        type: DataTypes.STRING(15),
        allowNull: false,
        unique: true,
        validate: {
          notEmpty: true,
          is: { args: /^[0-9]{13}$/, msg: "CNIC must be exactly 13 digits (12345-1234567-1)." },
        },
      },
      photoUrl: {
        type: DataTypes.STRING(255),
        allowNull: true,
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
      date: {
        type: DataTypes.DATEONLY,
        allowNull: false,
        validate: { notEmpty: true },
      },
    },
    { tableName: "buyers", indexes: [{ unique: true, fields: ["cnic"] }] }
  );
  return Buyer;
};
