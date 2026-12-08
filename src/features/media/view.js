import { localeId, speciesName, speciesNames, th, t } from '../../services/locale.js';
/**
 * Birdspot Signature — Media Studio Phase 2
 *
 * All photos/videos come exclusively from the user's IndexedDB.
 * Favorites and Film shortlist are optional, sidecar ID collections.
 * No thumbnails are modified or deleted; duplicate hints are non-destructive.
 */
import { appIcon } from '../../utils/icons.js';
import { getDB, isPlaceEnvPhoto } from '../../data/db.js';
import { getSightings } from '../../data/sightings.js';
import { SPECIES } from '../../data/species.js';
import { getPhotoUrl, revokePhotoUrl } from '../../utils/photoUrl.js';
import { escHtml } from '../../utils/html.js';
import { openPhotoViewer } from '../../utils/photoViewer.js';
import { getCollectionIds, toggleCollectionItem } from '../../storage/collections.js';

const BATCH_SIZE = 18;
const safe = x => escHtml(String(x ?? ''));
const imageType = type => typeof type === 'string' && type.startsWith('image/');
const videoType = type => typeof type === 'string' && type.startsWith('video/');
const dateLabel = d => {
  if (!d) return '';
  const date = new Date(d + 'T12:00:00');
  return isNaN(date.getTime()) ? '' : date.toLocaleDateString(localeId(), { day:'numeric',month:'short',year:'numeric' });
};

/** Metadata-only hint: no image analysis or exact-content claim. */
export function findPossibleDuplicateIds(items) {
  const groups = new Map();
  for (const item of items) {
    const filename = (item.photo.filename || '').trim().toLowerCase();
    const type = item.photo.blob?.type || item.photo.type || '';
    const size = item.photo.blob?.size;
    if (!filename || !Number.isFinite(size) || size <= 0 || !item.speciesId || !item.date) continue;
    const key = [item.speciesId,item.date,filename,type,size].join('|');
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(item.photo.id);
  }
  return new Set([...groups.values()].filter(ids => ids.length > 1).flat());
}

export function renderMedia(el, { mediaId, onSearchSelect } = {}) {
  const state = { destroyed:false, items:[], filter:'all', species:'all', search:'', mediaId,
    visible:BATCH_SIZE, urls:new Map(), closePhoto:null };
  let favorites = getCollectionIds('media');
  let film = getCollectionIds('film');
  const knownNames = new Map(SPECIES.map(bird => [bird.id, speciesName(bird)]));
  const knownSearchNames = new Map(SPECIES.map(bird => [bird.id, speciesNames(bird).join(' ')]));

  el.classList.add('signature-screen','signature-media','signature-media-v2');
  el.innerHTML =
    '<header class="signature-page-hero signature-page-hero--media">' +
      ("<span class=\"signature-kicker\">" + th("Jouw verzameling") + "</span>") +
      ("<h1>" + th("Wildlife Media Studio") + "</h1>") +
      ("<p>" + th("De foto’s en video’s die je zelf bij je waarnemingen bewaart.") + "</p>") +
      '<div class="signature-orbit" aria-hidden="true"></div></header>' +
    '<div class="signature-content">' +
      ("<div class=\"signature-media-summary\" aria-label=\"" + th("Jouw mediacollectie") + "\">") +
        ("<div><strong id=\"mediaTotal\">—</strong><span>" + th("Media") + "</span></div>") +
        ("<div><strong id=\"mediaFavoritesCount\">—</strong><span>" + th("Favorieten") + "</span></div>") +
        ("<div><strong id=\"mediaFilmCount\">—</strong><span>" + th("Filmselectie") + "</span></div>") +
      '</div>' +
      ("<div class=\"signature-section-head\"><div><span class=\"signature-eyebrow\">" + th("FOTO’S & VIDEO’S") + "</span>") +
        ("<h2>" + th("Eigen beelden") + "</h2></div><span id=\"mediaCount\" class=\"signature-count\">" + th("Laden…") + "</span></div>") +
      '<div class="signature-media-tools">' +
        ("<label class=\"signature-media-search-label\"><span>" + th("Zoeken") + "</span>") +
          ("<input id=\"mediaSearch\" type=\"search\" placeholder=\"" + th("Soort of locatie…") + "\" autocomplete=\"off\"></label>") +
        ("<label class=\"signature-media-species-label\"><span>" + th("Soort") + "</span>") +
          ("<select id=\"mediaSpecies\" aria-label=\"" + th("Filter op soort") + "\"><option value=\"all\">" + th("Alle vogelsoorten") + "</option></select></label>") +
      '</div>' +
      ("<div class=\"signature-filterbar\" role=\"group\" aria-label=\"" + th("Filter media") + "\">") +
        ("<button class=\"signature-filter is-selected\" data-media-filter=\"all\" aria-pressed=\"true\">" + th("Alles") + "</button>") +
        ("<button class=\"signature-filter\" data-media-filter=\"photo\" aria-pressed=\"false\">" + th("Foto’s") + "</button>") +
        ("<button class=\"signature-filter\" data-media-filter=\"video\" aria-pressed=\"false\">" + th("Video’s") + "</button>") +
        ("<button class=\"signature-filter\" data-media-filter=\"favorites\" aria-pressed=\"false\">" + th("★ Favorieten") + "</button>") +
        '<button class="signature-filter" data-media-filter="film" aria-pressed="false">'+appIcon('film')+(" " + th("Mijn film") + "</button>") +
      '</div>' +
      '<div id="mediaFeedback" class="signature-media-feedback" role="status" aria-live="polite"></div>' +
      '<div id="mediaDupHint" class="signature-dup-note" hidden></div>' +
      '<div id="mediaGallery" class="signature-media-grid" aria-live="polite">' +
        ("<p class=\"signature-empty\">" + th("Je collectie wordt geladen…") + "</p></div>") +
      ("<button id=\"mediaMore\" class=\"signature-more\" type=\"button\" hidden>" + th("Meer media bekijken") + "</button>") +
      '<section class="signature-future" id="mediaFilmFuture">' +
        ("<span class=\"signature-eyebrow\">" + th("JOUW FILMSELECTIE") + "</span>") +
        ("<h3>" + th("Jouw mooiste vogelmomenten, één verhaal.") + "</h3>") +
        ("<p id=\"mediaFilmInfo\">" + th("Kies je favoriete foto’s en video’s met de filmknop bij elk bestand.") + "</p>") +
        ("<small>" + th("Jouw filmselectie wordt op dit apparaat bewaard en blijft ook in de ZIP-back-up staan.") + "</small>") +
        '<button type="button" class="film-studio-media-launch" id="mediaOpenFilmStudio">'+appIcon('film')+(" " + th("Open Wildlife Film Studio ↗") + "</button>") +
      '</section>' +
    '</div>';

  const gallery = el.querySelector('#mediaGallery');
  const count = el.querySelector('#mediaCount');
  const feedback = el.querySelector('#mediaFeedback');
  const speciesSelect = el.querySelector('#mediaSpecies');
  const searchInput = el.querySelector('#mediaSearch');
  const more = el.querySelector('#mediaMore');
  let toastCleanup = null;

  function inform(message) {
    if (toastCleanup) clearTimeout(toastCleanup);
    feedback.textContent = t(message);
    toastCleanup = setTimeout(() => { if (!state.destroyed) feedback.textContent = ''; }, 5000);
  }

  function releaseGalleryUrls() {
    for (const url of state.urls.values()) revokePhotoUrl(url);
    state.urls.clear();
  }

  function showSpeciesOptions() {
    const ids = [...new Set(state.items.map(x => x.speciesId).filter(Boolean))];
    ids.sort((a,b) => (knownNames.get(a)||a).localeCompare(knownNames.get(b)||b,localeId()));
    speciesSelect.innerHTML = ("<option value=\"all\">" + th("Alle vogelsoorten") + "</option>") +
      ids.map(id => '<option value="' + safe(id) + '">' +
        safe(knownNames.get(id)||state.items.find(x=>x.speciesId===id)?.name||t('Onbekende soort')) +
        '</option>').join('');
  }

  function getFiltered() {
    return state.items.filter(item => {
      if (state.mediaId && item.photo.id !== state.mediaId) return false;
      if (state.filter === 'photo' && item.kind !== 'photo') return false;
      if (state.filter === 'video' && item.kind !== 'video') return false;
      if (state.filter === 'favorites' && !favorites.has(item.photo.id)) return false;
      if (state.filter === 'film' && !film.has(item.photo.id)) return false;
      if (state.species !== 'all' && item.speciesId !== state.species) return false;
      if (state.search && ![item.name,knownSearchNames.get(item.speciesId),item.where,item.photo.filename].join(' ').toLocaleLowerCase('nl').includes(state.search)) return false;
      return true;
    });
  }

  function updateStats() {
    el.querySelector('#mediaTotal').textContent = state.items.length;
    el.querySelector('#mediaFavoritesCount').textContent = state.items.filter(x=>favorites.has(x.photo.id)).length;
    el.querySelector('#mediaFilmCount').textContent = state.items.filter(x=>film.has(x.photo.id)).length;
    const selected = state.items.filter(x=>film.has(x.photo.id)).length;
    el.querySelector('#mediaFilmInfo').textContent = selected
      ? selected + (selected===1?t(" beeld klaar voor jouw wildlifevideo."):t(" beelden klaar voor jouw wildlifevideo."))
      : t("Kies je favoriete foto’s en video’s met de filmknop bij elk bestand.");
  }

  function draw() {
    if (state.destroyed) return;
    state.closePhoto?.(false);
    releaseGalleryUrls();
    favorites = getCollectionIds('media');
    film = getCollectionIds('film');
    updateStats();
    const filtered = getFiltered();
    const shown = filtered.slice(0,state.visible);
    count.textContent = filtered.length + (filtered.length===1?t(" bestand"):t(" bestanden"));
    if (!shown.length) {
      const message = state.items.length
        ? ("<h3>" + th("Geen beelden bij deze filters") + "</h3><p>" + th("Probeer een andere soort of zoekterm.") + "</p>") +
          ("<button class=\"field-action\" id=\"mediaReset\" type=\"button\">" + th("Wis filters") + "</button>")
        : ("<h3>" + th("Begin met je eerste vogelmoment") + "</h3><p>" + th("Voeg bij een waarneming een foto of video toe. Die vind je hier terug.") + "</p>") +
          ("<button class=\"field-action field-action--primary\" id=\"mediaFirstSighting\" type=\"button\">" + th("+ Waarneming toevoegen") + "</button>");
      gallery.innerHTML = '<div class="signature-empty field-media-empty"><span aria-hidden="true">◇</span>' +
        message + '</div>';
    } else {
      gallery.innerHTML = shown.map(item => {
        const url = getPhotoUrl(item.photo);
        if (!url) return '';
        state.urls.set(item.photo.id,url);
        const name = safe(item.name || t('Vogelwaarneming'));
        const where = safe(item.where || t('Mijn collectie'));
        const date = safe(dateLabel(item.date));
        const id = safe(item.photo.id);
        const loved = favorites.has(item.photo.id), selected = film.has(item.photo.id);
        const frame = item.kind === 'video'
          ? '<video controls playsinline preload="none" src="'+url+'" aria-label="'+th('Video: {name}', { name:item.name || t('Vogelwaarneming') })+'"></video>'
          : '<button class="signature-media-open" data-media-open="'+id+'" aria-label="'+th('Bekijk foto: {name}', { name:item.name || t('Vogelwaarneming') })+'"><img src="'+url+'" alt="'+name+'" loading="lazy" decoding="async"></button>';
        return '<article class="signature-media-tile signature-media-tile--v2">' +
          '<div class="signature-media-frame">'+frame+
          '<span class="signature-media-type">'+th(item.kind === 'video' ? 'VIDEO' : 'FOTO')+'</span>' +
          (item.possibleDuplicate?("<span class=\"signature-possible-duplicate\" title=\"" + th("Metadata komt overeen; geen bevestigde dubbele foto") + "\">" + th("Mogelijk dubbel") + "</span>"):'')+
          '</div><div class="signature-media-meta"><strong>'+name+'</strong><span>'+where+(date?' · '+date:'')+'</span></div>' +
          '<div class="signature-media-actions">' +
          '<button type="button" data-media-fav="'+id+'" aria-pressed="'+loved+'" aria-label="'+th(loved ? 'Verwijder favoriet' : 'Markeer als favoriet')+': '+name+'" class="'+(loved?'is-on':'')+'"><span aria-hidden="true">'+(loved?'★':'☆')+("</span> " + th("Favoriet") + "</button>") +
          '<button type="button" data-media-film="'+id+'" aria-pressed="'+selected+'" aria-label="'+th(selected ? 'Haal uit filmselectie' : 'Voeg toe aan filmselectie')+': '+name+'" class="'+(selected?'is-on':'')+'"><span aria-hidden="true">'+(selected?'✓':appIcon('film'))+("</span> " + th("Film") + "</button>") +
          '</div></article>';
      }).join('');
    }
    more.hidden = filtered.length <= state.visible;
  }

  function openLightbox(id, trigger) {
    state.closePhoto?.(false);
    const item = state.items.find(x=>x.photo.id===id);
    const url = state.urls.get(id);
    if (!item || !url || item.kind==='video') return;
    state.closePhoto = openPhotoViewer({
      url, alt: item.name, trigger, label: 'Fotoweergave', closeLabel: 'Foto sluiten',
      onClose: () => { state.closePhoto = null; },
    });
  }

  const onClick = event => {
    if (event.target.closest('#mediaFirstSighting')) {
      onSearchSelect?.({ route: 'add' });
      return;
    }
    const filt = event.target.closest('[data-media-filter]');
    const reset = event.target.closest('#mediaReset');
    if (filt || reset) {
      if (reset) {
        state.search = searchInput.value = '';
        state.species = speciesSelect.value = 'all';
      }
      state.mediaId = undefined;
      state.filter = filt?.dataset.mediaFilter || 'all';
      state.visible = BATCH_SIZE;
      el.querySelectorAll('[data-media-filter]').forEach(b=>{
        const active=b.dataset.mediaFilter===state.filter;
        b.classList.toggle('is-selected',active);
        b.setAttribute('aria-pressed',String(active));
      });
      draw();
      if (reset) searchInput.focus();
      return;
    }
    if (event.target.closest('#mediaOpenFilmStudio')) {
      import('../../app.js').then(({navigate})=>navigate('film')); return;
    }
    if (event.target.closest('#mediaMore')) { state.visible+=BATCH_SIZE; draw(); return; }
    const fav=event.target.closest('[data-media-fav]');
    const chosen=event.target.closest('[data-media-film]');
    if(fav||chosen) {
      const kind=fav?'media':'film',id=(fav||chosen).dataset[fav?'mediaFav':'mediaFilm'];
      try {
        toggleCollectionItem(kind,id);
        const restoreFocus = document.activeElement === (fav || chosen);
        draw();
        if (restoreFocus) {
          const button = gallery.querySelector('[data-media-' + (fav ? 'fav' : 'film') + '="' + CSS.escape(id) + '"]');
          (button || el.querySelector('[data-media-filter].is-selected'))?.focus({ preventScroll: true });
        }
        inform(kind==='media'?'Favorieten bijgewerkt':'Filmselectie bijgewerkt');
      }
      catch(_) { inform('Opslaan niet gelukt. Controleer de beschikbare opslagruimte.'); }
      return;
    }
    const open=event.target.closest('[data-media-open]');
    if(open) openLightbox(open.dataset.mediaOpen,open);
  };

  const onInput = event => {
    if(event.target.id!=='mediaSearch') return;
    state.mediaId = undefined;
    state.search=event.target.value.trim().toLocaleLowerCase('nl');
    state.visible=BATCH_SIZE; draw();
  };
  const onChange = event => {
    if(event.target.id!=='mediaSpecies') return;
    state.mediaId = undefined;
    state.species=event.target.value;
    state.visible=BATCH_SIZE; draw();
  };
  el.addEventListener('click',onClick);
  el.addEventListener('input',onInput);
  el.addEventListener('change',onChange);

  (async()=>{
    try {
      const [records,db]=await Promise.all([getSightings(),getDB()]);
      const sightings = records.filter(Boolean);
      const photos=await new Promise((resolve,reject)=>{
        const req=db.transaction('photos','readonly').objectStore('photos').getAll();
        req.onsuccess=()=>resolve(req.result||[]);
        req.onerror=()=>reject(req.error);
      });
      if(state.destroyed) return;
      const bySighting=new Map(sightings.map(s=>[s.id,s]));
      const byPhoto=new Map();
      for(const s of sightings) for(const id of (s.photoIds||[])) byPhoto.set(id,s);
      state.items=photos.filter(p=>p?.blob instanceof Blob && !isPlaceEnvPhoto(p) && (imageType(p.blob.type||p.type)||videoType(p.blob.type||p.type)))
        .map(photo=>{
          const s=bySighting.get(photo.sightingId)||byPhoto.get(photo.id);
          const speciesId=s?.speciesId||photo.speciesId||'';
          return {photo,speciesId,kind:videoType(photo.blob.type||photo.type)?'video':'photo',
            name:knownNames.get(speciesId)||s?.speciesName||photo.speciesName||t('Vogelwaarneming'),
            date:s?.date||'',where:s?.locationName||''};
        }).sort((a,b)=>b.date.localeCompare(a.date));
      const dupIds=findPossibleDuplicateIds(state.items);
      for(const item of state.items) item.possibleDuplicate=dupIds.has(item.photo.id);
      if(dupIds.size) {
        const hint=el.querySelector('#mediaDupHint');
        hint.hidden=false;
        hint.textContent=dupIds.size+t(" bestanden lijken mogelijk dubbel op basis van soort, datum, naam en grootte. ")+
          t("Dit is geen beeldanalyse. Er wordt nooit automatisch iets verwijderd.");
      }
      if (!state.items.length) el.querySelector('.signature-media-tools').before(gallery);
      showSpeciesOptions();
      const selected = state.items.find(item => item.photo.id === state.mediaId);
      if (selected) searchInput.value = selected.photo.filename || selected.name;
      draw();
      if (selected) {
        const frame = gallery.querySelector('.signature-media-open, video');
        frame?.scrollIntoView({ block: 'center' });
        if (selected.kind === 'photo' && frame) openLightbox(selected.photo.id, frame);
        else frame?.focus({ preventScroll: true });
      }
    } catch(_) {
      if(!state.destroyed) gallery.innerHTML=("<div class=\"signature-empty\"><h3>" + th("Media niet beschikbaar") + "</h3>")+
        ("<p>" + th("Controleer de lokale opslag. Je bestanden zijn niet gewijzigd.") + "</p></div>");
    }
  })();

  return()=>{
    state.destroyed=true;
    el.removeEventListener('click',onClick);
    el.removeEventListener('input',onInput);
    el.removeEventListener('change',onChange);
    if(toastCleanup) clearTimeout(toastCleanup);
    state.closePhoto?.(false);
    releaseGalleryUrls();
  };
}
