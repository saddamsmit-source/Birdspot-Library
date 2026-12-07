#!/usr/bin/env python3
"""Echte BirdNET-proef voor kandidaat 1.27.183 (ronde 5). Handmatig meetinstrument, geen CI-test.

Draait de app met het echte BirdNET+ V3.0-model (SHA-256 gecontroleerd door de worker) en een
WAV als nepmicrofoon in Chromium. Externe bibliotheken komen uit lokale kopieën omdat de
werkomgeving cdnjs en jsdelivr blokkeert; het model is vooraf gedownload van dezelfde URL.

Gebruik: python3 real_birdnet_probe.py --root <repo> --npm <node_modules> --model <onnx> --wav <map> --out <map>
"""
import argparse, json, pathlib, threading, time, functools
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from playwright.sync_api import sync_playwright, expect

MODEL_URL = 'https://media.githubusercontent.com/media/birdnet-team/birdnet-live-app/'
RUNTIME = 'https://cdn.jsdelivr.net/npm/onnxruntime-web@1.31.1/dist/'
OBSERVER = """
(() => {
  window.__probe = { detections: [], status: [] };
  const seen = new Set();
  const tick = () => {
    const button = document.querySelector('#birdIdRecord');
    const recording = button?.textContent.includes('Stop opname');
    for (const row of document.querySelectorAll('#birdIdResults li[data-species]')) {
      if (seen.has(row.dataset.species)) continue;
      seen.add(row.dataset.species);
      __probe.detections.push({ species: row.dataset.species, at: performance.now() - (__probe.start || 0),
        elapsed: document.querySelector('#birdIdElapsed')?.textContent, recording });
    }
    const model = document.querySelector('#birdIdModel')?.textContent || '';
    if (model !== __probe.lastModel) { __probe.lastModel = model; __probe.status.push([performance.now() - (__probe.start || 0), model]); }
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
})();
"""


class Quiet(SimpleHTTPRequestHandler):
    def log_message(self, *_): pass


def routes(ctx, npm, model, delay):
    lib = {'leaflet/1.9.4/': npm / 'leaflet/dist', 'leaflet.markercluster/1.5.3/': npm / 'leaflet.markercluster/dist'}
    def cdnjs(route):
        url = route.request.url
        for key, folder in lib.items():
            if key in url:
                f = folder / url.split(key, 1)[1].split('?')[0].replace('.min.', '.')
                if f.exists():
                    return route.fulfill(body=f.read_bytes(), headers={'content-type': 'text/css' if f.suffix == '.css' else 'application/javascript', 'access-control-allow-origin': '*'})
        route.abort()
    def runtime(route):
        f = npm / 'onnxruntime-web/dist' / route.request.url.split('/dist/', 1)[1].split('?')[0]
        kind = 'application/wasm' if f.suffix == '.wasm' else 'application/javascript'
        route.fulfill(body=f.read_bytes(), headers={'content-type': kind, 'access-control-allow-origin': '*'})
    def weights(route):
        time.sleep(delay)
        route.fulfill(body=model.read_bytes(), headers={'content-type': 'application/octet-stream', 'access-control-allow-origin': '*'})
    ctx.route('https://cdnjs.cloudflare.com/**', cdnjs)
    ctx.route(RUNTIME + '**', runtime)
    ctx.route(MODEL_URL + '**', weights)


def scenario(pw, url, args, name, wav, *, delay=0.0, warm=False, throttle=1, seconds=20, finish=False):
    browser = pw.chromium.launch(args=['--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream',
                                       f'--use-file-for-fake-audio-capture={wav}'])
    ctx = browser.new_context(viewport={'width': 390, 'height': 844}, permissions=['microphone', 'geolocation'],
                              geolocation={'latitude': 51.92, 'longitude': 4.47, 'accuracy': 15}, service_workers='block')
    routes(ctx, args.npm, args.model, delay)
    ctx.add_init_script(OBSERVER)
    page = ctx.new_page()
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.goto(url, wait_until='domcontentloaded')
    splash = page.locator('#birdspotSplash')
    if splash.is_visible():
        try: page.locator('#birdspotSplashSkip').click(timeout=1500)
        except Exception: pass
    expect(page.locator('#app')).not_to_have_attribute('data-starting', '', timeout=25000)
    if throttle > 1:
        page.context.new_cdp_session(page).send('Emulation.setCPUThrottlingRate', {'rate': throttle})
    page.locator('#fab').click()
    page.locator('[data-quick-action="sound"]').click()
    expect(page.get_by_role('dialog', name='Bird ID')).to_be_visible()
    if warm:
        page.wait_for_function("() => window.__probe.status.some(([, text]) => text === '') && !document.querySelector('#birdIdModel').textContent", timeout=120000)
        page.wait_for_timeout(1500)
    page.evaluate('() => { __probe.start = performance.now(); }')
    page.locator('#birdIdRecord').click()
    page.wait_for_timeout(seconds * 1000)
    live = page.evaluate('() => __probe.detections.slice()')
    page.locator('#birdIdRecord').click()
    page.wait_for_function("() => document.querySelector('#birdIdReviewTitle') || document.querySelector('#birdIdReviewEmpty')", timeout=120000)
    rows = page.locator('.bird-id-review-row').evaluate_all('r => r.map(x => x.querySelector("strong").textContent)')
    result = {'name': name, 'wav': pathlib.Path(wav).name, 'model_delay_s': delay, 'warm': warm, 'cpu_throttle': throttle,
              'recorded_s': seconds, 'live_detections': live, 'finish_rows': rows,
              'status_trace': page.evaluate('() => __probe.status'), 'errors': errors}
    page.screenshot(path=str(args.out / f'{name}-afronden.png'))
    if finish and rows:
        inv = """async () => { const {getSightings} = await import('/src/data/sightings.js');
          const {listBirdIdRecordings} = await import('/src/data/birdId.js');
          return {sightings: await getSightings(), recordings: await listBirdIdRecordings()}; }"""
        before = page.evaluate(inv)
        first, *rest = rows
        page.get_by_role('checkbox', name=f'{first} ook gezien', exact=True).check()
        for other in rest:
            page.get_by_role('checkbox', name=f'{other} bevestigen', exact=True).check()
        page.locator('#birdIdReviewSave').click()
        expect(page.locator('#birdIdReviewMessage')).to_contain_text('bijgewerkt', timeout=20000)
        after = page.evaluate(inv)
        same_ids = [r['id'] for r in before['sightings']] == [r['id'] for r in after['sightings']]
        same_rec = before['recordings'] == after['recordings'] and all(
            a['birdId'] == b['birdId'] for a, b in zip(before['sightings'], after['sightings']))
        page.screenshot(path=str(args.out / f'{name}-na-opslaan.png'))
        page.locator('#birdIdReviewSave').click()
        page.locator('#app-nav [data-route="sightings"]').click()
        page.evaluate("""async id => { const {navigate} = await import('/src/app.js'); navigate('sightings', {target:{viewTab:'sound', recordingId:id}}); }""",
                      after['recordings'][0]['id'])
        recent = page.locator('#birdIdRecent [data-play-full]')
        recent.first.click()
        page.wait_for_function("() => [...document.querySelectorAll('.bird-id-recording audio')].some(a => a.currentTime > .2)", timeout=20000)
        result['finish'] = {'methods': {r['speciesName']: [r['observationMethod'], r['birdnetVerification'], r['certainty']] for r in after['sightings']},
                            'same_ids': same_ids, 'same_recording_and_moments': same_rec, 'playback': True}
        page.screenshot(path=str(args.out / f'{name}-terugluisteren.png'))
    browser.close()
    return result


def main():
    p = argparse.ArgumentParser()
    for key in ('root', 'npm', 'model', 'wav', 'out'):
        p.add_argument('--' + key, type=pathlib.Path, required=True)
    p.add_argument('--only')
    args = p.parse_args()
    args.out.mkdir(parents=True, exist_ok=True)
    handler = functools.partial(Quiet, directory=str(args.root))
    server = ThreadingHTTPServer(('127.0.0.1', 0), handler)
    threading.Thread(target=server.serve_forever, daemon=True).start()
    url = f'http://127.0.0.1:{server.server_address[1]}/'
    plan = [
        ('ekster-koud', args.wav / 'ekster.wav', dict(delay=6.0, seconds=22)),
        ('ekster-warm', args.wav / 'ekster.wav', dict(warm=True, seconds=16)),
        ('ekster-bezet', args.wav / 'ekster.wav', dict(warm=True, throttle=4, seconds=22)),
        ('ekster-en-merel', args.wav / 'multi.wav', dict(warm=True, seconds=32, finish=True)),
        ('omgevingsgeluid', args.wav / 'ambient.wav', dict(warm=True, seconds=20)),
    ]
    results = []
    with sync_playwright() as pw:
        for name, wav, opts in plan:
            if args.only and name not in args.only.split(','): continue
            started = time.time()
            try:
                res = scenario(pw, url, args, name, str(wav), **opts)
            except Exception as error:
                res = {'name': name, 'error': repr(error)[:600]}
            res['wall_s'] = round(time.time() - started, 1)
            results.append(res)
            print(json.dumps(res, ensure_ascii=False)[:900], flush=True)
    (args.out / 'resultaten.json').write_text(json.dumps(results, ensure_ascii=False, indent=1))
    server.shutdown()


if __name__ == '__main__':
    main()
