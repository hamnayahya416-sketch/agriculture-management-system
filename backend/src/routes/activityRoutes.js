/* /api/activity — admins see everything, managers see their own. */

const { Router } = require("express");
const controller = require("../controllers/activityController.js");
const { protect, authorize } = require("../middleware/authMiddleware.js");

const router = Router();

router.get("/", protect, authorize("admin", "manager"), controller.getAll);
router.delete("/", protect, authorize("admin"), controller.clearAll);

module.exports = router;
