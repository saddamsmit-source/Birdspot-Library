from pathlib import Path
from http.cookiejar import CookieJar
from tempfile import TemporaryDirectory
from hashlib import sha256
from struct import unpack_from
from urllib.parse import urlsplit
from urllib.request import HTTPCookieProcessor, HTTPRedirectHandler, build_opener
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
model_hash = '61400e99e3836cbc9ca4906d831ec789d9bc65bd6c38c195a5929c54e97b7d4b'
model_size = 2542440
model_path = '/assets/models3d/ijsvogel-artlist-test.glb'
source_host = 'birdspot-f2-24-private-preview-16qod537e-smittoe.vercel.app'
package = json.loads(ticket)


def is_source_url(url):
    parts = urlsplit(url)
    return parts.scheme == 'https' and parts.netloc == source_host and parts.path == model_path


class PreviewRedirect(HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        if not is_source_url(newurl):
            raise OSError('De omleiding verlaat het besloten proefbestand.')
        return super().redirect_request(req, fp, code, msg, headers, newurl)


def read_preview_model(url):
    if not is_source_url(url):
        raise SystemExit('Het bronbestand hoort niet bij de eerdere besloten preview.')
    opener = build_opener(PreviewRedirect(), HTTPCookieProcessor(CookieJar()))
    try:
        with opener.open(url, timeout=25) as response:
            return response.read(model_size + 1)
    except (OSError, ValueError):
        raise SystemExit('Het 3D-bestand uit de eerdere preview kon niet worden opgehaald.') from None


def read_archive_model():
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
            if member.file_size != model_size:
                raise SystemExit('Onverwachte omvang van het 3D-model.')
            return source.read(member)


data = read_preview_model(package['preview_url']) if 'preview_url' in package else read_archive_model()
if len(data) != model_size or sha256(data).hexdigest() != model_hash:
    raise SystemExit('Het 3D-bestand komt niet overeen met het originele Artlist-proefbestand.')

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
model = target / 'ijsvogel-artlist-test.glb'
baker = Path(__file__).with_name('detail_artlist_kingfisher.mjs')
sculptor = Path(__file__).with_name('sculpt_artlist_kingfisher.mjs')
with TemporaryDirectory(prefix='aviandra-bake-') as name:
    original = Path(name) / 'ijsvogel-origineel.glb'
    painted = Path(name) / 'ijsvogel-veren.glb'
    original.write_bytes(data)
    subprocess.run(['node', str(baker), str(original), str(painted)], check=True)
    subprocess.run(['node', str(sculptor), str(painted), str(model)], check=True)
detail = model.read_bytes()
magic, version, declared_size, json_length, chunk_type = unpack_from('<4sIIII', detail)
if magic != b'glTF' or version != 2 or chunk_type != 0x4e4f534a or declared_size != len(detail):
    raise SystemExit('Het verfijnde proefbestand is geen geldig GLB 2.0.')
refined = json.loads(detail[20:20 + json_length])
if refined['nodes'] != document['nodes'] or len(detail) >= 3000000:
    raise SystemExit('De twee modelvarianten of het mobiele laadbudget komen niet overeen met de proef.')
male, female = [refined['meshes'][node['mesh']]['primitives'] for node in birds]
if len(male) != 5 or len(female) != 5 or male[1:] != female[1:] or male[0]['material'] == female[0]['material']:
    raise SystemExit('De varianten moeten de 3D-details delen en hun eigen snavelkleur behouden.')
tail = male[-1]
if refined['materials'][tail['material']]['name'] != 'Staart · staartpennen en dekveren':
    raise SystemExit('Het afzonderlijke staartmodel ontbreekt.')
triangles = sum(refined['accessors'][part['indices']]['count'] // 3 for part in male)
check = {'status': 'TEST_ONLY', 'sha256': sha256(detail).hexdigest(),
         'source_sha256': model_hash, 'bytes': len(detail), 'varianten': [node['name'] for node in birds],
         'detail': 'staart-stuit-veren', 'triangles_per_bird': triangles}
(target / 'ijsvogel-artlist-check.json').write_text(json.dumps(check, ensure_ascii=False), encoding='utf-8')
for file in ['sw.js', 'src/app.js', 'src/features/species/view.js', 'src/features/species/artlistKingfisher.js', 'src/services/navigation.js']:
    subprocess.run(['node', '--check', file], check=True)
print('IJsvogel Artlist: origineel, twee snavelvarianten en gedeelde 3D-details gecontroleerd.', flush=True)


# Vercel serves only these runtime files from its static output directory.
public = Path('public')
public.mkdir(exist_ok=True)
for file in ['index.html', 'feedback-inbox.html', 'manifest.webmanifest', 'sw.js']:
    shutil.copy2(file, public / file)
for directory in ['icons', 'styles', 'src', 'assets']:
    shutil.copytree(directory, public / directory,
                    ignore=shutil.ignore_patterns('*.py', '__pycache__', baker.name, sculptor.name), dirs_exist_ok=True)
if sha256((public / target / 'ijsvogel-artlist-test.glb').read_bytes()).hexdigest() != check['sha256']:
    raise SystemExit('Het gecontroleerde 3D-model ontbreekt in de preview-uitvoer.')
print('Aviandra: app-shell, 3D-viewer en gecontroleerd GLB in de besloten static-uitvoer.', flush=True)
