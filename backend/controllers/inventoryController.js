/* INVENTORY controller — every answer carries the pair
   { items, usageHistory } exactly like the React inventory reducer expects. */

const { sequelize, Inventory, InventoryUsage } = require("../models/index.js");
const { sendOk, sendFail } = require("../utils/response.js");
const { logActivity } = require("../utils/crudFactory.js");

function plain(row) {
  return typeof row.get === "function" ? row.get({ plain: true }) : row;
}

async function inventoryState() {
  const items = await Inventory.findAll({ order: [["item", "ASC"]] });
  const usageHistory = await InventoryUsage.findAll({
    order: [
      ["date", "DESC"],
      ["createdAt", "DESC"],
    ],
  });
  return { items: items.map(plain), usageHistory: usageHistory.map(plain) };
}

function cleanItem(body) {
  const payload = {};
  const fields = Object.keys(Inventory.rawAttributes);
  fields.forEach((field) => {
    if (field === "id") return;
    if (body && body[field] !== undefined) payload[field] = body[field];
  });
  if (payload.qty !== undefined) payload.qty = Number(payload.qty);
  if (payload.minQty !== undefined) payload.minQty = Number(payload.minQty);
  return payload;
}

async function getAll(req, res, next) {
  try {
    return sendOk(res, "Inventory loaded.", await inventoryState());
  } catch (err) {
    return next(err);
  }
}

async function addItem(req, res, next) {
  try {
    const item = await Inventory.create(cleanItem(req.body));
    await logActivity(req, "add", "Inventory", item.id, item.item);
    return sendOk(res, "Item saved.", await inventoryState(), 201);
  } catch (err) {
    return next(err);
  }
}

async function updateItem(req, res, next) {
  try {
    const item = await Inventory.findByPk(req.params.id);
    if (!item) return sendFail(res, 404, "Item not found.");
    await item.update(cleanItem(req.body));
    await logActivity(req, "edit", "Inventory", item.id, item.item);
    return sendOk(res, "Item updated.", await inventoryState());
  } catch (err) {
    return next(err);
  }
}

async function removeItem(req, res, next) {
  try {
    const item = await Inventory.findByPk(req.params.id);
    if (!item) return sendFail(res, 404, "Item not found.");
    const label = item.item;
    await item.destroy();
    await logActivity(req, "delete", "Inventory", req.params.id, label);
    /* Reducers expect the removed id, but the inventory slice wants the pair. */
    const state = await inventoryState();
    state.removedId = String(req.params.id);
    return sendOk(res, "Item removed.", state);
  } catch (err) {
    return next(err);
  }
}

/* Records usage and decrements stock inside one transaction. */
async function addUsage(req, res, next) {
  try {
    const { itemId, qty, unit, note, date } = req.body || {};
    const amount = Number(qty);
    if (!itemId) return sendFail(res, 400, "Please choose an item.");
    if (!Number.isFinite(amount) || amount <= 0) {
      return sendFail(res, 400, "Quantity must be greater than 0.");
    }

    const state = await sequelize.transaction(async (transaction) => {
      const item = await Inventory.findByPk(itemId, { transaction, lock: transaction.LOCK.UPDATE });
      if (!item) throw Object.assign(new Error("Item not found."), { status: 404 });
      if (amount > Number(item.qty)) {
        throw Object.assign(
          new Error(`Only ${item.qty} ${item.unit} of ${item.item} is in stock.`),
          { status: 400 }
        );
      }
      await item.update({ qty: Number(item.qty) - amount }, { transaction });
      await InventoryUsage.create(
        {
          itemId: item.id,
          itemName: item.item,
          qty: amount,
          unit: unit || item.unit,
          date: date || new Date().toISOString().slice(0, 10),
          note: note || "",
        },
        { transaction }
      );
      return inventoryState();
    });

    await logActivity(req, "used", "Inventory", itemId, `used stock`);
    return sendOk(res, "Usage recorded.", state);
  } catch (err) {
    return next(err);
  }
}

module.exports = { getAll, addItem, updateItem, removeItem, addUsage };
