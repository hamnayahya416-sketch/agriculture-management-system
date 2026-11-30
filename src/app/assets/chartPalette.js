/* AgriCore chart palette — greens + white only, tuned for the dark-green
   card surface (#165C39): bright accent green, deep green, white and their
   alpha variants. Mirrors the :root tokens in src/index.css. */

export const CHART_GREEN = "#22C55E"; // bright accent (image check ✓)
export const CHART_GREEN_DARK = "#0C3D27"; // deep green (reads as "dark" series)
export const CHART_GREEN_MID = "rgba(34, 197, 94, 0.55)";
export const CHART_GREEN_SOFT = "rgba(34, 197, 94, 0.25)";
export const CHART_BLACK = "#0C3D27"; // deepest palette shade (dark series)
export const CHART_BLACK_SOFT = "rgba(255, 255, 255, 0.55)";
export const CHART_GRID = "rgba(255, 255, 255, 0.15)";
export const CHART_WHITE = "#FFFFFF";

export const CHART_COLORS = [
  CHART_GREEN,
  CHART_BLACK,
  CHART_GREEN_MID,
  CHART_GREEN_DARK,
  CHART_BLACK_SOFT,
  CHART_GREEN_SOFT,
];

export const chartColorAt = (index) =>
  CHART_COLORS[index % CHART_COLORS.length];

export default CHART_COLORS;
