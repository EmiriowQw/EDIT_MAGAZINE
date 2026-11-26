import { mkdir, writeFile, readFile } from "node:fs/promises";

const root = new URL("../public/", import.meta.url);
await mkdir(new URL("images/", root), { recursive: true });
await mkdir(new URL("fonts/", root), { recursive: true });
const assets = [
  ["campaign", "photo-1539109136881-3be0616acf4b", 1400],
  ["dress", "photo-1539008835657-9e8e9680c956", 1000],
  ["blazer", "photo-1594633312681-425c7b97ccd1", 1000],
  ["knit", "photo-1434389677669-e08b4cac3105", 1000],
  ["bag", "photo-1548036328-c9fa89d128fa", 900],
  ["dress-black", "photo-1595777457583-95e059d581b8", 1000],
  ["shirt", "photo-1598554747436-c9293d6a588f", 1000],
  ["jacket", "photo-1591047139829-d91aecb6caea", 1000],
  ["detail", "photo-1551028719-00167b16eac5", 900],
];

async function download(url, path) {
  try {
    if ((await readFile(path)).length > 1000) return;
  } catch {}
  let last;
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const response = await fetch(url, { signal: AbortSignal.timeout(45000) });
      if (!response.ok) throw new Error(`HTTP ${response.status}: ${url}`);
      const bytes = Buffer.from(await response.arrayBuffer());
      if (bytes.length < 1000) throw new Error(`Invalid asset: ${url}`);
      await writeFile(path, bytes);
      console.log(
        `Saved ${path.pathname.split("/").pop()} (${Math.round(bytes.length / 1024)} KB)`,
      );
      return;
    } catch (error) {
      last = error;
    }
  }
  throw last;
}

// Concurrency is limited to keep asset acquisition reproducible on slower connections.
for (let i = 0; i < assets.length; i += 3) {
  await Promise.all(
    assets
      .slice(i, i + 3)
      .map(([name, id, width]) =>
        download(
          `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${width}&q=85`,
          new URL(`images/${name}.jpg`, root),
        ),
      ),
  );
}

const fontUrl =
  "https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400..600;1,400..500&family=Manrope:wght@400..700&display=swap";
let fontCss;
for (let attempt = 0; attempt < 3; attempt++) {
  try {
    const response = await fetch(fontUrl, {
      signal: AbortSignal.timeout(45000),
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36",
      },
    });
    if (!response.ok) throw new Error(`Font stylesheet: HTTP ${response.status}`);
    fontCss = await response.text();
    if (!fontCss.includes("@font-face")) throw new Error("Font CSS does not contain font faces");
    break;
  } catch (error) {
    if (attempt === 2) throw error;
  }
}
let localCss = fontCss;
for (const remote of new Set(fontCss.match(/https:\/\/fonts\.gstatic\.com\/[^)\s]+/g) ?? [])) {
  const filename = remote.split("/").pop();
  await download(remote, new URL(`fonts/${filename}`, root));
  localCss = localCss.replaceAll(remote, `/fonts/${filename}`);
}
await writeFile(new URL("fonts/fonts.css", root), localCss);
await writeFile(new URL("../src/app/fonts.css", root), localCss);
await download(
  "https://raw.githubusercontent.com/google/fonts/main/ofl/cormorantgaramond/OFL.txt",
  new URL("fonts/CormorantGaramond-OFL.txt", root),
);
await download(
  "https://raw.githubusercontent.com/google/fonts/main/ofl/manrope/OFL.txt",
  new URL("fonts/Manrope-OFL.txt", root),
);
console.log("Asset download complete.");
