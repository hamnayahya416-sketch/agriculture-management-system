/* EXPENSE controller — cropId may be null (maintenance costs). */

const { Expense, Crop } = require("../models/index.js");
const { createCrudController } = require("../utils/crudFactory.js");

function httpError(status, message) {
  const err = new Error(message);
  err.status = status;
  return err;
}

const controller = createCrudController({
  model: Expense,
  entity: "Expense",
  labelFields: ["note", "category"],
  mapIn: (body) => ({
    ...body,
    cropId: body.cropId === null ? null : body.cropId !== undefined ? Number(body.cropId) : undefined,
    amount: body.amount !== undefined ? Number(body.amount) : undefined,
  }),
  order: [["date", "DESC"], ["createdAt", "DESC"]],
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
