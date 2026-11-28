import { readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import tailwindcss from "@tailwindcss/vite";
import { build } from "vite";

const root = fileURLToPath(new URL(".", import.meta.url));
const local = process.argv.includes("--local");
const folder = local ? "leetcode-extension-local" : "leetcode-extension";
const outDir = fileURLToPath(new URL(`../build/${folder}/`, import.meta.url));
const apiUrl = local ? "http://127.0.0.1:8080/api/" : "https://revisor.up.railway.app/api/";
const appUrl = local ? "http://localhost:5173/" : "https://revisor-free.web.app/";

await build({
  configFile: false,
  root,
  base: "./",
  publicDir: false,
  define: {
    __REVISOR_API_URL__: JSON.stringify(apiUrl),
    __REVISOR_APP_URL__: JSON.stringify(appUrl),
  },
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
