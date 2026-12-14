/**
 * Quick backend connectivity test — does not print secrets.
 * Usage: node scripts/test-backend.mjs [username]
 */
import { loadEnv } from "vite";
import { readFileSync } from "node:fs";

Object.assign(process.env, loadEnv("development", process.cwd(), ""));

const url = process.env.APPS_SCRIPT_WEB_APP_URL;
const apiKey = process.env.APPS_SCRIPT_API_KEY;
const sessionSecret = process.env.SESSION_SECRET;

function status(name, ok, detail = "") {
  console.log(`${ok ? "OK" : "FAIL"}  ${name}${detail ? `: ${detail}` : ""}`);
}

if (!sessionSecret || sessionSecret.length < 32) {
  status("SESSION_SECRET", false, sessionSecret ? "too short (need 32+ chars)" : "missing");
} else {
  status("SESSION_SECRET", true, "configured");
}

if (!url) {
  status("APPS_SCRIPT_WEB_APP_URL", false, "missing");
} else {
  status("APPS_SCRIPT_WEB_APP_URL", true, "configured");
}

if (!apiKey) {
  status("APPS_SCRIPT_API_KEY", false, "missing");
} else {
  status("APPS_SCRIPT_API_KEY", true, "configured");
}

if (!url || !apiKey) {
  process.exit(1);
}

async function postAppsScript(body) {
  return fetch(url, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body,
  });
}

try {
  const pingBody = JSON.stringify({ apiKey, action: "ping" });
  const res = await postAppsScript(pingBody);
  status("HTTP response", res.ok, `status ${res.status}`);
  const body = await res.json();
  if (body.ok && body.data === "pong") {
    status("ping", true);
  } else {
    status("ping", false, body.error ?? JSON.stringify(body));
  }

  const username = process.argv[2];
  if (username) {
    const findBody = JSON.stringify({ apiKey, action: "findAccount", params: { username } });
    const findRes = await postAppsScript(findBody);
    const findJson = await findRes.json();
    if (findJson.ok) {
      status("findAccount", true, `found ${findJson.data?.role ?? "account"}`);
    } else {
      status("findAccount", false, findJson.error ?? "unknown error");
    }
  }
} catch (err) {
  const cause = err instanceof Error && "cause" in err ? err.cause : undefined;
  const detail =
    cause instanceof Error
      ? `${err.message} (${cause.message})`
      : err instanceof Error
        ? err.message
        : String(err);
  status("backend call", false, detail);
  process.exit(1);
}
