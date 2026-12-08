import { mkdir, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { SPECIES } from '../../src/data/species.js';
import { guideOverviewPhotos } from '../../src/features/species/detailSections.js';
import { guideThumbnailPack } from '../../src/features/species/guidePhotoThumbnails.js';

const require = createRequire(import.meta.url);
const sharp = require('sharp');
const root = new URL('../../',import.meta.url);
const output = new URL('assets/species/mini/',root);
const photos = SPECIES.flatMap(bird => guideOverviewPhotos(bird))
  .filter(photo => !photo.thumb && !photo.thumbnail && guideThumbnailPack(photo.image) !== null);
const packCount = Math.max(30,1+Math.max(...photos.map(photo => guideThumbnailPack(photo.image))));
const packs = Array.from({length:packCount},() => ({}));

await mkdir(output,{recursive:true});
for (const {image,preview} of photos) {
  const file = new URL((preview || image).replace(/^\//,''),root);
  const thumb = await sharp(fileURLToPath(file)).resize(144,112,{fit:'inside',withoutEnlargement:true})
    .webp({quality:66,effort:5}).toBuffer();
  packs[guideThumbnailPack(image)][image] = thumb.toString('base64');
}
await Promise.all(packs.map((pack,i) => writeFile(new URL(`${i}.json`,output),`${JSON.stringify(pack)}\n`)));
console.log(`${photos.length} gidsminiaturen verdeeld over ${packs.length} bestanden`);
