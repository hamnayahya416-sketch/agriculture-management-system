const { crudRoutes } = require("../utils/crudRoutes.js");
const controller = require("../controllers/workerController.js");

module.exports = crudRoutes(controller);
