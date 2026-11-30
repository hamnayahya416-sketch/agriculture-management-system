/* WORKER — PDF field names (fullName, role, dailyWage, joinDate).
   The API also answers with the React field names (name, job, wage,
   joinedDate) so the existing worker screens keep working. */
module.exports = (sequelize, DataTypes) => {
  const Worker = sequelize.define(
    "Worker",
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
      cnic: {
        type: DataTypes.STRING(15),
        allowNull: true,
        validate: {
          isCnic(value) {
            if (value === null || value === undefined || value === "") return;
            if (!/^[0-9]{5}-?[0-9]{7}-?[0-9]$/.test(String(value))) {
              throw new Error("CNIC must be exactly 13 digits.");
            }
          },
        },
      },
      phone: {
        type: DataTypes.STRING(30),
        allowNull: false,
        validate: { notEmpty: true },
      },
      role: {
        type: DataTypes.STRING(80),
        allowNull: false,
        validate: { notEmpty: true },
      },
      dailyWage: {
        type: DataTypes.DOUBLE,
        allowNull: false,
        validate: { min: 1 },
      },
      joinDate: {
        type: DataTypes.DATEONLY,
        allowNull: false,
        validate: { notEmpty: true },
      },
      status: {
        type: DataTypes.STRING(20),
        allowNull: false,
        defaultValue: "Active",
        validate: { isIn: [["Active", "Inactive"]] },
      },
      /* Extra column used by the existing React worker form. */
      notes: { type: DataTypes.TEXT, allowNull: true },
    },
    { tableName: "workers" }
  );
  return Worker;
};
