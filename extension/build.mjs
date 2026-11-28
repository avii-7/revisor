import { copyFile } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import tailwindcss from "@tailwindcss/vite";
import { build } from "vite";

const root = fileURLToPath(new URL(".", import.meta.url));
const outDir = fileURLToPath(new URL("../build/leetcode-extension/", import.meta.url));

await build({
  configFile: false,
  root,
  base: "./",
  publicDir: false,
  plugins: [tailwindcss()],
  build: {
    outDir,
    emptyOutDir: true,
    modulePreload: false,
    rolldownOptions: { input: join(root, "popup.html") },
  },
});

await copyFile(join(root, "manifest.json"), join(outDir, "manifest.json"));
