import { readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import tailwindcss from "@tailwindcss/vite";
import { build } from "vite";
import { getRevisorEndpoints } from "./revisor-endpoints.js";

const root = fileURLToPath(new URL(".", import.meta.url));
const local = process.argv.includes("--local");
const mode = local ? "local-extension" : "production";
const folder = local ? "leetcode-extension-local" : "leetcode-extension";
const outDir = fileURLToPath(new URL(`../build/${folder}/`, import.meta.url));
const { apiUrl } = getRevisorEndpoints(mode);

await build({
  configFile: false,
  root,
  mode,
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

const manifest = JSON.parse(await readFile(join(root, "manifest.json"), "utf8"));
manifest.host_permissions = [`${new URL(apiUrl).origin}/*`];
if (local) manifest.name += " (Local)";
await writeFile(join(outDir, "manifest.json"), `${JSON.stringify(manifest, null, 2)}\n`);
