/* WORKER controller — PDF fields in the database, React field names
   (name / job / wage / joinedDate) added to every response. */

const { Worker } = require("../models/index.js");
const { createCrudController } = require("../utils/crudFactory.js");

const controller = createCrudController({
  model: Worker,
  entity: "Worker",
  labelFields: ["fullName"],
  mapIn: (body) => ({
    ...body,
    fullName: body.fullName !== undefined ? body.fullName : body.name,
    role: body.role !== undefined ? body.role : body.job,
    dailyWage: body.dailyWage !== undefined ? Number(body.dailyWage) : body.wage !== undefined ? Number(body.wage) : undefined,
    joinDate: body.joinDate !== undefined ? body.joinDate : body.joinedDate,
  }),
  mapOut: (row) => ({
    ...row,
    name: row.fullName,
    job: row.role,
    wage: row.dailyWage,
    joinedDate: row.joinDate,
  }),
  order: [["joinDate", "DESC"], ["createdAt", "DESC"]],
});

module.exports = controller;
