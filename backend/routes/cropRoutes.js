const { crudRoutes } = require("../utils/crudRoutes.js");
const controller = require("../controllers/cropController.js");

module.exports = crudRoutes(controller);
