/* /api/inventory — items + usage history, always answered as the pair
   { items, usageHistory } that the React inventory slice expects. */

const { Router } = require("express");
const controller = require("../controllers/inventoryController.js");
const { protect, authorize } = require("../middleware/authMiddleware.js");

const router = Router();

router.get("/", protect, authorize("admin", "manager"), controller.getAll);
router.post("/usage", protect, authorize("admin", "manager"), controller.addUsage);
router.post("/", protect, authorize("admin", "manager"), controller.addItem);
router.put("/:id", protect, authorize("admin"), controller.updateItem);
router.delete("/:id", protect, authorize("admin"), controller.removeItem);

module.exports = router;
