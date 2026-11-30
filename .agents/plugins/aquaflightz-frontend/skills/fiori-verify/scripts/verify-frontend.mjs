import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import crypto from "node:crypto";
import { spawnSync, spawn } from "node:child_process";

const pluginDir = path.resolve(import.meta.dirname, "../../..");
const repoRoot = path.resolve(pluginDir, "../../..");
const withMockProbe = process.argv.includes("--with-mock-probe");

const steps = [];
let allPassed = true;

function runNpmScript(scriptName) {
  const res =
    process.platform === "win32"
      ? spawnSync("cmd.exe", ["/c", "npm", "run", scriptName], { cwd: repoRoot, encoding: "utf8" })
      : spawnSync("npm", ["run", scriptName], { cwd: repoRoot, encoding: "utf8" });
  const passed = res.status === 0;
  if (!passed) allPassed = false;
  steps.push({
    step: `npm run ${scriptName}`,
    passed,
    exitCode: res.status,
    outputTail: (res.stdout + "\n" + res.stderr).trim().split(/\r?\n/).slice(-15),
  });
}

async function runMockProbe() {
  return new Promise((resolve) => {
    const port = 8089;
    const child =
      process.platform === "win32"
        ? spawn("cmd.exe", ["/c", "npx", "--no-install", "ui5", "serve", "--config", "./ui5-mock.yaml", "--port", String(port)], {
            cwd: repoRoot,
            stdio: ["ignore", "pipe", "pipe"],
          })
        : spawn("npx", ["--no-install", "ui5", "serve", "--config", "./ui5-mock.yaml", "--port", String(port)], {
            cwd: repoRoot,
            stdio: ["ignore", "pipe", "pipe"],
          });

    let logs = "";
    let settled = false;
    let baseUrl = `http://localhost:${port}`;

    const cleanup = () => {
      if (child.pid) {
        try {
          if (process.platform === "win32") {
            spawnSync("taskkill", ["/PID", String(child.pid), "/T", "/F"], { stdio: "ignore" });
          } else {
            child.kill("SIGTERM");
          }
        } catch {
          // ignore
        }
      }
    };

    const finish = (passed, detail) => {
      if (settled) return;
      settled = true;
      cleanup();
      if (!passed) allPassed = false;
      steps.push({
        step: "mockserver-probe (ui5-mock.yaml)",
        passed,
        detail,
      });
      resolve();
    };

    const timeout = setTimeout(() => {
      finish(false, `Timed out waiting for mockserver. Logs tail: ${logs.slice(-400)}`);
    }, 45000);

    const checkUrl = async (urlCandidate) => {
      try {
        const metaUrl = `${urlCandidate.replace(/\/$/, "")}/sap/opu/odata4/sap/zapi_backend_o4/srvd_a2x/sap/zapi_backend_o4/0001/$metadata`;
        const resp = await fetch(metaUrl);
        if (resp.ok) {
          const text = await resp.text();
          if (text.includes("ZC_TBL_SUPPL_TEXT")) {
            clearTimeout(timeout);
            finish(true, `HTTP ${resp.status} verified ZC_TBL_SUPPL_TEXT at ${metaUrl}`);
            return true;
          }
        }
      } catch {
        // Server not ready yet
      }
      return false;
    };

    child.stdout.on("data", (chunk) => {
      const str = chunk.toString();
      logs += str;
      const urlMatch = str.match(/https?:\/\/(?:localhost|127\.0\.0\.1):\d+/i);
      if (urlMatch) {
        baseUrl = urlMatch[0];
      }
    });
    child.stderr.on("data", (chunk) => {
      logs += chunk.toString();
    });

    const pollInterval = setInterval(async () => {
      if (settled) {
        clearInterval(pollInterval);
        return;
      }
      const ok = await checkUrl(baseUrl);
      if (ok) clearInterval(pollInterval);
    }, 1000);

    child.on("exit", (code) => {
      if (!settled) {
        clearTimeout(timeout);
        clearInterval(pollInterval);
        finish(false, `Mockserver exited early with code ${code}. Logs: ${logs.slice(-400)}`);
      }
    });
  });
}

runNpmScript("ts-typecheck");
runNpmScript("lint");
runNpmScript("build");

if (withMockProbe) {
  await runMockProbe();
}

const repoHash = crypto.createHash("sha256").update(repoRoot.toLowerCase()).digest("hex").slice(0, 12);
const stampPath = path.join(os.tmpdir(), `aquaflightz-frontend-${repoHash}.stamp.json`);

const result = {
  repo: "frontend",
  passed: allPassed,
  timestamp: new Date().toISOString(),
  steps,
};

if (allPassed) {
  fs.writeFileSync(stampPath, JSON.stringify(result, null, 2), "utf8");
}

console.log(JSON.stringify(result, null, 2));
process.exit(allPassed ? 0 : 1);
