"""Use the visible filter entry point, including on earlier releases under test."""


def click_guide_filter(summary):
    opener = summary.page.locator('#speciesFilterPanelToggle[aria-expanded="false"]')
    if opener.count():
        opener.click()
    summary.click()
