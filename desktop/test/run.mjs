/* Starts a finished app, runs checks.js in it, takes a picture, and checks that an export reaches the disk.
   node run.mjs self <app.exe> <picture>         Windows, a build with the feature "selftest"
   node run.mjs port <number> <picture>          Android, after adb forward
   node run.mjs webdriver <binary> <picture>     Linux (WebKitWebDriver) */
import fs from "node:fs"; import os from "node:os"; import path from "node:path"; import { spawn } from "node:child_process"; import { fileURLToPath } from "node:url";
const [kind, target, picture] = process.argv.slice(2), code = fs.readFileSync(path.join(path.dirname(fileURLToPath(import.meta.url)), "checks.js"), "utf8");
const wait = (ms) => new Promise((r) => setTimeout(r, ms)), kids = [];
const later = async (what, fn, n = 90) => { let e; for (let i = 0; i < n; i++) { try { const v = await fn(); if (v) return v } catch (x) { e = x } await wait(1000) } throw new Error(what + " did not happen" + (e ? ": " + e.message : "")) };
const downloads = path.join(os.homedir(), "Downloads"), saved = () => { try { return fs.readdirSync(downloads).filter((n) => /\.xlsx$/i.test(n)).map((n) => path.join(downloads, n)).filter((p) => fs.statSync(p).size > 1000) } catch { return [] } };
fs.mkdirSync(downloads, { recursive: true });

async function cdp(port) {
  const page = await later("The app page", async () => (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find((p) => p.type === "page" && !/^about:/.test(p.url)));
  console.log("page:", page.url);
  const ws = new WebSocket(page.webSocketDebuggerUrl); await new Promise((r, j) => { ws.onopen = r; ws.onerror = () => j(new Error("no connection")) });
  let id = 0; const open = new Map(); ws.onmessage = (m) => { const d = JSON.parse(m.data); open.get(d.id)?.(d) };
  const send = (method, params) => new Promise((r) => { open.set(++id, r); ws.send(JSON.stringify({ id, method, params })) });
  const r = await send("Runtime.evaluate", { expression: code, awaitPromise: true, returnByValue: true });
  if (r.result?.exceptionDetails) throw new Error(JSON.stringify(r.result.exceptionDetails).slice(0, 600));
  const shot = await send("Page.captureScreenshot", { format: "png" }); if (shot.result?.data) fs.writeFileSync(picture, Buffer.from(shot.result.data, "base64"));
  return JSON.parse(r.result.result.value);
}
async function self(app) {
  const js = path.resolve("test-out/checks-only.js"), out = path.resolve("test-out/self.json");
  fs.writeFileSync(js, code.replace(/^\/\*.*?\*\//s, "").trim());
  kids.push(spawn(app, [], { stdio: "inherit", env: { ...process.env, SO_TEST: js, SO_OUT: out } }));
  return JSON.parse(await later("The result", () => fs.existsSync(out) && fs.readFileSync(out, "utf8"), 180));
}
async function webdriver(binary) {
  kids.push(spawn("WebKitWebDriver", ["--port=4444"], { stdio: "inherit", env: { ...process.env, TAURI_WEBVIEW_AUTOMATION: "true" } }));
  const call = async (method, p, body) => { const r = await (await fetch("http://127.0.0.1:4444" + p, { method, headers: { "content-type": "application/json" }, body: body && JSON.stringify(body) })).json(); if (r.value?.error) throw new Error(r.value.error + ": " + r.value.message); return r.value };
  const s = await later("The driver", () => call("POST", "/session", { capabilities: { alwaysMatch: { "webkitgtk:browserOptions": { binary, args: [] } } } }), 20);
  const base = "/session/" + s.sessionId; await call("POST", base + "/timeouts", { script: 180000 });
  await later("The app page", async () => /tauri/.test(await call("GET", base + "/url")), 40);
  const v = await call("POST", base + "/execute/async", { script: `const done = arguments[arguments.length - 1]; (${code.replace(/^\/\*.*?\*\//s, "").trim()}).then(done, (e) => done(JSON.stringify({ ok: false, error: String(e && e.stack || e) })))`, args: [] });
  fs.writeFileSync(picture, Buffer.from(await call("GET", base + "/screenshot"), "base64"));
  return JSON.parse(v);
}
let bad = 0;
try {
  const r = kind === "webdriver" ? await webdriver(target) : kind === "self" ? await self(target) : await cdp(target);
  if (kind !== "port") { r.export = await later("The export", () => saved()[0], 15).catch((e) => String(e.message)); if (!saved().length) r.ok = false }
  console.log(JSON.stringify(r, null, 1)); fs.writeFileSync(picture.replace(/\.png$/, ".json"), JSON.stringify(r, null, 1)); if (!r.ok) bad = 1;
} catch (e) { console.error(e); fs.writeFileSync(picture.replace(/\.png$/, ".json"), JSON.stringify({ ok: false, error: String(e) })); bad = 1 }
for (const k of kids) k.kill();
process.exit(bad);
