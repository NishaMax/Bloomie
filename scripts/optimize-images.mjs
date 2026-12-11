import sharp from "sharp";
import { mkdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const productsDir = path.join(root, "public", "products");
const brandDir = path.join(root, "public", "brand");

await mkdir(productsDir, { recursive: true });
await mkdir(brandDir, { recursive: true });

const productImages = [
  ["Rs600.jpeg", "crimson-rose"],
  ["Rs1200 (1).jpeg", "blue-daydream"],
  ["Rs1200 (2).jpeg", "blush-celebration"],
  ["Rs1500 (1).jpeg", "ruby-ivory"],
];

for (const [filename, slug] of productImages) {
  const input = path.join(root, filename);
  for (const width of [480, 960]) {
    await sharp(input)
      .rotate()
      .resize({ width, withoutEnlargement: true })
      .webp({ quality: 84, effort: 5 })
      .toFile(path.join(productsDir, `${slug}-${width}.webp`));
  }
}

await sharp(path.join(root, "Logo.jpeg"))
  .rotate()
  .resize({ width: 720, height: 720, fit: "inside", withoutEnlargement: true })
  .webp({ quality: 88, effort: 5 })
  .toFile(path.join(brandDir, "bloomie-logo.webp"));

console.log("Created responsive product photos and a web-sized logo. Source files were not changed.");