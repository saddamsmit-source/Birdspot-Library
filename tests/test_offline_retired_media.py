"""Aviandra 1.27.82/1.27.83: gearchiveerde gidsmedia staat nooit (meer) in een offline cache.

Regressie: MEDIA_CACHE ('birdspot-media') overleeft releases. Na een update vanaf 1.27.80 bleven
sp056-flight.webp (Tjiftjaf, gearchiveerd in R16b) en sp057-call.mp3 (Fitis-roep, verborgen tot
luistercontrole) offline opvraagbaar.

Scenario's, elk op de domeinroot én onder het subpad /aviandra/:
  S1  Schone installatie: service worker, gidsmedia in de cache, de twee items nooit gecachet;
      offline heropening; Fitis-zang speelt uit de cache; roep offline niet opvraagbaar.
  S2  Chromium-update vanaf 1.27.80 (commit 84cd569) met vooraf gevulde cache: beide items staan
      vóór de update in birdspot-media; persoonlijke opslag (eigen foto in IndexedDB, localStorage,
      eigen item in birdspot-media) aangemaakt. Update via de echte knop "Nu bijwerken".
      Daarna: beide items weg, alle andere media-sleutels behouden, Fitis-zang aanwezig,
      persoonlijke opslag ongewijzigd, offline heropening en afspelen werken.
  S3  (1.27.83, QA-bevinding 30-11) Directe online aanvraag terwijl de server HTTP 200 levert: fetch met
      en zonder queryparameter, Range-aanvraag, <img> en <audio>. Daarna staat geen van beide bestanden
      in Cache Storage (geen enkele cache, ook niet met query) en na offline heropening zijn beide
      onbeschikbaar (geen 200, <img> laadt niet, <audio> geeft een fout).

Omgevingsvariabelen voor de tegenproef: AVIANDRA_TEST_ROOT (andere boom, bv. een archief van een oude SHA)
en AVIANDRA_SCENARIOS (bv. "S3") en AVIANDRA_PREFIXES ("root" of "subpad").

Lokale Chromium; geen Samsung- of previewclaim. Vereist de Git-historie met 84cd569 (CI: fetch-depth 0).
"""
import http.server
import os
import re
import shutil
import subprocess
import tempfile
import threading
from pathlib import Path
from urllib.parse import unquote, urlsplit

from playwright.sync_api import sync_playwright

ROOT = Path(os.environ.get('AVIANDRA_TEST_ROOT') or Path(__file__).resolve().parents[1])
SCENARIOS = set((os.environ.get('AVIANDRA_SCENARIOS') or 'S1,S2,S3').split(','))
APP_VERSION = re.search(r"APP_VERSION = '([0-9.]+)'", (ROOT / 'sw.js').read_text(encoding='utf-8')).group(1)
OLD_COMMIT = '84cd569ed9a7118102d6d6ff23968445773a6d14'  # laatste 1.27.80-stand vóór R16b
RETIRED = ['assets/species/plumage/sp056-flight.webp', 'assets/species/audio/sp057-call.mp3']
SONG = 'assets/species/audio/sp057-song.mp3'
PREFIX = '/aviandra/'
STATE = {'root': ROOT, 'prefix': '/'}


class Handler(http.server.SimpleHTTPRequestHandler):
    def translate_path(self, path):
        path = unquote(urlsplit(path).path)
        prefix = STATE['prefix']
        if not path.startswith(prefix):
            return str(Path(STATE['root']) / '__outside_scope__')
        rel = path[len(prefix):]
        return str(Path(STATE['root']) / rel)

    def end_headers(self):
        self.send_header('Cache-Control', 'no-cache')
        super().end_headers()

    def log_message(self, *args):
        pass


class Server(http.server.ThreadingHTTPServer):
    daemon_threads = True


def old_tree():
    target = Path(tempfile.mkdtemp(prefix='aviandra-1.27.80-'))
    archive = subprocess.run(['git', '-C', str(Path(__file__).resolve().parents[1]), 'archive', OLD_COMMIT], check=True, capture_output=True).stdout
    subprocess.run(['tar', '-x', '-C', str(target)], input=archive, check=True)
    assert "APP_VERSION = '1.27.80'" in (target / 'sw.js').read_text(encoding='utf-8'), 'oude stand is geen 1.27.80'
    return target


def boot(page, url):
    page.goto(url, wait_until='domcontentloaded', timeout=30000)
    page.locator('#birdspotSplash').wait_for(state='detached', timeout=30000)
    page.locator('#fab').wait_for(state='visible', timeout=15000)


def controlled(page):
    page.evaluate('navigator.serviceWorker.ready.then(() => true)')
    if not page.evaluate('!!navigator.serviceWorker.controller'):
        page.reload(wait_until='domcontentloaded')
        page.locator('#fab').wait_for(state='visible', timeout=30000)
    assert page.evaluate('!!navigator.serviceWorker.controller'), 'service worker beheert de pagina niet'


def sw_version(page):
    return page.evaluate("""() => new Promise(resolve => {
      const ch = new MessageChannel();
      ch.port1.onmessage = e => resolve(e.data.version);
      navigator.serviceWorker.controller.postMessage({ type: 'get-version' }, [ch.port2]);
      setTimeout(() => resolve(null), 5000);
    })""")


MEDIA_KEYS = """async () => {
  const cache = await caches.open('birdspot-media');
  return (await cache.keys()).map(r => new URL(r.url).pathname);
}"""


def media_keys(page):
    return set(page.evaluate(MEDIA_KEYS))


def wait_song_cached(page, base_path):
    # Poll in Python: wait_for_function wacht niet betrouwbaar op een Promise-resultaat.
    for _ in range(90):
        if page.evaluate("p => caches.open('birdspot-media').then(c => c.match(p)).then(Boolean)", base_path + SONG):
            return
        page.wait_for_timeout(1000)
    raise AssertionError('Fitis-zang niet in birdspot-media na 90 s')


def retired_in_any_cache(page, base_path):
    return page.evaluate("""async paths => {
      const hits = [];
      for (const name of await caches.keys()) {
        const cache = await caches.open(name);
        for (const p of paths) if (await cache.match(p, { ignoreSearch: true })) hits.push(name + ':' + p);
      }
      return hits;
    }""", [base_path + p for p in RETIRED] + ['/' + p for p in RETIRED])


def fitis_song_offline(page, label):
    """Open Fitis, controleer één spelersbron (zang) en laad de zang uit de cache."""
    page.locator('.nav-item[data-route="species"]').click()
    page.locator('#speciesSearch').fill('fitis')
    page.locator('#speciesList .species-row[data-id="sp057"]').click()
    panel = page.locator('#sdPanel-herkenning')
    players = panel.locator('.sd-audio audio')
    players.first.wait_for(state='attached', timeout=15000)
    assert players.count() == 1, f'{label}: {players.count()} spelers'
    src = players.first.evaluate('a => a.currentSrc || a.src')
    assert src.endswith(SONG), f'{label}: speler {src}'
    duration = players.first.evaluate("""a => new Promise(res => { const t = setTimeout(() => res(-1), 10000);
      a.addEventListener('loadedmetadata', () => { clearTimeout(t); res(a.duration); }, { once: true });
      a.preload = 'metadata'; a.load(); })""")
    assert duration and duration > 0, f'{label}: zang niet afspeelbaar ({duration})'
    page.locator('.signature-species-detail-close').click()
    page.locator('.signature-species-detail-overlay').wait_for(state='detached', timeout=12000)
    return duration


def call_offline_status(page, base_path):
    return page.evaluate('u => fetch(u).then(r => r.status, () => -1)', base_path + RETIRED[1])


PERSONAL_SETUP = """async () => {
  const db = await import(new URL('src/data/db.js', document.baseURI).href);
  const blob = new Blob([new Uint8Array([137,80,78,71,1,2,3,4])], { type: 'image/png' });
  await db.savePhoto({ id: 'offline-herstel-marker', speciesId: 'sp057', blob, createdAt: '2026-11-30T16:00:00Z' });
  localStorage.setItem('aviandra-offline-herstel-marker', 'bewaren');
  const media = await caches.open('birdspot-media');
  await media.put(new URL('photos/offline-herstel-marker.jpg', document.baseURI).href,
    new Response(new Blob(['eigen-foto']), { headers: { 'Content-Type': 'image/jpeg' } }));
  return true;
}"""

PERSONAL_CHECK = """async () => {
  const db = await import(new URL('src/data/db.js', document.baseURI).href);
  const photo = await db.getPhoto('offline-herstel-marker');
  const media = await caches.open('birdspot-media');
  const own = await media.match(new URL('photos/offline-herstel-marker.jpg', document.baseURI).href);
  return {
    idb: !!photo && photo.blob instanceof Blob && photo.blob.size === 8,
    local: localStorage.getItem('aviandra-offline-herstel-marker'),
    cache: own ? await own.text() : null,
  };
}"""


DIRECT_ONLINE = """async paths => {
  const out = [];
  for (const p of paths) {
    for (const u of [p, p + '?qa=1', p + '?v=' + Date.now()]) {
      const r = await fetch(u, { cache: 'no-cache' });
      out.push([u, r.status, (await r.arrayBuffer()).byteLength]);
    }
    const ranged = await fetch(p + '?range=1', { headers: { Range: 'bytes=0-99' } });
    out.push([p + ' Range', ranged.status, (await ranged.arrayBuffer()).byteLength]);
  }
  const img = await new Promise(res => { const i = new Image(); i.onload = () => res(i.naturalWidth); i.onerror = () => res(-1); i.src = paths[0] + '?img=1'; });
  out.push(['img', img > 0 ? 200 : 0, img]);
  const audio = await new Promise(res => { const a = new Audio(); a.preload = 'auto';
    a.onloadedmetadata = () => res(a.duration); a.onerror = () => res(-1); a.src = paths[1] + '?audio=1'; a.load(); });
  out.push(['audio', audio > 0 ? 200 : 0, audio]);
  return out;
}"""

OFFLINE_PROBE = """async paths => {
  const out = [];
  for (const p of paths) for (const u of [p, p + '?qa=1']) {
    const r = await fetch(u).then(r => r.status, () => -1);
    out.push([u, r]);
  }
  const img = await new Promise(res => { const i = new Image(); i.onload = () => res(i.naturalWidth); i.onerror = () => res(-1); i.src = paths[0] + '?img=2'; });
  const audio = await new Promise(res => { const a = new Audio(); const t = setTimeout(() => res('timeout'), 8000);
    a.onloadedmetadata = () => { clearTimeout(t); res(a.duration); }; a.onerror = () => { clearTimeout(t); res(-1); }; a.src = paths[1] + '?audio=2'; a.load(); });
  out.push(['img', img], ['audio', audio]);
  return out;
}"""


def direct_online_scenario(browser, base_url, base_path, label):
    errors = []
    STATE['root'] = ROOT
    ctx = browser.new_context(viewport={'width': 390, 'height': 844}, reduced_motion='reduce')
    p = ctx.new_page()
    p.on('pageerror', lambda e: errors.append(f'S3 {label} {e}'))
    boot(p, base_url)
    controlled(p)
    wait_song_cached(p, base_path)
    paths = [base_path + x for x in RETIRED]
    online = p.evaluate(DIRECT_ONLINE, paths)
    bad = [r for r in online if r[1] not in (200, 206)]
    assert not bad, f'S3 {label}: server levert online geen 200/206: {bad}'
    p.wait_for_timeout(1500)  # eventuele cache.put() op de achtergrond afwachten
    hits = retired_in_any_cache(p, base_path)
    assert not hits, f'S3 {label}: na directe online aanvraag in Cache Storage: {hits}'
    ctx.set_offline(True)
    p.reload(wait_until='domcontentloaded')
    p.locator('#fab').wait_for(state='visible', timeout=30000)
    offline = p.evaluate(OFFLINE_PROBE, paths)
    served = [r for r in offline if (r[0] in ('img', 'audio') and isinstance(r[1], (int, float)) and r[1] > 0) or (r[0] not in ('img', 'audio') and r[1] == 200)]
    assert not served, f'S3 {label}: offline toch beschikbaar: {served}'
    dur = fitis_song_offline(p, f'S3 {label} offline')
    assert not errors, errors
    print(f'S3 OK {label} — {len(online)} directe online aanvragen (fetch, query, Range, img, audio) met 200/206; '
          f'daarna 0 treffers in Cache Storage; offline: {offline}; Fitis-zang {dur:.1f} s', flush=True)
    ctx.close()


def run(browser, base_url, base_path, old_root, label):
    errors = []
    if 'S3' in SCENARIOS:
        direct_online_scenario(browser, base_url, base_path, label)
    if 'S1' not in SCENARIOS:
        return
    # S1 · schone installatie
    STATE['root'] = ROOT
    ctx = browser.new_context(viewport={'width': 390, 'height': 844}, reduced_motion='reduce')
    p = ctx.new_page()
    p.on('pageerror', lambda e: errors.append(f'S1 {label} {e}'))
    boot(p, base_url)
    controlled(p)
    assert sw_version(p) == APP_VERSION, 'S1 verkeerde versie'
    wait_song_cached(p, base_path)
    hits = retired_in_any_cache(p, base_path)
    assert not hits, f'S1 {label}: gearchiveerde media in cache {hits}'
    ctx.set_offline(True)
    p.reload(wait_until='domcontentloaded')
    p.locator('#fab').wait_for(state='visible', timeout=30000)
    dur = fitis_song_offline(p, f'S1 {label} offline')
    status = call_offline_status(p, base_path)
    assert status != 200, f'S1 {label}: roep offline opvraagbaar ({status})'
    assert not errors, errors
    print(f'S1 OK {label} — schone installatie {APP_VERSION}: gearchiveerde media nooit gecachet; offline Fitis-zang {dur:.1f} s, roep offline {status}', flush=True)
    ctx.close()

    # S2 · update vanaf 1.27.80 met vooraf gevulde cache
    STATE['root'] = old_root
    ctx = browser.new_context(viewport={'width': 390, 'height': 844}, reduced_motion='reduce')
    p = ctx.new_page()
    p.on('pageerror', lambda e: errors.append(f'S2 {label} {e}'))
    boot(p, base_url)
    controlled(p)
    assert sw_version(p) == '1.27.80', 'S2 oude versie draait niet'
    if base_path == '/':
        wait_song_cached(p, base_path)  # 1.27.80 precachet gidsmedia alleen onder root-sleutels
    # Vooraf gevuld: de oude precache zet beide items in birdspot-media (onder een subpad faalt die
    # root-sleutel bij 1.27.80; dan vullen we ze zoals een eerdere online sessie dat via de fetch-route deed).
    p.evaluate("""async paths => {
      const media = await caches.open('birdspot-media');
      for (const p of paths) if (!(await media.match(p))) { const r = await fetch(p); if (r.ok) await media.put(p, r); }
    }""", [base_path + x for x in RETIRED])
    before = media_keys(p)
    for x in RETIRED:
        assert base_path + x in before, f'S2 {label}: {x} niet vooraf in cache'
    assert p.evaluate(PERSONAL_SETUP)
    STATE['root'] = ROOT
    p.evaluate('navigator.serviceWorker.getRegistration().then(r => r.update())')
    p.locator('#appUpdate').wait_for(state='visible', timeout=60000)
    p.locator('#appUpdate').click()
    version = None
    for _ in range(60):
        p.wait_for_timeout(1000)
        try:
            version = sw_version(p) if p.evaluate('!!navigator.serviceWorker.controller') else None
        except Exception:  # pagina herlaadt na controllerchange
            version = None
        if version == APP_VERSION:
            break
    assert version == APP_VERSION, f'S2 {label}: update niet actief ({version}); melding: ' + p.locator('#appUpdateMessage').inner_text()
    p.wait_for_load_state('domcontentloaded')
    p.locator('#fab').wait_for(state='visible', timeout=30000)
    after = media_keys(p)
    hits = retired_in_any_cache(p, base_path)
    assert not hits, f'S2 {label}: na update nog in cache {hits}'
    kept = before - {base_path + x for x in RETIRED}
    missing = sorted(kept - after)
    assert not missing, f'S2 {label}: andere media verdwenen {missing[:5]}'
    assert base_path + SONG in after, f'S2 {label}: Fitis-zang ontbreekt na update'
    personal = p.evaluate(PERSONAL_CHECK)
    assert personal == {'idb': True, 'local': 'bewaren', 'cache': 'eigen-foto'}, f'S2 {label}: persoonlijke opslag {personal}'
    ctx.set_offline(True)
    p.reload(wait_until='domcontentloaded')
    p.locator('#fab').wait_for(state='visible', timeout=30000)
    dur = fitis_song_offline(p, f'S2 {label} offline')
    status = call_offline_status(p, base_path)
    assert status != 200, f'S2 {label}: roep na update offline opvraagbaar ({status})'
    assert p.evaluate(PERSONAL_CHECK) == personal, f'S2 {label}: persoonlijke opslag offline'
    assert not errors, errors
    print(f'S2 OK {label} — update 1.27.80 → {APP_VERSION} via "Nu bijwerken": 2 items verwijderd, {len(kept)} andere media-sleutels behouden, '
          f'eigen foto (IndexedDB), localStorage en eigen cache-item intact; offline Fitis-zang {dur:.1f} s, roep offline {status}', flush=True)
    ctx.close()


def main():
    old_root = old_tree()
    try:
        with Server(('127.0.0.1', 0), Handler) as server:
            threading.Thread(target=server.serve_forever, daemon=True).start()
            port = server.server_address[1]
            with sync_playwright() as pw:
                browser = pw.chromium.launch()
                try:
                    variants = (('/', 'root'), (PREFIX, 'subpad /aviandra/'))
                    only = os.environ.get('AVIANDRA_PREFIXES')
                    for prefix, label in [v for v in variants if not only or v[1].split()[0] in only.split(',')]:
                        STATE['prefix'] = prefix
                        run(browser, f'http://127.0.0.1:{port}{prefix}', prefix, old_root, label)
                finally:
                    browser.close()
            server.shutdown()
    finally:
        shutil.rmtree(old_root, ignore_errors=True)
    print('OFFLINE-RETIRED-MEDIA PASS', flush=True)


if __name__ == '__main__':
    main()
