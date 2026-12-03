import * as THREE from 'three';
import { createNameplateTexture, createPolishBaseTextures } from './textures';

export const GLOBE_CENTER_Y = 1.2;
export const GLOBE_RADIUS = 3.2;
export const COLLAR_Y = -0.45;
export const BASE_BOTTOM_Y = -2.62;

export interface SnowGlobeBase {
  group: THREE.Group;
  windUpKey: THREE.Group;
}

/**
 * Builds the vintage all-gold & burnished bronze-gold snow globe pedestal
 * incrusted with Polish Christmas motifs, the engraved "ŁOMŻA" plaque,
 * and a rotating wind-up music box key.
 */
export function createSnowGlobeBase(): SnowGlobeBase {
  const group = new THREE.Group();

  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xd9b057,
    roughness: 0.28,
    metalness: 0.88,
  });

  const burnishedGoldMat = new THREE.MeshStandardMaterial({
    color: 0xa67b30,
    roughness: 0.38,
    metalness: 0.85,
  });

  const darkGoldMat = new THREE.MeshStandardMaterial({
    color: 0x76541e,
    roughness: 0.44,
    metalness: 0.82,
  });

  // 1. Turned antique gold pedestal profile (slender, taller heirloom silhouette)
  const upperLathePts = [
    new THREE.Vector2(2.74, -0.46),
    new THREE.Vector2(2.86, -0.58),
    new THREE.Vector2(2.94, -0.68),
    new THREE.Vector2(2.87, -0.78),
    new THREE.Vector2(2.82, -0.78),
  ];
  const upperShoulder = new THREE.Mesh(
    new THREE.LatheGeometry(upperLathePts, 64),
    burnishedGoldMat,
  );
  upperShoulder.castShadow = true;
  upperShoulder.receiveShadow = true;
  group.add(upperShoulder);

  const lowerLathePts = [
    new THREE.Vector2(2.95, -2.05),
    new THREE.Vector2(3.04, -2.14),
    new THREE.Vector2(3.16, -2.32),
    new THREE.Vector2(3.26, -2.48),
    new THREE.Vector2(3.22, -2.62),
    new THREE.Vector2(0.0, -2.62),
  ];
  const lowerFoot = new THREE.Mesh(
    new THREE.LatheGeometry(lowerLathePts, 64),
    burnishedGoldMat,
  );
  lowerFoot.castShadow = true;
  lowerFoot.receiveShadow = true;
  group.add(lowerFoot);

  // 2. Decorative gold collar, stepped moldings & beading
  const collarRing = new THREE.Mesh(
    new THREE.TorusGeometry(2.76, 0.085, 20, 72),
    goldMat,
  );
  collarRing.rotation.x = Math.PI / 2;
  collarRing.position.y = -0.48;
  collarRing.castShadow = true;
  group.add(collarRing);

  const upperTrimRing = new THREE.Mesh(
    new THREE.TorusGeometry(2.91, 0.055, 16, 72),
    goldMat,
  );
  upperTrimRing.rotation.x = Math.PI / 2;
  upperTrimRing.position.y = -0.78;
  group.add(upperTrimRing);

  const lowerTrimRing = new THREE.Mesh(
    new THREE.TorusGeometry(3.01, 0.06, 16, 72),
    goldMat,
  );
  lowerTrimRing.rotation.x = Math.PI / 2;
  lowerTrimRing.position.y = -2.06;
  group.add(lowerTrimRing);

  const footTrimRing = new THREE.Mesh(
    new THREE.TorusGeometry(3.2, 0.045, 14, 72),
    darkGoldMat,
  );
  footTrimRing.rotation.x = Math.PI / 2;
  footTrimRing.position.y = -2.42;
  group.add(footTrimRing);

  // Fine gold pearl beading around upper & lower moldings
  const beadGeo = new THREE.SphereGeometry(0.036, 10, 10);
  const beadCount = 40;
  for (let i = 0; i < beadCount; i++) {
    const a = (i / beadCount) * Math.PI * 2;
    const upperBead = new THREE.Mesh(beadGeo, goldMat);
    upperBead.position.set(Math.sin(a) * 2.94, -0.7, Math.cos(a) * 2.94);
    group.add(upperBead);

    const lowerBead = new THREE.Mesh(beadGeo, goldMat);
    lowerBead.position.set(Math.sin(a) * 3.16, -2.28, Math.cos(a) * 3.16);
    group.add(lowerBead);
  }

  // 3. Incrusted antique gold frieze band with Polish Christmas motifs
  const {
    map: polishMap,
    bumpMap: polishBump,
    roughnessMap: polishRough,
  } = createPolishBaseTextures();
  const bandMat = new THREE.MeshStandardMaterial({
    map: polishMap,
    bumpMap: polishBump,
    bumpScale: 0.045,
    roughnessMap: polishRough,
    roughness: 0.85,
    metalness: 0.88,
  });
  const bandGeo = new THREE.CylinderGeometry(2.86, 2.98, 1.27, 72, 1, true);
  const bandMesh = new THREE.Mesh(bandGeo, bandMat);
  bandMesh.position.y = -1.415;
  bandMesh.rotation.y = -Math.PI / 6;
  bandMesh.castShadow = true;
  bandMesh.receiveShadow = true;
  group.add(bandMesh);

  // 4. Curved antique gold nameplate reading "ŁOMŻA" on the front (+Z)
  const { map: plaqueMap, bumpMap: plaqueBump } = createNameplateTexture();
  const plaqueGroup = new THREE.Group();

  const arcSpan = 0.72;
  const plaqueHeight = 0.84;
  const plaqueGeo = new THREE.CylinderGeometry(
    2.92,
    3.01,
    plaqueHeight,
    32,
    1,
    true,
    -arcSpan / 2,
    arcSpan,
  );

  const plaqueMat = new THREE.MeshStandardMaterial({
    map: plaqueMap,
    bumpMap: plaqueBump,
    bumpScale: 0.03,
    roughness: 0.28,
    metalness: 0.88,
  });
  const plaqueFace = new THREE.Mesh(plaqueGeo, plaqueMat);
  plaqueFace.position.y = -1.415;
  plaqueGroup.add(plaqueFace);

  // Backing bevel plate behind the plaque for solid edges
  const backingGeo = new THREE.CylinderGeometry(
    2.89,
    2.98,
    plaqueHeight + 0.06,
    32,
    1,
    false,
    -arcSpan / 2 - 0.025,
    arcSpan + 0.05,
  );
  const backingMesh = new THREE.Mesh(backingGeo, darkGoldMat);
  backingMesh.position.y = -1.415;
  plaqueGroup.add(backingMesh);

  group.add(plaqueGroup);

  // 5. Rotating gold wind-up music box key on the right-rear side
  const windUpKey = new THREE.Group();
  const shaft = new THREE.Mesh(
    new THREE.CylinderGeometry(0.06, 0.06, 0.55, 16),
    goldMat,
  );
  shaft.rotation.z = Math.PI / 2;
  shaft.position.x = 0.25;
  windUpKey.add(shaft);

  const handleGroup = new THREE.Group();
  handleGroup.position.x = 0.52;
  const bowGeo = new THREE.TorusGeometry(0.16, 0.035, 12, 24);
  const topBow = new THREE.Mesh(bowGeo, goldMat);
  topBow.position.y = 0.14;
  topBow.rotation.y = Math.PI / 2;
  handleGroup.add(topBow);

  const bottomBow = new THREE.Mesh(bowGeo, goldMat);
  bottomBow.position.y = -0.14;
  bottomBow.rotation.y = Math.PI / 2;
  handleGroup.add(bottomBow);

  const centerHub = new THREE.Mesh(
    new THREE.CylinderGeometry(0.075, 0.075, 0.14, 16),
    goldMat,
  );
  centerHub.rotation.z = Math.PI / 2;
  handleGroup.add(centerHub);

  windUpKey.add(handleGroup);
  windUpKey.position.set(2.55, -1.42, -1.45);
  windUpKey.rotation.y = 0.52;
  group.add(windUpKey);

  return { group, windUpKey };
}
