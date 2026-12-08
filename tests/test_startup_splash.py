"""Aviandra kingfisher welcome QA.

Checks mobile playback, playback failure, the reduced-motion still, offline
opening and direct open while the app and welcome video are both loading.
"""
from __future__ import annotations
import hashlib
import http.server
import socketserver
import threading
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT=Path(__file__).resolve().parents[1]
STILL="assets/aviandra-intro-still.avif"
EMBLEM="icons/aviandra-emblem.webp"
IMAGE=ROOT/STILL
VIDEO="assets/aviandra-intro.mp4"
WELCOME_KEY="aviandra-welcome-video-seen"
SHOTS=ROOT/"tests"/"screenshots"
SHOTS.mkdir(parents=True,exist_ok=True)

class Quiet(http.server.SimpleHTTPRequestHandler):
    def __init__(self,*args,**kwargs):
        super().__init__(*args,directory=str(ROOT),**kwargs)
    def log_message(self,*args):
        pass

class Server(socketserver.TCPServer):
    allow_reuse_address=True

def assert_open_button(page):
    button = page.get_by_role("button", name="Open Aviandra")
    assert button.is_visible()
    box = button.evaluate("""el => {
        const rect = el.getBoundingClientRect();
        const viewport = window.visualViewport;
        const left = viewport?.offsetLeft ?? 0;
        const top = viewport?.offsetTop ?? 0;
        const right = left + (viewport?.width ?? innerWidth);
        const bottom = top + (viewport?.height ?? innerHeight);
        const hit = document.elementFromPoint(rect.x + rect.width / 2, rect.y + rect.height / 2);
        return { width: rect.width, height: rect.height, gap: bottom - rect.bottom,
            contained: rect.left >= left && rect.right <= right && rect.top >= top,
            tappable: el.contains(hit) };
    }""")
    assert box["width"] >= 200 and box["height"] >= 54 and box["gap"] >= 23, box
    assert box["contained"] and box["tappable"], box
    return box["gap"]


def assert_brand(page):
    intro = page.get_by_role("dialog", name="Aviandra")
    heading = intro.get_by_role("heading", name="Aviandra")
    assert heading.is_visible()
    assert heading.evaluate("""async el => {
        const style = getComputedStyle(el);
        const faces = await document.fonts.load('650 32px "Aviandra Wordmark"', el.textContent);
        return style.fontFamily.includes("Aviandra Wordmark") && faces.length === 1 &&
            faces[0].status === "loaded" && style.backgroundClip === "text";
    }""")
    assert intro.get_by_text("Jouw veldboek voor vogels", exact=True).is_visible()
    emblem = intro.locator(".birdspot-splash__emblem")
    assert emblem.get_attribute("src") == EMBLEM
    assert emblem.evaluate("""async image => {
        await image.decode();
        return image.naturalWidth === 256 && image.naturalHeight === 256;
    }""")
    brand = intro.locator(".birdspot-splash__brand").bounding_box()
    button = intro.get_by_role("button", name="Open Aviandra").bounding_box()
    assert brand and button and button["y"] > brand["y"] + brand["height"]
    assert_open_button(page)

def main():
    assert IMAGE.exists(), "The still frame from the intro must be committed into GitHub."
    original=IMAGE.read_bytes()
    assert len(original)==20178, f"Unexpected optimized image size: {len(original)}"
    assert hashlib.sha256(original).hexdigest()=="3f33a247ff8e5add26a0bd80d73b19173bf226cc9d8dc2694b29096fe4ba98fd"
    assert b"ftypavif" in original[:80]
    # Offline PWA must store the real binary asset and startup controller.
    # sw.js builds every precache URL as SCOPE_PATH + <scope-relative path>
    # (see atScope()/PRECACHE_PATHS), so the entries are stored WITHOUT a
    # leading slash — a hosting subpath such as GitHub Pages' own
    # "/Birdspot-Library/" prepends to that relative path at runtime. A
    # literal "/assets/..." check here would test the pre-subpath-fix
    # format, not what the file actually precaches now.
    sw=(ROOT/"sw.js").read_text(encoding="utf-8")
    assert f"'{STILL}'" in sw
    assert f"'{EMBLEM}'" in sw
    assert "'src/services/startup-splash.js'" in sw
    assert "'styles/startup-splash.css'" in sw
    assert VIDEO not in sw.split('const PRECACHE_PATHS = [', 1)[1].split('];', 1)[0]

    with Server(("127.0.0.1",0),Quiet) as server:
        threading.Thread(target=server.serve_forever,daemon=True).start()
        with sync_playwright() as playwright:
            browser=playwright.chromium.launch(headless=True)
            context=browser.new_context(viewport={"width":390,"height":844},
                                       reduced_motion="reduce",service_workers="block")
            page=context.new_page()
            errors=[]
            page.on("pageerror",lambda e:errors.append(str(e)))
            start=f"http://127.0.0.1:{server.server_address[1]}/"
            page.goto(start,wait_until="domcontentloaded")
            page.locator("#birdspotSplash").wait_for(state="visible",timeout=5000)
            page.locator("#screen-home").wait_for(timeout=7500)
            page.wait_for_function("""() => {
                const img=document.querySelector('.birdspot-splash__art');
                return img && img.complete && img.naturalWidth>=600 && img.naturalHeight>=1000;
            }""",timeout=6000)
            assert page.locator("#birdspotSplash").is_visible()
            assert page.locator("#birdspotSplashSkip").is_visible()
            assert page.locator("#birdspotSplash").get_attribute("aria-modal")=="true"
            assert not page.locator('.birdspot-splash__video').get_attribute('src')
            assert_brand(page)
            page.screenshot(path=str(SHOTS/"birdspot_startup_splash_390.png"),animations="disabled")
            page.locator("#birdspotSplash").wait_for(state="detached",timeout=2500)
            assert page.locator("#screen-home").is_visible()
            assert page.locator(".app-header__logo-icon").evaluate("el => el.complete && el.naturalWidth > 0")
            assert page.locator(".app-header__logo-icon").get_attribute("src").endswith(EMBLEM)
            assert not errors, errors

            # Returning users still see the intro and keep their saved sightings.
            page.evaluate("""() => localStorage.setItem('birdspot-sightings',JSON.stringify({
                schemaVersion:2,
                sightings:[{id:'splash-test',speciesName:'Koolmees',
                 speciesId:'sp001',date:'2026-11-04',locationName:'Testbos',photoIds:[]}]
            }))""")
            page.reload(wait_until="domcontentloaded")
            page.locator("#birdspotSplash").wait_for(state="visible",timeout=4000)
            page.locator("#birdspotSplash").wait_for(state="detached",timeout=3000)
            page.locator("#screen-home").wait_for(timeout=7000)
            assert page.locator("#birdspotSplash").count()==0
            assert page.evaluate("""() => JSON.parse(
                localStorage.getItem('birdspot-sightings')).sightings[0].id
            """)=="splash-test"
            page.reload(wait_until="domcontentloaded")
            page.get_by_role('button', name='Open Aviandra').click()
            page.locator("#birdspotSplash").wait_for(state="detached",timeout=2400)
            page.locator(".nav-item[data-route='map']").click()
            assert page.locator("#mapScreen").count()==1
            assert page.locator("#birdspotSplash").count()==0
            assert not errors, errors
            print("PASS: exact image, brief reduced-motion welcome, restart, skip and data preservation")
            context.close()

            motion = browser.new_context(viewport={'width': 412, 'height': 892},
                                         service_workers='block', is_mobile=True, has_touch=True)
            # Een eerdere installatie heeft de oude intro al gezien.
            motion.add_init_script(f"""if (!sessionStorage.getItem('welcome-test-seeded')) {{
                localStorage.setItem('{WELCOME_KEY}', '2');
                sessionStorage.setItem('welcome-test-seeded', '1');
            }}
            Object.defineProperty(navigator, 'standalone', {{value: true}});
            """)
            animated = motion.new_page()
            animated.on('pageerror', lambda error: errors.append(str(error)))
            animated.goto(start, wait_until='domcontentloaded')
            animated.locator('#birdspotSplash.is-video-playing').wait_for(timeout=5000)
            animated.wait_for_function("() => document.querySelector('.birdspot-splash__video')?.currentTime > .35")
            playback = animated.locator('.birdspot-splash__video').evaluate('video => ({'
                'width: video.videoWidth, height: video.videoHeight, duration: video.duration, '
                'muted: video.muted, inline: video.playsInline, loop: video.loop})')
            assert (playback['width'], playback['height']) == (720, 1280), playback
            assert abs(playback['duration'] - 5) <= .1, playback
            assert playback['muted'] and playback['inline'] and not playback['loop'], playback
            for width, height in [(320, 568), (360, 480), (412, 892), (667, 375)]:
                animated.set_viewport_size({"width": width, "height": height})
                assert_brand(animated)
            animated.set_viewport_size({"width": 412, "height": 892})
            margin = assert_open_button(animated)
            animated.locator('#birdspotSplashSkip').evaluate("el => el.style.setProperty('--intro-safe-bottom', '32px')")
            assert assert_open_button(animated) >= margin + 31
            animated.locator('#birdspotSplashSkip').evaluate("el => el.style.removeProperty('--intro-safe-bottom')")
            animated.screenshot(path=str(SHOTS/'birdspot_startup_splash_video_412.png'))
            animated.locator('#birdspotSplash').wait_for(state='detached', timeout=7000)
            animated.reload(wait_until='domcontentloaded')
            animated.locator('#birdspotSplash.is-video-playing').wait_for(timeout=5000)
            animated.locator('#birdspotSplashSkip').tap()
            animated.locator('#birdspotSplash').wait_for(state='detached')

            animated.evaluate("""() => {
                const now = Date.now();
                Object.defineProperty(document, 'hidden', {configurable:true, value:true});
                document.dispatchEvent(new Event('visibilitychange'));
                Date.now = () => now + 31_000;
                Object.defineProperty(document, 'hidden', {configurable:true, value:false});
                document.dispatchEvent(new Event('visibilitychange'));
            }""")
            animated.locator('#birdspotSplash.is-video-playing').wait_for(timeout=5000)
            animated.locator('#birdspotSplashSkip').click()
            animated.locator('#birdspotSplash').wait_for(state='detached')

            animated.route('**/' + VIDEO, lambda route: route.abort())
            animated.reload(wait_until='domcontentloaded')
            animated.locator('#birdspotSplash .birdspot-splash__art').wait_for(state='visible', timeout=1100)
            assert_brand(animated)
            animated.locator('#birdspotSplash').wait_for(state='detached', timeout=2300)
            animated.route('**/' + STILL, lambda route: route.abort())
            animated.reload(wait_until='domcontentloaded')
            animated.locator('#birdspotSplash.is-still.image-unavailable').wait_for(timeout=2300)
            assert_brand(animated)
            assert not animated.locator('.birdspot-splash__art').is_visible()
            animated.locator('#birdspotSplash').wait_for(state='detached', timeout=2400)
            animated.unroute('**/' + STILL)
            animated.unroute('**/' + VIDEO)

            pending_video = []
            pending_app = []
            animated.route('**/' + VIDEO, lambda route: pending_video.append(route))
            animated.route('**/src/app.js', lambda route: pending_app.append(route))
            animated.reload(wait_until='commit')
            skip = animated.get_by_role('button', name='Open Aviandra')
            assert skip.evaluate("el => document.activeElement === el && document.getElementById('app').inert")
            assert animated.locator('#boot-screen').count() == 0
            assert not animated.locator('#app-nav').is_visible()
            for selector in ('.birdspot-splash__art', '.birdspot-splash__brand', '.birdspot-splash__emblem'):
                assert not animated.locator('#birdspotSplash ' + selector).is_visible(), selector
            assert_open_button(animated)
            skip.press('Escape')
            animated.locator('#birdspotSplash').wait_for(state='detached', timeout=1500)
            assert animated.locator('#screen-home').count()==0
            assert animated.evaluate("!document.getElementById('app').inert")
            for route in pending_video:
                route.abort()
            for route in pending_app:
                route.continue_()
            animated.locator('#screen-home').wait_for(timeout=5000)
            animated.unroute_all(behavior='wait')
            assert not errors, errors
            print(f"PASS: mobile intro {playback}, replay on reload and installed Home resume, fallback and escape")
            motion.close()
            browser.close()
        server.shutdown()

class SubpathHandler(http.server.SimpleHTTPRequestHandler):
    """Serves the repo only under a project subpath (as GitHub Pages does:
    https://<user>.github.io/Birdspot-Library/), so that anything which
    secretly still resolves against the domain root (a stray absolute
    "/assets/..." reference) 404s here even though it would work when
    served from "/". Proves the splash precache is genuinely subpath-safe
    instead of only ever having been tested from the root (L-065-style
    gap: upload/commit success is not proof; the actual resolved path is).
    """
    PREFIX="/Birdspot-Library"
    def __init__(self,*args,**kwargs):
        super().__init__(*args,directory=str(ROOT),**kwargs)
    def log_message(self,*args):
        pass
    def translate_path(self,path):
        clean=path.split("?",1)[0].split("#",1)[0]
        if clean==self.PREFIX:
            clean=self.PREFIX+"/"
        if not clean.startswith(self.PREFIX+"/"):
            return str(ROOT/"__outside_simulated_subpath__")
        return super().translate_path(clean[len(self.PREFIX):])

def subpath_offline_check():
    """Herbevestigt vanaf een echte subpad-serving (niet de domeinroot)
    dat de startsplash-foto, -CSS en -JS daadwerkelijk gecachet worden en
    offline laden. Faalt zonder de SCOPE_PATH/atScope-fix in sw.js, dus
    bewaakt de echte eis (werkt ook op een subpad), niet alleen de
    letterlijke precache-string."""
    with Server(("127.0.0.1",0),SubpathHandler) as server:
        threading.Thread(target=server.serve_forever,daemon=True).start()
        base=f"http://127.0.0.1:{server.server_address[1]}{SubpathHandler.PREFIX}/"
        with sync_playwright() as playwright:
            browser=playwright.chromium.launch(headless=True)
            context=browser.new_context(viewport={"width":390,"height":844},
                                       reduced_motion="reduce")
            # 1) Online bezoek op het subpad zodat de SW installeert en
            #    zijn eigen precache (incl. de splashfoto) afrondt.
            page=context.new_page()
            page.goto(base,wait_until="domcontentloaded")
            page.wait_for_function(
                "() => navigator.serviceWorker.controller !== null",timeout=12000)
            page.wait_for_timeout(2000)

            cached_paths=page.evaluate("""async () => {
                const keys = await caches.keys();
                const appKey = keys.find(k => k.startsWith('birdspot-app-'));
                if (!appKey) return [];
                const cache = await caches.open(appKey);
                const reqs = await cache.keys();
                return reqs.map(r => new URL(r.url).pathname);
            }""")
            prefix=SubpathHandler.PREFIX
            required=[f"{prefix}/{STILL}", f"{prefix}/{EMBLEM}",
                      prefix+"/src/services/startup-splash.js",
                      prefix+"/styles/startup-splash.css"]
            missing=[p for p in required if p not in cached_paths]
            assert not missing, (
                f"Niet gecachet onder subpad {prefix}: {missing}; "
                f"wel gecacht: {sorted(p for p in cached_paths if 'splash' in p)}")
            page.close()

            # 2) Nieuwe pagina in dezelfde context (deelt SW + caches),
            #    met elk netwerkverzoek geblokkeerd: Playwright's eigen
            #    offline=True blokkeert ook localhost (zie test_phase_g.py),
            #    dus route().abort() is hier de juiste manier om een echte
            #    offline-start te simuleren.
            offline_errors=[]
            page2=context.new_page()
            page2.on("pageerror",lambda e:offline_errors.append(str(e)))
            page2.route("**/*",lambda route,request:route.abort())
            try:
                page2.goto(base,wait_until="domcontentloaded",timeout=8000)
            except Exception:
                pass  # een afgebroken navigatie is oké zodra de SW zelf al antwoordde
            page2.locator("#birdspotSplash").wait_for(state="visible",timeout=5000)
            page2.wait_for_function("""() => {
                const img=document.querySelector('.birdspot-splash__art');
                return img && img.complete && img.naturalWidth>=600 && img.naturalHeight>=1000;
            }""",timeout=6000)
            assert page2.locator(".birdspot-splash__emblem").evaluate("""async image => {
                await image.decode();
                return image.naturalWidth === 256 && image.naturalHeight === 256;
            }""")
            assert not offline_errors, offline_errors
            page2.locator('#birdspotSplash').wait_for(state='detached', timeout=6500)
            page2.evaluate('key => localStorage.removeItem(key)', WELCOME_KEY)
            page2.close()

            context.set_offline(True)
            airplane = context.new_page()
            airplane.goto(base, wait_until='domcontentloaded', timeout=8000)
            airplane.locator('#screen-home').wait_for(timeout=4000)
            assert airplane.locator('#birdspotSplash').count() == 0
            assert airplane.evaluate('key => localStorage.getItem(key)', WELCOME_KEY) is None
            context.close()
            browser.close()
        server.shutdown()
    print(f"PASS: gecachete splashfoto/CSS/JS en meteen openen in vliegtuigstand vanaf {SubpathHandler.PREFIX}/")

if __name__=="__main__":
    main()
    subpath_offline_check()
