/* ORDER controller — total is calculated when the client omits it. */

const { Order } = require("../models/index.js");
const { createCrudController } = require("../utils/crudFactory.js");

const controller = createCrudController({
  model: Order,
  entity: "Order",
  labelFields: ["customer", "id"],
  mapIn: (body) => {
    const payload = { ...body };
    const price = Number(payload.price) || 0;
    const quantity = Number(payload.quantity) || 0;
    if (payload.total === undefined || payload.total === null || payload.total === "") {
      payload.total = Math.round(quantity * price * 100) / 100;
    }
    return payload;
  },
  mapOut: (row) => ({ ...row, customer: row.customer || "—" }),
  order: [["orderDate", "DESC"], ["createdAt", "DESC"]],
  include: null,
});

module.exports = controller;
