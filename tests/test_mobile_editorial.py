"""Birdspot mobile field QA + autonomous bird spotlight + cinematic wetland.
Synthetic isolated browser state. All observations created through the real form.
No personal photos, locations or credentials are accessed.
"""
from __future__ import annotations
import http.server,socketserver,threading
from datetime import datetime
from pathlib import Path
from observation_test_controls import open_legacy_observation_form
from playwright.sync_api import sync_playwright

ROOT=Path(__file__).resolve().parents[1]
SHOTS=ROOT/'tests'/'screenshots'
SHOTS.mkdir(parents=True,exist_ok=True)
class ServerHandler(http.server.SimpleHTTPRequestHandler):
    def __init__(self,*a,**kw):super().__init__(*a,directory=str(ROOT),**kw)
    def log_message(self,*a):pass
class Server(socketserver.TCPServer):allow_reuse_address=True

def capture(p,name):
    p.screenshot(path=str(SHOTS/name),animations="disabled")

def open_chart(p):
    """1.27.183: Waarnemingen per maand is standaard ingeklapt (akkoordbeeld 02)."""
    toggle = p.locator('#homeMonthlyToggle')
    toggle.wait_for()
    if toggle.get_attribute('aria-expanded') != 'true':
        toggle.click()


def main():
  with Server(("127.0.0.1",0),ServerHandler) as srv:
    threading.Thread(target=srv.serve_forever,daemon=True).start()
    with sync_playwright() as pw:
      browser=pw.chromium.launch(headless=True)
      context=browser.new_context(viewport={"width":390,"height":844},
                                  reduced_motion="reduce",service_workers="block",has_touch=True)
      p=context.new_page()
      errors=[]
      p.on("pageerror",lambda e:errors.append(str(e)))
      p.goto("http://127.0.0.1:"+str(srv.server_address[1])+"/",wait_until="domcontentloaded")
      # Reduced motion closes the welcome automatically. The dedicated
      # startup suite exercises the deliberate skip interaction.
      p.locator('#birdspotSplash').wait_for(state='detached', timeout=5000)
      p.locator('#featuredBirdName').wait_for(timeout=14000)
      assert p.locator("#featuredBirdName").inner_text().strip()
      assert p.locator("#featuredBirdLatin").inner_text().strip()
      notes = p.locator(".field-featured-notes summary")
      notes.click()
      assert "Herkenning:" in p.locator("#featuredBirdWhere").inner_text()
      notes.click()
      def check_home_spacing():
        assert p.locator('#screen-home [data-signature-route="add"]').count() == 0
        assert p.locator('#fab').is_visible()
        # Header · complete photo card · bird finder · discovery · photography · weather.
        assert p.evaluate("""() => {
          const box = id => document.getElementById(id).getBoundingClientRect();
          const header = document.querySelector('#screen-home .app-header').getBoundingClientRect();
          const notes = document.querySelector('.field-featured-notes summary').getBoundingClientRect();
          const more = box('homeMoreFeatures');
          const finder = document.querySelector('.home-identify').getBoundingClientRect();
          const frame = box('slideshow');
          const photo = document.querySelector('.home-phototip').getBoundingClientRect();
          const weather = document.querySelector('.home-weather').getBoundingClientRect();
          const gap = (above, below) => below.top - above.bottom;
          return gap(header, frame) >= 0 && gap(header, frame) <= 24 &&
                 !document.getElementById('statsRow') &&
                 gap(frame, finder) >= 4 && gap(frame, finder) <= 18 &&
                 gap(finder, more) >= 4 && gap(finder, more) <= 18 &&
                 gap(more, photo) >= 4 && gap(more, photo) <= 26 &&
                 Math.abs(weather.top - photo.bottom - 11) <= 1 &&
                 notes.bottom <= frame.bottom &&
                 getComputedStyle(document.getElementById('featuredBirdImage')).objectFit === 'contain';
        }""")

      p.locator('#recentList .empty-state').wait_for()
      for width in (320, 390, 925, 1440):
        p.set_viewport_size({"width":width,"height":844})
        check_home_spacing()
      p.set_viewport_size({"width":390,"height":844})
      assert p.locator("#featuredBirdTheme").count()==0
      assert p.locator("#featuredPrev").count()==0
      assert p.locator("#featuredNext").count()==0
      assert p.locator("#featuredBirdPosition").count()==0
      assert "Wisselt elke minuut" not in p.locator("#slideshow").inner_text()
      assert p.locator(".featured-birds__caption").is_visible()

      assert p.locator("#featuredBirdMotion, .home-featured-progress").count()==0
      assert p.get_by_role("region", name="Foto van de dag").is_visible()
      current=p.evaluate("""async()=>{
        const m=await import('/src/features/home/specialBirds.js');
        return {total:m.FEATURED_BIRDS.length,unique:new Set(m.FEATURED_BIRDS.map(b=>b.latin)).size,
          local:m.FEATURED_BIRDS.every(b=>b.image.startsWith('/assets/showcase/')),
          daily:m.featuredBirdForDate().id};
      }""")
      assert current["total"]==100 and current["unique"]==100 and current["local"],current
      assert p.locator("#slideshow").get_attribute("data-bird-id")==current["daily"],current
      p.wait_for_function("()=>document.querySelector('#featuredBirdImage').naturalWidth>0",timeout=8000)
      capture(p,'mobile_editorial_390.png')

      # Lower dashboard uses one immersive moving 9:16 plate instead of a
      # separate Living Habitat card. Stats and text remain their own layer.
      assert p.locator("#livingHabitat").count()==0
      assert p.locator("#habitatMotionSection").count()==0
      assert p.locator("#ambientWetland").count()==1
      assert p.locator("#ambientWetlandVideo").count()==1
      assert p.locator("#ambientWetland .dash-section").count()==2
      assert p.locator("#statsRow").count()==0
      assert p.locator("#stat-photos").is_visible()
      # 1.27.183: Weer & gouden uur klapt met het toetsenbord binnen de eigen kaart uit.
      p.locator('#homeWeatherToggle').focus()
      p.keyboard.press('Enter')
      assert p.locator('#homeWeatherToggle').get_attribute('aria-expanded') == 'true'
      assert p.locator('#weatherSection').is_visible()
      p.locator("#ambientWetland").scroll_into_view_if_needed()
      assert p.locator("#ambientWetland .ambient-wetland__illustration").count()==1
      p.locator("#ambientWetlandToggle").click()
      assert p.locator("#ambientWetland").evaluate("(el)=>el.classList.contains('is-paused')")
      assert p.locator("#ambientWetlandToggle").get_attribute("aria-pressed")=="true"
      assert p.locator("#ambientWetland video").get_attribute("muted") is not None
      capture(p,'mobile_cinematic_wetland_390.png')

      # New sheet: navigation and actions must remain within the viewport.
      open_legacy_observation_form(p)
      p.locator('#addSightingSheet.open').wait_for(timeout=9000)
      for width in (320,360,390,430):
        p.set_viewport_size({"width":width,"height":844})
        dialog=p.locator('#addSightingSheet .sheet')
        assert dialog.is_visible()
        # Wait until the open/resize transition has settled before measuring.
        p.wait_for_function("""() => new Promise(r => {
          const el=document.querySelector('#addSightingSheet .sheet'); let last=null, same=0;
          const tick=()=>{const b=el.getBoundingClientRect(); const k=b.top+'|'+b.height;
            same = k===last ? same+1 : 0; last=k; same>=3 ? r(true) : requestAnimationFrame(tick);};
          tick(); })""", timeout=5000)
        bounds=dialog.bounding_box()
        assert bounds['x']>=-1 and bounds['x']+bounds['width']<=width+1,(width,bounds)
        assert bounds['y']>=-1 and bounds['y']+bounds['height']<=845,(width,bounds)
        assert p.evaluate("""() => {
          const sheet=document.querySelector('#addSightingSheet .sheet');
          const content=document.querySelector('#addSheetContent');
          const footer=document.querySelector('#addSightingSheet .sheet__footer');
          const box=sheet.getBoundingClientRect(), foot=footer.getBoundingClientRect();
          return content.scrollWidth<=content.clientWidth+2 &&
                 foot.bottom<=window.innerHeight+2 &&
                 foot.left>=-1 && foot.right<=window.innerWidth+1 &&
                 document.documentElement.scrollWidth<=window.innerWidth+2;
        }"""),"Overflow or footer issue at "+str(width)
        assert p.locator('#sightMethodGroup input[value="heard"]').count()==1
        assert p.locator('#addSheetSubmit').is_visible()
        capture(p,f'mobile_sighting_form_{width}.png')
      expected_method_colors = ['rgb(47, 125, 225)', 'rgb(242, 194, 48)', 'rgb(240, 122, 38)']
      for theme in ('light', 'dark'):
        p.evaluate("(theme) => document.documentElement.dataset.theme = theme", theme)
        icons = p.locator('#sightMethodGroup .sighting-method-choice__icon')
        assert icons.evaluate_all('(icons) => icons.map(icon => getComputedStyle(icon).backgroundColor)') == expected_method_colors, theme
      p.evaluate("() => delete document.documentElement.dataset.theme")
      p.locator('#addSheetCancel').click()
      p.locator('#addSightingSheet').wait_for(state='detached',timeout=5000)

      # The guide is informational; creation belongs to the global observation form.
      p.locator('.nav-item[data-route="species"]').click()
      assert p.locator('#speciesFilterPanel #speciesOnlyFavorites').count()==1
      p.locator('#speciesSearch').fill('Houtduif')
      p.locator('.species-row[data-id="sp002"] .species-row__body').first.click()
      p.locator('.signature-species-detail-close').wait_for(timeout=9000)
      assert p.locator('[data-species-observe]').count()==0
      assert p.locator('.signature-species-detail-actions').count()==0
      capture(p,'mobile_species_information_390.png')
      p.locator('.signature-species-detail-close').click()
      open_legacy_observation_form(p)
      p.locator('#addSightingSheet.open').wait_for(timeout=9000)
      p.locator('#speciesPickerBtn').click()
      p.locator('#spPickerList .species-row[data-id="sp002"]').click()
      p.locator('#sightingMore summary').click()
      p.locator('#sightSourceGroup input[value="merlin"]').check()
      assert p.locator('#sightMethodGroup input[value="heard"]').is_checked()
      assert p.locator('#sightSourceGroup input[value="merlin"]').is_checked()
      assert p.locator('#certaintyGroup input[value="possible"]').is_checked()
      assert p.locator('#sightMerlinChecked').is_visible()
      p.locator('#sightLocation').fill("Testveld zonder GPS")
      p.locator('#addSheetSubmit').click()
      p.locator('#addSightingSheet').wait_for(state='detached',timeout=12000)
      rows=p.evaluate("() => JSON.parse(localStorage.getItem('birdspot-sightings')).sightings")
      assert len(rows)==1 and rows[0]['speciesId']=='sp002',rows
      assert rows[0]['observationMethod']=='heard' and rows[0]['identificationSource']=='merlin',rows
      assert rows[0]['merlinVerification']=='suggested',rows
      assert rows[0]['lat'] is None and rows[0]['lon'] is None,rows

      p.locator('.nav-item[data-route="home"]').click()
      recent = p.locator('#recentList [data-home-sighting]')
      recent.wait_for()
      chart = p.locator('#monthlySection')
      open_chart(p)
      chart.locator('.chart-wrap').wait_for()
      assert chart.locator('svg .chart-bar').count() == 1
      heard_bar = chart.locator('svg .chart-bar.chart-method--heard')
      assert heard_bar.count() == 1
      assert heard_bar.evaluate('(bar) => getComputedStyle(bar).fill') == expected_method_colors[1]
      assert chart.get_by_text('Niet vastgelegd').count() == 0
      check_home_spacing()
      recent.click()
      p.locator('#detailSightingSheet').wait_for()
      assert "Houtduif" in p.locator('#detailSightingSheet .sheet__title').inner_text()
      p.locator('#detailClose').click()
      p.locator('#detailSightingSheet').wait_for(state='detached')

      # The central plus opens the manual steps with the same observation methods.
      p.locator('#fab').click();p.locator('[data-quick-action="seen"]').click()
      p.locator('#spPickerSearch').fill('houtduif')
      p.locator('#spPickerList [data-id="sp002"]').click()
      p.locator('#sightMethodGroup [data-observation-method="seen"]').click()
      assert p.locator('#sightDate').is_visible()
      p.locator('#addSheetCancel').click()
      p.get_by_role('button', name='Wijzigingen verwerpen').click()

      p.evaluate("""async date => {
        const { addSightings } = await import('/src/data/sightings.js');
        const [year, month] = date.split('-').map(Number);
        const previous = new Date(year, month - 2, 15);
        const previousDate = previous.getFullYear() + '-' +
          String(previous.getMonth() + 1).padStart(2, '0') + '-15';
        const observation = (id, method, when) => ({
          id: 'monthly-fixture-' + id, speciesId: 'sp002', speciesName: 'Houtduif',
          observationMethod: method, date: when, count: 4,
        });
        await addSightings([
          observation(1, 'seen', date), observation(2, 'both', date),
          observation(3, 'both', date), observation(4, null, date),
          observation(5, 'heard', previousDate), observation(6, 'seen', '2000-01-15'),
        ]);
      }""", rows[0]['date'])
      p.locator('.nav-item[data-route="species"]').click()
      p.locator('.nav-item[data-route="home"]').click()
      open_chart(p)
      chart.locator('.chart-key').wait_for()
      stack = chart.locator('svg g[clip-path]').last.locator('rect')
      assert stack.count() == 4
      assert len(set(stack.evaluate_all("segments => segments.map(el => getComputedStyle(el).fill)"))) == 4
      heights = stack.evaluate_all("segments => segments.map(el => Number(el.getAttribute('height')))")
      assert heights[0] == heights[1] == heights[3] and heights[2] == heights[0] * 2, heights
      chart.locator('summary').click()
      assert chart.locator('tbody tr').count() == 12
      assert chart.locator('tbody tr').nth(0).locator('td').all_text_contents() == ['1', '1', '2', '1']
      assert chart.locator('tbody tr').nth(1).locator('td').all_text_contents() == ['0', '1', '0', '0']
      for width in (320, 390):
        p.set_viewport_size({"width":width,"height":844})
        assert chart.locator('.chart-wrap').evaluate('el => el.scrollWidth <= el.clientWidth')
      chart.locator('summary').click()
      chart.screenshot(path=str(SHOTS/'mobile_monthly_observation_methods_390.png'), animations='disabled')

      # 1.27.183: de drie snelvakken zijn van Home af; hun bestemmingen blijven via bestaande routes bereikbaar.
      assert p.locator('#statsRow').count() == 0
      p.locator('.nav-item[data-route="species"]').click()
      p.get_by_role('heading', name='Soortengids').wait_for()
      p.locator('.nav-item[data-route="home"]').click()
      p.locator('#homeMoreFeatures summary').click()
      p.locator('#homeMoreFeatures [data-signature-route="journal"]').tap()
      p.locator('#journalTimeline').wait_for()
      p.locator('#appBack').click()
      assert p.locator('#hotspotsSection').is_visible() or p.locator('#hotspotsSection').count() == 1

      p.clock.set_fixed_time(datetime(2026, 1, 20, 12))
      p.evaluate("""async () => {
        const { addSightings } = await import('/src/data/sightings.js');
        const base = {speciesId: 'sp002', speciesName: 'Houtduif', observationMethod: 'seen', count: 1};
        await addSightings([
          {...base, id:'december-bar', date:'2025-12-15', locationName:'Zonder pin'},
          {...base, id:'januari-bar', date:'2026-01-15', locationName:'Kijkpunt', lat:52.1, lon:5.1},
        ]);
      }""")
      p.locator('.nav-item[data-route="species"]').click()
      p.locator('.nav-item[data-route="home"]').click()
      open_chart(p)
      chart.locator('.chart-month-actions button').first.wait_for()
      assert p.locator('#hotspotsSection .hotspot-place').count() == 1
      assert chart.locator('.chart-month-actions button').count() == 2
      for key, month, method in (('2025-12', 'december', 'tap'), ('2026-01', 'januari', 'keyboard')):
        button = chart.locator(f'.chart-month-actions [data-home-month="{key}"]')
        button.scroll_into_view_if_needed()
        assert chart.locator('svg g[clip-path]').nth(0 if month == 'december' else 1).locator('rect').evaluate(
            """(bar, key) => {
              const rect = bar.getBoundingClientRect();
              return document.elementFromPoint(rect.x + rect.width / 2, rect.y + rect.height / 2)
                ?.dataset.homeMonth === key;
            }""", key)
        if method == 'tap':
          button.tap()
        else:
          button.press('Enter')
        p.locator(f'#journalTimeline [data-journal-id="{month}-bar"]').wait_for()
        assert p.locator('#journalResultsCount').inner_text() == '1 resultaat'
        assert p.locator('#journalSelectionLabel').inner_text() == f'{key[:4]} · {month}'
        p.locator('#appBack').click()
        p.wait_for_function("""key => {
          const button = document.querySelector(`.chart-month-actions [data-home-month="${key}"]`);
          if (!button) return false;
          const rect = button.getBoundingClientRect();
          return rect.top >= 0 && rect.bottom <= document.querySelector('#app-nav').getBoundingClientRect().top;
        }""", arg=key)

      p.locator('.nav-item[data-route="species"]').click()

      # Final page should not be wider than mobile viewport.
      for width in (320,360,390,430):
        p.set_viewport_size({"width":width,"height":844})
        assert p.get_by_role('heading',name='Soortengids').is_visible()
        assert p.evaluate("() => document.documentElement.scrollWidth<=window.innerWidth+2"),width
      assert not errors,errors
      print("PASS: daily photo, personal shortcuts, stacked months, cross-year tap/keyboard and return")
      context.close();browser.close()
    srv.shutdown()
if __name__=='__main__':main()
