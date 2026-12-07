"""User regressions: retained record, repeated species, browser Back, page pinch scope."""
import threading,json,io,zipfile
from playwright.sync_api import sync_playwright,expect
from guide_filter_controls import click_guide_filter
from observation_test_controls import open_species_registrations, registration_card
from test_cinematic_wetland import Server,Quiet,ROOT
from test_explorer_species_cluster import LEAFLET_STUB

def main():
 with Server(('127.0.0.1',0),Quiet) as srv:
  threading.Thread(target=srv.serve_forever,daemon=True).start()
  with sync_playwright() as pw:
   browser=pw.chromium.launch()
   ctx=browser.new_context(viewport={'width':390,'height':844},is_mobile=True,has_touch=True,service_workers='block')
   # Match the DOM class installed by real Leaflet, without simulating pinch itself.
   ctx.add_init_script(LEAFLET_STUB.replace('map:(el,opts)=>{',"map:(el,opts)=>{el.classList.add('leaflet-container');"))
   p=ctx.new_page();errors=[];p.on('pageerror',lambda e:errors.append(str(e)))
   p.goto(f'http://127.0.0.1:{srv.server_address[1]}/');p.locator('#birdspotSplashSkip').click()
   # Existing data can include an incomplete entry. Merely opening the guide must not rewrite it.
   raw=json.dumps({'schemaVersion':2,'custom':'keep','sightings':[None,{'id':'test-existing','speciesId':'sp055','date':'2026-11-01','observationMethod':'heard','photoIds':[],'unknownField':42}]})
   p.evaluate('(raw)=>localStorage.setItem("birdspot-sightings",raw)',raw)
   p.locator('[data-route="species"]').click();p.locator('#speciesSearch').fill('Winterkoning')
   click_guide_filter(p.locator('#speciesFiltersToggle'))
   p.locator('#speciesFilters [data-cat="standvogel"]').click()
   p.locator('.species-row[data-id="sp055"] .species-row__body').click()
   p.locator('[data-sd-tab="mijn"]').click()
   open_species_registrations(p, 'sp055')
   expect(registration_card(p, 'test-existing')).to_contain_text('Gehoord')
   assert p.evaluate('localStorage.getItem("birdspot-sightings")')==raw
   p.go_back();expect(p.locator('[data-collection-group="sp055"]')).to_be_visible()
   p.go_back();expect(p.locator('#sdTab-mijn')).to_have_attribute('aria-selected', 'true')
   p.go_back();p.locator('.signature-species-detail-overlay').wait_for(state='detached')
   assert p.locator('#screen-species').is_visible()
   click_guide_filter(p.locator('#seizoenFiltersToggle'))
   p.locator('#seizoenFilters').wait_for()
   p.go_back();p.locator('#seizoenFilters').wait_for(state='hidden')
   assert p.locator('#speciesSearch').input_value()=='Winterkoning'
   assert p.locator('#speciesFilters [data-cat="standvogel"]').get_attribute('aria-pressed') == 'true'
   assert p.locator('#speciesList .species-row').count()==1
   p.locator('#speciesSearch').fill('Winterkoning')
   p.locator('.species-row[data-id="sp055"] .species-row__body').click()
   p.locator('.signature-species-detail-close').click()
   p.locator('.signature-species-detail-overlay').wait_for(state='detached')
   assert p.locator('#speciesSearch').input_value()=='Winterkoning'
   p.locator('#speciesSearch').fill('Winterkoning')
   # Nested picker Back closes only the top layer; form values survive.
   p.locator('#fab').click();p.locator('[data-quick-action="seen"]').click()
   p.locator('#spPickerSearch').fill('pimpel')
   p.locator('#spPickerList [data-id="sp030"]').click()
   p.locator('#sightMethodGroup [data-observation-method="seen"]').click()
   p.locator('#sightTime').fill('07:18')
   p.locator('#manualNext').click()
   p.locator('#sightPinBtn').click();p.go_back()
   p.locator('.manual-pin-dialog').wait_for(state='detached')
   assert p.locator('#addSightingSheet').is_visible()
   assert p.locator('#sightTime').input_value()=='07:18'
   # UX-01A: Terug op een gewijzigd formulier opent eerst de keuzedialoog; hier bewust verwerpen.
   p.go_back();p.locator('#sightingLeaveDialog').wait_for()
   p.locator('#sightingLeaveDialog').get_by_role('button',name='Wijzigingen verwerpen').click()
   p.locator('#addSightingSheet').wait_for(state='detached')
   assert p.locator('#screen-species').is_visible()
   assert p.locator('#speciesSearch').input_value()=='Winterkoning'
   # Remove only our malformed fixture, not through application code; test valid navigation too.
   p.evaluate('''()=>{const s=JSON.parse(localStorage.getItem('birdspot-sightings'));s.sightings=s.sightings.filter(Boolean);localStorage.setItem('birdspot-sightings',JSON.stringify(s));}''')
   p.locator('[data-route="profile"]').click()
   expect(p.locator('#appVersion')).not_to_have_text('versie ophalen…')
   backup=io.BytesIO()
   with zipfile.ZipFile(backup,'w',compression=zipfile.ZIP_STORED) as z:
    z.writestr('gegevens.json',json.dumps({'format':'birdspot-backup','schemaVersion':2,'sightings':[],'photoIds':[]}))
   p.locator('#importFile').set_input_files({'name':'cancel-check.zip','mimeType':'application/zip','buffer':backup.getvalue()})
   p.locator('#confirmOverlay').wait_for()
   before=p.evaluate('localStorage.getItem("birdspot-sightings")')
   p.go_back();p.locator('#confirmOverlay').wait_for(state='hidden')
   assert p.locator('#screen-profile').is_visible()
   assert p.evaluate('localStorage.getItem("birdspot-sightings")')==before
   p.go_back();p.locator('#screen-species').wait_for()
   assert p.locator('#speciesSearch').input_value()=='Winterkoning'
   p.go_back();p.locator('#screen-home').wait_for()
   p.go_forward();p.locator('#screen-species').wait_for()
   # The browser can zoom both on the form and outside the app's map controls.
   p.locator('#speciesSearch').focus()
   expect(p.locator('#speciesSearch')).to_be_focused()
   session=ctx.new_cdp_session(p)
   session.send('Emulation.setPageScaleFactor', {'pageScaleFactor': 2})
   assert p.evaluate('visualViewport.scale') >= 1.99
   expect(p.locator('#speciesSearch')).to_be_focused()
   session.send('Emulation.setPageScaleFactor', {'pageScaleFactor': 1})
   viewport = p.locator('meta[name="viewport"]').get_attribute('content').lower().replace(' ', '')
   assert 'user-scalable=no' not in viewport
   maxima = [float(part.split('=')[1]) for part in viewport.split(',') if part.startswith('maximum-scale=')]
   assert not maxima or maxima[0] >= 2
   p.locator('[data-route="map"]').click();p.locator('.leaflet-container').wait_for()
   result=p.evaluate('''()=>{
    const dispatch=target=>{const e=new Event('touchmove',{bubbles:true,cancelable:true});Object.defineProperty(e,'touches',{value:[{},{}]});target.dispatchEvent(e);return e.defaultPrevented;};
    return {page:dispatch(document.body),map:dispatch(document.querySelector('.leaflet-container'))};
   }''')
   assert result=={'page':False,'map':False},result
   p.locator('#mapAddPinBtn').click();p.locator('#mapPinPanel').wait_for();p.go_back()
   assert p.locator('#mapPinPanel').is_hidden() and p.locator('#screen-map').is_visible()
   assert not errors,errors
   print('PASS: retained malformed record safe, same-record evidence, nested Back, route Back/Forward, page/map gesture boundary')
   browser.close()
if __name__=='__main__':main()
