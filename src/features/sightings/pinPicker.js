import { t, th } from '../../services/locale.js';
/**
 * Pinkiezer (K2): vaste pin in het midden; schuif en zoom de kaart eronder.
 * Coördinaten handmatig invullen blijft mogelijk (ook offline, zonder Leaflet).
 * Vraagt nooit zelf om GPS.
 */
import { ensureLeaflet } from '../map/view.js';
import { centerPinMarkup, attachBaseLayers, pinAccuracyM, accuracyLabel, MAX_PIN_ACCURACY_M, LAYERS } from '../map/centerPin.js';

const valid=(a,b)=>Number.isFinite(a)&&a>=-90&&a<=90&&Number.isFinite(b)&&b>=-180&&b<=180;
// GPS-01: optionele teksten zodat dezelfde kaartkiezer ook een plek voor weer en zon kan kiezen.
export function openPinPicker({lat=null,lon=null,onConfirm=()=>{},onClose=()=>{},title='Pin je waarneming',ariaLabel='Pin een vogelwaarneming',
  intro='Schuif en zoom de kaart tot de pin goed staat, of vul coördinaten in.',
  tip='Persoonlijke pin, geen publiek gedeelde locatie. Plaats de pin waar je de vogel zag of hoorde.',
  confirmLabel='Gebruik deze plek',showClear=true,zoomControl=false}={}) {
  let destroyed=false,map=null,accuracyM=null,typed=false;
  let chosenLat=lat===null?null:Number(lat),chosenLon=lon===null?null:Number(lon);
  const previousFocus=document.activeElement;
  const host=document.createElement('div');
  host.className='manual-pin-dialog';
  host.classList.toggle('manual-pin-with-controls', zoomControl);
  host.innerHTML=
    '<div class="manual-pin-backdrop"></div>'+
    '<div class="manual-pin-sheet" role="dialog" aria-modal="true" aria-label="'+th(ariaLabel)+'">'+
      '<header class="manual-pin-header"><div><span class="signature-kicker">AVIANDRA / BIRD EXPLORER</span>'+
        '<h2>'+th(title)+'</h2>'+
        '<p>'+th(intro)+'</p></div>'+
        '<button id="pinCancel" type="button" aria-label="'+th('Sluit kaartkiezer')+'">×</button></header>'+
      '<div class="manual-pin-mapwrap"><div id="pinLocationMap" class="manual-pin-map" aria-label="'+th('Kaart; de pin in het midden is de gekozen plek')+'"></div>'+
        centerPinMarkup('pinCenterPin')+
        ("<button type=\"button\" class=\"map-icon-btn map-layer-btn manual-pin-layer\" id=\"pinLayerBtn\" aria-pressed=\"false\"><span id=\"pinLayerLabel\">" + th("Luchtfoto") + "</span></button></div>")+
      '<p id="pinMapStatus" class="manual-pin-status" role="status">'+th('Kaart wordt geladen…')+'</p>'+
      '<div class="manual-pin-coords">'+
        '<label>'+th('Breedtegraad')+'<input id="pinLat" type="number" step="any" min="-90" max="90" inputmode="decimal" placeholder="'+th('bijv. {value}', { value:'51.59' })+'"></label>'+
        '<label>'+th('Lengtegraad')+'<input id="pinLon" type="number" step="any" min="-180" max="180" inputmode="decimal" placeholder="'+th('bijv. {value}', { value:'5.09' })+'"></label>'+
      '</div>'+
      '<p class="manual-pin-tip">'+th(tip)+'</p>'+
      '<footer class="manual-pin-actions"><button id="pinClear" type="button"'+(showClear?'':' hidden')+'>'+th('Verwijder pin')+'</button>'+
        '<button id="pinConfirm" type="button" disabled>'+th(confirmLabel)+'</button></footer></div>';
  document.body.appendChild(host);
  const inputLat=host.querySelector('#pinLat'),inputLon=host.querySelector('#pinLon');
  const editingCoordinates=()=>document.activeElement===inputLat||document.activeElement===inputLon;
  const confirm=host.querySelector('#pinConfirm'),status=host.querySelector('#pinMapStatus');
  function place(a,b,fromMap=false){
    const ok=valid(a,b);
    chosenLat=ok?a:null;chosenLon=ok?b:null;
    if(fromMap&&ok){inputLat.value=String(a.toFixed(6));inputLon.value=String(b.toFixed(6));}
    const precise=!map||accuracyM===null||accuracyM<=MAX_PIN_ACCURACY_M;
    confirm.disabled=!(ok&&precise);
  }
  // Kaart beweegt → pinpunt (kaartmidden) wordt de gekozen plek
  let suppress=false;
  function fromCenter(){
    if(!map||suppress||typed)return;
    const c=map.getCenter();
    const accuracy=pinAccuracyM(c.lat,map.getZoom());
    // Ook vóór het eerste input-event kan Leaflet een tekstselectie wissen door het veld te herschrijven.
    if(!editingCoordinates()){
      accuracyM=accuracy;
      place(c.lat,c.lng,true);
    }
    status.textContent=accuracy<=MAX_PIN_ACCURACY_M
      ? t('Pin op {accuracy}. Schuif tot hij precies goed staat.', { accuracy:accuracyLabel(accuracy) })
      : t('Zoom verder in om nauwkeurig te pinnen ({accuracy}).', { accuracy:accuracyLabel(accuracy) });
  }
  const initialValid=valid(chosenLat,chosenLon);
  if(initialValid){inputLat.value=String(chosenLat);inputLon.value=String(chosenLon);}
  place(chosenLat,chosenLon);
  const onInputs=()=>{
    const a=inputLat.value.trim()===''?NaN:Number(inputLat.value);
    const b=inputLon.value.trim()===''?NaN:Number(inputLon.value);
    typed=true;accuracyM=null;
    place(a,b);
    // Ingetypte coördinaten zijn leidend: kaart volgt zonder animatie en zonder de pin te overschrijven
    if(valid(a,b)&&map){
      suppress=true;
      try{map.setView([a,b],Math.max(map.getZoom(),16),{reset:true});}
      finally{suppress=false;}
    }
    status.textContent=t(valid(a,b)?'Pin gereed':'Vul geldige coördinaten in, of schuif de kaart onder de pin.');
  };
  inputLat.addEventListener('input',onInputs);inputLon.addEventListener('input',onInputs);
  const onKey=e=>{if(e.key==='Escape')close();};
  function close(){
    if(destroyed)return;
    destroyed=true;
    try{onClose();}catch(_){} // eigenaar ruimt zijn verwijzing op bij elke sluitroute
    document.removeEventListener('keydown',onKey);
    try{map?.remove();}catch(_){}
    map=null;host.remove();previousFocus?.focus?.();
  }
  document.addEventListener('keydown',onKey);
  host.querySelector('.manual-pin-backdrop').addEventListener('click',close);
  host.querySelector('#pinCancel').addEventListener('click',close);
  host.querySelector('#pinClear').addEventListener('click',()=>{
    inputLat.value='';inputLon.value='';onInputs();
    status.textContent=t('Pin verwijderd. Kies opnieuw op de kaart of vul coördinaten in.');
  });
  confirm.addEventListener('click',()=>{
    if(!valid(chosenLat,chosenLon))return;
    const coords={lat:chosenLat,lon:chosenLon,accuracyM:typed?null:accuracyM};
    close();onConfirm(coords);
  });
  (async()=>{
    try{
      await Promise.race([
        ensureLeaflet(),
        new Promise((_,reject)=>setTimeout(()=>reject(Error('Kaarttimeout')),6500)),
      ]);
      if(destroyed)return;
      const hasCenter=valid(chosenLat,chosenLon);
      const center=hasCenter?[chosenLat,chosenLon]:[51.85,5.25];
      map=window.L.map(host.querySelector('#pinLocationMap'),{center,zoom:hasCenter?17:8,maxZoom:21,zoomControl});
      const layerBtn=host.querySelector('#pinLayerBtn');
      const toggle=attachBaseLayers(map,window.L,current=>{
        layerBtn.setAttribute('aria-pressed',String(current==='luchtfoto'));
        host.querySelector('#pinLayerLabel').textContent=t(current==='luchtfoto'?LAYERS.kaart.label:LAYERS.luchtfoto.label);
      });
      layerBtn.addEventListener('click',()=>toggle());
      host.querySelector('#pinCenterPin').hidden=false;
      // Leaflet stuurt bij een formaatwijziging wel 'move', maar geen 'movestart'.
      // Alleen een nieuwe kaartbeweging mag handmatige of gewiste invoer vervangen.
      map.on('movestart',()=>{
        if(suppress)return;
        typed=false;
        if(editingCoordinates())document.activeElement.blur();
      });
      map.on('move',fromCenter);map.on('zoomend',fromCenter);
      if(typed){
        place(chosenLat,chosenLon);
      }else if(!hasCenter){accuracyM=pinAccuracyM(center[0],8);place(NaN,NaN);status.textContent=t('Zoom in en schuif de kaart tot de pin op de plek van de vogel staat.');}
      else fromCenter();
      setTimeout(()=>{if(!destroyed)map?.invalidateSize();},100);
    }catch(_){
      if(!destroyed)status.textContent=t('Kaart niet beschikbaar. Coördinaten handmatig invullen werkt ook offline.');
    }
  })();
  host.querySelector('#pinCancel').focus();
  return close;
}
