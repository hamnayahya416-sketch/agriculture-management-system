/* Multer — buyer photos are saved to backend/public/Images and served
   by Express at /images/<filename>.  JPG and PNG only, max 1 MB. */

const path = require("path");
const fs = require("fs");
const multer = require("multer");

const UPLOAD_DIR = path.join(__dirname, "..", "..", "public", "Images");
if (!fs.existsSync(UPLOAD_DIR)) {
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
}

const ALLOWED = ["image/jpeg", "image/jpg", "image/png"];
const MAX_SIZE = 1024 * 1024; // 1 MB

function safeName(originalname) {
  const ext = path.extname(originalname).toLowerCase() || ".jpg";
  const base = path
    .basename(originalname, path.extname(originalname))
    .replace(/[^a-zA-Z0-9_-]/g, "_")
    .slice(0, 40);
  return `${Date.now()}-${base}${ext}`;
}

const storage = multer.diskStorage({
  destination(req, file, cb) {
    cb(null, UPLOAD_DIR);
  },
  filename(req, file, cb) {
    cb(null, safeName(file.originalname));
  },
});

const upload = multer({
  storage,
  limits: { fileSize: MAX_SIZE },
  fileFilter(req, file, cb) {
    if (!ALLOWED.includes(file.mimetype)) {
      return cb(new Error("Only JPG and PNG images are allowed."));
    }
    return cb(null, true);
  },
});

/* Public URL that is stored in the database (served via /images). */
function publicPathFor(filename) {
  return `/images/${filename}`;
}

/* Absolute filesystem path of an uploaded photo (for cleanup). */
function absolutePathFor(photoUrl) {
  if (!photoUrl) return null;
  const name = path.basename(String(photoUrl));
  return path.join(UPLOAD_DIR, name);
}

module.exports = { upload, publicPathFor, absolutePathFor, UPLOAD_DIR };
