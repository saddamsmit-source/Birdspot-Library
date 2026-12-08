/**
 * Birdspot Explorer · pure map classifications and filtering.
 *
 * Evidence fields are independent: sound ID is a suggested source, while
 * sighting.observationMethod records whether the bird was seen/heard.
 * Old sightings without observationMethod stay unknown (not silently "seen").
 * These helpers do not read/write storage or geocode location strings.
 */
import { SPECIES_NAMES_DE } from '../../i18n/speciesNames.js';
import { OBSERVATION_METHOD_COLORS as colors } from '../sightings/evidence.js';

// K3: vaste kleurafspraak van de eigenaar — gezien blauw, gehoord geel, beide oranje.
// Merlin Sound ID is een gehoorde waarneming: zelfde geel, eigen symbool.
export const MAP_STATUS=Object.freeze({
  seen:   Object.freeze({label:'Gezien',color:colors.seen,symbol:'◉'}),
  merlin: Object.freeze({label:'Merlin Sound ID',color:colors.heard,symbol:'♫'}),
  both:   Object.freeze({label:'Gezien én gehoord',color:colors.both,symbol:'◉♫'}),
  heard:  Object.freeze({label:'Alleen gehoord',color:colors.heard,symbol:'♪'}),
  unknown:Object.freeze({label:'Niet vastgelegd',color:'#88939B',symbol:'?'}),
});
export const MAP_ORDER=Object.freeze(['seen','merlin','both','heard','unknown']);

export function statusForSighting(s) {
  if(s?.observationMethod==='both') return 'both';
  if(s?.observationMethod==='seen') return 'seen';
  if(s?.observationMethod==='heard'){
    return s?.identificationSource==='merlin'?'merlin':'heard';
  }
  return 'unknown';
}
export function normalizedSearch(value) {
  return String(value??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'')
    .toLocaleLowerCase('nl').trim();
}
/** K5: zoekt op vogelnaam (NL, EN, DE, Latijn) én op naam van de plek of locatie. */
export function filteredSightings(sightings,{speciesSearch='',status='all'}={},speciesCatalog=[],placeNames=new Map()) {
  const search=normalizedSearch(speciesSearch);
  const catalog=new Map(speciesCatalog.map(x=>[x.id,x]));
  return (Array.isArray(sightings)?sightings:[]).filter(s=>{
    if(status!=='all'&&statusForSighting(s)!==status)return false;
    if(!search)return true;
    const item=catalog.get(s?.speciesId);
    return [s?.speciesName,item?.nameNL,item?.nameEN,item?.nameSci,SPECIES_NAMES_DE[item?.id],placeNames.get(s?.placeId),s?.locationName]
      .filter(x=>typeof x==='string').some(n=>normalizedSearch(n).includes(search));
  });
}
export function statusCounts(sightings) {
  const counts=Object.fromEntries(MAP_ORDER.map(k=>[k,0]));
  for(const item of sightings??[]) counts[statusForSighting(item)]++;
  return counts;
}
export function statusCountLabel(counts, translate = text => text, locale = 'nl'){
  return MAP_ORDER.filter(k=>counts[k]>0)
    .map(k=>counts[k]+' '+translate(MAP_STATUS[k].label).toLocaleLowerCase(locale)).join(', ');
}
/** Each share of the cluster ring is proportional to the number of observations. */
export function clusterGradient(counts) {
  const total=MAP_ORDER.reduce((sum,k)=>sum+(counts[k]||0),0);
  if(total===0)return '#88939B';
  let offset=0;
  const stops=[];
  for(const k of MAP_ORDER){
    if(!counts[k])continue;
    const from=offset/total*100;
    offset+=counts[k];
    const to=offset/total*100;
    stops.push(MAP_STATUS[k].color+' '+from.toFixed(4)+'% '+to.toFixed(4)+'%');
  }
  return 'conic-gradient('+stops.join(', ')+')';
}

/**
 * K4: één kleur voor een plek met meerdere waarnemingen.
 * Gezien én gehoord op dezelfde plek (of een 'beide') = oranje; alleen gezien = blauw;
 * alleen gehoord = geel (Merlin-icoon als alles Merlin is); alleen onbekend = grijs.
 */
export function placeStatus(records) {
  const keys = new Set((records || []).map(statusForSighting));
  keys.delete('unknown');
  if (!keys.size) return 'unknown';
  const seen = keys.has('seen') || keys.has('both');
  const heard = keys.has('heard') || keys.has('merlin') || keys.has('both');
  if (seen && heard) return 'both';
  if (seen) return 'seen';
  return keys.size === 1 && keys.has('merlin') ? 'merlin' : 'heard';
}
