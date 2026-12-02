import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { parseArgs } from "node:util";
import exifr from "exifr";
import sharp from "sharp";
import {
  gallerySlug,
  normalizeCameraSettings,
  normalizeGalleryDetails,
  readGalleryImageFiles,
  titleFromFolder,
} from "../lib/galleryMetadata.mjs";

const galleriesDir = path.resolve("public/galleries");
const stagingDir = path.resolve(".gallery-import");
const maxImageEdge = 2400;
const imageFormats = new Set(["jpeg", "png", "webp"]);
const exifHeader = Buffer.from("Exif\0\0");
const cameraTags = {
  model: "Model",
  lens: "LensModel",
  focalLengthMm: "FocalLength",
  aperture: "FNumber",
  shutterSpeedSeconds: "ExposureTime",
  iso: "ISO",
};
const usage = "Usage: npm run galleries:import -- <export-folder> --slug <gallery-slug> [--dry-run]";

function findGalleryFolder(slug) {
  const entries = fs.existsSync(galleriesDir) ? fs.readdirSync(galleriesDir, { withFileTypes: true }) : [];
  const matches = entries.filter((entry) =>
    (entry.isDirectory() || entry.isSymbolicLink()) && gallerySlug(entry.name) === slug
  );
  if (matches.length > 1) throw new Error(`More than one gallery uses the slug "${slug}".`);

  const folder = path.join(galleriesDir, matches[0]?.name ?? slug);
  const stat = fs.lstatSync(folder, { throwIfNoEntry: false });
  if (stat && !stat.isDirectory()) throw new Error(`Gallery destination is not a directory: ${folder}`);
  return folder;
}

function readGalleryState(folder) {
  const exists = fs.existsSync(folder);
  const detailsPath = path.join(folder, "details.json");
  return {
    exists,
    files: exists ? readGalleryImageFiles(folder) : [],
    json: fs.existsSync(detailsPath) ? fs.readFileSync(detailsPath, "utf8") : null,
  };
}

function readDetails(json) {
  if (json === null) return null;

  let details;
  try {
    details = JSON.parse(json);
  } catch (error) {
    throw new Error(`Invalid details.json: ${error.message}`, { cause: error });
  }
  if (!details || typeof details !== "object" || Array.isArray(details)) {
    throw new Error("details.json must contain a gallery object.");
  }
  return details;
}

function planPhotos(source, existingFiles) {
  const inputs = readGalleryImageFiles(source).filter((file) => fs.statSync(path.join(source, file)).isFile());
  if (inputs.length === 0) throw new Error("The export folder has no JPEG, PNG, or WebP photos.");

  const existing = new Set(existingFiles.map((file) => file.toLowerCase()));
  const planned = new Map();

  for (const input of inputs) {
    const name = path.parse(input).name;
    const slug = gallerySlug(name.normalize("NFKD").replace(/\p{M}/gu, ""));
    const stem = slug && slug.length <= 180
      ? slug
      : `photo-${createHash("sha256").update(name).digest("hex").slice(0, 12)}`;
    const file = `${stem}.webp`;
    if (planned.has(file)) {
      throw new Error(`"${planned.get(file)}" and "${input}" both map to "${file}". Rename one of the exports.`);
    }
    planned.set(file, input);
  }

  return [...planned].map(([file, input]) => ({ file, input, skip: existing.has(file) }));
}

async function cameraFromExif(exif) {
  if (!exif) return;

  const tiff = exif.subarray(0, exifHeader.length).equals(exifHeader) ? exif.subarray(exifHeader.length) : exif;
  const tags = await exifr.parse(tiff, Object.values(cameraTags));
  if (!tags) return;

  return normalizeCameraSettings(Object.fromEntries(
    Object.entries(cameraTags).map(([field, tag]) => [field, tags[tag]])
  ));
}

function describeCameraSettings(camera) {
  if (!camera) return "no camera settings";

  const missing = Object.keys(cameraTags).filter((field) => camera[field] === undefined);
  return missing.length ? `missing camera settings: ${missing.join(", ")}` : "camera settings found";
}

async function preparePhoto(source, input, output) {
  try {
    const image = sharp(path.join(source, input));
    const metadata = await image.metadata();
    if (!imageFormats.has(metadata.format) || metadata.pages > 1) {
      throw new Error("Expected a still JPEG, PNG, or WebP image.");
    }

    let camera;
    try {
      camera = await cameraFromExif(metadata.exif);
    } catch {
      console.warn(`Could not read EXIF from "${input}".`);
    }

    if (!output) return { camera };

    const { width, height } = await image
      .autoOrient()
      .resize({ width: maxImageEdge, height: maxImageEdge, fit: "inside", withoutEnlargement: true })
      .webp({ quality: 85 })
      .toFile(output);

    return { camera, dimensions: { width, height } };
  } catch (error) {
    throw new Error(`Could not import "${input}": ${error.message}`, { cause: error });
  }
}

function publishGallery(folder, staged, state, files, details) {
  const current = readGalleryState(folder);
  if (current.exists !== state.exists || current.json !== state.json ||
      JSON.stringify(current.files) !== JSON.stringify(state.files)) {
    throw new Error("The gallery changed during import. Run the command again.");
  }

  const json = `${JSON.stringify(details, null, 2)}\n`;
  const stagedDetails = path.join(staged, "details.json");
  fs.writeFileSync(stagedDetails, json);

  if (!state.exists) {
    fs.mkdirSync(galleriesDir, { recursive: true });
    fs.renameSync(staged, folder);
    return;
  }

  const installed = [];
  try {
    for (const file of files) {
      const destination = path.join(folder, file);
      fs.linkSync(path.join(staged, file), destination);
      installed.push(destination);
    }
    fs.renameSync(stagedDetails, path.join(folder, "details.json"));
  } catch (error) {
    for (const file of installed) fs.unlinkSync(file);
    throw error;
  }
}

async function importGallery(source, slug, staged) {
  const folder = findGalleryFolder(slug);
  const state = readGalleryState(folder);
  if (state.exists && source === fs.realpathSync(folder)) {
    throw new Error("Choose an export folder outside the destination gallery.");
  }
  const existingDetails = readDetails(state.json);
  const plan = planPhotos(source, state.files);
  const prepared = new Map();

  for (const { input, file, skip } of plan) {
    if (skip) {
      console.log(`Skip "${input}" (already have "${file}").`);
      continue;
    }
    const output = staged && path.join(staged, file);
    const metadata = await preparePhoto(source, input, output);
    prepared.set(file, metadata);
    const cameraNote = describeCameraSettings(metadata.camera);
    console.log(`${staged ? "Prepared" : "Would add"} "${input}" as "${file}" (${cameraNote}).`);
  }

  if (!staged) {
    console.log(`Dry run: ${prepared.size} new photo(s) for ${path.relative(process.cwd(), folder)}.`);
    return;
  }
  if (prepared.size === 0) {
    console.log("No new photos to import.");
    return;
  }

  const additions = [...prepared.keys()];
  const details = normalizeGalleryDetails(
    existingDetails, [...state.files, ...additions], titleFromFolder(path.basename(folder))
  );
  details.photos = details.photos.map((photo) => {
    const metadata = prepared.get(photo.file);
    if (!metadata) return photo;

    const { file, alt, caption } = photo;
    const camera = normalizeCameraSettings({ ...metadata.camera, ...photo.camera });
    return { file, alt, caption, dimensions: metadata.dimensions, ...(camera && { camera }) };
  });

  publishGallery(folder, staged, state, additions, details);
  console.log(`Imported ${additions.length} photo(s) to ${path.relative(process.cwd(), folder)}.`);
}

async function main() {
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: { slug: { type: "string" }, "dry-run": { type: "boolean" }, help: { type: "boolean", short: "h" } },
  });
  if (values.help) {
    console.log(usage);
    return;
  }

  const slug = values.slug;
  if (positionals.length !== 1 || !slug || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
    throw new Error(`Supply an export folder and a lowercase, hyphen-separated slug.\n${usage}`);
  }
  const source = fs.realpathSync(positionals[0]);
  if (values["dry-run"]) {
    await importGallery(source, slug);
    return;
  }

  fs.mkdirSync(stagingDir, { recursive: true });
  const workDir = path.join(stagingDir, slug);
  try {
    fs.mkdirSync(workDir);
  } catch (error) {
    if (error.code === "EEXIST") throw new Error(`An import is already staged for "${slug}" at ${workDir}.`);
    throw error;
  }

  try {
    const staged = path.join(workDir, "photos");
    fs.mkdirSync(staged);
    await importGallery(source, slug, staged);
  } finally {
    fs.rmSync(workDir, { recursive: true, force: true });
  }
}

main().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
