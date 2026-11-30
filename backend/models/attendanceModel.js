/* ATTENDANCE — one record per worker per day (unique constraint). */
module.exports = (sequelize, DataTypes) => {
  const Attendance = sequelize.define(
    "Attendance",
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      workerId: {
        type: DataTypes.UUID,
        allowNull: false,
        references: { model: "workers", key: "id" },
        onUpdate: "CASCADE",
        onDelete: "CASCADE",
      },
      date: {
        type: DataTypes.DATEONLY,
        allowNull: false,
        validate: { notEmpty: true },
      },
      status: {
        type: DataTypes.STRING(20),
        allowNull: false,
        defaultValue: "Present",
        validate: { isIn: [["Present", "Absent", "Half-day", "Leave"]] },
      },
      note: { type: DataTypes.STRING(255), allowNull: true },
    },
    {
      tableName: "attendance",
      indexes: [
        {
          unique: true,
          fields: ["workerId", "date"],
          name: "attendance_worker_date_unique",
        },
      ],
    }
  );
  return Attendance;
};
