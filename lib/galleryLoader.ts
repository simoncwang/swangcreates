import fs from "fs";
import path from "path";
import { normalizeGalleryDetails, readGalleryImageFiles } from "./galleryMetadata.mjs";
import type { PhotoDetails } from "./galleryMetadata.mjs";

export type Photo = PhotoDetails & {
  src: string;
};

export type Gallery = {
  slug: string;   // URL safe
  title: string;  // Display title
  subtitle: string;
  youtube: string;
  cover: string;
  folder: string; // Actual folder name
  photos: Photo[];
};

const galleriesDir = path.join(process.cwd(), "public/galleries");

function slugify(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)+/g, "");
}

function readDetails(folderPath: string, folder: string): unknown {
  const detailsPath = path.join(folderPath, "details.json");
  if (!fs.existsSync(detailsPath)) return {};

  try {
    const details = JSON.parse(fs.readFileSync(detailsPath, "utf-8"));
    if (!details || typeof details !== "object" || Array.isArray(details)) {
      console.warn(`details.json in ${folder} must be an object.`);
      return {};
    }
    return details;
  } catch (err) {
    console.warn(`Invalid details.json in ${folder}`, err);
    return {};
  }
}

export function getAllGalleries(): Gallery[] {
  if (!fs.existsSync(galleriesDir)) return [];

  const folders = fs.readdirSync(galleriesDir).filter((f) =>
    fs.statSync(path.join(galleriesDir, f)).isDirectory()
  );

  return folders.map((folder) => loadGallery(folder));
}

export function getGallery(slug: string): Gallery | null {
  const galleries = getAllGalleries();
  return galleries.find((g) => g.slug === slug) || null;
}

function loadGallery(folder: string): Gallery {
  const folderPath = path.join(galleriesDir, folder);
  const files = readGalleryImageFiles(folderPath);
  const details = normalizeGalleryDetails(readDetails(folderPath, folder), files, folder);

  return {
    ...details,
    slug: slugify(folder),
    folder,
    photos: details.photos.map((photo) => ({
      ...photo,
      src: `/galleries/${folder}/${photo.file}`,
      alt: photo.alt.trim() ? photo.alt : `${details.title} photo`,
    })),
  };
}
