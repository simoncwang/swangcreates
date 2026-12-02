import fs from "fs";
import path from "path";
import process from "process";
import { normalizeGalleryDetails, readGalleryImageFiles } from "../lib/galleryMetadata.mjs";

const galleriesDir = path.join(process.cwd(), "public/galleries");
const mode = process.argv.includes("--check") ? "check" : "sync";

function titleFromFolder(folder) {
  return folder
    .replace(/[_-]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function jsonString(value) {
  return `${JSON.stringify(value, null, 2)}\n`;
}

function main() {
  if (!fs.existsSync(galleriesDir)) {
    console.log("No public/galleries directory found.");
    return;
  }

  const folders = fs
    .readdirSync(galleriesDir)
    .filter((folder) => fs.statSync(path.join(galleriesDir, folder)).isDirectory())
    .sort();

  let hadIssues = false;

  for (const folder of folders) {
    const folderPath = path.join(galleriesDir, folder);
    const detailsPath = path.join(folderPath, "details.json");
    const files = readGalleryImageFiles(folderPath);

    let currentJson = "";
    let existingDetails = null;
    try {
      if (fs.existsSync(detailsPath)) {
        currentJson = fs.readFileSync(detailsPath, "utf-8");
        existingDetails = JSON.parse(currentJson);
      }
    } catch (error) {
      hadIssues = true;
      console.error(`${folder}: invalid details.json (${error.message})`);
      continue;
    }

    if (files.length === 0) {
      hadIssues = true;
      console.error(`${folder}: has no supported image files`);
    }

    const nextDetails = normalizeGalleryDetails(existingDetails, files, titleFromFolder(folder));
    const nextJson = jsonString(nextDetails);

    if (mode === "check") {
      if (nextJson !== currentJson) {
        hadIssues = true;
        console.error(`${folder}: details.json is out of sync; run npm run galleries:sync`);
      }
      continue;
    }

    if (nextJson !== currentJson) {
      fs.writeFileSync(detailsPath, nextJson);
      console.log(`${folder}: wrote details.json`);
    } else {
      console.log(`${folder}: details.json already up to date`);
    }
  }

  if (hadIssues) {
    process.exitCode = 1;
  }
}

main();
