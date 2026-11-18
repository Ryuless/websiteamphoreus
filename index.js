import fs from "fs";
import path from "path";
import { execSync } from "child_process";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const botDir = path.join(__dirname, "bot");
const botDiscordJs = path.join(botDir, "node_modules", "discord.js");

// Auto-install bot dependencies if deployed from repository root (e.g. bot-hosting.net Git deploy)
if (!fs.existsSync(botDiscordJs)) {
  console.log("[Launcher] Installing Discord Bot dependencies in ./bot ...");
  execSync("npm install --omit=dev", { cwd: botDir, stdio: "inherit" });
}

await import("./bot/src/index.js");
