#!/usr/bin/env python3
"""Koolmees (sp029): 4:5 hoofd- en lijstfoto uit het originele Commons-bestand van Charles J. Sharp.

Gebruik (vanuit repo-root):
  python3 -I tools/species/prepare_sp029_hero_sharp.py <pad/naar/Great_tit_(Parus_major)_male.jpg>

Controleert SHA-1 en afmetingen van het origineel, snijdt (1088, 330, 2528, 2130) uit (1440 × 1800, 4:5),
slaat zonder EXIF/GPS/XMP op als WebP en werkt hoofdfoto, lijstfoto en bronbewijs bij.
De mannetjestegel verwijst daarna naar de hoofdfoto, zodat dezelfde opname maar één keer in de hoofdsecties staat
(kwaliteitsnorm §3.3). Bevestig het exacte beeld ook in de beeldinventaris en de M4-audit.
Daarna: python3 tools/species/build.py.
"""
import hashlib
import json
import sys
from pathlib import Path
from textwrap import indent

from PIL import Image

ROOT = Path(__file__).resolve().parents[2]
SHA1 = 'b603440554bab414f37fb67fe854c18cf309b92d'
SIZE = (3282, 2188)
BOX = (1088, 330, 2528, 2130)
OUT = '/assets/species/plumage/sp029-hero-sharp.webp'
SOURCE = 'https://commons.wikimedia.org/wiki/File:Great_tit_%28Parus_major%29_male.jpg'


def main(original):
    raw = Path(original).read_bytes()
    digest = hashlib.sha1(raw).hexdigest()
    if digest != SHA1:
        sys.exit(f'SHA-1 {digest} != {SHA1}: niet het geregistreerde origineel')
    image = Image.open(original)
    if image.size != SIZE:
        sys.exit(f'Afmetingen {image.size} != {SIZE}')
    crop = image.convert('RGB').crop(BOX)
    target = ROOT / OUT.lstrip('/')
    crop.save(target, 'WEBP', quality=90, method=6)
    asset_sha1 = hashlib.sha1(target.read_bytes()).hexdigest()
    entry = {
        'file': 'Great tit (Parus major) male.jpg', 'nl': 'Koolmees', 'latin': 'Parus major',
        'author': 'Charles J. Sharp', 'license': 'CC BY-SA 4.0',
        'licenseUrl': 'https://creativecommons.org/licenses/by-sa/4.0/', 'source': SOURCE, 'showSourceLink': True,
        'alt': 'Koolmeesmannetje op een tak, met zwarte kop, witte wang en een brede zwarte buikstreep tot tussen de poten.',
        'modifications': f'4:5 uitgesneden uit het origineel ({", ".join(map(str, BOX))}), opgeslagen als WebP zonder EXIF/GPS/XMP',
        'reviewed': '2026-12-02', 'verificationSource': SOURCE,
        'visualCheck': 'Kop, brede buikstreep met zwarte achterbuikvlek, poten en staart in beeld.',
        'verification': 'De fotograaf vermeldt een mannetje; de brede streep tot tussen de poten staaft dat label.',
        'width': crop.width, 'height': crop.height, 'image': OUT, 'sha1': asset_sha1,
        'sourceSha1': SHA1, 'sourceAudit': '2026-12-02', 'sex': 'male'}

    media_path = ROOT / 'assets/species/field-guide-media.json'
    media_text = media_path.read_text(encoding='utf-8')
    media = json.loads(media_text)
    old_hero = f'"sp029": {json.dumps(media["heroes"]["sp029"])}'
    male_key = '      "adult_m": '
    old_male = male_key + indent(json.dumps(media['plumage']['sp029']['adult_m'], ensure_ascii=False, indent=2), '      ').lstrip()
    new_male = male_key + indent(json.dumps(entry, ensure_ascii=False, indent=2), '      ').lstrip()
    if media_text.count(old_hero) != 1 or media_text.count(old_male) != 1:
        sys.exit('Koolmeesregistratie wijkt af van het verwachte bronformaat')
    # Hetzelfde afbeeldingspad laat de soortkaart vanuit Mannetje naar de hoofdfoto verwijzen.
    media_text = media_text.replace(old_hero, f'"sp029": {json.dumps(OUT)}', 1)
    media_path.write_text(media_text.replace(old_male, new_male, 1), encoding='utf-8')

    credits_path = ROOT / 'assets/species/credits.json'
    credits = json.loads(credits_path.read_text())
    credits['sp029'] = {k: v for k, v in entry.items() if k not in ('sex', 'sourceAudit')} | {'batch': 'F3-REV2-R19'}
    credits_path.write_text(json.dumps(credits, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')

    evidence = ROOT / 'docs/evidence/GUIDE_SOURCE_AUDIT_2026-12-02_KOOLMEES_SHARP.json'
    evidence.write_text(json.dumps([{
        'image': OUT, 'species': 'sp029', 'source': SOURCE, 'sourceAuthor': 'Charles J. Sharp', 'sourceLicense': 'CC BY-SA 4.0',
        'sourceImageSha1': SHA1, 'sourceImageSize': list(SIZE), 'crop': list(BOX), 'localSize': [crop.width, crop.height],
        'assetSha1': asset_sha1, 'auditDate': '02-12-2026', 'sameShot': True,
        'visualRoleCheck': 'Mannetje volgens de fotograaf; brede zwarte streep tot tussen de poten zichtbaar.'}], ensure_ascii=False, indent=1) + '\n')
    print(OUT, crop.size, asset_sha1)


if __name__ == '__main__':
    main(sys.argv[1])
