"""Past het geaccepteerde soortpakket sp023-sp053 toe op een appboom. Stopt vóór elke schrijfactie als de basis afwijkt.
Gebruik (vanuit de catalogusrepo): python3 -I toepassen.py <appboom> <repo met catalogus_sha> [--schrijf]
Zonder --schrijf alleen controle. Wijzigt geen APP_VERSION, appcode, media of tests."""
import hashlib, json, subprocess, sys
from pathlib import Path
app, repo = Path(sys.argv[1]), sys.argv[2]
p = json.loads((Path(__file__).parent / 'pakket.json').read_text(encoding='utf-8'))
sha = lambda b: hashlib.sha1(b).hexdigest()
fout, plan = [], []
def label(b, regels):
    """IP-1: wijzigt alleen het onderwerplabel direct na de exact genoemde tekst."""
    t = b.decode('utf-8')
    for r in regels:
        q, van = json.dumps(r['tekst'], ensure_ascii=False), f'"topic": "{r["van"]}"'
        if t.count(q) != 1: raise SystemExit(f"STOP, niets geschreven: labeltekst {t.count(q)}x gevonden bij {r['soort']}")
        i = t.index(q); j = t.find(van, i)
        if j < 0 or '"text"' in t[i:j]: raise SystemExit(f"STOP, niets geschreven: label niet eenduidig bij {r['soort']}")
        t = t[:j] + f'"topic": "{r["naar"]}"' + t[j + len(van):]
    return t.encode('utf-8')
for f, r in p['vervangen'].items():
    nieuw = subprocess.check_output(['git', '-C', repo, 'show', f"{p['catalogus_sha']}:{f}"])
    if f in p.get('labels', {}): nieuw = label(nieuw, p['labels'][f])
    for a in p.get('aanvulling', {}).get(f, []):  # B35-12: exacte regels, geaccepteerd na catalogus_sha
        if nieuw.count(a['oud'].encode('utf-8')) != 1: raise SystemExit(f"STOP, niets geschreven: aanvulling niet eenduidig bij {a['soort']}")
        nieuw = nieuw.replace(a['oud'].encode('utf-8'), a['nieuw'].encode('utf-8'))
    if sha(nieuw) != r['na_sha1']: fout.append(f'{f}: catalogusbron wijkt af')
    if not (app / f).exists(): fout.append(f'{f}: ontbreekt in de appboom'); continue
    h = sha((app / f).read_bytes())
    if h == r['na_sha1']: print('al gelijk   ', f); continue
    naam = next((k for k, v in r['toegestaan_voor'].items() if v == h), None)
    if not naam: fout.append(f'{f}: onbekende basis {h}; eerst per veld samenvoegen')
    else: print('vervangen   ', f, '| basis:', naam); plan.append((app / f, nieuw))
for f, regels in p['regels'].items():
    t = (app / f).read_text(encoding='utf-8'); n = 0
    for r in regels:
        if t.count(r['oud']) == 1: t = t.replace(r['oud'], r['nieuw']); n += 1
        elif t.count(r['nieuw']) >= 1 and r['oud'] not in t: pass
        else: fout.append(f"{f}: regel niet eenduidig ({t.count(r['oud'])}x): {r['oud'][:80]}")
    print('regels      ', f, n, 'van', len(regels)); plan.append((app / f, t.encode('utf-8')))
if fout: print('STOP, niets geschreven:'); print('\n'.join(' - ' + x for x in fout)); sys.exit(1)
if '--schrijf' in sys.argv:
    for f, b in plan: f.write_bytes(b)
    print('geschreven:', len(plan), 'bestanden')
else: print('controle OK, niets geschreven')
