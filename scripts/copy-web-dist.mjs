import { cpSync, existsSync, rmSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const src = resolve(root, "web/dist");
const dest = resolve(root, "dist");

if (!existsSync(src)) {
  throw new Error("web/dist is missing; run the web production build first");
}

rmSync(dest, { recursive: true, force: true });
cpSync(src, dest, { recursive: true });
