// Counts for the Grateful Dead series (docs/grateful-dead/), from the gdshowsdb YAML.
//
//   curl -L https://github.com/jefmsmit/gdshowsdb/archive/refs/heads/main.tar.gz | tar xz
//   node scripts/gd-pairs.mjs gdshowsdb-main/data/gdshowsdb          prints the arrays
//   node scripts/gd-pairs.mjs gdshowsdb-main/data/gdshowsdb --check  compares them with the pages
//
// 04 Figure 4: COOC (every pair of titles that shares MIN_SHARED or more shows),
//   SHOWS_BY_YEAR (shows per year in which each of those titles appears at least
//   once, so a reprise does not count twice) and SETLIST_SHOWS.
// 01: distinct titles per year. 03: Drums and Space shows per year.
// Reads 1965.yaml to 1995.yaml only; shows-debug.yaml repeats two 1995 shows.
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const MIN_SHARED = 150;
const dir = process.argv[2];
if (!dir) { console.error('usage: node scripts/gd-pairs.mjs <gdshowsdb/data/gdshowsdb> [--check]'); process.exit(2); }

const unquote = s => s.startsWith("'") ? s.slice(1, -1).replace(/''/g, "'")
  : s.startsWith('"') ? JSON.parse(s) : s;

// The files are regular enough to read by line: a date at column 0, then song names.
const shows = [];
for (let y = 1965; y <= 1995; y++) {
  for (const line of readFileSync(join(dir, `${y}.yaml`), 'utf8').split('\n')) {
    const date = line.match(/^['"]?(\d{4}\/\d\d\/\d\d[^:'"]*)['"]?:\s*$/);
    if (date) { shows.push({ year: String(y), titles: [] }); continue; }
    const song = line.match(/^\s+(?:- )?:name: (.+?)\s*$/);
    if (song) shows.at(-1).titles.push(unquote(song[1]));
  }
}
const withSet = shows.filter(s => s.titles.length);

const SETLIST_SHOWS = {}, byYear = {}, pairCount = new Map(), distinct = {};
for (const s of withSet) {
  SETLIST_SHOWS[s.year] = (SETLIST_SHOWS[s.year] || 0) + 1;
  const once = [...new Set(s.titles)].sort();
  for (const t of once) {
    (distinct[s.year] ??= new Set()).add(t);
    byYear[t] ??= {};
    byYear[t][s.year] = (byYear[t][s.year] || 0) + 1;
  }
  for (let i = 0; i < once.length; i++) for (let j = i + 1; j < once.length; j++) {
    const k = once[i] + '\t' + once[j];
    pairCount.set(k, (pairCount.get(k) || 0) + 1);
  }
}
const COOC = [...pairCount].filter(([, n]) => n >= MIN_SHARED)
  .map(([k, count]) => { const [a, b] = k.split('\t'); return { a, b, count }; })
  .sort((p, q) => q.count - p.count || (p.a + p.b < q.a + q.b ? -1 : 1));
const SHOWS_BY_YEAR = {};
for (const t of [...new Set(COOC.flatMap(p => [p.a, p.b]))].sort()) SHOWS_BY_YEAR[t] = byYear[t];

const out = { COOC, SHOWS_BY_YEAR, SETLIST_SHOWS };
if (process.argv.includes('--check')) {
  const page = readFileSync(join(dirname(fileURLToPath(import.meta.url)), '../docs/grateful-dead/04-segue-graph.html'), 'utf8');
  let bad = 0;
  for (const [name, want] of Object.entries(out)) {
    const same = page.includes(`const ${name} = ${JSON.stringify(want)};`);
    console.log(`${same ? 'ok  ' : 'DIFF'} 04 ${name}`);
    if (!same) bad++;
  }
  process.exit(bad ? 1 : 0);
}
for (const [name, v] of Object.entries(out)) console.log(`const ${name} = ${JSON.stringify(v)};`);
const row = (label, f) => console.log(`// ${label}: ` + Object.keys(SETLIST_SHOWS).map(y => `${y} ${f(y)}`).join(', '));
console.log(`// ${shows.length} shows, ${withSet.length} with a setlist, ${COOC.length} pairs`);
row('distinct titles', y => distinct[y].size);
row('shows with Drums', y => byYear.Drums[y] || 0);
row('shows with Space', y => byYear.Space[y] || 0);
