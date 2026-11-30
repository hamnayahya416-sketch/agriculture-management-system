/* CROP controller — CRUD plus the React `target` alias.
   Module 1 ownership: every crop is stored with the creator's id and
   only that user (or an admin) may update / delete it. Successful
   changes are broadcast over Socket.IO so all open tabs refresh. */

const { Crop } = require("../models/index.js");
const { createCrudController } = require("../utils/crudFactory.js");
const { canModifyRow } = require("../utils/ownership.js");
const { notifyCropsChanged } = require("../realtime.js");

const controller = createCrudController({
  model: Crop,
  entity: "Crop",
  labelFields: ["name"],
  /* React calls the expected quantity "target". */
  mapIn: (body) => ({
    ...body,
    expectedQty:
      body.expectedQty !== undefined && body.expectedQty !== null
        ? body.expectedQty
        : body.target,
  }),
  mapOut: (row) => ({
    ...row,
    target: row.expectedQty !== undefined && row.expectedQty !== null ? row.expectedQty : 0,
  }),
  order: [
    ["cuttingDate", "ASC"],
    ["id", "ASC"],
  ],
  hooks: {
    /* Ownership always comes from the JWT — never from the request body. */
    beforeCreate(payload, req) {
      delete payload.createdBy;
      if (req.user) payload.createdBy = req.user.id;
    },
    beforeUpdate(payload, req) {
      delete payload.createdBy; // ownership never changes
      void req;
    },
    /* Admin or the original owner only (server-side check). */
    canModify: canModifyRow,
    afterCreate(row) {
      notifyCropsChanged({ action: "create", id: row.id });
    },
    afterUpdate(row) {
      notifyCropsChanged({ action: "update", id: row.id });
    },
    afterDestroy(plain) {
      notifyCropsChanged({ action: "delete", id: plain.id });
    },
  },
});

module.exports = controller;
