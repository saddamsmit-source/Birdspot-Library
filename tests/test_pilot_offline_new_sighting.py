#!/usr/bin/env python3
"""Birdspot S1 pilot: add a *new* sighting and real PNG through the UI while offline.

Evidence boundaries: Chromium 390x844 mobile/touch, local origin + real
service worker + IndexedDB/localStorage. NOT a physical Android/iOS test.
Never uses actual user data, external network or a public deployment.
"""
import base64
import http.server
import json
import threading
from pathlib import Path

from playwright.sync_api import sync_playwright
from observation_test_controls import open_legacy_observation_form, registration_card

ROOT = Path(__file__).resolve().parents[1]
# Actual decoded 24x16 RGB PNG; checked independently with Pillow.
IMAGE = base64.b64decode(
    "iVBORw0KGgoAAAANSUhEUgAAABgAAAAQCAIAAACDRijCAAAAHElEQVR4nGMUzAtloAZgooopowaNGjRq0Ag2CAATIAD0/KH1kgAAAABJRU5ErkJggg=="
)
NOTE = "BIRDSPOT-PILOT-OFFLINE-NEW-SAVE-20261112"
SHOTS = ROOT / "tests/screenshots/pilot_core"


class Quiet(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT), **kwargs)
    def log_message(self, *args):
        pass


class Server(http.server.ThreadingHTTPServer):
    daemon_threads = True


def boot(page, url):
    page.goto(url, wait_until="domcontentloaded", timeout=30000)
    page.locator("#birdspotSplash").wait_for(state="detached", timeout=30000)
    page.locator("#fab").wait_for(state="visible", timeout=15000)


def stored(page):
    return page.evaluate("""() => {
      const raw = localStorage.getItem('birdspot-sightings');
      const all = raw ? JSON.parse(raw).sightings || [] : [];
      return all.filter(s => s && s.notes === 'BIRDSPOT-PILOT-OFFLINE-NEW-SAVE-20261112');
    }""")


def check_real_photo(page, photo_id):
    return page.evaluate("""async id => {
      const { getPhoto } = await import('/src/data/db.js');
      const photo = await getPhoto(id);
      if (!photo || !(photo.blob instanceof Blob)) return null;
      const img = await createImageBitmap(photo.blob);
      const result = {
        id: photo.id, sightingId: photo.sightingId,
        bytes: Array.from(new Uint8Array(await photo.blob.arrayBuffer())),
        width: img.width, height: img.height, type: photo.blob.type
      };
      img.close();
      return result;
    }""", photo_id)


def main():
    # The protected preview can serve the Android icon without a separate icon request.
    manifest = json.loads((ROOT / "manifest.webmanifest").read_text(encoding="utf-8"))
    maskable = next(icon for icon in manifest["icons"] if icon.get("purpose") == "maskable")
    prefix = "data:image/png;base64,"
    assert maskable["src"].startswith(prefix)
    assert base64.b64decode(maskable["src"][len(prefix):], validate=True) == (
        ROOT / "icons" / "aviandra-launcher-maskable.png"
    ).read_bytes()
    SHOTS.mkdir(parents=True, exist_ok=True)
    with Server(("127.0.0.1", 0), Quiet) as server:
        threading.Thread(target=server.serve_forever, daemon=True).start()
        url = f"http://127.0.0.1:{server.server_address[1]}/"
        errors = []
        with sync_playwright() as pw:
            browser = pw.chromium.launch(headless=True)
            context = browser.new_context(
                viewport={"width": 390, "height": 844},
                is_mobile=True, has_touch=True, reduced_motion="reduce",
                accept_downloads=True, service_workers="allow",
            )
            page = context.new_page()
            page.on("pageerror", lambda e: errors.append(str(e)))
            try:
                # PILOT-01: actually install & control app via service worker.
                boot(page, url)
                page.evaluate("""async () => {
                  await navigator.serviceWorker.ready;
                }""")
                if not page.evaluate("!!navigator.serviceWorker.controller"):
                    page.reload(wait_until="domcontentloaded")
                    page.locator("#birdspotSplash").wait_for(state="detached", timeout=30000)
                page.wait_for_function(
                    "() => !!navigator.serviceWorker.controller", timeout=90000
                )
                cache_state = page.evaluate("""async () => {
                    const names = await caches.keys();
                    const active = names.find(n => n.startsWith('birdspot-app-v'));
                    const cache = active ? await caches.open(active) : null;
                    return {active, shell: !!(cache && await cache.match(new URL('./', location).href))};
                }""")
                assert cache_state["active"] and cache_state["shell"], cache_state
                print("PILOT-01 PASS — installed controlling SW with actual precached shell")

                manifest_state = page.evaluate("""async name => {
                    const url = document.querySelector('link[rel="manifest"]').href;
                    const cache = await caches.open(name);
                    await cache.put(url, new Response('{"name":"Oude versie"}', {
                        headers: {'Content-Type': 'application/manifest+json'}
                    }));
                    const live = await (await fetch(url)).json();
                    const saved = await (await cache.match(url)).json();
                    const icon = live.icons.find(entry => entry.sizes === '192x192');
                    const bitmap = await createImageBitmap(await (await fetch(new URL(icon.src, url))).blob());
                    return {name: live.name, url: live.start_url,
                        icon: [bitmap.width, bitmap.height], cached: JSON.stringify(live) === JSON.stringify(saved)};
                }""", cache_state["active"])
                assert manifest_state == {
                    "name": "Aviandra", "url": "./", "icon": [192, 192], "cached": True,
                }, manifest_state
                print("PILOT-01 PASS — an outdated cached manifest is refreshed online")

                # The service worker bypasses /api/ so the probe verifies real connectivity.
                network_reachable = """() => fetch('/api/pilot-network-check', {cache: 'no-store'})
                    .then(() => true, () => false)"""
                assert page.evaluate(network_reachable)
                # PILOT-02: close app, reopen *offline*, then use actual add form.
                page.close()
                page = context.new_page()
                context.set_offline(True)
                page.on("pageerror", lambda e: errors.append(str(e)))
                boot(page, url)
                assert not page.evaluate(network_reachable)
                decoded_icons = page.evaluate("""async () => {
                    const manifestUrl = document.querySelector('link[rel="manifest"]').href;
                    const response = await fetch(manifestUrl);
                    if (!response.ok) throw new Error(`Manifest unavailable: ${response.status}`);
                    const manifest = await response.json();
                    return Promise.all(manifest.icons.map(async icon => {
                        const image = new Image();
                        image.src = new URL(icon.src, manifestUrl).href;
                        try {
                            await image.decode();
                        } catch (error) {
                            throw new Error(`Cannot decode ${icon.src}: ${error.message}`);
                        }
                        return [icon.sizes, `${image.naturalWidth}x${image.naturalHeight}`];
                    }));
                }""")
                assert len(decoded_icons) == 3 and all(
                    declared == decoded for declared, decoded in decoded_icons
                ), decoded_icons
                print("PILOT-01 PASS — all three manifest icons decode offline at their declared sizes")
                page.locator("#appAccountButton").click()
                assert page.locator("#screen-profile .aviandra-wordmark").evaluate("""async el => {
                    const faces = await document.fonts.load('650 32px "Aviandra Wordmark"', el.textContent);
                    return faces.length === 1 && faces[0].status === "loaded";
                }""")
                print("PILOT-01 PASS — the Aviandra wordmark font loads offline")
                page.locator("#app-nav [data-route=\"home\"]").click()
                open_legacy_observation_form(page)
                page.locator("#addSightingSheet").wait_for(state="visible", timeout=12000)
                page.locator("#speciesPickerBtn").click()
                page.locator("#spPickerSearch").fill("Koolmees")
                page.locator('#spPickerList .species-row').filter(
                    has=page.locator('.species-row__name', has_text="Koolmees")
                ).first.click()
                page.locator("#speciesPickerOverlay").wait_for(state="detached", timeout=10000)
                assert page.locator("#addSightingSheet").is_visible()
                page.locator("#sightLocation").fill("Testlocatie offline (fictief)")
                page.locator("#sightingMore summary").click()
                page.locator("#sightNotes").fill(NOTE)

                # An actual File is selected; app itself decodes and stores it.
                page.locator("#sightingMediaInput").set_input_files({
                    "name": "pilot-offline.png", "mimeType": "image/png", "buffer": IMAGE
                })
                page.wait_for_function("""() => [...document.querySelectorAll(
                    '#addSightingSheet .media-thumb img'
                )].some(i => i.complete && i.naturalWidth === 24)""", timeout=20000)
                assert page.locator("#addSheetSubmit").is_enabled()
                assert not stored(page), "Unexpected existing pilot fixture"
                page.locator("#addSheetSubmit").click()
                page.locator("#addSightingSheet").wait_for(state="detached", timeout=20000)
                rows = stored(page)
                assert len(rows) == 1 and len(rows[0].get("photoIds", [])) == 1, rows
                sighting_id, photo_id = rows[0]["id"], rows[0]["photoIds"][0]
                assert rows[0]["locationName"] == "Testlocatie offline (fictief)"
                stored_photo = check_real_photo(page, photo_id)
                assert stored_photo is not None and stored_photo["sightingId"] == sighting_id
                assert stored_photo["bytes"] == list(IMAGE), "IDB photo bytes changed"
                assert (stored_photo["width"], stored_photo["height"], stored_photo["type"]) == (
                    24, 16, "image/png"
                ), stored_photo
                print("PILOT-02 PASS — actual offline UI Save wrote exactly one sighting + decodable IDB PNG")

                # PILOT-03: closing and reopening offline must leave *both* layers
                # present and the record visible through the real sights page.
                page.close()
                page = context.new_page()
                page.on("pageerror", lambda e: errors.append(str(e)))
                boot(page, url)
                reread = stored(page)
                assert len(reread) == 1 and reread[0]["id"] == sighting_id
                again = check_real_photo(page, photo_id)
                assert again is not None and again["bytes"] == list(IMAGE)
                page.evaluate("""async () => {
                  const app = await import('/src/app.js');
                  app.navigate('sightings');
                }""")
                card = registration_card(page, sighting_id)
                card.wait_for(state="visible", timeout=15000)
                card.click()
                page.locator("#detailSightingSheet").wait_for(state="visible", timeout=12000)
                page.wait_for_function("""() => [...document.querySelectorAll('#detailSightingSheet img')]
                  .some(img => img.complete && img.naturalWidth === 24)""", timeout=15000)
                page.locator(".observation-detail__extra > summary").click()
                assert "Koolmees" in page.locator("#detailSightingSheet").inner_text()
                assert NOTE in page.locator("#detailSightingSheet").inner_text()
                page.screenshot(path=str(SHOTS / "offline_new_sighting_390.png"), full_page=True)
                print("PILOT-03 PASS — offline new tab, sighting + decoded thumbnail + detail")
                assert not errors, f"PILOT-04 page JS errors: {errors}"
                print("PILOT-04 PASS — no unexpected page JS errors")
            finally:
                context.close()
                browser.close()
        server.shutdown()


if __name__ == "__main__":
    main()
