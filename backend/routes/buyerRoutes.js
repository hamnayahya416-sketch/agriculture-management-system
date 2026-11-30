/* /api/buyers — photo upload happens through multer on create and update. */

const { crudRoutes } = require("../utils/crudRoutes.js");
const controller = require("../controllers/buyerController.js");
const { upload } = require("../middleware/uploadMiddleware.js");

module.exports = crudRoutes(controller, {
  beforeCreate: [upload.single("photo")],
  beforeUpdate: [upload.single("photo")],
});
