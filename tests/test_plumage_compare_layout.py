#!/usr/bin/env python3
"""Birdspot S1 R10: visual sex/age plumage comparison, 360/390/430/1280.

Real local Chromium + existing species data; no new bird photos, no stubs,
no public deployment, no user data. Physical Android is NOT TESTED.
"""
import threading
from pathlib import Path

from playwright.sync_api import expect, sync_playwright
from guide_recognition_controls import gallery, resting_roles, row, select_photo
from guide_filter_controls import click_guide_filter
from test_pilot_offline_new_sighting import ROOT, Quiet, Server, boot

SHOTS = ROOT / "tests/screenshots/plumage_compare"


def open_species(p, name, sid):
    p.locator('.nav-item[data-route="species"]').click()
    if p.locator("#speciesFiltersToggle").count():
        click_guide_filter(p.locator("#speciesFiltersToggle"))
    p.locator('#speciesFilters .filter-chip[data-cat="alle"]').click()
    p.locator("#speciesSearch").fill(name)
    p.locator(f'.species-row[data-id="{sid}"] .species-row__body').click()
    p.locator(".sd-tabs").wait_for(timeout=12000)


def open_review_species(p, name, sid):
    from guide_recognition_controls import mount_review_sections

    open_species(p, name, sid)
    mount_review_sections(p)


def run_one(browser, base, width, errors):
    context = browser.new_context(
        viewport={"width": width, "height": 844},
        reduced_motion="reduce",
        service_workers="block",
    )
    try:
        p = context.new_page()
        p.on("pageerror", lambda error: errors.append(f"{width}px: {error}"))
        boot(p, base)
        open_species(p, "Zwarte Specht", "sp018")
        strip = p.locator('.guide-gallery-strip')
        roles = resting_roles(p)
        role_names = roles.evaluate_all('buttons => buttons.map(button => button.dataset.recognitionRole)')
        assert role_names == ['adult_m', 'adult_f', 'juv'], role_names
        expect(gallery(p,'flight')).to_have_count(1)
        decoded = roles.locator('img').evaluate_all("""async pictures => {
          for (const img of pictures) { img.loading = 'eager'; await img.decode(); }
          return pictures.map(img => ({src: img.currentSrc, ok: img.naturalWidth > 0}));
        }""")
        assert len(decoded) == 3 and all(item['ok'] for item in decoded), decoded
        assert len({item['src'] for item in decoded}) == len(decoded)
        boxes = roles.locator('.guide-gallery-picture').evaluate_all("""pictures => pictures.map(img => {
          const box = img.getBoundingClientRect();
          return [box.x,box.y,box.width,box.height];
        })""")
        assert all(abs(box[1]-boxes[0][1]) <= 1 and abs(box[2]-boxes[0][2]) <= 1 for box in boxes), boxes
        assert boxes[0][0] < boxes[1][0] < boxes[2][0]
        assert not p.evaluate('document.documentElement.scrollWidth > innerWidth + 2')
        female = row(p,'adult_f')
        expect(female).not_to_have_attribute('open','')
        female.locator('summary').click()
        expect(female.locator('.guide-recognition-description')).to_be_visible()
        female.locator('summary').click()
        expect(female).not_to_have_attribute('open','')
        expect(row(p,'jaarling')).to_have_count(1)
        expect(row(p,'jaarling').locator('[data-guide-gallery-return]')).to_have_count(0)
        expect(p.locator('.guide-recognition-rows img')).to_have_count(0)
        photo = select_photo(roles.first)
        photo.click()
        viewer = p.get_by_role('dialog', name='Vogelfoto bekijken')
        expect(viewer).to_have_count(1)
        p.keyboard.press('Escape')
        expect(viewer).to_have_count(0)
        if width == 390:
            SHOTS.mkdir(parents=True, exist_ok=True)
            strip.screenshot(path=str(SHOTS / 'sp018_plumage_comparison_390.png'))
            p.locator('.signature-species-detail-close').click()
            p.locator('.signature-species-detail-overlay').wait_for(state='detached')
            open_species(p,'Kleine Bonte Specht','sp017')
            expect(gallery(p,'adult_m',additional=True)).to_have_count(0)
            photos = gallery(p,'adult_f')
            expect(photos).to_have_count(2)
            paths = photos.evaluate_all('buttons => buttons.map(button => button.dataset.galleryImage)')
            assert len(paths) == len(set(paths))
            expect(gallery(p,'flight')).to_have_count(0)
            print('R10 NEGATIVE PASS — sp017: eigen vrouwbeelden en geen verzonnen man/vlucht')
        print(f'R10 {width}px PASS — drie kleden, aparte vlucht, leesbare tekstrijen en zoom')
    finally:
        context.close()


def main():
    errors = []
    with Server(("127.0.0.1", 0), Quiet) as server:
        threading.Thread(target=server.serve_forever, daemon=True).start()
        url = f"http://127.0.0.1:{server.server_address[1]}/"
        with sync_playwright() as pw:
            browser = pw.chromium.launch()
            try:
                for width in (360, 390, 430, 1280):
                    run_one(browser, url, width, errors)
                assert not errors, errors
                print("R10 PASS — 4 viewports, real guide images, roles, zoom, negative role gating")
            finally:
                browser.close()
        server.shutdown()


if __name__ == "__main__":
    main()
