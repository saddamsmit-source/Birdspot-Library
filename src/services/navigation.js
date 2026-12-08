import { t } from './locale.js';
/** Browser back belongs to the current sheet first, then to the app route. */
import { closePhotoInfo } from '../utils/photoInfo.js';

const STATE = 'birdspotRoute';
let lastRootBack = 0;
let sequence = 0;
const visible = el => el && !el.hidden && el.getClientRects().length > 0;
function closeTopLayer(leavingEntry) {
  const modelClose = document.querySelector('.m3d-overlay[open] [data-m3d-close]');
  if (modelClose) { modelClose.click(); return true; }
  const artlist = document.querySelector('.artlist-kingfisher[open]');
  if (artlist) { artlist.close(); return true; }
  const photoEditor = document.querySelector('.sd-guide-editor[open]');
  if (photoEditor) { photoEditor.querySelector('.sd-guide-close').click(); return true; }
  const search = document.querySelector('#appSearchDialog[open]');
  if (search) { search.querySelector('.app-search-close').click(); return true; }
  const favorites = document.querySelector('#mapFavoritesDialog[open]');
  if (favorites) { favorites.close(); return true; }
  // Reverse DOM order breaks equal-z-index ties in the same way as painting.
  // Een waarneming kan al in de DOM staan voordat de openingsanimatie begint.
  const selectors = '.sheet-overlay.open,.sheet-overlay[data-route-detail],.sheet-overlay#detailSightingSheet:not([data-closing]),.signature-lightbox,.lightbox,.confirm-overlay,.manual-pin-dialog,#mapDetailSheet.open,#mapPinPanel';
  const layers = [...document.querySelectorAll(selectors)].filter(visible)
    .map((el,index)=>({el,index,z:Number(getComputedStyle(el).zIndex)||0}))
    .sort((a,b)=>b.z-a.z||b.index-a.index);
  for (const {el} of layers) {
    if (closePhotoInfo(el)) return true;
    // Ronde 2B: een open omgevingsfoto in het plekkaartje gaat eerst terug naar de plek.
    const envBack = el.querySelector('.place-env-detail:not([hidden]) .place-env-back');
    if (envBack && visible(envBack)) { envBack.click(); return true; }
    const button = el.querySelector('#confirmCancel,.confirm-cancel,.signature-lightbox-close,.lightbox__close,#spPickerClose,#pinCancel,#addSheetCancel,#detailClose,.guide-compare-back,.signature-species-detail-close,#mapSheetClose,#mapPinCancel');
    if (button && visible(button)) {
      if (!el.querySelector('#addSheetSubmit:disabled')) {
        const linkedDetail = el.hasAttribute('data-route-detail');
        if (leavingEntry && linkedDetail && el.matches('.guide-detail')) return false;
        button.click();
        if (leavingEntry && linkedDetail) return false;
      }
      return true;
    }
  }
  const home = document.querySelector('#screen-home');
  if (visible(home) && closePhotoInfo(home)) return true;
  const observations = document.querySelector('#screen-sightings');
  if (visible(observations) && closePhotoInfo(observations)) return true;
  const filter = document.querySelector('.species-filter[open] > summary');
  if (visible(filter)) { filter.click(); filter.focus({preventScroll:true}); return true; }
  const filters = document.querySelector('#speciesFilterPanelToggle[aria-expanded="true"]');
  if (visible(filters)) { filters.click(); filters.focus({preventScroll:true}); return true; }
  return false;
}
export function recordRoute(route, replace = false, entry = `${performance.timeOrigin}:${++sequence}`, target = {},
  depth = (history.state?.birdspotDepth ?? -1) + (replace ? 0 : 1)) {
  history[replace ? 'replaceState' : 'pushState']({ [STATE]: route, birdspotEntry: entry, birdspotTarget: target, birdspotDepth: depth }, '');
  return entry;
}
export function installNavigation({navigate,current,currentEntry,currentTarget,currentDepth,toast}) {
  // Keep one root entry so the first Back on a freshly opened app can close a dialog.
  if (!history.state?.[STATE] || history.state?.birdspotRoot) {
    history.replaceState({[STATE]:'home',birdspotRoot:true},'');
    recordRoute('home');
  } else if (!history.state.birdspotEntry || !Number.isInteger(history.state.birdspotDepth)) {
    const { birdspotEntry, birdspotTarget } = history.state;
    recordRoute(history.state[STATE], true, birdspotEntry, birdspotTarget, history.state[STATE]==='home'?0:1);
  }
  window.addEventListener('popstate', event => {
    const route = current() || 'home';
    if (closeTopLayer(event.state?.birdspotEntry!==currentEntry())) {
      recordRoute(route, false, currentEntry(), currentTarget(), currentDepth()); return;
    }
    if (event.state?.birdspotRoot) {
      if (route === 'home' && Date.now()-lastRootBack < 1800) { history.back(); return; }
      lastRootBack = Date.now();
      recordRoute('home');
      navigate('home',{history:false,force:true});
      toast(t("Nogmaals terug om de app te verlaten."));
      return;
    }
    navigate(event.state?.[STATE] || 'home',{history:false,force:true});
  });
  return history.state?.[STATE] || 'home';
}
