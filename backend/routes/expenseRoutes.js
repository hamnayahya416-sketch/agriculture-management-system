const { crudRoutes } = require("../utils/crudRoutes.js");
const controller = require("../controllers/expenseController.js");

module.exports = crudRoutes(controller);
