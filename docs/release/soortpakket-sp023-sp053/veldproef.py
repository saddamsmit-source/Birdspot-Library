"""Veldproef: opent elke soort uit velden.json via Soorten -> zoeken -> soortkaart, leest alle tabbladen met alles opengeklapt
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
        alles=' '.join(tekst); mis=[]
        for f,v in r['waarden'].items():
            if n(v) not in alles: mis.append(f)
        verborgen=[f for f,v in r['verborgen'].items() if n(v) in tekst[1]]
        uit[sid]={'naam':r['naam'],'controles':len(r['waarden']),'niet_zichtbaar':mis,'onterecht_zichtbaar':verborgen,'paginafouten':err,'overflow':any(over)}
        p.close()
    b.close()
json.dump(uit,open(sys.argv[3],'w'),ensure_ascii=False,indent=1)
print(W,'controles',sum(x['controles'] for x in uit.values()),'niet zichtbaar',sum(len(x['niet_zichtbaar']) for x in uit.values()),'fouten',sum(len(x['paginafouten']) for x in uit.values()),'overflow',sum(x['overflow'] for x in uit.values()),'onterecht',{k:v['onterecht_zichtbaar'] for k,v in uit.items() if v['onterecht_zichtbaar']})
