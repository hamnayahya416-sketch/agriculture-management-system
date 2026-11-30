const { crudRoutes } = require("../utils/crudRoutes.js");
const controller = require("../controllers/maintenanceController.js");

module.exports = crudRoutes(controller);
