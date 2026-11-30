/* TASK controller — plain CRUD with a crop reference. */

const { Task, Crop } = require("../models/index.js");
const { createCrudController } = require("../utils/crudFactory.js");

function httpError(status, message) {
  const err = new Error(message);
  err.status = status;
  return err;
}

const controller = createCrudController({
  model: Task,
  entity: "Task",
  labelFields: ["title"],
  mapOut: (row) => ({ ...row, cropId: row.cropId === undefined ? null : row.cropId }),
  order: [
    ["dueDate", "ASC"],
    ["createdAt", "DESC"],
  ],
  hooks: {
    async beforeCreate(payload) {
      if (payload.cropId) {
        const crop = await Crop.findByPk(payload.cropId);
        if (!crop) throw httpError(400, "Please choose a crop that exists.");
      }
    },
    async beforeUpdate(payload) {
      if (payload.cropId) {
        const crop = await Crop.findByPk(payload.cropId);
        if (!crop) throw httpError(400, "Please choose a crop that exists.");
      }
    },
  },
});

module.exports = controller;
