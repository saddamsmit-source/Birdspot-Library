import { recordedSpeciesName, th, t } from '../../services/locale.js';
/**
 * Aviandra Film Studio — premium client-only movie editor.
 * Uses existing Phase 2 film selection; exports a silent movie locally where
 * the browser implements Canvas.captureStream + MediaRecorder.
 */
import { appIcon } from '../../utils/icons.js';
import { getCollectionIds,saveFilmOrder,setCollectionItem } from '../../storage/collections.js';
import { getSightings } from '../../data/sightings.js';
import { getPhoto } from '../../data/db.js';
import { getPhotoUrl,revokePhotoUrl } from '../../utils/photoUrl.js';
import { escHtml } from '../../utils/html.js';
import { openPhotoViewer } from '../../utils/photoViewer.js';
import { FILM_LIMIT,chooseMovieFormat,movieEstimate,renderFilm } from './renderer.js';

const safe=x=>escHtml(String(x??''));
const typeOf=p=>p?.blob?.type||p?.type||'';
const slug=x=>String(x||'aviandra-film').normalize('NFKD').replace(/[\u0300-\u036f]/g,'')
  .toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,45)||'aviandra-film';
const shorten=(v,n=75)=>String(v||'').trim().slice(0,n);

export function renderFilmStudio(el) {
  let closePhoto;
  let destroyed=false,busy=false,selectedIndex=0,playing=false,timer=null,abort=null;
  let items=[],urls=new Map(),resultUrl=null,resultBlob=null,missing=0;
  const state={aspect:'landscape',seconds:3,title:'My Birding Story'};
  el.classList.add('signature-screen','film-studio-screen');
  el.innerHTML =
    '<header class="film-studio-hero"><span class="signature-kicker">AVIANDRA / THE CREATIVE STUDIO</span>' +
      '<div class="film-studio-orbit" aria-hidden="true"></div>' +
      ("<h1>" + th("Wildlife Film Studio") + "</h1>") +
      ("<p>" + th("Van jouw vogelmomenten naar een persoonlijk, filmisch verhaal.") + "</p>") +
      ("<button type=\"button\" class=\"film-studio-return\" id=\"filmBackToMedia\">" + th("← Mijn Media Studio") + "</button>") +
    '</header>' +
    '<div class="signature-content film-studio-content">' +
      ("<div class=\"film-studio-intro\"><span class=\"signature-eyebrow\">" + th("CREATE / YOUR STORY") + "</span>") +
        ("<h2>" + th("Jouw wildlifevideo") + "</h2>") +
        ("<p>" + th("Combineer uitsluitend je eigen vogelbeelden. Kies volgorde, formaat en tempo voordat je de film maakt.") + "</p></div>") +
      ("<div class=\"film-studio-counts\"><div><strong id=\"filmSelectedCount\">0</strong><span>" + th("Geselecteerd") + "</span></div>") +
        ("<div><strong id=\"filmEstimate\">—</strong><span>" + th("Filmduur (circa)") + "</span></div>") +
        ("<div><strong id=\"filmFormat\">—</strong><span>" + th("Exportformaat") + "</span></div></div>") +
      '<div id="filmEmptyState" class="film-studio-empty" hidden>' +
        ("<span aria-hidden=\"true\">✦</span><h3>" + th("Elk verhaal begint met een vogelmoment") + "</h3>") +
        ("<p>" + th("Selecteer eerst foto’s of video’s via de filmknop in je Media Studio. De originele bestanden blijven bewaard.") + "</p>") +
        ("<button type=\"button\" data-film-route=\"media\">" + th("Kies mijn beelden ↗") + "</button></div>") +
      '<div id="filmEditor" hidden>' +
        '<section class="film-studio-panel film-studio-panel--preview">' +
          ("<div class=\"film-studio-panel-heading\"><div><span class=\"signature-eyebrow\">" + th("01 / STORYBOARD") + "</span>") +
            ("<h3>" + th("Cinematic Preview") + "</h3></div><small id=\"filmPreviewPosition\">—</small></div>") +
          ("<div class=\"film-studio-preview\" id=\"filmPreview\" role=\"group\" aria-label=\"" + th("Voorbeeld van geselecteerd vogelbeeld") + "\">") +
            ("<div class=\"film-studio-preview-empty\">" + th("Kies een vogelmoment om te bekijken.") + "</div></div>") +
          '<div class="film-studio-preview-controls">' +
            ("<button type=\"button\" data-film-step=\"-1\" aria-label=\"" + th("Vorig beeld") + "\">←</button>") +
            ("<button type=\"button\" id=\"filmPlay\" aria-label=\"" + th("Speel storyboard") + "\">" + th("▶ Bekijk volgorde") + "</button>") +
            ("<button type=\"button\" data-film-step=\"1\" aria-label=\"" + th("Volgend beeld") + "\">→</button></div>") +
          ("<small class=\"film-studio-hint\">" + th("Storyboard-preview toont de volgorde. De export voegt titelkaarten en overgangen toe.") + "</small>") +
        '</section>' +
        '<section class="film-studio-panel film-studio-panel--settings">' +
          ("<div class=\"film-studio-panel-heading\"><div><span class=\"signature-eyebrow\">" + th("02 / PERSONALISE") + "</span>") +
            ("<h3>" + th("Maak het persoonlijk") + "</h3></div></div>") +
          '<div class="film-studio-settings">' +
            ("<label class=\"film-studio-title-label\">" + th("Filmtitel") + "<input id=\"filmTitle\" type=\"text\" maxlength=\"65\" ") +
              ("autocomplete=\"off\" value=\"My Birding Story\" placeholder=\"" + th("Mijn vogelverhaal") + "\"></label>") +
            ("<div class=\"film-studio-setting\"><span>" + th("Beeldformaat") + "</span><div role=\"group\" aria-label=\"" + th("Beeldformaat") + "\">") +
              ("<button type=\"button\" class=\"is-active\" data-film-aspect=\"landscape\" aria-pressed=\"true\">" + th("▭ Liggend 16:9") + "</button>") +
              ("<button type=\"button\" data-film-aspect=\"portrait\" aria-pressed=\"false\">" + th("▯ Staand 9:16") + "</button>") +
            '</div></div>' +
            ("<div class=\"film-studio-setting\"><span>" + th("Tempo per beeld") + "</span><div role=\"group\" aria-label=\"" + th("Tempo") + "\">") +
              ("<button type=\"button\" class=\"is-active\" data-film-seconds=\"3\" aria-pressed=\"true\">" + th("3 sec · Dynamisch") + "</button>") +
              ("<button type=\"button\" data-film-seconds=\"5\" aria-pressed=\"false\">" + th("5 sec · Rustig") + "</button>") +
            '</div></div>' +
          '</div>' +
          ("<div class=\"film-studio-format-note\">" + th("Video wordt zonder soundtrack geëxporteerd.") + " ") +
             (th("De film wordt op je eigen apparaat samengesteld; geen upload en geen AI-creditverbruik.") + "</div>") +
        '</section>' +
        '<section class="film-studio-panel film-studio-panel--timeline">' +
          ("<div class=\"film-studio-panel-heading\"><div><span class=\"signature-eyebrow\">" + th("03 / SEQUENCE") + "</span>") +
            ("<h3>" + th("Mijn montagevolgorde") + "</h3></div><small>" + th("Maximaal") + " ")+FILM_LIMIT+(" " + th("clips") + "</small></div>") +
          '<div id="filmTimeline" class="film-studio-timeline" aria-live="polite"></div>' +
          ("<button type=\"button\" class=\"film-studio-add-more\" data-film-route=\"media\">" + th("+ Meer vogelbeelden kiezen") + "</button>") +
          '<div id="filmMissing" class="film-studio-message" hidden></div>' +
        '</section>' +
        '<section class="film-studio-panel film-studio-panel--export">' +
          ("<div class=\"film-studio-panel-heading\"><div><span class=\"signature-eyebrow\">" + th("04 / CREATE") + "</span>") +
            ("<h3>" + th("Maak jouw film") + "</h3></div></div>") +
          ("<p class=\"film-studio-export-copy\">" + th("Een filmische intro, jouw eigen foto’s en video’s in de gekozen volgorde, en een afsluitende Aviandra-titelkaart.") + "</p>") +
          '<button type="button" id="filmExport" class="film-studio-primary">'+appIcon('film')+(" <span id=\"filmExportLabel\">" + th("Film maken op dit apparaat") + "</span></button>") +
          ("<button type=\"button\" id=\"filmCancel\" class=\"film-studio-cancel\" hidden>" + th("Stop filmexport") + "</button>") +
          '<div class="film-studio-progress" id="filmProgress" hidden role="status" aria-live="polite">' +
            ("<div class=\"film-studio-progress-top\"><span id=\"filmProgressLabel\">" + th("Voorbereiden…") + "</span>") +
            '<strong id="filmProgressValue">0%</strong></div>' +
            '<div class="film-studio-progress-track"><span id="filmProgressBar"></span></div></div>' +
          '<div id="filmMessage" class="film-studio-message" role="status" aria-live="polite"></div>' +
          '<div class="film-studio-result" id="filmResult" hidden>' +
            ("<span class=\"signature-eyebrow\">" + th("YOUR FILM IS READY") + "</span><h4>" + th("Jouw vogelverhaal is gemaakt") + "</h4>") +
            '<video id="filmResultVideo" controls playsinline preload="metadata"></video>' +
            ("<a class=\"film-studio-download\" id=\"filmDownload\" download>" + th("↓ Bewaar mijn film") + "</a>") +
            ("<p>" + th("Bewaar het bestand op je apparaat. De download wordt niet automatisch toegevoegd aan je mediabibliotheek.") + "</p>") +
          '</div>' +
        '</section>' +
      '</div>' +
    '</div>';

  const byId=x=>el.querySelector('#'+x);
  const timeline=byId('filmTimeline'),editor=byId('filmEditor');
  const exportBtn=byId('filmExport');
  const exportLabel=byId('filmExportLabel');
  const download=byId('filmDownload');
  const message=byId('filmMessage');
  const notice=byId('filmMissing');

  function inform(text) {message.textContent=text ? t(text) : '';}
  function releaseUrls() {
    for(const url of urls.values())revokePhotoUrl(url);
    urls.clear();
  }
  function releaseResult(){
    if(resultUrl){URL.revokeObjectURL(resultUrl);resultUrl=null;}
    resultBlob=null;byId('filmResult').hidden=true;
    byId('filmResultVideo').removeAttribute('src');
    byId('filmResultVideo').load();
    download.removeAttribute('href');
  }
  function stopPreview() {
    playing=false;
    if(timer) {clearInterval(timer);timer=null;}
    byId('filmPlay').textContent=t("▶ Bekijk volgorde");
    const video=byId('filmPreview').querySelector('video');
    video?.pause();
  }
  function createUrls(){
    releaseUrls();
    for(const item of items){
      const url=getPhotoUrl(item.photo);
      if(url)urls.set(item.id,url);
    }
  }
  function drawPreview(){
    const out=byId('filmPreview');
    const item=items[selectedIndex];
    if(!item){out.innerHTML=("<div class=\"film-studio-preview-empty\">" + th("Geen geselecteerd beeld") + "</div>");return;}
    const url=urls.get(item.id);
    if(!url)return;
    const caption='<div class="film-studio-preview-caption"><span>AVIANDRA / MY WILDLIFE</span>' +
      '<strong>'+safe(item.name)+'</strong><small>'+safe(item.where||'')+'</small></div>';
    const media=item.kind==='video'
      ? '<video controls muted playsinline preload="metadata" src="'+url+'" aria-label="'+th('Voorbeeld: {name}', { name:item.name })+'"></video>'
      : '<button type="button" class="film-studio-photo" aria-label="'+th('Vergroot foto: {name}', { name:item.name })+'">'+
        '<img alt="'+safe(item.name)+'" src="'+url+'" decoding="async"></button>';
    out.classList.toggle('is-portrait',state.aspect==='portrait');
    out.innerHTML='<div class="film-studio-preview-media">'+media+caption+'</div>';
    byId('filmPreviewPosition').textContent=(selectedIndex+1)+' / '+items.length;
  }
  function drawTimeline(){
    timeline.innerHTML=items.map((item,i)=>{
      const url=urls.get(item.id);
      const mime=th(item.kind==='video'?'VIDEO':'FOTO');
      const thumbnail=item.kind==='video'?
        '<span class="film-studio-video-mark">▶</span>':
        (url?'<img src="'+url+'" alt="" loading="lazy">':'');
      return '<article class="film-studio-shot '+(i===selectedIndex?'is-selected':'')+'" data-film-id="'+safe(item.id)+'">' +
        '<button type="button" class="film-studio-shot-preview" data-film-select="'+i+'" aria-label="'+th('Bekijk beeld {number}', { number:i+1 })+'">'+
          '<span class="film-studio-shot-image">'+thumbnail+'</span>' +
          '<span class="film-studio-shot-text"><strong>'+safe(item.name)+'</strong>'+
            '<small>'+mime+' · '+safe(item.where||t('Eigen waarneming'))+'</small></span></button>' +
        '<div class="film-studio-shot-actions">' +
          '<button type="button" data-film-move="'+i+'" data-direction="-1" aria-label="'+th('Verplaats beeld omhoog')+'" '+(i===0?'disabled':'')+'>↑</button>'+
          '<button type="button" data-film-move="'+i+'" data-direction="1" aria-label="'+th('Verplaats beeld omlaag')+'" '+(i===items.length-1?'disabled':'')+'>↓</button>'+
          '<button type="button" data-film-remove="'+safe(item.id)+("\" aria-label=\"" + th("Haal uit filmselectie") + "\">×</button>")+
        '</div></article>';
    }).join('');
  }
  function refresh(){
    byId('filmSelectedCount').textContent=items.length;
    const estimate=movieEstimate(items,state);
    const min=Math.floor(estimate.seconds/60),sec=estimate.seconds%60;
    byId('filmEstimate').textContent=!items.length?'—':(min?min+'m '+String(sec).padStart(2,'0')+'s':estimate.seconds+t(" sec"));
    const fmt=chooseMovieFormat();
    byId('filmFormat').textContent=fmt?(fmt.includes('mp4')?t("MP4"):t("WebM")):t("Niet beschikbaar");
    byId('filmEmptyState').hidden=items.length>0;
    editor.hidden=items.length===0;
    if(items.length){
      selectedIndex=Math.max(0,Math.min(selectedIndex,items.length-1));
      createUrls();drawPreview();drawTimeline();
    } else {
      releaseUrls();stopPreview();
    }
    notice.hidden=missing===0;
    if(missing)notice.textContent=missing+(missing===1?t(" eerder geselecteerd bestand bestaat niet meer."):t(" eerder geselecteerde bestanden bestaan niet meer."))+
      t(" Je originele filmselectie is niet automatisch aangepast.");
    exportBtn.disabled=busy||!items.length||items.length>FILM_LIMIT||!fmt;
    exportLabel.textContent=busy?t("Film wordt gemaakt…"):t("Film maken op dit apparaat");
    if(items.length>FILM_LIMIT)inform(t('Kies maximaal {limit} beelden om een film te maken.', { limit:FILM_LIMIT }));
    if(!fmt)inform('Je browser ondersteunt geen export via canvas en MediaRecorder. De filmselectie blijft bewaard.');
  }
  function arrange(index,direction){
    const next=index+direction;
    if(busy||next<0||next>=items.length)return;
    const list=[...items];
    [list[index],list[next]]=[list[next],list[index]];
    try {
      // Reorder all existing IDs, including currently missing IDs, without losing
      // their selected status from the backed-up sidecar collection.
      const stored=[...getCollectionIds('film')];
      const visibleOrder=list.map(x=>x.id);
      const ordered=[...visibleOrder,...stored.filter(id=>!visibleOrder.includes(id))];
      saveFilmOrder(ordered);
      items=list;selectedIndex=next;stopPreview();refresh();
      inform('Montagevolgorde opgeslagen.');
    } catch(_) { inform('Volgorde kon niet worden opgeslagen. Probeer opnieuw.'); }
  }
  function remove(id){
    if(busy)return;
    try {
      setCollectionItem('film',id,false);
      items=items.filter(x=>x.id!==id);
      stopPreview();selectedIndex=0;refresh();
      inform('Uit de filmselectie gehaald. Het originele bestand blijft bewaard.');
    } catch(_) {inform('Selectie kon niet worden bijgewerkt. Het originele beeld is behouden.');}
  }
  function updateButtons(selector,value,field){
    state[field]=value;
    el.querySelectorAll(selector).forEach(b=>{
      const selected=b.dataset[field==='aspect'?'filmAspect':'filmSeconds']===String(value);
      b.classList.toggle('is-active',selected);
      b.setAttribute('aria-pressed',String(selected));
    });
    if(field==='aspect')drawPreview();
    const estimate=movieEstimate(items,state);
    byId('filmEstimate').textContent=estimate.seconds<60?estimate.seconds+t(" sec"):
      Math.floor(estimate.seconds/60)+'m '+String(estimate.seconds%60).padStart(2,'0')+'s';
  }
  function tickPreview(){
    if(destroyed||busy||!playing||!items.length) {stopPreview();return;}
    selectedIndex=(selectedIndex+1)%items.length;
    drawPreview();
    timeline.querySelectorAll('.film-studio-shot').forEach((row,i)=>row.classList.toggle('is-selected',i===selectedIndex));
    const video=byId('filmPreview').querySelector('video');
    if(video){video.muted=true;video.play().catch(()=>{});}
  }
  function togglePlay(){
    if(busy||!items.length)return;
    if(playing){stopPreview();return;}
    playing=true;byId('filmPlay').textContent=t("Ⅱ Stop preview");
    const video=byId('filmPreview').querySelector('video');
    if(video){video.muted=true;video.play().catch(()=>{});}
    timer=setInterval(tickPreview,state.seconds*1000);
  }

  async function exportNow(){
    if(busy||destroyed||!items.length)return;
    stopPreview();releaseResult();inform('');
    busy=true;abort=new AbortController();
    byId('filmProgress').hidden=false;
    byId('filmCancel').hidden=false;
    exportBtn.disabled=true;exportLabel.textContent=t("Film wordt gemaakt…");
    const clips=items.map(({id,name,where})=>({id,name,where}));
    const options={...state,title:shorten(byId('filmTitle').value,65)||'My Birding Story'};
    const progress=({done,total,label})=>{
      if(destroyed)return;
      const value=Math.min(100,Math.round(done/Math.max(1,total)*100));
      byId('filmProgressLabel').textContent=label;
      byId('filmProgressValue').textContent=value+'%';
      byId('filmProgressBar').style.width=value+'%';
    };
    try {
      const result=await renderFilm({clips,options,signal:abort.signal,onProgress:progress});
      if(destroyed)return;
      resultBlob=result.blob;
      resultUrl=URL.createObjectURL(result.blob);
      const filename=slug(options.title)+'-'+new Date().toISOString().slice(0,10)+'.'+result.extension;
      byId('filmResult').hidden=false;
      byId('filmResultVideo').src=resultUrl;
      download.href=resultUrl;download.download=filename;
      inform('De film is klaar. Gebruik “Bewaar mijn film” om het bestand te downloaden.');
      byId('filmResult').scrollIntoView({behavior:'smooth',block:'nearest'});
    } catch(err) {
      if(!destroyed)inform(abort?.signal?.aborted
        ?'Export geannuleerd. De selectie en originele mediabestanden zijn behouden.'
        :t('Filmexport mislukt ({type}): {message}', {
          type:err?.name||t('fout'),message:err?.message ? t(err.message) : t('Onbekende fout'),
        }));
    } finally {
      busy=false;abort=null;
      if(!destroyed){
        byId('filmCancel').hidden=true;byId('filmProgress').hidden=true;
        refresh();
      }
    }
  }

  const onClick=e=>{
    const trigger = e.target.closest('.film-studio-photo');
    if (trigger) {
      stopPreview();
      closePhoto?.(false);
      const image = trigger.querySelector('img');
      closePhoto = openPhotoViewer({
        url: image.src, alt: image.alt, trigger,
        onClose: () => { closePhoto = undefined; },
      });
      return;
    }
    if(e.target.closest('#filmBackToMedia')||e.target.closest('[data-film-route="media"]')){
      if(busy){inform('Stop de export eerst om dit scherm te verlaten.');return;}
      import('../../app.js').then(({navigate})=>navigate('media'));return;
    }
    const sel=e.target.closest('[data-film-select]');
    if(sel){if(!busy){selectedIndex=Number(sel.dataset.filmSelect);stopPreview();drawPreview();drawTimeline();}return;}
    const mv=e.target.closest('[data-film-move]');
    if(mv){arrange(Number(mv.dataset.filmMove),Number(mv.dataset.direction));return;}
    const rem=e.target.closest('[data-film-remove]');
    if(rem){remove(rem.dataset.filmRemove);return;}
    const direction=e.target.closest('[data-film-step]');
    if(direction && items.length&&!busy){
      stopPreview();selectedIndex=(selectedIndex+Number(direction.dataset.filmStep)+items.length)%items.length;
      drawPreview();drawTimeline();return;
    }
    const aspect=e.target.closest('[data-film-aspect]');
    if(aspect&&!busy){updateButtons('[data-film-aspect]',aspect.dataset.filmAspect,'aspect');return;}
    const seconds=e.target.closest('[data-film-seconds]');
    if(seconds&&!busy){updateButtons('[data-film-seconds]',Number(seconds.dataset.filmSeconds),'seconds');return;}
    if(e.target.closest('#filmPlay')){togglePlay();return;}
    if(e.target.closest('#filmExport')){exportNow();return;}
    if(e.target.closest('#filmCancel')){abort?.abort();return;}
  };
  const onInput=e=>{if(e.target.id==='filmTitle')state.title=shorten(e.target.value,65);};
  el.addEventListener('click',onClick);
  el.addEventListener('input',onInput);

  (async()=>{
    try {
      const selected=[...getCollectionIds('film')];
      const [records,loaded]=await Promise.all([
        getSightings(),
        Promise.all(selected.map(async id=>({id,photo:await getPhoto(id).catch(()=>null)}))),
      ]);
      if(destroyed)return;
      const bySighting=new Map(records.map(s=>[s.id,s]));
      const byPhoto=new Map();
      for(const s of records)for(const id of(s.photoIds||[]))byPhoto.set(id,s);
      missing=0;items=[];
      for(const {id,photo} of loaded){
        if(!(photo?.blob instanceof Blob)||!(/^(image|video)\//).test(typeOf(photo))){missing++;continue;}
        const sighting=bySighting.get(photo.sightingId)||byPhoto.get(id);
        const kind=typeOf(photo).startsWith('video/')?'video':'photo';
        items.push({id,photo,kind,name:recordedSpeciesName(sighting)||recordedSpeciesName(photo)||t('Vogelmoment'),
          where:sighting?.locationName||'',date:sighting?.date||''});
      }
      refresh();
    } catch(_) {
      if(!destroyed) {
        byId('filmEmptyState').hidden=false;editor.hidden=true;
        inform('Filmselectie niet beschikbaar. Controleer de lokale opslag.');
      }
    }
  })();

  return()=>{
    destroyed=true;
    closePhoto?.(false);
    stopPreview();
    abort?.abort();
    el.removeEventListener('click',onClick);
    el.removeEventListener('input',onInput);
    releaseUrls();
    releaseResult();
  };
}
