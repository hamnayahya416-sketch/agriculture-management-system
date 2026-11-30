/* MAINTENANCE controller — `technician` (React) is stored as
   `performedBy` (PDF) and a description is built when the client
   does not send one. */

const { Maintenance, Equipment } = require("../models/index.js");
const { createCrudController } = require("../utils/crudFactory.js");

function httpError(status, message) {
  const err = new Error(message);
  err.status = status;
  return err;
}

function buildDescription(body) {
  if (body.description) return body.description;
  const type = body.type || "Service";
  return body.notes ? `${type} — ${body.notes}` : type;
}

const controller = createCrudController({
  model: Maintenance,
  entity: "Maintenance",
  labelFields: ["type", "description"],
  mapIn: (body) => ({
    ...body,
    equipmentId: body.equipmentId !== undefined ? String(body.equipmentId) : undefined,
    performedBy:
      body.performedBy !== undefined && body.performedBy !== null && body.performedBy !== ""
        ? body.performedBy
        : body.technician,
    description: buildDescription(body),
    cost: body.cost !== undefined ? Number(body.cost) : undefined,
  }),
  mapOut: (row) => ({
    ...row,
    /* The React service table reads `technician`. */
    technician: row.performedBy,
  }),
  order: [["date", "DESC"], ["createdAt", "DESC"]],
  hooks: {
    async beforeCreate(payload) {
      const equipment = await Equipment.findByPk(payload.equipmentId);
      if (!equipment) throw httpError(400, "Please choose a machine that exists.");
    },
    async beforeUpdate(payload) {
      if (payload.equipmentId) {
        const equipment = await Equipment.findByPk(payload.equipmentId);
        if (!equipment) throw httpError(400, "Please choose a machine that exists.");
      }
    },
  },
});

module.exports = controller;
