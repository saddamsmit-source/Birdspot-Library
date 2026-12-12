import { SCHEMA_VERSION, STORAGE_KEY, migrateSighting } from '../../data/sightings.js';

// This fixture runs only from the explicit link to the isolated UX08 review.
export function isInsightsExample(url) {
  const isolated = /^birdspot-f2-24-private-preview-[a-z0-9]+-smittoe\.vercel\.app$/.test(url.hostname)
    || url.hostname === '127.0.0.1' || url.hostname === 'localhost';
  return isolated && url.searchParams.get('proef') === 'inzichten-indigo';
}

export function seedInsightsExample() {
  if (localStorage.getItem(STORAGE_KEY) !== null) return;
  const birds = [
    ['sp050','Roodborst'],['sp029','Koolmees'],['sp045','Merel'],['sp030','Pimpelmees'],
    ['sp002','Houtduif'],['sp075','IJsvogel'],['sp016','Grote Bonte Specht'],['sp154','Watersnip'],
  ];
  const methods = ['seen','seen','both','seen','heard','both','seen','heard'];
  const habitats = ['bos','water','bos','wei','stad','kust','water','anders'];
  const volume = [8,12,16,24,29,25,24,28,40,32,22,12];
  const sightings = [];
  function record(bird, year, month, day, i, originalHistory = false) {
    const [speciesId,speciesName]=bird;
    const date=`${year}-${String(month).padStart(2,'0')}-${String(day).padStart(2,'0')}`;
    const fields = {
      id:`indigo-demo-${sightings.length+1}`,speciesId,speciesName,date,time:'09:15',
      observationMethod:originalHistory&&i===0?null:methods[(i+month)%methods.length],
      identificationSource:'self',locationName:`Proefplek ${i%9+1}`,habitat:habitats[(i+day)%habitats.length],
      notes:i%4===0?'Synthetische waarneming voor de ontwerpbeoordeling.':'',
      createdAt:date+'T09:15:00Z',updatedAt:date+'T09:15:00Z',
      ...(i%5===0?{lat:51.9+i%9/100,lon:4.48+i%7/100}:{}),
      ...(i%13===0&&!originalHistory?{identificationSource:'birdnet',birdnetVerification:'checked'}:{}),
    };
    sightings.push(migrateSighting(fields));
  }
  for(let i=0;i<30;i++) record(birds[i%5],2025,1+i%12,1+i%22,i,true);
  for(let month=1;month<=12;month++) for(let i=0;i<volume[month-1];i++) {
    const choice=[0,1,0,2,1,3,2,0,4,3][(i+month)%10];
    record(birds[choice],2026,month,1+(i*3+month)%28,i);
  }
  record(birds[5],2026,9,12,11);
  record(birds[6],2026,10,8,7);
  record(birds[7],2026,11,16,3);
  localStorage.setItem(STORAGE_KEY,JSON.stringify({schemaVersion:SCHEMA_VERSION,sightings}));
}
