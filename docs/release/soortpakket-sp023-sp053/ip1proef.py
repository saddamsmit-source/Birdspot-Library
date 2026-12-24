"""IP-1-proef (telt elke tekst in de hele kaart en leest de kop). Afgeleid van veldproef.py: opent elke soort uit velden.json via Soorten -> zoeken -> soortkaart, leest alle tabbladen met alles opengeklapt
en controleert of elke waarde van de soort zichtbaar is. Gebruik: python3 -I veldproef.py <approot> <datarecords.json> <uit.json> <breedte> [ids]"""
import http.server, json, sys, threading
from pathlib import Path
from playwright.sync_api import sync_playwright
ROOT=Path(sys.argv[1]).resolve(); REC=json.load(open(sys.argv[2])); W=int(sys.argv[4]); IDS=sys.argv[5].split(',') if len(sys.argv)>5 else list(REC)
sys.path.insert(0,str(ROOT/'tests')); from guide_filter_controls import click_guide_filter
class H(http.server.SimpleHTTPRequestHandler):
    def __init__(s,*a,**k): super().__init__(*a,directory=str(ROOT),**k)
    def log_message(s,*a): pass
class S(http.server.ThreadingHTTPServer): daemon_threads=True
n=lambda t:' '.join(str(t).split()).lower()
srv=S(('127.0.0.1',0),H); threading.Thread(target=srv.serve_forever,daemon=True).start(); base=f'http://127.0.0.1:{srv.server_port}/'
uit={}
LAB=json.load(open(ROOT/'docs/release/soortpakket-sp023-sp053/pakket.json'))['labels']['src/data/speciesKnowledge.js']
with sync_playwright() as pw:
    b=pw.chromium.launch(); ctx=b.new_context(viewport={'width':W,'height':844},service_workers='block',locale='nl-NL')
    for sid in IDS:
        r=REC[sid]; p=ctx.new_page(); err=[]; p.on('pageerror',lambda e:err.append(str(e)))
        p.goto(base,wait_until='domcontentloaded'); p.locator('#screen-home').wait_for(timeout=20000); p.locator('#birdspotSplash').wait_for(state='detached',timeout=20000)
        p.locator('.nav-item[data-route="species"]').click(); t=p.locator('#speciesFiltersToggle')
        if t.count(): click_guide_filter(t)
        p.locator('#speciesFilters .filter-chip[data-cat="alle"]').click(); p.locator('#speciesSearch').fill(r['naam'])
        rij=p.locator(f'.species-row[data-id="{sid}"]'); rijt=n(rij.first.inner_text()); rij.locator('.species-row__body').click(); p.locator('.sd-tabs').wait_for(timeout=8000)
        tekst=[rijt]; over=[]
        root=p.locator('.guide-detail.open[data-species-id]').first
        def lees():
            root.evaluate("e=>e.querySelectorAll('details').forEach(d=>d.open=true)"); tekst.append(n(root.inner_text()))
            over.append(p.evaluate('document.documentElement.scrollWidth>innerWidth+1'))
        lees()
        for tab in [x.get_attribute('data-sd-tab') for x in p.locator('[data-sd-tab]').all()]:
            p.locator(f'[data-sd-tab="{tab}"]').first.click(); p.wait_for_timeout(120); lees()
        p.locator('[data-sd-tab="herkenning"]').first.click(); p.wait_for_timeout(200)
        root.evaluate("e=>e.querySelectorAll('details').forEach(d=>d.open=true)")
        L=[x for x in LAB if x['soort']==sid][0]; q=n(L['tekst'])
        el=root.locator('.kb-more').get_by_text(L['tekst'],exact=False)
        r1=root.evaluate("""(e,q)=>{const N=t=>t.replace(/\\s+/g,' ').trim().toLowerCase();const w=document.createTreeWalker(e,NodeFilter.SHOW_TEXT);let c=0,k=null;
          while(w.nextNode())if(N(w.currentNode.data).includes(q)){c++;const d=w.currentNode.parentElement.closest('details');k={kop:N(d?.querySelector('summary')?.innerText||''),item:N(w.currentNode.parentElement.closest('li,p,div').innerText),zichtbaar:w.currentNode.parentElement.getClientRects().length>0}}
          return{aantal_in_kaart:c,...k}}""",q)
        r1['per_tab']=[t.count(q) for t in tekst[1:]]; r1['paginafouten']=err; r1['overflow']=any(over); r1['label']=L['naar']
        el.first.scroll_into_view_if_needed(); p.wait_for_timeout(200); p.screenshot(path=str(Path(sys.argv[3]).parent/f'ip1-{sid}-{W}.png'))
        uit[sid]=r1
        p.close()
    b.close()
json.dump(uit,open(sys.argv[3],'w'),ensure_ascii=False,indent=1); [print(W,k,v) for k,v in uit.items()]
