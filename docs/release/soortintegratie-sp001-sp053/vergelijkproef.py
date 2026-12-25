"""Opent elke vergelijking met een soort sp027-sp053 in beide richtingen, klikt alle rollen aan en legt de tekst vast.
Gebruik: python3 -I vergelijkproef.py <approot> <uit.json> <breedte>"""
import http.server, json, subprocess, sys, threading
from pathlib import Path
from playwright.sync_api import sync_playwright
ROOT=Path(sys.argv[1]).resolve(); W=int(sys.argv[3]); sys.path.insert(0,str(ROOT/'tests')); from guide_filter_controls import click_guide_filter
D=json.loads(subprocess.check_output(['node','--input-type=module','-e',f"const m=await import('{ROOT}/src/features/species/guideComparisons.js'),s=await import('{ROOT}/src/data/species.js');const n=i=>+i.slice(2);console.log(JSON.stringify({{b:m.GUIDE_COMPARISONS.filter(b=>b.birds.some(x=>n(x.id)>=27&&n(x.id)<=53)),n:Object.fromEntries(s.SPECIES.map(x=>[x.id,x.nameNL]))}}))"]))
paren=sorted({tuple(sorted(x['id'] for x in b['birds'])) for b in D['b']})
class H(http.server.SimpleHTTPRequestHandler):
    def __init__(s,*a,**k): super().__init__(*a,directory=str(ROOT),**k)
    def log_message(s,*a): pass
class S(http.server.ThreadingHTTPServer): daemon_threads=True
n=lambda t:' '.join(str(t).split())
srv=S(('127.0.0.1',0),H); threading.Thread(target=srv.serve_forever,daemon=True).start(); base=f'http://127.0.0.1:{srv.server_port}/'; uit={}
with sync_playwright() as pw:
    b=pw.chromium.launch(); ctx=b.new_context(viewport={'width':W,'height':844},service_workers='block',locale='nl-NL')
    for x,y in [q for p in paren for q in (p,p[::-1])]:
        p=ctx.new_page(); err=[]; p.on('pageerror',lambda e:err.append(str(e)))
        p.goto(base,wait_until='domcontentloaded'); p.locator('#screen-home').wait_for(timeout=20000); p.locator('#birdspotSplash').wait_for(state='detached',timeout=20000)
        p.locator('.nav-item[data-route="species"]').click(); t=p.locator('#speciesFiltersToggle')
        if t.count(): click_guide_filter(t)
        p.locator('#speciesFilters .filter-chip[data-cat="alle"]').click(); p.locator('#speciesSearch').fill(D['n'][x]); p.locator(f'.species-row[data-id="{x}"] .species-row__body').click()
        e=p.locator('.guide-detail.open[data-species-id] .guide-compare-entry'); e.wait_for(timeout=8000); sug=e.get_attribute('data-open-comparison'); e.click()
        d=p.get_by_role('dialog',name='Vergelijk soorten',exact=True)
        if sug!=y:
            if sug: d.get_by_role('button',name='Wijzig soort').click()
            p.locator(f'#speciesPickerOverlay.open [data-id="{y}"]').click()
        d.wait_for(state='visible',timeout=8000); p.wait_for_timeout(250); T=[]
        def lees(): d.evaluate("e=>e.querySelectorAll('details').forEach(q=>q.open=true)"); T.append(n(d.inner_text()))
        lees(); rol=[]
        for k in p.locator('[data-compare-role]').all():
            rol.append(k.get_attribute('data-compare-role')); k.click(); p.wait_for_timeout(80); lees()
        al=' '.join(T).lower(); eis=[v for q in D['b'] if {i['id'] for i in q['birds']}=={x,y} for r in q.get('rows',[]) if not q.get('pairHidden') for v in r['values']]
        uit[f'{x}-{y}']={'soorten':[D['n'][x],D['n'][y]],'rollen':rol,'waarden':len(eis),'niet_zichtbaar':sorted({v for v in eis if n(v).lower() not in al}),'tekst':T,'fouten':err,'overflow':p.evaluate('document.documentElement.scrollWidth>innerWidth+1')}
        p.close()
    b.close()
json.dump(uit,open(sys.argv[2],'w'),ensure_ascii=False,indent=1)
print(W,ROOT.name,'richtingen',len(uit),'waarden',sum(v['waarden'] for v in uit.values()),'niet zichtbaar',sum(len(v['niet_zichtbaar']) for v in uit.values()),'fouten',sum(len(v['fouten']) for v in uit.values()),'overflow',sum(v['overflow'] for v in uit.values()))
