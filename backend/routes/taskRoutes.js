const { crudRoutes } = require("../utils/crudRoutes.js");
const controller = require("../controllers/taskController.js");

module.exports = crudRoutes(controller);
