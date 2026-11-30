/* EQUIPMENT controller — the React equipment screens already use the
   PDF field names, so plain CRUD is enough. */

const { Equipment } = require("../models/index.js");
const { createCrudController } = require("../utils/crudFactory.js");

const controller = createCrudController({
  model: Equipment,
  entity: "Equipment",
  labelFields: ["name"],
  mapIn: (body) => ({
    ...body,
    serviceIntervalDays:
      body.serviceIntervalDays !== undefined
        ? Number(body.serviceIntervalDays)
        : undefined,
  }),
  order: [["name", "ASC"]],
});

module.exports = controller;
