/* Reusable CRUD controller factory.
   Every handler answers with { succeeded, message, data } and writes an
   activity entry after a successful add / edit / delete. */

const { Activity } = require("../models/index.js");
const { sendOk, sendFail } = require("./response.js");

function labelFor(row, labelFields) {
  for (const field of labelFields) {
    if (row[field] !== undefined && row[field] !== null && row[field] !== "") {
      return String(row[field]);
    }
  }
  return row.id ? String(row.id) : null;
}

async function logActivity(req, action, entity, entityId, label) {
  if (!req.user) return;
  try {
    await Activity.create({
      user: req.user.username,
      action,
      entity,
      entityId: entityId === null || entityId === undefined ? null : String(entityId),
      label: label || null,
      timestamp: new Date(),
    });
  } catch (err) {
    /* Never fail the request because of the audit trail. */
    console.warn("[backend] activity log skipped:", err.message);
  }
}

function createCrudController(options) {
  const {
    model,
    entity,
    labelFields = ["name", "title", "item", "customer", "username", "fullName"],
    mapIn = null, // optional (body) => clean payload with aliases resolved
    mapOut = null, // optional (plainRow) => client shaped object
    order = [["createdAt", "DESC"]],
    include = null,
    hooks = {}, // { beforeCreate, afterCreate, afterUpdate, afterDestroy }
  } = options;

  const writableFields = Object.keys(model.rawAttributes);

  function cleanPayload(body) {
    const source = mapIn ? mapIn(body || {}) : body || {};
    const payload = {};
    writableFields.forEach((field) => {
      if (field === "id") return;
      if (source[field] !== undefined) payload[field] = source[field];
    });
    return payload;
  }

  function serialize(row) {
    const plain = row && typeof row.get === "function" ? row.get({ plain: true }) : row;
    return mapOut ? mapOut(plain) : plain;
  }

  const controller = {
    async getAll(req, res, next) {
      try {
        const rows = await model.findAll({ order, include });
        return sendOk(res, `${entity} loaded.`, rows.map(serialize));
      } catch (err) {
        return next(err);
      }
    },

    async getOne(req, res, next) {
      try {
        const row = await model.findByPk(req.params.id, { include });
        if (!row) return sendFail(res, 404, `${entity} not found.`);
        return sendOk(res, `${entity} loaded.`, serialize(row));
      } catch (err) {
        return next(err);
      }
    },

    async create(req, res, next) {
      try {
        const payload = cleanPayload(req.body);
        if (hooks.beforeCreate) await hooks.beforeCreate(payload, req);
        const row = await model.create(payload);
        if (hooks.afterCreate) await hooks.afterCreate(row, req);
        const plain = serialize(row);
        await logActivity(req, "add", entity, plain.id, labelFor(plain, labelFields));
        return sendOk(res, `${entity} created.`, plain, 201);
      } catch (err) {
        return next(err);
      }
    },

    async update(req, res, next) {
      try {
        const row = await model.findByPk(req.params.id);
        if (!row) return sendFail(res, 404, `${entity} not found.`);
        /* Optional ownership rule (Module 1): admins + the record owner. */
        if (hooks.canModify && !(await hooks.canModify(row, req))) {
          return sendFail(res, 403, `You can only modify your own ${entity.toLowerCase()} records.`);
        }
        const payload = cleanPayload(req.body);
        if (hooks.beforeUpdate) await hooks.beforeUpdate(payload, row, req);
        await row.update(payload);
        if (hooks.afterUpdate) await hooks.afterUpdate(row, req);
        const plain = serialize(row);
        await logActivity(req, "edit", entity, plain.id, labelFor(plain, labelFields));
        return sendOk(res, `${entity} updated.`, plain);
      } catch (err) {
        return next(err);
      }
    },

    async remove(req, res, next) {
      try {
        const row = await model.findByPk(req.params.id);
        if (!row) return sendFail(res, 404, `${entity} not found.`);
        if (hooks.canModify && !(await hooks.canModify(row, req))) {
          return sendFail(res, 403, `You can only delete your own ${entity.toLowerCase()} records.`);
        }
        const plain = serialize(row);
        await row.destroy();
        if (hooks.afterDestroy) await hooks.afterDestroy(plain, req);
        /* The React reducers expect the removed id, not the object. */
        await logActivity(req, "delete", entity, plain.id, labelFor(plain, labelFields));
        return sendOk(res, `${entity} removed.`, String(plain.id));
      } catch (err) {
        return next(err);
      }
    },
  };

  return controller;
}

module.exports = { createCrudController, logActivity };
