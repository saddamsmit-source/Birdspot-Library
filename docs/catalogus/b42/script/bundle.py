"""Bundelt PNG-schermbewijs van een ronde in één ZIP met manifest (SHA-256 per bestand).
Gebruik: python3 -I bundle.py <rondemap> <zipnaam>  (bijv. docs/catalogus/b33/r1 schermbewijs-r1)
ZIP_STORED, vaste tijdstempel; paden relatief aan de rondemap. Verwijdert niets."""
import hashlib, json, sys, zipfile
from pathlib import Path
root = Path(sys.argv[1]); name = sys.argv[2]
files = sorted(p for p in root.rglob('*.png'))
man = {"zip": f"{name}.zip", "rondemap": str(root), "aantal": len(files), "hash": "sha256",
       "bestanden": [{"pad": str(p.relative_to(root)), "bytes": p.stat().st_size,
                      "sha256": hashlib.sha256(p.read_bytes()).hexdigest()} for p in files]}
mtxt = json.dumps(man, ensure_ascii=False, indent=1) + '\n'
with zipfile.ZipFile(root / f"{name}.zip", 'w', compression=zipfile.ZIP_STORED) as z:
    for e in man["bestanden"]:
        zi = zipfile.ZipInfo(e["pad"], date_time=(2026, 12, 22, 0, 0, 0)); zi.external_attr = 0o644 << 16
        z.writestr(zi, (root / e["pad"]).read_bytes())
    zi = zipfile.ZipInfo("MANIFEST.json", date_time=(2026, 12, 22, 0, 0, 0)); zi.external_attr = 0o644 << 16
    z.writestr(zi, mtxt)
(root / f"{name}-manifest.json").write_text(mtxt, encoding='utf-8')
print(name, len(files), 'bestanden')
