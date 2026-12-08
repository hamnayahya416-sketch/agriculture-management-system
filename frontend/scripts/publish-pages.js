/* Copies the production build to the repository root so GitHub Pages can
   publish it straight from the `main` branch (Settings → Pages → Deploy from
   a branch → main / root) — no extra step or workflow required.

   Usage:  npm run pages     (builds first, then copies) */

const fs = require("fs");
const path = require("path");

const root = path.join(__dirname, "..", ".."); // repository root
const build = path.join(__dirname, "..", "build"); // frontend/build

if (!fs.existsSync(path.join(build, "index.html"))) {
  console.error("No build found — run `npm run build` first.");
  process.exit(1);
}

/* Files/folders CRA emits that must sit at the repo root. */
const entries = ["index.html", "static", "asset-manifest.json", "manifest.json", "robots.txt"];

for (const entry of entries) {
  const from = path.join(build, entry);
  const to = path.join(root, entry);
  if (!fs.existsSync(from)) continue;
  fs.rmSync(to, { recursive: true, force: true });
  fs.cpSync(from, to, { recursive: true });
  console.log(`copied ${entry}`);
}

/* Skip Jekyll so GitHub Pages serves the build byte for byte. */
fs.writeFileSync(path.join(root, ".nojekyll"), "");
console.log("copied .nojekyll");
console.log("\nDone — commit and push `main` to publish.");
