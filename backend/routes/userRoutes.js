/* /api/users — public register + login, session helpers, admin user CRUD. */

const { Router } = require("express");
const rateLimit = require("express-rate-limit");
const controller = require("../controllers/userController.js");
const { protect, authorize } = require("../middleware/authMiddleware.js");
const { asyncHandler } = require("../utils/response.js");

const router = Router();

/* Brute-force protection for the authentication endpoints. */
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 50,
  standardHeaders: true,
  legacyHeaders: false,
  handler(req, res) {
    res.status(429).json({
      succeeded: false,
      message: "Too many attempts. Try again in 15 minutes.",
      data: null,
    });
  },
});

router.post("/register", authLimiter, asyncHandler(controller.register));
router.post("/login", authLimiter, asyncHandler(controller.login));
router.post("/logout", protect, asyncHandler(controller.logout));
router.get("/me", protect, asyncHandler(controller.me));

/* Admin only — user management. */
router.get("/", protect, authorize("admin"), asyncHandler(controller.getAllUsers));
router.post("/", protect, authorize("admin"), asyncHandler(controller.createUser));
router.put("/:id", protect, authorize("admin"), asyncHandler(controller.updateUser));
router.delete("/:id", protect, authorize("admin"), asyncHandler(controller.removeUser));

module.exports = router;
