/* BUYER controller — photo upload (multer), CNIC rules, crop reference
   and stock validation. Photos are stored in public/Images and served
   by Express at /images/<file>. */

const path = require("path");
const fs = require("fs");
const { Op } = require("sequelize");
const { Crop, Order, Buyer } = require("../models/index.js");
const { createCrudController } = require("../utils/crudFactory.js");
const { sendFail } = require("../utils/response.js");
const { publicPathFor, absolutePathFor } = require("../middleware/uploadMiddleware.js");

function httpError(status, message) {
  const err = new Error(message);
  err.status = status;
  return err;
}

function onlyDigits(value) {
  return String(value || "").replace(/\D/g, "");
}

/* Stock already committed: non-cancelled orders + other buyers. */
async function availableForCrop(cropId, ignoreBuyerId = null) {
  const crop = await Crop.findByPk(cropId);
  if (!crop) return null;

  const ordered =
    (await Order.sum("quantity", {
      where: { cropId, status: { [Op.ne]: "Cancelled" } },
    })) || 0;

  const where = { cropId };
  if (ignoreBuyerId) where.id = { [Op.ne]: ignoreBuyerId };
  const sold =
    (await Buyer.sum("quantity", { where })) || 0;

  return {
    available: Math.max(0, Number(crop.harvestQty || 0) - Number(ordered) - Number(sold)),
    unit: crop.unit || "kg",
    cropName: crop.name,
  };
}

async function assertCrop(cropId) {
  const crop = await Crop.findByPk(cropId);
  if (!crop) throw httpError(400, "Please choose a crop that exists.");
  return crop;
}

async function assertStock(cropId, quantity, ignoreBuyerId = null) {
  const info = await availableForCrop(cropId, ignoreBuyerId);
  if (!info) throw httpError(400, "Please choose a crop that exists.");
  const qty = Number(quantity);
  if (!Number.isFinite(qty) || qty <= 0) throw httpError(400, "Quantity must be greater than 0.");
  if (qty > info.available) {
    throw httpError(
      400,
      `Quantity exceeds available stock (${info.available.toLocaleString()} ${info.unit} of ${info.cropName}).`
    );
  }
  return info;
}

function removePhotoIfUnused(photoUrl, keepId = null) {
  if (!photoUrl || !String(photoUrl).startsWith("/images/")) return;
  const filePath = absolutePathFor(photoUrl);
  if (!filePath || !fs.existsSync(filePath)) return;

  Buyer.count({
    where: {
      photoUrl,
      ...(keepId ? { id: { [Op.ne]: keepId } } : {}),
    },
  })
    .then((count) => {
      if (count === 0) fs.unlinkSync(filePath);
    })
    .catch(() => null);
}

const controller = createCrudController({
  model: Buyer,
  entity: "Buyer",
  labelFields: ["name"],
  mapIn: (body) => ({
    ...body,
    name: body.name !== undefined ? String(body.name).trim() : undefined,
    cnic: body.cnic !== undefined ? onlyDigits(body.cnic) : undefined,
    cropId: body.cropId !== undefined && body.cropId !== null ? Number(body.cropId) : undefined,
    quantity: body.quantity !== undefined ? Number(body.quantity) : undefined,
  }),
  mapOut: (row) => ({
    ...row,
    /* The React buyer screens read `imageBase64`. */
    imageBase64: row.photoUrl || null,
  }),
  order: [["date", "DESC"], ["createdAt", "DESC"]],
  hooks: {
    async beforeCreate(payload, req) {
      await assertCrop(payload.cropId);
      if (req.file) {
        payload.photoUrl = publicPathFor(req.file.filename);
      } else if (!payload.photoUrl) {
        throw httpError(400, "A photo is required (JPG or PNG, max 1 MB).");
      }
      await assertStock(payload.cropId, payload.quantity);
    },

    async beforeUpdate(payload, row, req) {
      const cropId = payload.cropId !== undefined ? payload.cropId : row.cropId;
      if (payload.cropId !== undefined) await assertCrop(payload.cropId);
      if (payload.quantity !== undefined) {
        await assertStock(cropId, payload.quantity, row.id);
      }
      if (req.file) {
        const oldPhoto = row.photoUrl;
        payload.photoUrl = publicPathFor(req.file.filename);
        req._oldPhoto = oldPhoto;
      }
    },

    async afterUpdate(row, req) {
      if (req._oldPhoto) removePhotoIfUnused(req._oldPhoto, row.id);
      void req;
    },

    async afterDestroy(plain) {
      removePhotoIfUnused(plain.photoUrl);
    },
  },
});

module.exports = controller;
