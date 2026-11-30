/* Reusable REST routes for one entity.
   GET      /            admin + manager
   GET      /:id         admin + manager
   POST     /            admin + manager
   PUT      /:id         admin only
   DELETE   /:id         admin only
   Extra middlewares (e.g. photo upload) can be passed per method. */

const { Router } = require("express");
const { protect, authorize } = require("../middleware/authMiddleware.js");

const READ_ROLES = ["admin", "manager"];
const WRITE_ROLES = ["admin", "manager"];
const DELETE_ROLES = ["admin"];

function applyCrudRoutes(router, controller, options = {}) {
  const {
    beforeCreate = [],
    beforeUpdate = [],
    createRoles = WRITE_ROLES,
    updateRoles = DELETE_ROLES,
    deleteRoles = DELETE_ROLES,
  } = options;

  router.get("/", protect, authorize(...READ_ROLES), controller.getAll);
  router.get("/:id", protect, authorize(...READ_ROLES), controller.getOne);
  router.post("/", protect, authorize(...createRoles), ...beforeCreate, controller.create);
  router.put("/:id", protect, authorize(...updateRoles), ...beforeUpdate, controller.update);
  router.delete("/:id", protect, authorize(...deleteRoles), controller.remove);

  return router;
}

/* Fresh router with the standard CRUD wiring already applied. */
function crudRoutes(controller, options = {}) {
  const router = Router();
  return applyCrudRoutes(router, controller, options);
}

module.exports = { applyCrudRoutes, crudRoutes };
