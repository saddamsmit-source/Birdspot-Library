"""Use the published species gallery and disclosures in browser regressions."""
import json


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
    thumb.click()
    return detail(thumb).locator(".sd-guide-stock:not([hidden]) .sd-hero-photo")


def resting_roles(scope):
    return gallery(scope, additional=True).and_(detail(scope).locator(
        '.guide-gallery-thumb:not([data-recognition-roles~=flight]):not([data-recognition-role=other])'
    ))


def disconnect(context, page):
    context.set_offline(True)
    if page.evaluate("navigator.onLine"):
        # Some Chromium versions block requests at the context level but leave navigator.onLine true.
        session = context.new_cdp_session(page)
        session.send("Network.emulateNetworkConditions", {
            "offline": True, "latency": 0, "downloadThroughput": 0, "uploadThroughput": 0,
        })
    page.wait_for_function("!navigator.onLine")
