const { crudRoutes } = require("../utils/crudRoutes.js");
const controller = require("../controllers/equipmentController.js");

module.exports = crudRoutes(controller);
