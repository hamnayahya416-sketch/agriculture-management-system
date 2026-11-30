/* ACTIVITY controller — admins see every entry, managers only their own.
   The React activity list expects the past-tense verbs
   (added / updated / deleted), so they are mapped on the way out. */

const { Op } = require("sequelize");
const { Activity } = require("../models/index.js");
const { sendOk, sendFail } = require("../utils/response.js");

/* Verbs the React activity feed and its filter chips use. */
const VERBS = { add: "added", edit: "updated", delete: "removed", used: "used" };

function toClient(row) {
  const plain = typeof row.get === "function" ? row.get({ plain: true }) : row;
  return {
    ...plain,
    action: VERBS[plain.action] || plain.action,
  };
}

async function getAll(req, res, next) {
  try {
    const isAdmin = String(req.user.role).toLowerCase() === "admin";
    const where = isAdmin ? {} : { user: req.user.username };
    const rows = await Activity.findAll({
      where,
      order: [["timestamp", "DESC"], ["createdAt", "DESC"]],
      limit: 300,
    });
    return sendOk(res, "Activity loaded.", rows.map(toClient));
  } catch (err) {
    return next(err);
  }
}

/* Admins may clear the whole log (Reports page button). */
async function clearAll(req, res, next) {
  try {
    if (String(req.user.role).toLowerCase() !== "admin") {
      return sendFail(res, 403, "Only an admin can clear the activity log.");
    }
    await Activity.destroy({ where: {} });
    return sendOk(res, "Activity log cleared.", []);
  } catch (err) {
    return next(err);
  }
}

module.exports = { getAll, clearAll };
