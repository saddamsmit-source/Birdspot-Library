from pathlib import Path
from tempfile import TemporaryDirectory
from hashlib import sha256
from struct import unpack_from
from zipfile import ZipFile
import json
import os
import subprocess
import shutil
import sys

ticket = os.environ.pop('AVIANDRA_ARTLIST_3D_INPUT_20261201', '')
if not ticket or ticket == 'CLEARED':
    raise SystemExit('Tijdelijke bron voor de besloten Artlist-build ontbreekt.')
if os.environ.get('VERCEL_ENV', 'preview') != 'preview':
    raise SystemExit('De Artlist-proef bouwt uitsluitend in preview.')
if os.environ.get('VERCEL_GIT_COMMIT_REF', 'codex/aviandra-ijsvogel-artlist-20261201') != 'codex/aviandra-ijsvogel-artlist-20261201':
    raise SystemExit('De Artlist-proef bouwt uitsluitend in de testbranch.')
archive_hash = 'a9a5a7973b55a95afd75565c0caf29c3afba6a6f0ec9eb7db86b0523572639f5'
package = json.loads(ticket)
with TemporaryDirectory(prefix='aviandra-artlist-') as name:
    temporary = Path(name)
    helper = temporary / 'library_file_transfer.py'
    archive = temporary / 'ijsvogel.zip'
    helper.write_text(package['helper'], encoding='utf-8')
    (temporary / 'library_hosted_apps.py').write_text(package['companion'], encoding='utf-8')
    result = subprocess.run(
        [sys.executable, str(helper), 'materialize', str(archive), '--expected-sha256', archive_hash],
        input=json.dumps(package['transfer']), text=True, capture_output=True, timeout=40,
    )
    if result.returncode or not archive.is_file():
        raise SystemExit('De gecontroleerde overdracht van het Artlist-bestand is mislukt.')
    if archive.stat().st_size != 2308312 or sha256(archive.read_bytes()).hexdigest() != archive_hash:
        raise SystemExit('De ontvangen ZIP komt niet met de originele proef overeen.')
    with ZipFile(archive) as source:
        member = source.getinfo('Aviandra_IJsvogel_Man_en_Vrouw_3D_TEST.glb')
        if not 1024 < member.file_size < 4000000:
            raise SystemExit('Onverwachte omvang van het 3D-model.')
        data = source.read(member)

magic, version, declared_size, json_length, chunk_type = unpack_from('<4sIIII', data)
if magic != b'glTF' or version != 2 or declared_size != len(data) or chunk_type != 0x4e4f534a:
    raise SystemExit('Het proefbestand is geen geldig GLB 2.0.')
document = json.loads(data[20:20 + json_length])
nodes = document['scenes'][document.get('scene', 0)]['nodes']
birds = [document['nodes'][i] for i in nodes]
if len(birds) != 2 or 'mannetje' not in birds[0].get('name', '').lower() or 'vrouwtje' not in birds[1].get('name', '').lower() or birds[0].get('mesh') == birds[1].get('mesh'):
    raise SystemExit('Mannetje en vrouwtje ontbreken als afzonderlijke modellen.')

target = Path('assets/models3d')
target.mkdir(parents=True, exist_ok=True)
(target / 'ijsvogel-artlist-test.glb').write_bytes(data)
check = {'status': 'TEST_ONLY', 'sha256': sha256(data).hexdigest(),
         'bytes': len(data), 'varianten': [node['name'] for node in birds]}
(target / 'ijsvogel-artlist-check.json').write_text(json.dumps(check, ensure_ascii=False), encoding='utf-8')
for file in ['sw.js', 'src/features/species/view.js', 'src/features/species/artlistKingfisher.js', 'src/services/navigation.js']:
    subprocess.run(['node', '--check', file], check=True)
print('IJsvogel Artlist: origineel ZIP geverifieerd; twee selecteerbare GLB-varianten; JavaScript-syntax akkoord.', flush=True)


# Vercel serves only these runtime files from its static output directory.
public = Path('public')
public.mkdir(exist_ok=True)
for file in ['index.html', 'feedback-inbox.html', 'manifest.webmanifest', 'sw.js']:
    shutil.copy2(file, public / file)
for directory in ['icons', 'styles', 'src', 'assets']:
    shutil.copytree(directory, public / directory, ignore=shutil.ignore_patterns('*.py', '__pycache__'), dirs_exist_ok=True)
if sha256((public / target / 'ijsvogel-artlist-test.glb').read_bytes()).hexdigest() != check['sha256']:
    raise SystemExit('Het gecontroleerde 3D-model ontbreekt in de preview-uitvoer.')
print('Aviandra: app-shell, 3D-viewer en gecontroleerd GLB in de besloten static-uitvoer.', flush=True)
