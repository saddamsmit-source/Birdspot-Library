"""Navigate to a registration on both sides of the observations-grid upgrade."""
from playwright.sync_api import expect


def open_legacy_observation_form(page):
    """Exercise the full form that remains available from Kaart and Media."""
    page.evaluate("""async () => {
      const {openAddSheet} = await import('/src/features/sightings/addSheet.js');
      const {navigate} = await import('/src/app.js');
      openAddSheet({onSaved: () => navigate(document.getElementById('screen-home') ? 'home' : 'sightings', {force: true})});
    }""")


def click_detail_action(page, selector):
    sheet = page.locator('#detailSightingSheet:not([data-closing])')
    sheet.wait_for(state='visible', timeout=12000)
    action = sheet.locator(selector)
    if not action.is_visible():
        menu = sheet.locator('.observation-detail__menu > summary')
        if menu.count():
            menu.click()
    action.click()


def registration_ids(page):
    return page.locator('#sightingCards [data-id], #sightingCards [data-registration-ids]').evaluate_all(
        'nodes => nodes.flatMap(node => node.dataset.registrationIds ? JSON.parse(node.dataset.registrationIds) : [node.dataset.id])')


def back_to_grid(page):
    if page.locator('.observation-group__header').count():
        page.locator('#appBack').click()
        expect(page.locator('#sightingsTools')).to_be_visible()


def registration_card(page, observation_id):
    card = page.locator(f'.sight-card[data-id="{observation_id}"]')
    if card.count():
        return card
    back_to_grid(page)
    page.locator('#sightingCards').wait_for(timeout=10000)
    group = page.locator('[data-registration-ids]').evaluate_all(
        '(tiles,id) => tiles.find(tile => JSON.parse(tile.dataset.registrationIds).includes(id))?.dataset.collectionGroup', observation_id)
    if group:
        page.locator(f'[data-collection-group="{group}"]').click()
    return card


def open_species_registrations(page, species_id, *, open_group=True):
    page.locator('#sdAllSightings').click()
    group = page.locator(f'[data-collection-group="{species_id}"]')
    expect(group).to_be_visible(timeout=12000)
    if open_group:
        group.click()
        expect(page.locator('.observation-group__header')).to_be_visible(timeout=12000)
    return group
