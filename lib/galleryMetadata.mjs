import fs from "node:fs";
import path from "node:path";

const imageExtensions = new Set([".jpg", ".jpeg", ".png", ".webp"]);

/** @param {string} folder */
export function gallerySlug(folder) {
  return folder.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)+/g, "");
}

/** @param {string} folder */
export function titleFromFolder(folder) {
  return folder
    .replace(/[_-]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

/**
 * @typedef {object} CameraSettings
 * @property {string} [model]
 * @property {string} [lens]
 * @property {number} [focalLengthMm]
 * @property {number} [aperture]
 * @property {number} [shutterSpeedSeconds]
 * @property {number} [iso]
 */

/**
 * @typedef {object} PhotoDetails
 * @property {string} file
 * @property {string} alt
 * @property {string} caption
 * @property {{ width: number, height: number }} [dimensions]
 * @property {CameraSettings} [camera]
 */

/**
 * @typedef {object} GalleryDetails
 * @property {string} title
 * @property {string} subtitle
 * @property {string} youtube
 * @property {string} cover
 * @property {string} [date]
 * @property {string} [location]
 * @property {PhotoDetails[]} photos
 */

/** @param {string} folderPath */
export function readGalleryImageFiles(folderPath) {
  return fs.readdirSync(folderPath)
    .filter((file) => imageExtensions.has(path.extname(file).toLowerCase()))
    .sort((a, b) => {
      const nameA = path.parse(a).name;
      const nameB = path.parse(b).name;
      const numberA = parseInt(nameA, 10);
      const numberB = parseInt(nameB, 10);

      if (!Number.isNaN(numberA) && !Number.isNaN(numberB)) {
        return numberA - numberB;
      }

      return nameA.localeCompare(nameB, undefined, { numeric: true });
    });
}

/** @param {unknown} value @returns {value is Record<string, unknown>} */
function isRecord(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

/** @param {unknown} value */
function normalizeGalleryDate(value) {
  if (typeof value !== "string") return;

  const date = value.trim();
  if (!/^(?!0000)\d{4}(?:-\d{2}(?:-\d{2})?)?$/.test(date)) return;

  const parsed = new Date(date);
  if (Number.isFinite(parsed.getTime()) && parsed.toISOString().startsWith(date)) return date;
}

/** @param {unknown} value @returns {value is number} */
function isPositiveNumber(value) {
  return typeof value === "number" && Number.isFinite(value) && value > 0;
}

/** @param {unknown} value @returns {value is number} */
function isPositiveInteger(value) {
  return isPositiveNumber(value) && Number.isSafeInteger(value);
}

/** @param {unknown} value */
function normalizeDimensions(value) {
  if (isRecord(value) && isPositiveInteger(value.width) && isPositiveInteger(value.height)) {
    return { width: value.width, height: value.height };
  }
}

/** @param {unknown} value @returns {CameraSettings | undefined} */
export function normalizeCameraSettings(value) {
  if (!isRecord(value)) return;

  /** @type {CameraSettings} */
  const camera = {};
  if (typeof value.model === "string" && value.model.trim()) camera.model = value.model;
  if (typeof value.lens === "string" && value.lens.trim()) camera.lens = value.lens;
  if (isPositiveNumber(value.focalLengthMm)) camera.focalLengthMm = value.focalLengthMm;
  if (isPositiveNumber(value.aperture)) camera.aperture = value.aperture;
  if (isPositiveNumber(value.shutterSpeedSeconds)) camera.shutterSpeedSeconds = value.shutterSpeedSeconds;
  if (isPositiveInteger(value.iso)) camera.iso = value.iso;

  return Object.keys(camera).length > 0 ? camera : undefined;
}

/** @param {string} file @param {Record<string, unknown>} captions */
function legacyCaption(file, captions) {
  if (typeof captions[file] === "string") return captions[file];

  const lowerFile = file.toLowerCase();
  const number = parseInt(path.parse(file).name, 10);

  for (const [captionFile, caption] of Object.entries(captions)) {
    if (typeof caption !== "string") continue;
    if (captionFile.toLowerCase() === lowerFile) return caption;
    if (!Number.isNaN(number) && parseInt(path.parse(captionFile).name, 10) === number) return caption;
  }

  return "";
}

/**
 * @param {unknown} input
 * @param {string[]} files
 * @param {string} fallbackTitle
 * @returns {GalleryDetails}
 */
export function normalizeGalleryDetails(input, files, fallbackTitle) {
  const details = isRecord(input) ? input : {};
  const date = normalizeGalleryDate(details.date);
  const location = typeof details.location === "string" ? details.location.trim() : "";
  const captions = isRecord(details.captions) ? details.captions : {};
  /** @type {Map<string, Record<string, unknown>>} */
  const photosByFile = new Map();

  if (Array.isArray(details.photos)) {
    for (const photo of details.photos) {
      if (isRecord(photo) && typeof photo.file === "string") {
        photosByFile.set(photo.file, photo);
      }
    }
  }

  const fileSet = new Set(files);
  const orderedFiles = [...new Set([...photosByFile.keys(), ...files])].filter((file) => fileSet.has(file));

  return {
    title: typeof details.title === "string" && details.title.trim() ? details.title : fallbackTitle,
    subtitle: typeof details.subtitle === "string" ? details.subtitle : "",
    youtube: typeof details.youtube === "string" ? details.youtube : "",
    cover: typeof details.cover === "string" && fileSet.has(details.cover) ? details.cover : orderedFiles[0] ?? "",
    ...(date && { date }),
    ...(location && { location }),
    photos: orderedFiles.map((file) => {
      const photo = photosByFile.get(file);
      const dimensions = normalizeDimensions(photo?.dimensions);
      const camera = normalizeCameraSettings(photo?.camera);

      return {
        file,
        alt: typeof photo?.alt === "string" ? photo.alt : "",
        caption: typeof photo?.caption === "string" ? photo.caption : legacyCaption(file, captions),
        ...(dimensions && { dimensions }),
        ...(camera && { camera }),
      };
    }),
  };
}
