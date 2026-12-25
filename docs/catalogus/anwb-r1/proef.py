"""ANWB-R1: per gewijzigd veld zichtbaarheid op de soortkaart, via gewone tikken. Gebruik: python3 -I proef.py <root> <uit.json> <breedte> <pngmap> <soorten>"""
import http.server,json,sys,threading
from pathlib import Path
from playwright.sync_api import sync_playwright
ROOT=Path(sys.argv[1]).resolve();W=int(sys.argv[3]);PNG=Path(sys.argv[4]);PNG.mkdir(parents=True,exist_ok=True)
sys.path.insert(0,str(ROOT/'tests'));from guide_filter_controls import click_guide_filter
V={'sp052':('Blauwborst',{'plumage.juv':'Fijngevlekt en daardoor gemakkelijk te verwarren met een jonge Roodborst. Let op de roodbruine basis van de staart.'}),
'sp055':('Winterkoning',{'voice.alarm':'Bij onraad een harde ratel en een harde, herhaalde klik, soms in dezelfde reeks.'}),
'sp056':('Tjiftjaf',{'voice.roep':"Jonge vogels roepen in de late zomer en het najaar soms 'hiep'. Dat kan lijken op de roep van de Siberische Tjiftjaf."}),
'sp058':('Fluiter',{'detail.kleed':'De eerste-wintervogel op een gidsplaat heeft lichte tertialranden en een donkere oogstreep met een hoekig uiteinde. Dit beschrijft de afgebeelde vogel; bepaal de leeftijd er niet mee.'})}
class H(http.server.SimpleHTTPRequestHandler):
    def __init__(s,*a,**k):super().__init__(*a,directory=str(ROOT),**k)
    def log_message(s,*a):pass
class S(http.server.ThreadingHTTPServer):daemon_threads=True
srv=S(('127.0.0.1',0),H);threading.Thread(target=srv.serve_forever,daemon=True).start();base=f'http://127.0.0.1:{srv.server_port}/'
JS="""(q)=>{const r=document.querySelector('.guide-detail.open[data-species-id]');const n=t=>t.replace(/\\s+/g,' ').trim();
 const w=document.createTreeWalker(r,4);const out=[];while(w.nextNode()){const e=w.currentNode.parentElement;if(!n(w.currentNode.data).includes(q))continue;
 const pad=[];for(let d=e.closest('details');d;d=d.parentElement.closest('details')){const s=d.querySelector('summary');pad.unshift({kop:n(s.innerText||'')||s.getAttribute('aria-label'),open:d.open})}
 const b=e.getBoundingClientRect();out.push({tab:e.closest('[id^=sdPanel-]')?.id,pad,zichtbaar:e.checkVisibility({visibilityProperty:true,opacityProperty:true})&&b.width>0&&b.height>0,overloop:b.right>innerWidth+1||b.left<-1,opname:!!e.closest('.sd-audio-credits')})}return out}"""
uit={}
with sync_playwright() as pw:
    b=pw.chromium.launch();ctx=b.new_context(viewport={'width':W,'height':844},service_workers='block',locale='nl-NL')
    for sid in sys.argv[5].split(','):
        naam,velden=V[sid];p=ctx.new_page();err=[];p.on('pageerror',lambda e:err.append(str(e)))
        p.goto(base,wait_until='domcontentloaded');p.locator('#screen-home').wait_for(timeout=20000);p.locator('#birdspotSplash').wait_for(state='detached',timeout=20000)
        p.locator('.nav-item[data-route="species"]').click();t=p.locator('#speciesFiltersToggle')
        if t.count():click_guide_filter(t)
        p.locator('#speciesFilters .filter-chip[data-cat="alle"]').click();p.locator('#speciesSearch').fill(naam)
        p.locator(f'.species-row[data-id="{sid}"] .species-row__body').click();p.locator('.sd-tabs').wait_for(timeout=8000)
        p.locator('[data-sd-tab="herkenning"]').first.click();p.wait_for_timeout(500);rec={}
        for f,q in velden.items():
            voor=p.evaluate(JS,q)
            # tik de bovenliggende koppen open, van buiten naar binnen
            for _ in range(5):
                h=p.evaluate_handle("""(q)=>{const r=document.querySelector('.guide-detail.open[data-species-id]');const w=document.createTreeWalker(r,4);while(w.nextNode()){if(!w.currentNode.data.replace(/\\s+/g,' ').includes(q))continue;let k=null;for(let d=w.currentNode.parentElement.closest('details');d;d=d.parentElement.closest('details'))if(!d.open)k=d;return k&&k.querySelector('summary')}return null}""",q).as_element()
                if not h:break
                h.scroll_into_view_if_needed();h.click();p.wait_for_timeout(200)
            na=p.evaluate(JS,q)
            if na:p.evaluate("""(q)=>{const w=document.createTreeWalker(document.querySelector('.guide-detail.open[data-species-id]'),4);while(w.nextNode())if(w.currentNode.data.replace(/\\s+/g,' ').includes(q)){w.currentNode.parentElement.scrollIntoView({block:'center'});break}}""",q)
            p.wait_for_timeout(300);p.screenshot(path=str(PNG/f'{sid}-{W}.png'))
            rec[f]={'tekst':q,'aantal':len(na),'direct_zichtbaar':[x['zichtbaar'] for x in voor],'na_tikken':na}
        uit[sid]={'naam':naam,'velden':rec,'paginafouten':err,'paginaoverflow':p.evaluate('document.documentElement.scrollWidth>innerWidth+1'),
          'spanwijdte_of_gewicht_zichtbaar':p.evaluate("/20–22 cm|14–22 g/.test(document.querySelector('.guide-detail.open[data-species-id]').innerText)") if sid=='sp052' else None}
        p.close()
    b.close()
json.dump(uit,open(sys.argv[2],'w'),ensure_ascii=False,indent=1)
for s,r in uit.items():
    for f,x in r['velden'].items():print(W,s,f,x['aantal'],[(y['zichtbaar'],y['overloop'],y['opname'],' > '.join(z['kop'] for z in y['pad'])) for y in x['na_tikken']],'fouten',len(r['paginafouten']),'overflow',r['paginaoverflow'],r['spanwijdte_of_gewicht_zichtbaar'])
