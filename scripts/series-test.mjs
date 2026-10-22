// Runs runChecks() from every library of one series in node.
// Usage: node scripts/series-test.mjs <series>   (e.g. modular-forms; exit code 1 on any failure)
//
// Libraries in docs/<series>/lib/ are browser scripts that attach a global (Mod, QC, Li, ...)
// to window, or set module.exports. Each is loaded into one shared sandbox, in name order, so
// a helper can use a global attached by a library loaded before it. A library that touches the
// DOM at load time is reported as not loadable and skipped. Any global or module.exports that
// has a runChecks() function is run; runChecks returns [{name, ok, detail}].
import { readdirSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";
import vm from "node:vm";

const series = process.argv[2];
if (!series) { console.log("usage: node scripts/series-test.mjs <series>"); process.exit(2); }
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const lib = path.join(root, "docs", series, "lib");

const sandbox = { console, setTimeout, clearTimeout, performance };
sandbox.window = sandbox; sandbox.self = sandbox; sandbox.globalThis = sandbox;
const ctx = vm.createContext(sandbox);

let total = 0, failed = 0;
const seen = new Set();
const files = readdirSync(lib).filter((f) => f.endsWith(".js")).sort();
// Shared libraries first (no NN- prefix), then per-article helpers.
files.sort((a, b) => (/^\d/.test(a) - /^\d/.test(b)) || a.localeCompare(b));
for (const file of files) {
  const before = new Set(Object.keys(sandbox));
  const mod = { exports: {} };
  sandbox.module = mod; sandbox.exports = mod.exports;
  try { vm.runInContext(readFileSync(path.join(lib, file), "utf8"), ctx, { filename: file }); }
  catch (e) { console.log(`-- ${file}: not loadable in node (${String(e.message).split("\n")[0]})`); continue; }
  const apis = Object.keys(sandbox).filter((k) => !before.has(k)).map((k) => sandbox[k]);
  if (mod.exports && Object.keys(mod.exports).length) apis.push(mod.exports);
  const runnable = [...new Set(apis)].filter((a) => a && typeof a.runChecks === "function" && !seen.has(a));
  if (!runnable.length) { console.log(`-- ${file}: no runChecks`); continue; }
  for (const api of runnable) {
    seen.add(api);
    console.log(`== ${file}`);
    let results;
    try { results = api.runChecks(); }
    catch (e) { results = [{ name: "runChecks threw", ok: false, detail: String(e) }]; }
    for (const r of results) {
      total++; if (!r.ok) failed++;
      console.log(`${r.ok ? "PASS" : "FAIL"} ${r.name}${r.detail ? `  (${r.detail})` : ""}`);
    }
  }
}
console.log(`\n${total - failed} / ${total} passed`);
process.exit(failed ? 1 : 0);
