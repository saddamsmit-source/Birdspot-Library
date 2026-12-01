// Aviandra's Tripo meshes are in metres, with the bill facing +x and the feet at y = 0.
const structures = {
  sp082: {
    knee: .147,
    tarsus: 97.7 / 104.8,
    torso: 280.1 / 293.5,
    tail: 94.2 / 102.6,
    bill: { root: .126, lowerY: .453, centreY: .485, length: 78 / 82.8, depth: 11.8 / 12.8, width: 9.1 / 9.9 },
    head: { x: .07, y: .491, neck: .39, angle: -.070, reach: .007 },
  },
  // Two overlapping examples for the Koereiger. The wing measurements in
  // Blasco-Zumeta and Heinze support a slightly smaller-winged individual.
  sp245: {
    knee: .092, tarsus: .97, torso: 248 / 262, tail: .96,
    head: { x: .066, y: .361, neck: .258, angle: -.105, reach: .012 },
  },
};

const clamp = value => Math.min(1, Math.max(0, value));
function blend(start, end, value) {
  const t = clamp((value - start) / (end - start));
  return t * t * (3 - 2 * t);
}

export function egretPoint(species, sex, kleed, x, y, z) {
  const initialY = y;
  if (kleed === 'winter') {
    if (species === 'sp245') {
      const crown = blend(.367, .394, y) * (1 - blend(.090, .125, x));
      y -= .006 * crown;
      const chestEdge = .074 + .32 * (y - .22);
      x -= Math.max(0, x - chestEdge) * .28 * blend(.19, .23, y) * (1 - blend(.29, .33, y));
    } else {
      // Shorten the mantle and chest fringes while keeping folded flight feathers.
      const mantleEdge = -.151 + .84 * (y - .25);
      const mantle = blend(.205, .25, y) * (1 - blend(.36, .409, y));
      x += Math.max(0, mantleEdge - x) * .56 * mantle;
      const chestEdge = .046 + .70 * (y - .244);
      const chest = blend(.225, .25, y) * (1 - blend(.326, .37, y));
      x -= Math.max(0, x - chestEdge) * .45 * chest;
    }
  }
  if (sex !== 'female') return [x, y, z];
  if (species === 'sp245' && kleed === 'tripo') {
    // Both sexes develop these plumes. Shorten the illustrated female's
    // free breast and crown fringes without changing the underlying body.
    const breast = blend(.068, .092, x) * blend(.198, .224, y) * (1 - blend(.277, .319, y));
    x -= .007 * breast;
    y += .012 * breast;
    y -= .004 * blend(.367, .394, y) * (1 - blend(.083, .115, x));
  }
  const { knee, tarsus, torso, tail, bill, head } = structures[species];
  const aboveFeet = Math.max(0, Math.min(initialY, knee) - .017);
  y -= aboveFeet * (1 - tarsus);
  const torsoTop = species === 'sp082' ? .405 : .326;
  const bodyWeight = blend(.08, .163, initialY) * (1 - blend(torsoTop - .035, torsoTop + .021, initialY));
  z *= 1 - (1 - torso) * bodyWeight;
  const tailRoot = species === 'sp082' ? -.129 : -.098;
  if (x < tailRoot && initialY > .049) {
    x += (tailRoot - x) * (1 - tail) * (1 - blend(torsoTop - .053, torsoTop, initialY));
  }
  if (bill && initialY > bill.lowerY && x > bill.root) {
    const billWeight = blend(bill.root, bill.root + .025, x);
    x -= (x - bill.root) * (1 - bill.length);
    y -= (initialY - bill.centreY) * (1 - bill.depth) * billWeight;
    z *= 1 - (1 - bill.width) * billWeight;
  }
  // A small head tilt gives the example birds distinct, natural resting poses.
  const headWeight = blend(head.neck, head.y - .015, initialY);
  const pivotY = head.y - (knee - .017) * (1 - tarsus);
  const angle = head.angle * headWeight;
  const fromX = x - head.x;
  const fromY = y - pivotY;
  x = head.x + head.reach * headWeight + fromX * Math.cos(angle) - fromY * Math.sin(angle);
  y = pivotY + fromX * Math.sin(angle) + fromY * Math.cos(angle);
  return [x, y, z];
}

function longNapePlume(x, y) {
  // The two long nape streamers lie behind the S-shaped neck in this mesh.
  return y > .416 && y < .493 && x < .015 + (.485 - y) * .42;
}

export function sculptEgret(source, species, sex, kleed, albedo) {
  if (sex === 'male' && kleed === 'tripo') return source;
  const model = source.clone(true);
  model.traverse(mesh => {
    if (!mesh.isMesh) return;
    const geometry = mesh.geometry.clone();
    const positions = geometry.getAttribute('position');
    if (species === 'sp082' && kleed === 'winter') {
      const indices = geometry.getIndex().array;
      const kept = [];
      const isPlume = i => longNapePlume(positions.getX(i), positions.getY(i));
      for (let i = 0; i < indices.length; i += 3) {
        const a = indices[i], b = indices[i + 1], c = indices[i + 2];
        if (!isPlume(a) && !isPlume(b) && !isPlume(c)) kept.push(a, b, c);
      }
      geometry.setIndex(kept);
    }
    for (let i = 0; i < positions.count; i++) {
      positions.setXYZ(i, ...egretPoint(species, sex, kleed, positions.getX(i), positions.getY(i), positions.getZ(i)));
    }
    positions.needsUpdate = true;
    geometry.computeBoundingBox();
    geometry.computeBoundingSphere();
    mesh.geometry = geometry;
    mesh.userData.ownsEgretGeometry = true;
    if (albedo) replaceAlbedo(mesh, albedo);
  });
  return model;
}

export function replaceAlbedo(mesh, image) {
  const material = mesh.material.clone();
  material.map = material.map.clone();
  material.map.source = new material.map.source.constructor(image);
  material.map.needsUpdate = true;
  mesh.material = material;
  mesh.userData.ownsAlbedo = true;
}

export function disposePreparedModel(root) {
  root.traverse(mesh => {
    if (mesh.userData.ownsEgretGeometry) mesh.geometry.dispose();
    if (mesh.userData.ownsAlbedo) {
      mesh.material.map.dispose();
      mesh.material.dispose();
    }
  });
}
