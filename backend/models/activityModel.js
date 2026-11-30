/* ACTIVITY — written automatically by the controllers after every
   successful add / edit / delete. */
module.exports = (sequelize, DataTypes) => {
  const Activity = sequelize.define(
    "Activity",
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      user: {
        type: DataTypes.STRING(50),
        allowNull: false,
        validate: { notEmpty: true },
      },
      action: {
        type: DataTypes.STRING(10),
        allowNull: false,
        validate: { isIn: [["add", "edit", "delete", "used"]] },
      },
      entity: {
        type: DataTypes.STRING(40),
        allowNull: false,
        validate: { notEmpty: true },
      },
      entityId: {
        type: DataTypes.STRING(60),
        allowNull: true,
      },
      label: {
        type: DataTypes.STRING(160),
        allowNull: true,
      },
      timestamp: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: DataTypes.NOW,
      },
    },
    {
      tableName: "activity",
      indexes: [{ fields: ["timestamp"] }],
    }
  );
  return Activity;
};
