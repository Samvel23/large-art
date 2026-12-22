// Generates the simple flat SVG illustrations used for studio items.
// Usage (from the repo root): node scripts/generate-studio-art.mjs
// Edit the `art` list (file name, Font Awesome icon, theme, layout) and rerun;
// files are written to public/images/studio.
// The icons are Font Awesome Free (CC BY 4.0), which requires credit and a note that they were
// changed: every file carries ATTRIBUTION, and /credits says the same for visitors.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import * as fa from "react-icons/fa6";
import { svgPathBbox } from "svg-path-bbox";

const ATTRIBUTION =
  "<!-- Illustration (c) Large-art Studio. Contains a modified icon from Font Awesome Free 6 " +
  "by Fonticons, Inc. (https://fontawesome.com), CC BY 4.0 " +
  "(https://creativecommons.org/licenses/by/4.0/): rescaled, recoloured and combined with other shapes. -->";

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const outDir = path.join(repo, "public/images/studio");

const themes = {
  yellow: { bg: "#fbbc04", blob: "#f9a602", ink: "#1e1f22", accent: "#f57c00", dots: "#1e1f22" },
  orange: { bg: "#f57c00", blob: "#e86f00", ink: "#1e1f22", accent: "#fbbc04", dots: "#1e1f22" },
  dark: { bg: "#2b2d31", blob: "#232428", ink: "#fbbc04", accent: "#f57c00", dots: "#e2e8f0" },
  light: { bg: "#f5f6f7", blob: "#e3e5e8", ink: "#1e1f22", accent: "#fbbc04", dots: "#1e1f22" },
};

// [file name, icon, theme, layout variant 0-2]
const art = [
  ["photo-video", "FaCamera", "yellow", 0],
  ["design-print", "FaPenNib", "orange", 1],
  ["studio-store", "FaStore", "dark", 2],
  ["photography", "FaCameraRetro", "light", 0],
  ["video-production", "FaVideo", "dark", 1],
  ["video-editing", "FaFilm", "orange", 2],
  ["graphic-design", "FaPalette", "yellow", 1],
  ["print-services", "FaPrint", "dark", 0],
  ["packaging", "FaBoxOpen", "light", 2],
  ["gift-boxes", "FaGift", "orange", 0],
  ["books", "FaBookOpen", "yellow", 2],
  ["stationery", "FaPencil", "light", 1],
  ["games", "FaDice", "dark", 0],
  ["interior-design", "FaCouch", "light", 2],
  ["website", "FaLaptopCode", "dark", 1],
  ["lamination-binding", "FaLayerGroup", "yellow", 0],
  ["badges", "FaIdBadge", "orange", 1],
  ["photo-video-service", "FaClapperboard", "yellow", 2],
  ["window-film", "FaTableCellsLarge", "dark", 2],
  ["training", "FaChalkboardUser", "orange", 0],
  ["ribbon-printing", "FaRibbon", "light", 1],
];

const W = 1000;
const H = 900;

// Every layout keeps the big circle in the middle; only the small corner shapes move.
const CENTER_X = W / 2;
const CENTER_Y = H / 2;
const BLOB_RADIUS = 320;
const layouts = [
  { spot: "circle", spotAt: [200, 190], dotsAt: [730, 610] },
  { spot: "square", spotAt: [800, 190], dotsAt: [130, 610] },
  { spot: "ring", spotAt: [800, 710], dotsAt: [130, 140] },
];

// Largest side of the drawn icon, and how far its colour shadow is offset.
const ICON_SIZE = 380;
const SHADOW_OFFSET = 18;

const iconPaths = (name) => {
  const markup = renderToStaticMarkup(createElement(fa[name]));
  const inner = markup.replace(/^<svg[^>]*>/, "").replace(/<\/svg>$/, "");
  // The drawn shape rarely fills its viewBox, so measure the real outline.
  const boxes = [...inner.matchAll(/ d="([^"]+)"/g)].map((match) => svgPathBbox(match[1]));
  const bbox = boxes.reduce(
    (all, box) => [
      Math.min(all[0], box[0]),
      Math.min(all[1], box[1]),
      Math.max(all[2], box[2]),
      Math.max(all[3], box[3]),
    ],
    [Infinity, Infinity, -Infinity, -Infinity],
  );
  return { bbox, inner };
};

const dots = (x, y, color) => {
  let out = "";
  for (let row = 0; row < 4; row += 1) {
    for (let col = 0; col < 4; col += 1) {
      out += `<circle cx="${x + col * 34}" cy="${y + row * 34}" r="7" fill="${color}" opacity="0.28"/>`;
    }
  }
  return out;
};

const spot = (kind, [x, y], color) => {
  if (kind === "circle") return `<circle cx="${x}" cy="${y}" r="62" fill="${color}"/>`;
  if (kind === "square") return `<rect x="${x - 55}" y="${y - 55}" width="110" height="110" fill="${color}" transform="rotate(12 ${x} ${y})"/>`;
  return `<circle cx="${x}" cy="${y}" r="58" fill="none" stroke="${color}" stroke-width="22"/>`;
};

for (const [file, iconName, themeName, variant] of art) {
  const theme = themes[themeName];
  const layout = layouts[variant];
  const icon = iconPaths(iconName);
  const [minX, minY, maxX, maxY] = icon.bbox;
  const scale = ICON_SIZE / Math.max(maxX - minX, maxY - minY);
  // Centre the icon and its shadow together on the canvas centre.
  const x = CENTER_X - SHADOW_OFFSET / 2 - ((minX + maxX) / 2) * scale;
  const y = CENTER_Y - SHADOW_OFFSET / 2 - ((minY + maxY) / 2) * scale;
  const place = (dx, dy, fill) =>
    `<g transform="translate(${(x + dx).toFixed(1)} ${(y + dy).toFixed(1)}) scale(${scale.toFixed(4)})" fill="${fill}">${icon.inner}</g>`;

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">
${ATTRIBUTION}
<rect width="${W}" height="${H}" fill="${theme.bg}"/>
<circle cx="${CENTER_X}" cy="${CENTER_Y}" r="${BLOB_RADIUS}" fill="${theme.blob}"/>
${spot(layout.spot, layout.spotAt, theme.accent)}
${dots(layout.dotsAt[0], layout.dotsAt[1], theme.dots)}
${place(SHADOW_OFFSET, SHADOW_OFFSET, theme.accent)}
${place(0, 0, theme.ink)}
</svg>
`;
  fs.writeFileSync(path.join(outDir, `${file}.svg`), svg);
}

console.log(`wrote ${art.length} illustrations`);
