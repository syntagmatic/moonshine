# /// script
# dependencies = ["numpy", "scipy"]
# ///
"""Data for connectomes article 1, What Gets Counted.

Run: uv run scripts/connectomes/fetch-scale.py

Sources, cached under scripts/connectomes/.cache/ (gitignored):
- Allen Mouse Brain Connectivity Atlas API (Oh et al. 2014, Nature 508: 207): every
  wild-type (C57BL/6J) anterograde injection whose primary structure is VISp, and its
  ProjectionStructureUnionize rows for the nine higher visual areas, same hemisphere.
  Allen Institute Terms of Use (noncommercial, citation required).
- Knox et al. 2019 (Network Neuroscience 3: 217), the Allen download site: regional
  matrices of the voxel model; the VISp row of the ipsilateral normalized connection
  density and normalized connection strength.
- Trinkle et al. 2021 (NeuroImage 244: 118576), UChicago Knowledge
  doi:10.6082/uchicago.3310 (MIT): "Connectivity matrices.zip", tractography of five ex
  vivo brains in CCFv3 regions; the VISp-I row of the endpoint and dense raw-count matrices.
- MICrONS cubic millimetre (MICrONS Consortium 2025, Nature 640: 435), public static
  materialization v1507: synapses of proofread axons, the cell table with visual area,
  the nucleus area assignment, the proofreading strategy table.
- H01 (Shapson-Coe et al. 2024, Science 384: eadk4858; CC BY 4.0), the paper's public
  bucket: number of axon-to-target pairs by synapse count, per layer and by excitatory or
  inhibitory, and the same per axon at its strongest partner.

Writes docs/connectomes/shared/data/
  mouse-visp.json: areas (CCF acronym, common name); tracer.experiments
      [[id, injection_mm3, [projection density x 9], [normalized projection volume x 9]]];
      knox {density, strength}; dmri {endpoints, dense} as [[x 9] per brain];
      em.axons [[class e/i, strategy p/f/a, synapses, in RL, in AL, in LM]] for the
      proofread axons of cells with a V1 soma, synapse location = area of the nearest
      nucleus; em.neurons and em.nuclei by area; em.pairs[soma|fragment][e|i] = [[k, count]]:
      connections with k synapses from all proofread axons onto segments with one cell
      body, or with none.
  h01-strengths.json: pairs[e|i][layer] = counts for 1, 2, 3, ... synapses per
      axon-to-target pair; strongest[e|i][layer] likewise, one entry per axon.
"""
import collections, csv, gzip, io, json, sys, urllib.parse, urllib.request, zipfile
from pathlib import Path

import numpy as np
from scipy.spatial import cKDTree

ROOT = Path(__file__).resolve().parents[2]
CACHE = ROOT / 'scripts/connectomes/.cache'
DATA = ROOT / 'docs/connectomes/shared/data'

AREAS = [('VISl', 'LM'), ('VISal', 'AL'), ('VISrl', 'RL'), ('VISa', 'A'), ('VISam', 'AM'),
         ('VISpm', 'PM'), ('VISli', 'LI'), ('VISpl', 'P'), ('VISpor', 'POR')]
ACR = [a for a, _ in AREAS]
ALLEN = 'http://api.brain-map.org/api/v2/data/query.json?criteria='
KNOX = 'https://download.alleninstitute.org/publications/A_high_resolution_data-driven_model_of_the_mouse_connectome/'
TRINKLE = 'https://knowledge.uchicago.edu/records/n21gc-zjn63/files/Connectivity%20matrices.zip?download=1'
MICRONS = 'https://storage.googleapis.com/mat_dbs/public/minnie65_phase3_v1/v1507/'
H01 = ('https://storage.googleapis.com/h01_paper_public_files/csa_10000e_or_i_axons_from_each_gp_strength_agg20200916c3'
       '_eirepredict_0ax_15um_displacement_xy_rp_not_added_20um_soma_exc/')
EXC = {'23P', '4P', '5P-IT', '5P-ET', '5P-NP', '6P-IT', '6P-CT'}
INH = {'BC', 'MC', 'BPC', 'NGC'}


def fetch(rel, url):
    p = CACHE / rel
    if not p.exists():
        p.parent.mkdir(parents=True, exist_ok=True)
        print('fetching', url, file=sys.stderr)
        req = urllib.request.Request(url, headers={'User-Agent': 'moonshine-fetch'})
        p.write_bytes(urllib.request.urlopen(req, timeout=600).read())
    return p


def allen(rel, criteria):
    # '$' must be percent-encoded or the service errors
    return json.loads(fetch(rel, ALLEN + urllib.parse.quote(criteria, safe=':')).read_text())['msg']


def tracer():
    inj = allen('mouse/allen_visp_injections.json', 'service::mouse_connectivity_injection_structure[injection_structures$eq385]')
    wt = [x for x in inj if x['transgenic-line'] == '' and x['structure-id'] == 385]
    assert len(wt) == 33 and all(x['strain'] == 'C57BL/6J' for x in wt), len(wt)
    S = allen('mouse/allen_structures.json', "model::Structure,rma::criteria,[acronym$in" +
              ','.join("'%s'" % a for a in ACR + ['VISp']) + '][graph_id$eq1]')
    sid = {s['acronym']: s['id'] for s in S}
    U = allen('mouse/allen_visp_wt_unionizes.json', 'model::ProjectionStructureUnionize,rma::criteria,[section_data_set_id$in' +
              ','.join(str(x['id']) for x in wt) + '][structure_id$in' + ','.join(map(str, sid.values())) +
              '][is_injection$eqfalse],rma::options[num_rows$eqall]')
    by = {(u['section_data_set_id'], u['structure_id'], u['hemisphere_id']): u for u in U}
    out = []
    for e in wt:
        hemi = 2 if e['injection-coordinates'][2] > 5700 else 1  # CCF z past the midline = right
        rows = [by[(e['id'], sid[a], hemi)] for a in ACR]
        out.append([e['id'], round(e['injection-volume'], 4), [round(r['projection_density'], 5) for r in rows],
                    [round(r['normalized_projection_volume'], 5) for r in rows]])
    return out


def knox():
    out = {}
    for key, name in (('density', 'normalized_connection_density'), ('strength', 'normalized_connection_strength')):
        rows = list(csv.reader(gzip.open(fetch(f'mouse/knox_{name}.csv.gz', KNOX + name + '.csv.gz'), 'rt')))
        side, ids = rows[0][1:], rows[1][1:]
        S = json.loads((CACHE / 'mouse/allen_structures.json').read_text())['msg']
        sid = {s['acronym']: str(s['id']) for s in S}
        row = next(r for r in rows[2:] if r[0] == sid['VISp'])[1:]
        col = {(s, i): float(v) for s, i, v in zip(side, ids, row)}
        out[key] = [float('%.5g' % col[('ipsi', sid[a])]) for a in ACR]
    return out


def dmri():
    z = zipfile.ZipFile(fetch('mouse/trinkle2021_connectivity_matrices.zip', TRINKLE))
    out = {}
    for key, stem in (('endpoints', 'tract_endpoints_rawcounts'), ('dense', 'tract_dense_rawcounts')):
        out[key] = []
        for b in range(1, 6):
            rows = list(csv.reader(io.TextIOWrapper(z.open(f'{stem}_n{b}_w.csv'), 'utf-8-sig')))
            head = rows[0][1:]
            row = next(r for r in rows[1:] if r[0] == 'VISp-I')[1:]
            col = dict(zip(head, row))
            out[key].append([float('%.5g' % float(col[a + '-I'])) for a in ACR])
    return out


def table(name):
    head = [l.split(',')[0] for l in fetch(f'mouse/microns_v1507/{name}_header.csv', MICRONS + name + '_header.csv').read_text().strip().split('\n')]
    for r in csv.reader(gzip.open(fetch(f'mouse/microns_v1507/{name}.csv.gz', MICRONS + name + '.csv.gz'), 'rt')):
        yield dict(zip(head, r))


def em():
    area, ctype, broad, neurons = {}, {}, {}, collections.Counter()
    for r in table('aibs_cell_info_merged'):
        if r['pt_root_id'] != '0':
            area[r['pt_root_id']], ctype[r['pt_root_id']], broad[r['pt_root_id']] = r['visual_area'], r['cell_type'], r['broad_type']
        if r['broad_type'] in ('excitatory', 'inhibitory'):
            neurons[r['visual_area']] += 1
    nuc = list(table('nucleus_functional_area_assignment_merged'))
    # tangential position in micrometres: x and z voxels are 4 and 40 nm
    tree = cKDTree(np.array([[float(r['pt_position_x']) * 4, float(r['pt_position_z']) * 40] for r in nuc]) / 1000)
    lab = np.array([r['tag'] for r in nuc])
    strat = {r['pt_root_id']: r['strategy_axon'] for r in table('proofreading_status_and_strategy_merged')}
    somas = collections.Counter(r['pt_root_id'] for r in table('aibs_cell_info_merged'))
    pre, pos, pair = [], [], collections.Counter()
    for r in table('synapses_with_axon_proofreading'):
        if r['pre_pt_root_id'] != r['post_pt_root_id']:
            pair[(r['pre_pt_root_id'], r['post_pt_root_id'])] += 1
        if area.get(r['pre_pt_root_id']) == 'V1':
            pre.append(r['pre_pt_root_id'])
            pos.append((float(r['ctr_pt_position_x']) * 4 / 1000, float(r['ctr_pt_position_z']) * 40 / 1000))
    loc = lab[tree.query(np.array(pos))[1]]
    per = collections.defaultdict(collections.Counter)
    for p, a in zip(pre, loc):
        per[p][a] += 1
    axons = []
    for p, c in per.items():
        # a few proofread cells carry an unsure subtype (6P-U); their broad type still says which side they are on
        cls = 'e' if ctype[p] in EXC else 'i' if ctype[p] in INH else {'excitatory': 'e', 'inhibitory': 'i'}.get(broad[p])
        assert cls, (ctype[p], broad[p])
        axons.append([cls, {'axon_partially_extended': 'p', 'axon_fully_extended': 'f', 'axon_interareal': 'a'}[strat[p]],
                      sum(c.values()), c['RL'], c['AL'], c['LM']])
    axons.sort(key=lambda a: (-(a[3] + a[4] + a[5]) / a[2], -a[2]))
    # synapses per connection for every proofread axon (all areas), split by whether the target
    # segment holds exactly one cell body or none; self-contacts and multi-soma mergers left out
    per_k = {'soma': {'e': collections.Counter(), 'i': collections.Counter()}, 'fragment': {'e': collections.Counter(), 'i': collections.Counter()}}
    for (a, b), k in pair.items():
        cls = {'excitatory': 'e', 'inhibitory': 'i'}.get(broad.get(a))
        kind = 'soma' if somas.get(b) == 1 else 'fragment' if b not in somas else None
        if cls and kind:
            per_k[kind][cls][k] += 1
    pairs = {kind: {cls: [[k, c[k]] for k in sorted(c)] for cls, c in d.items()} for kind, d in per_k.items()}
    return {'axons': axons, 'neurons': dict(neurons), 'nuclei': dict(collections.Counter(lab.tolist())),
            'proofread': len({a for a, _ in pair}), 'pairs': pairs}


def h01():
    out = {}
    for key, name in (('pairs', 'all_counts_total'), ('strongest', 'all_counts_gp')):
        f = name + '_goog14r0s5c3.synapse_c3_eirepredict_clean_dedup.json'
        d = json.loads(fetch('h01/' + f, H01 + f).read_text())
        out[key] = {}
        for ei in ('excitatory', 'inhibitory'):
            out[key][ei[0]] = {}
            for layer, counts in d[ei].items():
                assert counts['0'] == 0
                top = max(int(k) for k, v in counts.items() if v)
                out[key][ei[0]][layer] = [counts[str(k)] for k in range(1, top + 1)]
    return out


def main():
    mouse = {
        'source': 'Allen Mouse Brain Connectivity Atlas (Oh et al. 2014), 33 wild-type VISp injections; Knox et al. 2019 regional model; '
                  'Trinkle et al. 2021 tractography, five brains; MICrONS minnie65 public release v1507 (MICrONS Consortium 2025)',
        'areas': [{'id': a, 'name': n} for a, n in AREAS],
        'tracer': {'experiments': tracer()}, 'knox': knox(), 'dmri': dmri(), 'em': em(),
    }
    hh = {'source': 'Shapson-Coe et al. 2024 (Science 384, eadk4858), H01 release: synapses per axon-to-target pair, '
                    'pure axon fragments onto neurons and dendrites, by the layer of the axon', **h01()}
    DATA.mkdir(parents=True, exist_ok=True)
    for name, d in (('mouse-visp.json', mouse), ('h01-strengths.json', hh)):
        (DATA / name).write_text(json.dumps(d, ensure_ascii=False, separators=(',', ':')) + '\n', encoding='utf-8')
        print(name, (DATA / name).stat().st_size, 'bytes')

    ax = mouse['em']['axons']
    for cls in 'ei':
        A = [a for a in ax if a[0] == cls]
        n, h = sum(a[2] for a in A), sum(a[3] + a[4] + a[5] for a in A)
        print('V1', cls, 'axons', len(A), 'synapses', n, 'in RL/AL/LM', h, '%.1f%%' % (100 * h / n))
    for kind, d in mouse['em']['pairs'].items():
        for cls, c in d.items():
            P, S = sum(n for _, n in c), sum(k * n for k, n in c)
            print('MICrONS', kind, cls, 'pairs', P, 'synapses', S, 'single %.1f%%' % (100 * c[0][1] / P), 'max', c[-1][0])
    for ei in 'ei':
        tot = np.sum([np.pad(np.array(v), (0, 60 - len(v))) for v in hh['pairs'][ei].values()], axis=0)
        print('H01', ei, 'pairs', int(tot.sum()), 'single %.2f%%' % (100 * tot[0] / tot.sum()), 'max', int(np.nonzero(tot)[0].max()) + 1)


if __name__ == '__main__':
    main()
