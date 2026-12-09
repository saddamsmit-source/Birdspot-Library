"""Published species controls and fixtures for the historical species audits."""
import json
import re

from playwright.sync_api import expect


def detail(scope):
    page = getattr(scope, "page", scope)
    return page.locator(".guide-detail.open")


def gallery(scope, *roles, path=None, additional=False):
    selector = '.guide-gallery-thumb[data-gallery-image]'
    for role in roles:
        selector += f'[data-recognition-roles~={json.dumps(role)}]'
    if path:
        selector += f'[data-gallery-image$={json.dumps(path)}]'
    if additional:
        selector += ':not([data-gallery-index="0"])'
    return detail(scope).locator(selector)


def row(scope, role):
    return detail(scope).locator(f'[data-recognition-row={json.dumps(role)}]')


def select_photo(thumb):
    source = thumb.get_attribute('data-gallery-image')
    thumb.click()
    viewer = thumb.page.locator('.sd-photo-viewer.is-guide-viewer')
    expect(viewer.locator('.sd-photo-frame img')).to_have_attribute('src', re.compile(re.escape(source)+'$'))
    viewer.get_by_role('button',name='Sluit foto',exact=True).click()
    return detail(thumb).locator(".sd-guide-stock:not([hidden]) .sd-hero-photo")


def resting_roles(scope):
    return gallery(scope, additional=True).and_(detail(scope).locator(
        '.guide-gallery-thumb:not([data-recognition-roles~=flight]):not([data-recognition-role=other])'
    ))


def open_live_comparison(page, partner_id):
    primary = page.locator('.guide-detail.open[data-species-id] .guide-compare-entry')
    suggestion = primary.get_attribute('data-open-comparison')
    primary.click()
    compared = page.get_by_role('dialog', name='Vergelijk soorten', exact=True)
    if suggestion != partner_id:
        if suggestion:
            compared.get_by_role('button', name='Wijzig soort').click()
        page.locator(f'#speciesPickerOverlay.open [data-id="{partner_id}"]').click()
    expect(compared).to_be_visible()
    return compared


def mount_review_sections(page):
    """Render the original F3 source-review panels for historical content tests only."""
    page.locator('.guide-detail.open[data-species-id]').evaluate("""async sheet => {
      const {SPECIES} = await import('/src/data/species.js');
      const {recognitionPanel} = await import('/src/features/species/detailSections.js');
      function mount(card) {
        const panel = card.querySelector('#sdPanel-herkenning');
        if (panel.querySelector('[data-review-comparisons]')) return;
        const source = document.createElement('template');
        source.innerHTML = recognitionPanel(SPECIES.find(s => s.id === card.dataset.speciesId));
        const archive = document.createElement('div');
        archive.dataset.reviewComparisons = '';
        archive.append(...source.content.querySelectorAll('.kb-quick,.sd-similar'));
        panel.append(archive);
        archive.addEventListener('click', event => {
          const button = event.target.closest('[data-cmp-tab]');
          if (button) {
            const group = button.closest('.sd-cmp-card');
            const tabs = [...group.querySelectorAll('[data-cmp-tab]')];
            tabs.forEach(tab => {
              tab.classList.toggle('is-active', tab === button);
              tab.setAttribute('aria-selected', String(tab === button));
            });
            const index = tabs.indexOf(button);
            group.querySelectorAll('[data-cmp-panel]').forEach((panel,i) => { panel.hidden = i !== index; });
          }
          const selected = event.target.closest('[data-compare-species]');
          if (!selected) return;
          const id = selected.dataset.compareSpecies;
          const primary = card.querySelector('.guide-compare-entry');
          primary.click();
          if (primary.dataset.openComparison !== id) {
            if (primary.dataset.openComparison) document.querySelector('.guide-compare-screen.open [data-compare-picker]').click();
            document.querySelector(`#speciesPickerOverlay.open [data-id="${CSS.escape(id)}"]`).click();
          }
          document.querySelector('.guide-compare-screen.open [data-compare-open-species]').click();
          mount(document.querySelector('.guide-detail.open[data-species-id]'));
        });
      }
      mount(sheet);
    }""")


def disconnect(context, page):
    context.set_offline(True)
    if page.evaluate("navigator.onLine"):
        # Some Chromium versions block requests at the context level but leave navigator.onLine true.
        session = context.new_cdp_session(page)
        session.send("Network.emulateNetworkConditions", {
            "offline": True, "latency": 0, "downloadThroughput": 0, "uploadThroughput": 0,
        })
    page.wait_for_function("!navigator.onLine")
