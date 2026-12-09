"""Browser integration: local guide images, uncropped layout, failure and offline cache."""
import json,re,threading
from playwright.sync_api import expect, sync_playwright
from guide_recognition_controls import gallery, select_photo
from test_cinematic_wetland import Server,Quiet,ROOT

def assert_clear_hero(page, sid, width):
 geometry = page.locator(f'#detailThumb-{sid} img').evaluate('''img => {
   const box = img.getBoundingClientRect();
   const css = getComputedStyle(img);
   const title = document.querySelector('.signature-species-detail-intro h2').getBoundingClientRect();
   if (css.objectFit === 'contain') {
     return { fit: css.objectFit, photoBottom: box.bottom - parseFloat(css.paddingBottom), titleTop: title.top };
   }
   // The portret of Pimpelmees is the only full-bleed source. Check the whole
   // bird's measured bounds in the 1600×1067 photo, from tail to beak and toes.
   const scale = Math.max(box.width / img.naturalWidth, box.height / img.naturalHeight);
   const [xPercent, yPercent] = css.objectPosition.split(' ').map(value => parseFloat(value) / 100);
   const x = box.left + (box.width - img.naturalWidth * scale) * xPercent;
   const y = box.top + (box.height - img.naturalHeight * scale) * yPercent;
   return { fit: css.objectFit, portrait: img.src.endsWith('/assets/species/sp030.webp'),
     inFrame: x + 150 * scale >= box.left && x + 1030 * scale <= box.right && y + 180 * scale >= box.top,
     photoBottom: y + 905 * scale, titleTop: title.top };
 }''')
 assert geometry['fit'] == 'contain' or (geometry['fit'] == 'cover' and geometry['portrait'] and geometry['inFrame']), (width, sid, geometry)
 assert geometry['titleTop'] >= geometry['photoBottom'] - 1, (width, sid, geometry)


def main():
 photos=json.loads((ROOT/'assets/species/credits.json').read_text())
 guide_media=json.loads((ROOT/'assets/species/field-guide-media.json').read_text())
 variants=[v['image'] for cards in guide_media['plumage'].values() for v in cards.values() if 'image' in v]
 clips=[clip['audio'] for entries in guide_media['audio'].values() for clip in entries]
 poses=[v['image'] for cards in guide_media.get('poses', {}).values() for v in cards]
 illustration_sets={sid: entry['photos'] for sid,entry in guide_media.get('illustrations',{}).items()
                    if entry['released'] and entry['photos']}
 catalogue_covers={sid: entries[0] for sid,entries in illustration_sets.items()
                   if guide_media['illustrations'][sid].get('catalogueCover') is True}
 compact_illustrations=[photo[key] for entries in illustration_sets.values() for photo in entries
                        for key in ('preview','thumb')]
 images=[v['image'] for v in photos.values()] + variants + poses + compact_illustrations
 hero_paths=guide_media.get('heroes', {})
 by_path={v['image']:v for entries in guide_media['poses'].values() for v in entries}
 by_path.update({v['image']:v for cards in guide_media['plumage'].values() for v in cards.values() if 'image' in v})
 pictured_species={**photos, **{sid:by_path[path] for sid,path in hero_paths.items() if sid not in photos}}
 with Server(('127.0.0.1',0),Quiet) as server:
  threading.Thread(target=server.serve_forever,daemon=True).start()
  url=f'http://127.0.0.1:{server.server_address[1]}/'
  with sync_playwright() as pw:
   browser=pw.chromium.launch(headless=True)
   broken_sid='sp029'
   for width in (390,1365):
    ctx=browser.new_context(viewport={'width':width,'height':844},service_workers='block',reduced_motion='reduce')
    p=ctx.new_page();p.goto(url,wait_until='domcontentloaded');p.locator('#birdspotSplash').wait_for(state='detached',timeout=20000)
    p.locator('[data-nav="species"]').click() if p.locator('[data-nav="species"]').count() else p.get_by_role('button',name='Soorten',exact=True).click()
    assert p.locator('#speciesFilters [data-cat="alle"]').get_attribute('aria-pressed') == 'true'
    for sid,photo in pictured_species.items():
     p.locator('#speciesSearch').fill(photo['nl'])
     row=p.locator(f'.species-row[data-id="{sid}"]');row.wait_for()
     if sid in photos or sid in catalogue_covers:
      thumb=row.locator('.species-guide-thumb img')
      expected_thumb=catalogue_covers[sid]['thumb'] if sid in catalogue_covers else photo['image']
      expect(thumb).to_have_attribute('src',re.compile(re.escape(expected_thumb)+'$'))
      # A–Z uses compact, filled card previews. The detail below shows the full photo.
      assert thumb.evaluate('(i)=>getComputedStyle(i).objectFit')=='cover'
      if sid in catalogue_covers:
       p.locator('[data-guide-layout="grid"]').click()
       expect(thumb).to_have_attribute('src',re.compile(re.escape(expected_thumb)+'$'))
       assert thumb.evaluate('async i => {await i.decode(); return i.naturalWidth}')==400
       p.locator('[data-guide-layout="list"]').click()
     row.click()
     hero=p.locator(f'#detailThumb-{sid} img')
     p.wait_for_function('(id)=>{const i=document.querySelector("#detailThumb-"+id+" img");return i&&i.complete&&i.naturalWidth>0}',arg=sid)
     expected_hero=(illustration_sets[sid][0]['preview'] if sid in illustration_sets
                    else hero_paths.get(sid, photo['image']))
     assert hero.get_attribute('src').endswith(expected_hero), (sid, hero.get_attribute('src'), expected_hero)
     if sid == broken_sid:
      broken_url=hero.evaluate('image => image.currentSrc')
     assert_clear_hero(p, sid, width)
     credit=p.locator(f'#detailThumb-{sid} .photo-info')
     assert credit.locator('summary').is_visible()
     assert not credit.locator('.photo-info__panel').is_visible()
     if sid == 'sp063':
      # F3-R18 QA: geslacht alleen bronclaim -> neutrale "Volwassen"-kaart, nooit in de Vrouwtje-galerij.
      assert gallery(p,'adult_f',path='sp063-adult-f.webp').count()==0
      primary=select_photo(gallery(p,path='sp063-adult-f.webp'))
      frame=primary.locator('..')
      expected_credit='© Francis C. Franklin / CC-BY-SA-3.0'
      expect(frame.locator('.photo-visible-credit')).to_have_text(expected_credit)
      assert frame.locator('.photo-visible-credit').is_visible()
      primary.click()
      viewer=p.get_by_role('dialog',name='Vogelfoto bekijken')
      expect(viewer.locator('.photo-visible-credit')).to_have_text(expected_credit)
      viewer.get_by_role('button',name='Sluit foto',exact=True).click()
     if sid == 'sp045':
      credit.locator('summary').click()
      shown=by_path.get(hero_paths.get(sid), photo)  # sinds de bronaudit van 9-11 heeft sp045 een aparte hoofdfoto
      assert credit.get_by_role('link', name='Open fotobron').get_attribute('href') == shown['source']
      assert shown['author'] in credit.inner_text()
      p.keyboard.press('Escape')
      assert not credit.locator('.photo-info__panel').is_visible()
     if sid == 'sp173':
      # One gallery, two genuine female views, only one of them in free flight.
      sitting=gallery(p,'adult_f',path='sp173-female-rest.webp').locator('img')
      expect(sitting).to_have_attribute('src',re.compile('^data:image/webp;base64,'))
      sitting.evaluate('i => i.decode()')
      assert gallery(p,'flight',path='sp173-female-rest.webp').count()==0
      flight=gallery(p,'adult_f','flight',path='sp173-adult_f.webp').locator('img')
      expect(flight).to_have_attribute('src',re.compile('^data:image/webp;base64,'))
      flight.evaluate('i => i.decode()')
      assert flight.count() == 1 and flight.bounding_box()['width'] >= 44
     p.get_by_role('button',name='Sluit soortdetail',exact=True).click()
     p.locator('.signature-species-detail-overlay').wait_for(state='detached')
    ctx.close()
    # Use a fresh image cache so the browser really requests the same photo again.
    ctx=browser.new_context(viewport={'width':width,'height':844},service_workers='block',reduced_motion='reduce')
    blocked=[]
    def block_photo(route):
     blocked.append(route.request.url)
     route.abort()
    ctx.route(broken_url, block_photo)
    p=ctx.new_page();p.goto(url,wait_until='domcontentloaded');p.locator('#birdspotSplash').wait_for(state='detached',timeout=20000)
    p.get_by_role('button',name='Soorten',exact=True).click()
    p.locator('#speciesSearch').fill('Koolmees');p.locator(f'.species-row[data-id="{broken_sid}"]').click()
    hero=p.locator(f'#detailThumb-{broken_sid}')
    expect(hero.get_by_role('status')).to_have_text('Gidsfoto niet beschikbaar')
    expect(hero.get_by_role('status')).to_be_visible()
    expect(hero.locator('img')).to_be_hidden()
    assert broken_url in blocked
    p.get_by_role('button',name='Sluit soortdetail',exact=True).click()
    p.locator('.signature-species-detail-overlay').wait_for(state='detached')
    cover=catalogue_covers['sp003']['thumb']
    ctx.route(re.compile(re.escape(cover)+'$'),block_photo)
    p.locator('#speciesSearch').fill('Holenduif')
    thumb=p.locator('.species-row[data-id="sp003"] .species-guide-thumb img')
    expect(thumb).to_have_attribute('src',re.compile(re.escape(photos['sp003']['image'])+'$'))
    assert thumb.evaluate('async i => {await i.decode(); return i.naturalWidth}') > 0
    assert any(url.endswith(cover) for url in blocked)
    ctx.close();print('PASS guide display and failure',width,flush=True)
   ctx=browser.new_context();p=ctx.new_page();p.goto(url)
   # Wait for actual precached media, not merely SW registration.
   p.wait_for_function('''async urls=>{const c=await caches.open('birdspot-media');return (await Promise.all(urls.map(u=>c.match(u)))).every(Boolean)}''',arg=images+clips,timeout=90000)
   p.wait_for_function('()=>!!navigator.serviceWorker.controller')
   ctx.set_offline(True)
   results=p.evaluate('''async urls=>Promise.all(urls.map(u=>new Promise(resolve=>{const i=new Image();i.onload=()=>resolve(i.naturalWidth>0);i.onerror=()=>resolve(false);i.src=u})))''',images)
   assert all(results);print(f'PASS {len(images)} photos decode offline after precache',flush=True)
   audio_results=p.evaluate('''async urls=>{
     const audio=new AudioContext();
     const results=await Promise.all(urls.map(async url=>{
       const res=await fetch(url,{headers:{Range:'bytes=0-31'}});
       const full=await fetch(url);
       const decoded=await audio.decodeAudioData(await full.arrayBuffer());
       return res.status===206 && (await res.arrayBuffer()).byteLength===32 && decoded.duration>0;
     }));
     await audio.close();
     return results;
   }''',clips)
   assert all(audio_results);print(f'PASS {len(clips)} field recordings decode and respond to offline range requests',flush=True)

   # A first installation must also boot and open a guide photo after an offline reload.
   p.reload(wait_until='domcontentloaded')
   expect(p.locator('#birdspotSplash')).to_have_count(0)
   p.get_by_role('button',name='Soorten',exact=True).click()
   assert p.locator('#speciesFilters [data-cat="alle"]').get_attribute('aria-pressed') == 'true'
   p.locator('#speciesSearch').fill('Holenduif')
   thumb=p.locator('.species-row[data-id="sp003"] .species-guide-thumb img')
   expect(thumb).to_have_attribute('src',re.compile(re.escape(catalogue_covers['sp003']['thumb'])+'$'))
   assert thumb.evaluate('async i => {await i.decode(); return i.naturalWidth}')==400
   sid='sp057'  # Fitis heeft zowel een lokale gidsfoto als een soortkaart.
   photo=photos[sid]
   p.locator('#speciesSearch').fill(photo['nl'])
   p.locator(f'.species-row[data-id="{sid}"]').click()
   p.wait_for_function('(id)=>{const i=document.querySelector("#detailThumb-"+id+" img");return i&&i.complete&&i.naturalWidth>0}',arg=sid)
   p.get_by_label('Zang van Fitis').evaluate('el => el.play()')
   p.wait_for_function("document.querySelector('.sd-audio audio').currentTime > 0.15")
   p.get_by_role('tab',name='Waar',exact=True).click()
   annual = p.get_by_role('button',name='Jaarrondkaart',exact=True)
   if annual.count():
     annual.click()
   p.locator('.sd-distribution-map').wait_for()
   source = p.locator('.guide-month-source > summary')
   source.wait_for()
   if source.evaluate('el => el.parentElement.open'):
     source.click()
   source.click()
   expect(p.locator('.guide-source-facts')).to_be_visible()
   p.get_by_text('Legenda', exact=True).click()
   assert p.locator('.sd-distribution-marks circle').count() >= 3
   assert p.get_by_role('columnheader', name='Openbare meldingen per vak').is_visible()
   p.get_by_text('Bronlinks', exact=True).click()
   expect(p.get_by_role('link', name='CC BY 4.0')).to_be_visible()
   print('PASS offline reload, species search, guide photo, playback and distribution',sid,flush=True)
   browser.close()
if __name__=='__main__':main()
