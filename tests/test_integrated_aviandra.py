"""Integrated comparisons and approved pigeon illustrations."""
import functools
import http.server
import json
from pathlib import Path
import threading

from playwright.sync_api import expect, sync_playwright

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / 'test-results/guide-photo-comparison'


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *_args):
        pass


def open_card(page, url, sid):
    page.goto(f'{url}/?soort={sid}', wait_until='domcontentloaded')
    splash = page.locator('#birdspotSplashSkip')
    if splash.is_visible():
        splash.click()
    page.locator('#birdspotSplash').wait_for(state='detached', timeout=20000)
    detail = page.locator('.signature-species-detail-overlay')
    expect(detail).to_be_visible()
    return detail


def check_pigeon(page, url, species_id, name, real_images=()):
    media = json.loads((ROOT / 'assets/species/field-guide-media.json').read_text())['illustrations'][species_id]['photos']
    assert len(media) == 6
    detail = open_card(page, url, species_id)
    thumbs = detail.locator('[data-gallery-index]')
    expect(thumbs).to_have_count(len(media) + len(real_images))
    paths = thumbs.evaluate_all('buttons => buttons.map(b => new URL(b.dataset.galleryImage, location.href).pathname)')
    assert paths[:len(media)] == [p['image'] for p in media]
    assert set(paths[len(media):]) == set(real_images)
    photo = detail.locator('.sd-hero-photo')
    assert photo.evaluate('el => new URL(el.dataset.guideImage, location.href).pathname') == media[0]['image']
    page.screenshot(path=str(OUT / f'{name}-soortlink-320.png'))
    for index, item in enumerate(media):
        thumbs.nth(index).click()
        viewer = page.locator('.sd-photo-viewer.is-guide-viewer')
        expect(viewer).to_have_attribute('data-guide-photo-id', item['image'])
        info = viewer.locator('.photo-info')
        expect(info.locator('summary')).to_contain_text('AI · Artlist')
        expect(info).to_contain_text(item['author'])
        expect(info).to_contain_text(item['reference']['license'])
        expect(info.locator(f'a[href="{item["reference"]["source"]}"]')).to_have_count(1)
        if index == 3:
            info.locator('summary').click()
            page.screenshot(path=str(OUT / f'{name}-vlucht-credits-320.png'))
        viewer.locator('.signature-lightbox-close').click()
        expect(viewer).to_have_count(0)
    print(f'PASS {name} soortlink: zes unieke illustraties, credits en {len(real_images)} bestaande gidsfoto’s', flush=True)


def check_comparison(page, url, left, right, count):
    detail = open_card(page, url, left)
    detail.locator(f'[data-open-comparison="{right}"]').click()
    differences = page.locator('.guide-compare-differences')
    expect(differences).to_be_visible()
    for more in differences.locator('details summary').all():
        more.click()
    tables = differences.locator('table')
    expect(tables).to_have_count(count)
    rows = tables.evaluate_all("tables => tables.map(table => table.querySelector('tbody').innerText)")
    assert len(set(rows)) == count, (left, right, rows)
    assert 'geen gecontroleerd fotopaar' in differences.locator('[data-compare-image-status]').inner_text()
    if left in ('sp012', 'sp255'):
        words = tables.evaluate_all("""tables => tables.flatMap(t => [...t.querySelectorAll('tbody th, tbody td')].flatMap(cell => {
          const walker = document.createTreeWalker(cell, NodeFilter.SHOW_TEXT);
          const words = [];
          while (walker.nextNode()) {
            const node = walker.currentNode;
            for (const match of node.data.matchAll(/vleugelpunten|gezichtssluier|ondervleugel(?![a-z])/gi)) {
              const range = document.createRange();
              range.setStart(node, match.index);
              range.setEnd(node, match.index + match[0].length);
              words.push({word:match[0].toLowerCase(),lines:range.getClientRects().length});
            }
          }
          return words;
        }))""")
        assert {'vleugelpunten', 'gezichtssluier', 'ondervleugel'} <= {word['word'] for word in words}, (left, words)
    differences.scroll_into_view_if_needed()
    page.screenshot(path=str(OUT / f'{left}-{right}-verschillen-320.png'))
    if left in ('sp012', 'sp255'):
        assert all(word['lines'] == 1 for word in words), (left, words)
    print(f'PASS vergelijking {left} → {right}: {count} verschillende tabellen', flush=True)


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    handler = functools.partial(Quiet, directory=ROOT)
    with http.server.ThreadingHTTPServer(('127.0.0.1', 0), handler) as server, sync_playwright() as pw:
        threading.Thread(target=server.serve_forever, daemon=True).start()
        url = f'http://127.0.0.1:{server.server_address[1]}'
        with pw.chromium.launch() as browser:
            with browser.new_context(viewport={'width':320, 'height':568},
                                     reduced_motion='reduce', service_workers='block') as ctx:
                page = ctx.new_page()
                check_pigeon(page, url, 'sp001', 'Stadsduif')
                check_pigeon(page, url, 'sp002', 'Houtduif', (
                    '/assets/species/sp002.webp',
                    '/assets/species/plumage/sp002-flight-wingband.webp',
                    '/assets/species/plumage/sp002-juv.webp',
                ))
                for ids in [('sp010', 'sp011', 3), ('sp011', 'sp010', 3),
                            ('sp012', 'sp255', 1), ('sp255', 'sp012', 1)]:
                    check_comparison(page, url, *ids)


if __name__ == '__main__':
    main()
