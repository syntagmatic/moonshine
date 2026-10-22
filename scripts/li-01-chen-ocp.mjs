// Fetches the measured open-circuit potential data for the LG M50 cell's two
// electrodes (Chen et al. 2020) and writes docs/lithium-ion/data/01-chen2020-ocp.json.
//
// Source: the CSV files PyBaMM ships with its Chen2020 parameter set, which hold
// the half-cell OCP measurements of Chen et al., "Development of Experimental
// Techniques for Parameterization of Multi-scale Lithium-ion Battery Models",
// J. Electrochem. Soc. 167, 080534 (2020). PyBaMM pads each file with a few
// points "to avoid extrapolation"; those are marked by comment lines and dropped
// here, so the JSON holds only the rows under "# experimentally measured data".
//
// Usage: node scripts/li-01-chen-ocp.mjs
import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const COMMIT = "1495fe3f8f56ed5c12c4d8dad97fd734a682d775";
const BASE = `https://raw.githubusercontent.com/pybamm-team/PyBaMM/${COMMIT}/packages/pybamm/src/pybamm/input/parameters/lithium_ion/data/`;
const FILES = { graphite: "graphite_LGM50_ocp_Chen2020.csv", nmc811: "nmc_LGM50_ocp_Chen2020.csv" };

function measuredRows(text) {
  let measured = false;
  const rows = [];
  for (const line of text.split("\n")) {
    const l = line.trim();
    if (!l) continue;
    if (l.startsWith("#")) { measured = /experimentally measured/i.test(l); continue; }
    if (!measured) continue;
    const [sto, ocp] = l.split(",").map(Number);
    rows.push([+sto.toFixed(5), +ocp.toFixed(4)]);
  }
  return rows;
}

const out = {
  meta: {
    source: "Chen et al., J. Electrochem. Soc. 167, 080534 (2020): half-cell open-circuit potential of the LG M50 graphite-SiOx negative and NMC811 positive electrodes",
    via: `PyBaMM parameter data at commit ${COMMIT} (${FILES.graphite}, ${FILES.nmc811})`,
    columns: ["stoichiometry (lithium fraction of the electrode's maximum)", "OCP vs Li/Li+ (V)"],
    note: "Only rows PyBaMM marks as experimentally measured; its padding points are dropped. Values rounded to 5 and 4 decimals."
  }
};
for (const [key, file] of Object.entries(FILES)) {
  const res = await fetch(BASE + file);
  if (!res.ok) throw new Error(`${file}: HTTP ${res.status}`);
  out[key] = measuredRows(await res.text());
  console.log(`${key}: ${out[key].length} rows, sto ${out[key][0][0]} to ${out[key].at(-1)[0]}`);
}

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const dest = path.join(root, "docs", "lithium-ion", "data", "01-chen2020-ocp.json");
writeFileSync(dest, JSON.stringify(out) + "\n", "utf8");
console.log("wrote", dest);
