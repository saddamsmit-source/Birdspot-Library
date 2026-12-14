"""
Birdspot Library — releasegate: upgrade van de vorige productieversie naar de releasekandidaat.

Bewijst dat bestaande gebruikersgegevens een update overleven. Dezelfde origin serveert eerst de
basisversie (standaard `main` = 5bf6704, Release 1.14.0) en daarna de werkkopie (releasekandidaat).
De service worker van de basisversie wordt dus echt vervangen.

  RU-01  Basisversie start; testgegevens in localStorage en IndexedDB vastgelegd. Onbekende velden
         en een foto-blob horen erbij.
  RU-02  Na omschakelen draait de nieuwe versie (sw.js en #appVersion = APP_VERSION van de werkkopie).
  RU-03  Iedere bestaande localStorage-sleutel is byte-gelijk; geen sleutel verdwenen.
  RU-04  IndexedDB-foto's onveranderd (id, velden, blob-inhoud).
  RU-05  De waarnemingen zijn zichtbaar in de nieuwe UI (profielteller en soortkaart).
  RU-06  Offline herladen na de update: app start, soortkaart opent en de gidsfoto is gedecodeerd.
  RU-07  Geen paginafouten.

Starten (vanuit repo-root, volledige git-historie nodig):
  python3 tests/test_release_upgrade.py [--base <git-ref>]
  Voeg --preferences toe als beide versies taal en weergave ondersteunen.
  Voeg --quota-pressure toe om een update met een vol Chrome-opslagquotum te toetsen.
"""
import http.server
import io
import re
import subprocess
import sys
import tarfile
import tempfile
import threading
import time
from pathlib import Path

from playwright.sync_api import sync_playwright
from playwright.sync_api import Error as PlaywrightError
from playwright.sync_api import TimeoutError as PlaywrightTimeoutError
from guide_filter_controls import click_guide_filter

ROOT = Path(__file__).resolve().parent.parent
BASE_REF = sys.argv[sys.argv.index("--base") + 1] if "--base" in sys.argv else "5bf6704"
CHECK_PREFERENCES = "--preferences" in sys.argv
CHECK_QUOTA = "--quota-pressure" in sys.argv
NEW_VERSION = re.search(r"const APP_VERSION = '([^']+)'", (ROOT / "sw.js").read_text(encoding="utf-8")).group(1)
SERVE = {"dir": None}

SEED_LS = {
    "birdspot-sightings": {"schemaVersion": 2, "sightings": [
        {"id": "ru1", "speciesId": "sp045", "speciesName": "Merel", "date": "2026-05-03", "time": "07:40",
         "locationName": "Lauwersmeer", "lat": 53.38, "lon": 6.21, "count": 2, "photoIds": ["ruf1"],
         "notes": "Zingend op dak", "futureField": {"keep": True, "n": 7}},
        {"id": "ru2", "speciesId": "sp118", "speciesName": "Rietgors", "date": "2026-04-12",
         "locationName": "Oostvaardersplassen", "count": 1, "photoIds": []},
    ]},
    "birdspot-places": [{"id": "plc1", "name": "Lauwersmeer", "lat": 53.38, "lon": 6.21, "custom": "bewaar mij"}],
    "birdspot-seen-species": ["sp045", "sp118"],
    "birdspot-map-layer": "satelliet",
    "birdspot-welcome-seen": "1",
    "birdspot-onbekende-toekomstsleutel": {"x": 1},
}


class Handler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *a, **kw):
        super().__init__(*a, directory=SERVE["dir"], **kw)

    def send_head(self):
        if self.path.split("?", 1)[0] == "/sw.js":
            # Een git-archief heeft een oudere mtime, ook als het weer actief wordt.
            del self.headers["If-Modified-Since"]
        return super().send_head()

    def end_headers(self):
        if self.path.split("?", 1)[0] == "/sw.js":
            self.send_header("Cache-Control", "no-store, max-age=0, must-revalidate")
        super().end_headers()

    def log_message(self, *a):
        pass


class Server(http.server.ThreadingHTTPServer):
    daemon_threads = True


def extract_base(dest):
    data = subprocess.run(["git", "archive", "--format=tar", BASE_REF], cwd=ROOT, check=True, capture_output=True).stdout
    with tarfile.open(fileobj=io.BytesIO(data)) as tar:
        tar.extractall(dest, filter="data")


def snapshot(p):
    return p.evaluate("""async () => {
        const ls = {}; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); ls[k] = localStorage.getItem(k); }
        const db = await new Promise((res, rej) => { const r = indexedDB.open('birdspot-library'); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); });
        const rows = await new Promise((res, rej) => { const q = db.transaction('photos').objectStore('photos').getAll(); q.onsuccess = () => res(q.result); q.onerror = () => rej(q.error); });
        const photos = [];
        for (const r of rows) { const { blob, ...rest } = r; photos.push({ ...rest, blobText: blob ? await blob.text() : null, blobType: blob?.type }); }
        db.close();
        return { ls, photos: photos.sort((a, b) => a.id.localeCompare(b.id)) };
    }""")


def wait_ready(p):
    p.locator("#birdspotSplash").wait_for(state="detached", timeout=20000)


def open_card(page, base, name, sid):
    page.goto(base, wait_until="domcontentloaded")
    wait_ready(page)
    page.locator('.nav-item[data-route="species"]').click()
    if page.locator('#speciesFiltersToggle').count():
        click_guide_filter(page.locator('#speciesFiltersToggle'))
    page.locator('#speciesFilters .filter-chip[data-cat="alle"]').click()
    page.locator('#speciesSearch').fill(name)
    page.locator(f'.species-row[data-id="{sid}"] .species-row__body').click()
    page.locator('.sd-tabs').wait_for(timeout=8000)


def fill_storage_quota(page, origin):
    page.wait_for_function("() => !!navigator.serviceWorker.controller", timeout=60000)
    audio_count = page.evaluate("""async () => {
        const media = await caches.open('birdspot-media');
        await media.put('/photos/ru-quota-behoud', new Response('eigen proefmedia'));
        const keys = await media.keys();
        return keys.filter(request => new URL(request.url).pathname.startsWith('/assets/species/audio/')).length;
    }""")
    assert audio_count > 0, "RU-10 uitgangspunt mist downloadbare gidsaudio"
    session = page.context.new_cdp_session(page)
    usage = session.send("Storage.getUsageAndQuota", {"origin": origin})["usage"]
    session.send("Storage.overrideQuotaForOrigin", {"origin": origin, "quotaSize": usage + 65536})
    reached = page.evaluate("""async () => {
        const media = await caches.open('birdspot-media');
        try {
            await media.put('/photos/ru-quota-grens', new Response(new Uint8Array(2 * 1024 * 1024)));
            return false;
        } catch (error) {
            return error.name === 'QuotaExceededError' || /quota exceeded/i.test(error.message);
        }
    }""")
    assert reached, "RU-10 Chrome weigerde de overschrijding van het ingestelde quotum niet"
    return audio_count


def worker_report(page):
    return page.evaluate("""() => new Promise(resolve => {
        const worker = navigator.serviceWorker.controller;
        if (!worker) return resolve(null);
        const channel = new MessageChannel();
        const timer = setTimeout(() => resolve(null), 3000);
        channel.port1.onmessage = event => {
            clearTimeout(timer);
            resolve(event.data);
        };
        worker.postMessage({type: 'get-version'}, [channel.port2]);
    })""")


def rollback_after_quota(page, url, base, base_version):
    session = page.context.new_cdp_session(page)
    stats = session.send("Storage.getUsageAndQuota", {"origin": url.rstrip("/")})
    assert stats["overrideActive"], "RU-11 het beperkte quotum is weggevallen"
    filler_size = stats["quota"] - stats["usage"] - 512 * 1024
    assert filler_size > 0, "RU-11 er is vooraf geen opslagruimte vrijgemaakt"
    awaitable_fill = """async size => {
        const media = await caches.open('birdspot-media');
        await media.put('/assets/species/audio/ru-quota-retry.wav', new Response(new Uint8Array(size)));
    }"""
    page.evaluate(awaitable_fill, int(filler_size))
    filled = session.send("Storage.getUsageAndQuota", {"origin": url.rstrip("/")})
    assert filled["quota"] == stats["quota"] and filled["quota"] - filled["usage"] < 1024 * 1024

    SERVE["dir"] = str(base)
    page.goto(url, wait_until="domcontentloaded")
    wait_ready(page)
    initial = worker_report(page)
    if not initial or initial.get("version") != base_version:
        if not page.locator("#profileUpdate:visible").count():
            page.locator('#appAccountButton:visible, [data-route="profile"]:visible').first.click()
        page.locator("#profileUpdate:visible").click()
    deadline = time.monotonic() + 55
    status = initial
    while time.monotonic() < deadline:
        try:
            status = worker_report(page)
        except PlaywrightError as error:
            if "navigation" not in str(error).lower():
                raise
        if status and status.get("version") == base_version and status.get("offlineReady"):
            page.reload(wait_until="domcontentloaded")
            wait_ready(page)
            if not page.locator("#appVersion:visible").count():
                page.locator('#appAccountButton:visible, [data-route="profile"]:visible').first.click()
            page.locator("#appVersion:visible").get_by_text(
                re.compile(rf"\b{re.escape(base_version)}\b")
            ).wait_for(timeout=15000)
            return
        page.wait_for_timeout(300)
    raise AssertionError(f"RU-11 terugval naar {base_version} onder hetzelfde quotum mislukt: {status!r}")


def main():
    errors = []
    with tempfile.TemporaryDirectory() as tmp:
        base = Path(tmp) / "base"
        base.mkdir()
        extract_base(base)
        base_version = re.search(r"const APP_VERSION = '([^']+)'", (base / "sw.js").read_text(encoding="utf-8")).group(1)
        SERVE["dir"] = str(base)
        srv = Server(("127.0.0.1", 0), Handler)
        threading.Thread(target=srv.serve_forever, daemon=True).start()
        url = f"http://127.0.0.1:{srv.server_address[1]}/"
        with sync_playwright() as pw:
            browser = pw.chromium.launch()
            ctx = browser.new_context(viewport={"width": 390, "height": 844})
            p = ctx.new_page()
            p.on("pageerror", lambda e: errors.append(str(e)))
            p.goto(url, wait_until="domcontentloaded")
            wait_ready(p)
            p.evaluate("""async (seed) => {
                for (const [k, v] of Object.entries(seed)) localStorage.setItem(k, typeof v === 'string' ? v : JSON.stringify(v));
                const db = await new Promise((res, rej) => { const r = indexedDB.open('birdspot-library');
                  r.onupgradeneeded = () => { const d = r.result; if (!d.objectStoreNames.contains('photos')) { const s = d.createObjectStore('photos', { keyPath: 'id' }); s.createIndex('by_species','speciesId'); s.createIndex('by_sighting','sightingId'); } };
                  r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); });
                await new Promise((res, rej) => { const tx = db.transaction('photos', 'readwrite');
                  tx.objectStore('photos').put({ id: 'ruf1', blob: new Blob(['merel-foto-bytes-1234567890'], { type: 'image/jpeg' }), type: 'image/jpeg',
                    filename: 'merel.jpg', speciesId: 'sp045', sightingId: 'ru1', addedAt: 1762300000000, extraVeld: 'blijft' });
                  tx.oncomplete = res; tx.onerror = () => rej(tx.error); });
                db.close();
            }""", SEED_LS)
            p.reload(wait_until="domcontentloaded")
            wait_ready(p)
            p.wait_for_timeout(1500)
            if CHECK_PREFERENCES:
                p.locator('#appAccountButton').click()
                p.locator('#profileLanguageToggle').click()
                p.locator('.profile-language label:has(input[value="de"])').click()
                p.locator('#profileOpenSettings').click()
                p.locator('.profile-appearance label:has(input[value="medium"])').click()
                p.locator('html[lang=de][data-theme=medium]').wait_for(state='attached')
                p.locator('#screen-profile .profile-back').click()
                p.locator('#appVersion:visible').wait_for()
            before = snapshot(p)
            assert set(SEED_LS) <= set(before["ls"]) and before["photos"][0]["id"] == "ruf1", "RU-01 seed niet vastgelegd"
            print(f"RU-01 OK — basisversie {base_version} ({BASE_REF}) met {len(before['ls'])} localStorage-sleutels en {len(before['photos'])} foto")
            audio_before = fill_storage_quota(p, url.rstrip("/")) if CHECK_QUOTA else None

            # Omschakelen naar de releasekandidaat op dezelfde origin.
            SERVE["dir"] = str(ROOT)
            seen = None
            used_button = False
            for attempt in range(8):
                p.reload(wait_until="domcontentloaded")
                wait_ready(p)
                p.wait_for_timeout(2500)
                sw_text = p.evaluate("() => fetch('sw.js', {cache: 'no-store'}).then(r => r.text())")
                version = p.locator('#appVersion:visible')
                profile = p.locator('[data-route="profile"]:visible').first
                try:
                    p.locator('#appVersion:visible, [data-route="profile"]:visible, #appUpdate:visible').first.wait_for(timeout=15000)
                except PlaywrightTimeoutError:
                    # Een oude worker kan tijdens installatie nog oude modules bij de nieuwe pagina leveren.
                    # Herlaad zoals bij de normale legacy-upgrade en controleer daarna versie en gegevens.
                    continue
                if version.is_visible() or profile.is_visible():
                    if not version.is_visible():
                        profile.click()
                    p.wait_for_function("() => { const e = document.querySelector('#appVersion'); return e && !e.textContent.includes('ophalen'); }", timeout=15000)
                    seen = version.inner_text()
                    if NEW_VERSION in seen and f"'{NEW_VERSION}'" in sw_text:
                        break
                # Basis >= 1.18.0: de wachtende versie wordt via de updateknop toegepast (zoals de gebruiker doet).
                upd = p.locator("#appUpdate")
                if upd.count() and upd.is_visible():
                    used_button = True
                    with p.expect_navigation(timeout=20000):
                        upd.click()
                    wait_ready(p)
                    continue
                home = p.locator('.nav-item[data-route="home"]:visible')
                if home.is_visible():
                    home.click()
            assert NEW_VERSION in (seen or ""), f"RU-02 nieuwe versie niet actief na update: {seen!r}"
            for _ in range(3):
                p.reload(wait_until="domcontentloaded")
                p.locator("#birdspotSplash").wait_for(state="detached", timeout=15000)
            assert not errors, f"RU-02 paginafouten na herladen: {errors}"
            print(f"RU-02 OK — na {attempt + 1} herlaadbeurt(en){' en de updateknop' if used_button else ''} actief: {seen}; daarna 3× herladen zonder fouten")

            after = snapshot(p)
            for k, v in before["ls"].items():
                assert k in after["ls"], f"RU-03 sleutel {k} verdwenen"
                if k in SEED_LS:
                    assert after["ls"][k] == v, f"RU-03 sleutel {k} gewijzigd:\n{v}\n→\n{after['ls'][k]}"
            new_keys = sorted(set(after["ls"]) - set(before["ls"]))
            print(f"RU-03 OK — {len(SEED_LS)} gebruikerssleutels byte-gelijk (incl. onbekende velden/sleutel); nieuw toegevoegd door de app: {new_keys or 'geen'}")
            assert after["photos"] == before["photos"], f"RU-04 foto's gewijzigd: {before['photos']} → {after['photos']}"
            print("RU-04 OK — IndexedDB-foto onveranderd (velden, extraVeld en blob-inhoud)")
            if CHECK_QUOTA:
                cached = p.evaluate("""async () => {
                    const media = await caches.open('birdspot-media');
                    const keys = await media.keys();
                    const personal = await media.match('/photos/ru-quota-behoud');
                    return {
                        audio: keys.filter(request => new URL(request.url).pathname.startsWith('/assets/species/audio/')).length,
                        personal: personal && await personal.text(),
                        probeRetained: await caches.has('birdspot-app-rollback-space'),
                    };
                }""")
                assert cached["personal"] == "eigen proefmedia", "RU-10 eigen cachebestand verloren"
                assert cached["audio"] < audio_before, "RU-10 gidsaudio is niet vrijgemaakt"
                assert not cached["probeRetained"], "RU-10 tijdelijke proefcache is achtergebleven"
                quota_session = ctx.new_cdp_session(p)
                storage = quota_session.send("Storage.getUsageAndQuota", {"origin": url.rstrip("/")})
                assert storage["overrideActive"], "RU-10 het beperkte quotum is weggevallen"
                free_storage = storage["quota"] - storage["usage"]
                print(f"RU-10 OK — vol Chrome-quotum, gidsaudio vrijgemaakt, eigen cachebestand behouden; {free_storage} bytes vrij")

            if not p.locator('#appVersion:visible').count():
                p.locator('#appAccountButton:visible').click()
            p.locator('#profileOpenLists').click()
            sightings_total = p.locator('#screen-profile [data-profile-stat=""][data-year="2026"] strong')
            sightings_total.wait_for(state='visible')
            assert sightings_total.inner_text().strip() == "2", "RU-05 profiel toont de 2 waarnemingen niet"
            open_card(p, url, "Merel", "sp045")
            p.locator('[data-sd-tab="mijn"]').click()
            p.locator("#sdAllSightings").click()
            p.locator('[data-collection-group="sp045"]').click()
            card = p.locator(".observation-entry").inner_text()
            assert "Lauwersmeer" in card, "RU-05 Merel toont de bestaande waarneming niet"
            print("RU-05 OK — profiel en Merel tonen de bestaande waarnemingen")

            ctx.set_offline(True)
            open_card(p, url, "Zilvermeeuw", "sp094")
            p.wait_for_function("""() => [...document.querySelectorAll('img')].some(i => /sp094/.test(i.currentSrc || i.src) && i.complete && i.naturalWidth > 0)""", timeout=10000)
            assert snapshot(p)["ls"]["birdspot-sightings"] == before["ls"]["birdspot-sightings"], "RU-06 data offline anders"
            print("RU-06 OK — offline gestart na update; soortkaart Zilvermeeuw met gedecodeerde gidsfoto; gegevens gelijk")

            # RU-08 (1.27.7 release candidate): validate that new post-1.27.6 media,
            # not present in the old review revision, is physically precached
            # and decodes OFFLINE. Also prove two changed JS modules are the
            # exact current candidate bytes (not stale 1.27.6 code).
            if NEW_VERSION == "1.27.7":
                import hashlib
                new_media = [
                    "/assets/species/plumage/sp082-portrait.webp",
                    "/assets/species/plumage/sp084-juv-europa.webp",
                ]
                registry = (ROOT / "assets/species/field-guide-media.json").read_text(encoding="utf-8")
                for media_path in new_media:
                    assert media_path in registry and (ROOT / media_path.lstrip("/")).is_file(), (
                        f"RU-08 new guide image not registered: {media_path}"
                    )
                media_result = p.evaluate("""async paths => {
                    const mediaCache = await caches.open('birdspot-media');
                    const checked = [];
                    for (const path of paths) {
                        const cached = await mediaCache.match(path);
                        const img = new Image();
                        img.src = path;
                        let error = null;
                        try { await img.decode(); } catch (e) { error = String(e); }
                        checked.push({path, cached: !!cached?.ok,
                                      decoded: !error && img.complete && img.naturalWidth > 0,
                                      width: img.naturalWidth, height: img.naturalHeight, error});
                    }
                    return checked;
                }""", new_media)
                assert all(item["cached"] and item["decoded"] for item in media_result), (
                    f"RU-08 new guide images unavailable offline: {media_result}"
                )
                modules = ["src/data/speciesKnowledge.js", "src/features/species/guideMedia.js"]
                module_result = p.evaluate("""async paths => {
                    const result = [];
                    for (const path of paths) {
                        const response = await fetch('/' + path);
                        if (!response.ok) throw new Error('Missing offline module: ' + path);
                        const bytes = await response.arrayBuffer();
                        const digest = await crypto.subtle.digest('SHA-256', bytes);
                        const sha = Array.from(new Uint8Array(digest))
                          .map(b => b.toString(16).padStart(2, '0')).join('');
                        result.push({path, sha});
                    }
                    return result;
                }""", modules)
                for item in module_result:
                    expected = hashlib.sha256((ROOT / item["path"]).read_bytes()).hexdigest()
                    assert item["sha"] == expected, (
                        f"RU-08 stale/mismatched module {item['path']}: {item['sha']} != {expected}"
                    )
                print("RU-08 OK — twee nieuwe gids-WebP's vooraf gecachet en gedecodeerd offline; "
                      "twee veranderde modules byte-identiek aan deze releasekandidaat")
            if CHECK_PREFERENCES:
                assert after['ls']['birdspot-settings'] == before['ls']['birdspot-settings']
                p.locator('html[lang=de][data-theme=medium]').wait_for(state='attached')
                assert snapshot(p)['ls']['birdspot-settings'] == before['ls']['birdspot-settings']
                print('RU-09 OK — Duits en Medium vanuit de basis behouden na echte upgrade en offline herstart')
            ctx.set_offline(False)
            if CHECK_QUOTA:
                rollback_after_quota(p, url, base, base_version)
                rolled_back = snapshot(p)
                assert rolled_back["photos"] == before["photos"], "RU-11 eigen foto's gewijzigd na terugval"
                for key in SEED_LS:
                    assert rolled_back["ls"][key] == before["ls"][key], f"RU-11 gebruikerssleutel {key} gewijzigd"
                if CHECK_PREFERENCES:
                    assert rolled_back["ls"]["birdspot-settings"] == before["ls"]["birdspot-settings"]
                print("RU-11 OK — vorige worker en offlinebasis actief onder hetzelfde quotum; gebruikersgegevens behouden")
            browser.close()
        srv.shutdown()
    assert not errors, f"RU-07 paginafouten: {errors}"
    print("RU-07 OK — geen paginafouten")
    print(f"Releasegate upgrade {BASE_REF} → {NEW_VERSION}: RU-01..07 PASS" +
          (" + RU-08 PASS (new offline images and exact JS)" if NEW_VERSION == "1.27.7" else "") +
          (" + RU-09 PASS (locale and appearance)" if CHECK_PREFERENCES else "") +
          (" + RU-10/11 PASS (storage quota recovery and rollback)" if CHECK_QUOTA else ""))


if __name__ == "__main__":
    main()
