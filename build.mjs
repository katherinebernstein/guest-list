import { copyFile, readFile, writeFile } from "node:fs/promises";
import { build } from "esbuild";

for (const [family, weights] of [
  ["limelight", [400]],
  ["dm-sans", [500, 700, 800]],
]) {
  const folder = `node_modules/@fontsource/${family}`;
  for (const weight of weights) {
    await copyFile(
      `${folder}/files/${family}-latin-${weight}-normal.woff2`,
      `docs/${family}-${weight}.woff2`,
    );
  }
  await copyFile(`${folder}/LICENSE`, `docs/${family}-license.txt`);
}
await copyFile("node_modules/zod/LICENSE", "docs/zod-license.txt");
const { outputFiles } = await build({
  entryPoints: ["game.mjs"],
  bundle: true,
  minify: true,
  write: false,
  format: "iife",
});
const html = await readFile("page.html.in", "utf8");
const style = await readFile("style.css", "utf8");
const cat = await readFile("host.svg", "utf8");
await writeFile(
  "docs/index.html",
  html
    .replace("<!-- style -->", () => `<style>${style}</style>`)
    .replace("<!-- host -->", () => cat)
    .replace("<!-- game -->", () => `<script>${outputFiles[0].text}</script>`),
);
