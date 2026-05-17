import { spawn } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const rootDir = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const webDir = resolve(rootDir, "apps/web");
const envPath = resolve(rootDir, ".env.local");
const command = process.argv[2] || "dev";
const args = process.argv.slice(3);

function loadEnvFile(path) {
  if (!existsSync(path)) {
    return {};
  }

  return readFileSync(path, "utf8")
    .split(/\r?\n/)
    .reduce((env, line) => {
      const trimmedLine = line.trim();

      if (!trimmedLine || trimmedLine.startsWith("#")) {
        return env;
      }

      const separatorIndex = trimmedLine.indexOf("=");

      if (separatorIndex === -1) {
        return env;
      }

      const key = trimmedLine.slice(0, separatorIndex).trim();
      const value = trimmedLine.slice(separatorIndex + 1).trim();

      env[key] = value.replace(/^["']|["']$/g, "");
      return env;
    }, {});
}

const nextBin = resolve(rootDir, "node_modules/next/dist/bin/next");
const child = spawn(process.execPath, [nextBin, command, ...args], {
  cwd: webDir,
  env: {
    ...process.env,
    ...loadEnvFile(envPath),
  },
  stdio: "inherit",
});

child.on("exit", (code, signal) => {
  if (signal) {
    process.kill(process.pid, signal);
    return;
  }

  process.exit(code ?? 0);
});
