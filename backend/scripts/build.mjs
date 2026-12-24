import { execSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const backendDir = path.resolve(__dirname, "..");
const frontendDir = path.resolve(backendDir, "../frontend");
const binExt = process.platform === "win32" ? ".cmd" : "";
const backendTscBin = path.join(backendDir, "node_modules", ".bin", `tsc${binExt}`);
const frontendViteBin = path.join(frontendDir, "node_modules", ".bin", `vite${binExt}`);

if (!fs.existsSync(backendTscBin)) {
  console.log("[Build] Installing backend build dependencies (including devDependencies)...");
  execSync("npm install --include=dev --no-audit --no-fund", {
    cwd: backendDir,
    stdio: "inherit",
  });
}

console.log("[Build] Compiling backend TypeScript...");
execSync(`"${backendTscBin}"`, { cwd: backendDir, stdio: "inherit" });

if (fs.existsSync(path.join(frontendDir, "package.json"))) {
  if (!fs.existsSync(frontendViteBin)) {
    console.log("[Build] Installing frontend build dependencies (including devDependencies)...");
    execSync("npm install --include=dev --no-audit --no-fund", {
      cwd: frontendDir,
      stdio: "inherit",
    });
  }
  console.log("[Build] Building backend admin dashboard UI bundle...");
  execSync("npm run build", {
    cwd: frontendDir,
    stdio: "inherit",
    env: {
      ...process.env,
      NODE_ENV: "production",
      VITE_APP_MODE: "admin",
      VITE_API_URL: process.env.VITE_API_URL || "/api",
      VITE_BACKEND_URL: process.env.VITE_BACKEND_URL || "",
    },
  });
}
