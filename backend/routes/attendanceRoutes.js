/* /api/attendance — managers may also update attendance
   ("mark attendance" permission from the guide). */

const { crudRoutes } = require("../utils/crudRoutes.js");
const controller = require("../controllers/attendanceController.js");

module.exports = crudRoutes(controller, {
  updateRoles: ["admin", "manager"],
});
