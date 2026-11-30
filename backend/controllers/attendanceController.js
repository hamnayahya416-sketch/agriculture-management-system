/* ATTENDANCE controller — the worker must exist and there is only one
   record per worker per day (enforced by a unique constraint too). */

const { Worker, Attendance } = require("../models/index.js");
const { createCrudController } = require("../utils/crudFactory.js");

function httpError(status, message) {
  const err = new Error(message);
  err.status = status;
  return err;
}

function todayIso() {
  return new Date().toISOString().slice(0, 10);
}

const controller = createCrudController({
  model: Attendance,
  entity: "Attendance",
  labelFields: ["status"],
  mapIn: (body) => ({
    ...body,
    workerId: body.workerId !== undefined ? String(body.workerId) : undefined,
    date: body.date ? body.date : todayIso(),
  }),
  mapOut: (row) => ({ ...row, workerId: row.workerId }),
  order: [
    ["date", "DESC"],
    ["createdAt", "DESC"],
  ],
  hooks: {
    async beforeCreate(payload) {
      const worker = await Worker.findByPk(payload.workerId);
      if (!worker) throw httpError(400, "Please choose a worker that exists.");
      const existing = await Attendance.findOne({
        where: { workerId: payload.workerId, date: payload.date },
      });
      if (existing) {
        throw httpError(409, "This worker already has an attendance record for that date.");
      }
    },
    async beforeUpdate(payload) {
      if (payload.workerId) {
        const worker = await Worker.findByPk(payload.workerId);
        if (!worker) throw httpError(400, "Please choose a worker that exists.");
      }
    },
  },
});

module.exports = controller;
