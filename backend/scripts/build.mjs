import { execSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const backendDir = path.resolve(__dirname, "..");
const frontendDir = path.resolve(backendDir, "../frontend");

console.log("[Build] Compiling backend TypeScript...");
execSync("npx tsc", { cwd: backendDir, stdio: "inherit" });

if (fs.existsSync(path.join(frontendDir, "package.json"))) {
  const frontendModules = path.join(frontendDir, "node_modules");
  if (!fs.existsSync(frontendModules)) {
    console.log("[Build] Installing frontend dependencies...");
    execSync("npm install --include=dev", { cwd: frontendDir, stdio: "inherit" });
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
