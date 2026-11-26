import "server-only";
import sharp from "sharp";

export async function processCatalogPhoto(file: Blob) {
  const source = sharp(Buffer.from(await file.arrayBuffer()), {
    limitInputPixels: 40_000_000,
    failOn: "error",
  });
  const metadata = await source.metadata();
  if (!["jpeg", "png", "webp"].includes(metadata.format ?? "") || (metadata.pages ?? 1) > 1) {
    throw new Error("Unsupported catalog image format");
  }
  return source
    .rotate()
    .resize({ width: 1600, height: 1600, fit: "inside", withoutEnlargement: true })
    .webp({ quality: 84 })
    .toBuffer();
}
