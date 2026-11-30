const { crudRoutes } = require("../utils/crudRoutes.js");
const controller = require("../controllers/orderController.js");

module.exports = crudRoutes(controller);
