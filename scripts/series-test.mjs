// Runs runChecks() from every library of one series in node.
// Usage: node scripts/series-test.mjs <series>   (e.g. modular-forms; exit code 1 on any failure)
//
// Libraries in docs/<series>/lib/ are browser scripts that attach a global (Mod, QC, Li, ...)
// to window. Each is loaded into one shared sandbox with no `module`, as in the browser, in
// name order, so a helper can use a global attached by a library loaded before it. A library
// that touches the DOM at load time is reported as not loadable and skipped. Any new global that has a
// runChecks() function is run; runChecks returns [{name, ok, detail}]. Data files in docs/<series>/data/
// (*.js, e.g. window.INTEL_LAB = ...) load after the shared libraries and before the NN- helpers, so
// checks that need a data global run here too; one that fails to load is skipped the same way.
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
// Shared libraries first (no NN- prefix), then data files, then per-article helpers.
files.sort((a, b) => (/^\d/.test(a) - /^\d/.test(b)) || a.localeCompare(b));
const dataDir = path.join(root, "docs", series, "data");
let data = [];
try { data = readdirSync(dataDir).filter((f) => f.endsWith(".js")).sort().map((f) => "../data/" + f); } catch (e) { /* no data dir */ }
const shared = files.findIndex((f) => /^\d/.test(f));
files.splice(shared < 0 ? files.length : shared, 0, ...data);
for (const file of files) {
  const before = new Set(Object.keys(sandbox));
  const name = file.replace(/^\.\.\//, "");
  try { vm.runInContext(readFileSync(path.join(lib, file), "utf8"), ctx, { filename: name }); }
  catch (e) { console.log(`-- ${name}: not loadable in node (${String(e.message).split("\n")[0]})`); continue; }
  if (file !== name) { console.log(`-- ${name}: data loaded`); continue; }
  const apis = Object.keys(sandbox).filter((k) => !before.has(k)).map((k) => sandbox[k]);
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
