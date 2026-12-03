import * as THREE from 'three';
import { COLLAR_Y } from './base';
import { createBrickTexture, createClockFaceTexture } from './textures';

export interface LomzaDiorama {
  group: THREE.Group;
  setLightsLevel: (level: number, elapsed: number) => void;
}

const VALLEY_Y = COLLAR_Y + 0.08; // -0.37 (Narew river valley level)
const TOWN_Y = VALLEY_Y + 0.22; // -0.15 (Upper Łomża escarpment level)

/**
 * Builds the snow-covered miniature diorama of Łomża:
 * - Two-tier topography: Narew River valley + bridge + marina pier below the snowy escarpment
 * - Cathedral of St. Michael the Archangel + Belfry
 * - Old Town Hall (Ratusz) with clock tower & dome
 * - Stary Rynek pastel townhouses with arcades (podcienia) & Christmas market stalls
 * - Ławeczka Hanki Bielickiej (bronze statue of Hanka Bielicka in her signature hat)
 * - Hala Kultury & Pałac Biskupi
 * - Central Christmas tree, stone fountain, streetlamps & winter pines
 */
export function createLomzaDiorama(): LomzaDiorama {
  const group = new THREE.Group();
  const twinkleMeshes: THREE.Mesh[] = [];

  const { map: brickMap, bumpMap: brickBump } = createBrickTexture();
  const clockTex = createClockFaceTexture();

  // Shared materials
  const snowMat = new THREE.MeshStandardMaterial({
    color: 0xf4f7fc,
    roughness: 0.85,
    metalness: 0.02,
  });

  const brickMat = new THREE.MeshStandardMaterial({
    map: brickMap,
    bumpMap: brickBump,
    bumpScale: 0.02,
    roughness: 0.82,
    metalness: 0.04,
  });

  const darkRoofMat = new THREE.MeshStandardMaterial({
    color: 0x3b2a26,
    roughness: 0.72,
    metalness: 0.1,
  });

  const copperMat = new THREE.MeshStandardMaterial({
    color: 0x3a6456,
    roughness: 0.45,
    metalness: 0.55,
  });

  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xe6be63,
    roughness: 0.25,
    metalness: 0.9,
  });

  const stoneMat = new THREE.MeshStandardMaterial({
    color: 0xb7b2a6,
    roughness: 0.85,
  });

  const unlitGlassColor = new THREE.Color(0x28303d);
  const litWindowColor = new THREE.Color(0xffd78a);
  const unlitStainedColor = new THREE.Color(0x2d2633);
  const litStainedColor = new THREE.Color(0xffc872);

  const warmWindowMat = new THREE.MeshStandardMaterial({
    color: unlitGlassColor.clone(),
    emissive: 0xffa838,
    emissiveIntensity: 0,
    roughness: 0.3,
  });

  const stainedGlassMat = new THREE.MeshStandardMaterial({
    color: unlitStainedColor.clone(),
    emissive: 0xf5922f,
    emissiveIntensity: 0,
    roughness: 0.25,
  });

  const whiteTrimMat = new THREE.MeshStandardMaterial({
    color: 0xf0eadb,
    roughness: 0.7,
  });

  const bronzeMat = new THREE.MeshStandardMaterial({
    color: 0x6b4e31,
    roughness: 0.34,
    metalness: 0.78,
  });

  const woodMat = new THREE.MeshStandardMaterial({
    color: 0x5d3921,
    roughness: 0.82,
  });

  const addWindow = (
    parent: THREE.Object3D,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    ry = 0,
    mat: THREE.Material = warmWindowMat,
  ) => {
    const win = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
    win.position.set(x, y, z);
    win.rotation.y = ry;
    parent.add(win);
  };

  const addGableRoof = (
    parent: THREE.Object3D,
    width: number,
    depth: number,
    height: number,
    yBase: number,
    roofMat: THREE.Material,
  ) => {
    const shape = new THREE.Shape();
    shape.moveTo(-width / 2, 0);
    shape.lineTo(width / 2, 0);
    shape.lineTo(0, height);
    shape.closePath();

    const extrude = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false });
    extrude.translate(0, 0, -depth / 2);

    const roof = new THREE.Mesh(extrude, roofMat);
    roof.position.y = yBase;
    roof.castShadow = true;
    roof.receiveShadow = true;
    parent.add(roof);

    const snowShape = new THREE.Shape();
    const sw = width / 2 + 0.03;
    snowShape.moveTo(-sw, -0.01);
    snowShape.lineTo(0, height + 0.035);
    snowShape.lineTo(sw, -0.01);
    snowShape.lineTo(sw - 0.04, -0.04);
    snowShape.lineTo(0, height - 0.02);
    snowShape.lineTo(-sw + 0.04, -0.04);
    snowShape.closePath();

    const snowGeo = new THREE.ExtrudeGeometry(snowShape, {
      depth: depth + 0.04,
      bevelEnabled: false,
    });
    snowGeo.translate(0, 0, -(depth + 0.04) / 2);
    const snowCap = new THREE.Mesh(snowGeo, snowMat);
    snowCap.position.y = yBase + 0.025;
    snowCap.receiveShadow = true;
    parent.add(snowCap);
  };

  // =========================================================
  // 1. Narew River Valley + Snowy Escarpment (Skarpa)
  // =========================================================
  const valleyBase = new THREE.Mesh(
    new THREE.CylinderGeometry(2.68, 2.62, 0.2, 64),
    snowMat,
  );
  valleyBase.position.y = VALLEY_Y - 0.09;
  valleyBase.receiveShadow = true;
  group.add(valleyBase);

  // Winding Narew River across the foreground valley (wide, shimmering winter water/ice)
  const riverBedMat = new THREE.MeshStandardMaterial({
    color: 0x22496e,
    roughness: 0.14,
    metalness: 0.45,
    emissive: 0x0f2c4a,
    emissiveIntensity: 0.55,
  });
  const riverShape = new THREE.Shape();
  riverShape.moveTo(-2.15, 0.98);
  riverShape.bezierCurveTo(-1.25, 1.38, -0.25, 1.24, 0.55, 1.45);
  riverShape.bezierCurveTo(1.3, 1.65, 1.82, 1.28, 2.18, 0.9);
  riverShape.bezierCurveTo(1.85, 1.65, 1.15, 2.22, 0.25, 2.48);
  riverShape.bezierCurveTo(-0.75, 2.38, -1.62, 1.85, -2.15, 0.98);

  const riverGeo = new THREE.ShapeGeometry(riverShape, 40);
  riverGeo.rotateX(Math.PI / 2);
  const river = new THREE.Mesh(riverGeo, riverBedMat);
  river.position.y = VALLEY_Y + 0.025;
  river.receiveShadow = true;
  group.add(river);

  // Subtle frozen ice sheen strip along river center
  const iceHighlight = new THREE.Mesh(
    new THREE.RingGeometry(1.52, 1.76, 48, 1, 0.38, Math.PI - 0.76),
    new THREE.MeshStandardMaterial({
      color: 0x9bd0f5,
      transparent: true,
      opacity: 0.35,
      roughness: 0.08,
      metalness: 0.5,
      side: THREE.DoubleSide,
    }),
  );
  iceHighlight.rotation.x = Math.PI / 2;
  iceHighlight.position.y = VALLEY_Y + 0.03;
  group.add(iceHighlight);

  // Upper Łomża Town Escarpment (carved terrace overlooking the Narew)
  const townShape = new THREE.Shape();
  townShape.moveTo(-2.32, 0.92);
  townShape.bezierCurveTo(-1.3, 1.22, -0.3, 1.08, 0.55, 1.28);
  townShape.bezierCurveTo(1.25, 1.42, 1.85, 1.12, 2.34, 0.76);
  // Arc around the back (negative Y in shape -> negative Z after rotateX)
  for (let i = 0; i <= 36; i++) {
    const a = 0.31 - (i / 36) * (Math.PI + 0.68);
    townShape.lineTo(Math.cos(a) * 2.56, Math.sin(a) * 2.56);
  }
  townShape.closePath();

  const townGeo = new THREE.ExtrudeGeometry(townShape, {
    depth: 0.22,
    bevelEnabled: true,
    bevelThickness: 0.04,
    bevelSize: 0.08,
    bevelSegments: 3,
  });
  townGeo.rotateX(Math.PI / 2);
  const townPlateau = new THREE.Mesh(townGeo, snowMat);
  townPlateau.position.y = TOWN_Y;
  townPlateau.receiveShadow = true;
  townPlateau.castShadow = true;
  group.add(townPlateau);

  // Stary Rynek cobblestone plaza pad
  const plazaMat = new THREE.MeshStandardMaterial({ color: 0xd0d7e3, roughness: 0.88 });
  const plaza = new THREE.Mesh(new THREE.BoxGeometry(1.88, 0.03, 1.56), plazaMat);
  plaza.position.set(0.22, TOWN_Y + 0.035, 0.14);
  plaza.receiveShadow = true;
  group.add(plaza);

  // =========================================================
  // 2. Narew Bridge (Most na Narwi), Bulwary Pier & River Boat
  // =========================================================
  const buildRiverFeatures = () => {
    // Classic arched bridge spanning the Narew at front-right
    const bridge = new THREE.Group();
    const deck = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.05, 0.24), stoneMat);
    deck.position.y = 0.16;
    deck.castShadow = true;
    bridge.add(deck);

    const deckSnow = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.025, 0.2), snowMat);
    deckSnow.position.y = 0.195;
    bridge.add(deckSnow);

    // Bridge stone piers in the water
    for (const px of [-0.36, 0.36]) {
      const pier = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.22, 0.28), stoneMat);
      pier.position.set(px, 0.06, 0);
      bridge.add(pier);
    }

    // Steel arch ribs
    for (const az of [-0.1, 0.1]) {
      const arch = new THREE.Mesh(
        new THREE.TorusGeometry(0.36, 0.02, 8, 24, Math.PI),
        new THREE.MeshStandardMaterial({ color: 0x3b4956, metalness: 0.7, roughness: 0.35 }),
      );
      arch.position.set(0, 0.16, az);
      bridge.add(arch);
    }

    // Bridge lanterns
    for (const lx of [-0.48, 0, 0.48]) {
      const bulb = new THREE.Mesh(
        new THREE.SphereGeometry(0.022, 8, 8),
        warmWindowMat,
      );
      bulb.position.set(lx, 0.24, 0.11);
      bridge.add(bulb);
    }

    bridge.position.set(-0.98, VALLEY_Y, 1.52);
    bridge.rotation.y = 0.56;
    group.add(bridge);

    // Port Łomża wooden pier & moored traditional pychówka boat
    const pier = new THREE.Group();
    const jetty = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.03, 0.48), woodMat);
    jetty.position.set(0, 0.08, 0.18);
    pier.add(jetty);
    for (const pz of [0.05, 0.22, 0.38]) {
      for (const px of [-0.07, 0.07]) {
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.14, 6), woodMat);
        post.position.set(px, 0.05, pz);
        pier.add(post);
      }
    }
    // Traditional wooden river boat
    const boat = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.05, 0.32), woodMat);
    boat.scale.set(1, 0.8, 1);
    boat.position.set(0.18, 0.04, 0.32);
    boat.rotation.y = 0.35;
    pier.add(boat);

    pier.position.set(0.55, VALLEY_Y, 1.32);
    pier.rotation.y = -0.22;
    group.add(pier);
  };
  buildRiverFeatures();

  // =========================================================
  // 3. Ławeczka Hanki Bielickiej (Hanka Bielicka's Bronze Bench)
  // =========================================================
  const buildHankaBielickaBench = () => {
    const spot = new THREE.Group();

    // Stone pedestal base pad on Stary Rynek
    const pad = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.025, 0.3), stoneMat);
    pad.position.y = 0.012;
    spot.add(pad);

    // Park bench in patinated bronze
    const bench = new THREE.Group();
    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.024, 0.14), bronzeMat);
    seat.position.set(0, 0.11, 0);
    seat.castShadow = true;
    bench.add(seat);

    const backrest = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.12, 0.022), bronzeMat);
    backrest.position.set(0, 0.19, -0.062);
    backrest.rotation.x = -0.14;
    backrest.castShadow = true;
    bench.add(backrest);

    // Snow dusting along top of backrest
    const backSnow = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.018, 0.026), snowMat);
    backSnow.position.set(0, 0.255, -0.072);
    bench.add(backSnow);

    // Bench legs & curved armrests
    for (const bx of [-0.18, 0.18]) {
      const legF = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.11, 0.024), bronzeMat);
      legF.position.set(bx, 0.055, 0.05);
      bench.add(legF);
      const legB = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.18, 0.024), bronzeMat);
      legB.position.set(bx, 0.09, -0.055);
      bench.add(legB);
      const arm = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.02, 0.14), bronzeMat);
      arm.position.set(bx, 0.16, 0);
      bench.add(arm);
    }

    // Hanka Bielicka seated on the left half of the bench
    const hanka = new THREE.Group();
    hanka.position.set(-0.08, 0.11, 0.01);

    // Flowing winter coat / skirt seated
    const skirt = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.08, 0.12, 12), bronzeMat);
    skirt.position.set(0, 0.02, 0.03);
    skirt.rotation.x = -0.55;
    hanka.add(skirt);

    // Boots / lower legs
    for (const lx of [-0.022, 0.022]) {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.014, 0.09, 8), bronzeMat);
      leg.position.set(lx, -0.045, 0.065);
      leg.rotation.x = -0.15;
      hanka.add(leg);
    }

    // Torso in tailored coat
    const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.046, 0.06, 0.14, 12), bronzeMat);
    torso.position.set(0, 0.09, -0.01);
    torso.castShadow = true;
    hanka.add(torso);

    // Coat collar / scarf
    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.04, 0.016, 8, 16), bronzeMat);
    collar.rotation.x = Math.PI / 2;
    collar.position.set(0, 0.16, -0.005);
    hanka.add(collar);

    // Arms resting gracefully
    for (const dir of [-1, 1]) {
      const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.013, 0.1, 8), bronzeMat);
      arm.position.set(dir * 0.052, 0.095, 0.018);
      arm.rotation.z = dir * 0.25;
      arm.rotation.x = -0.45;
      hanka.add(arm);
    }

    // Head
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.038, 14, 14), bronzeMat);
    head.position.set(0, 0.2, 0.005);
    hanka.add(head);

    // Iconic wide-brimmed elegant hat (kapelusz Hanki Bielickiej!)
    const hatGroup = new THREE.Group();
    const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.098, 0.105, 0.014, 24), bronzeMat);
    hatGroup.add(brim);
    const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.048, 0.042, 16), bronzeMat);
    crown.position.y = 0.025;
    hatGroup.add(crown);
    // Tiny snow rim on hat
    const hatSnow = new THREE.Mesh(new THREE.CylinderGeometry(0.092, 0.096, 0.008, 20), snowMat);
    hatSnow.position.y = 0.01;
    hatGroup.add(hatSnow);

    hatGroup.position.set(0, 0.228, 0.005);
    hatGroup.rotation.z = -0.18;
    hatGroup.rotation.x = -0.1;
    hanka.add(hatGroup);

    bench.add(hanka);
    spot.add(bench);

    spot.position.set(0.58, TOWN_Y + 0.045, 0.62);
    spot.rotation.y = -0.35;
    group.add(spot);
  };
  buildHankaBielickaBench();

  // =========================================================
  // 4. Katedra św. Michała Archanioła + Belfry
  // =========================================================
  const buildCathedral = () => {
    const cat = new THREE.Group();

    const nave = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.74, 1.24), brickMat);
    nave.position.set(0, 0.37, 0);
    nave.castShadow = true;
    nave.receiveShadow = true;
    cat.add(nave);

    for (const dir of [-1, 1]) {
      const aisle = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.46, 1.04), brickMat);
      aisle.position.set(dir * 0.42, 0.23, -0.02);
      aisle.castShadow = true;
      cat.add(aisle);

      const aisleRoof = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.06, 1.06), snowMat);
      aisleRoof.position.set(dir * 0.42, 0.48, -0.02);
      aisleRoof.rotation.z = -dir * 0.28;
      cat.add(aisleRoof);

      for (let bz = -0.4; bz <= 0.42; bz += 0.27) {
        const buttress = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.44, 0.08), brickMat);
        buttress.position.set(dir * 0.54, 0.22, bz);
        cat.add(buttress);

        addWindow(
          cat,
          dir * 0.535,
          0.27,
          bz + 0.12,
          0.075,
          0.23,
          dir > 0 ? Math.PI / 2 : -Math.PI / 2,
          stainedGlassMat,
        );
      }
    }

    const apse = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.29, 0.64, 6), brickMat);
    apse.position.set(0, 0.32, -0.68);
    cat.add(apse);
    const apseRoof = new THREE.Mesh(new THREE.ConeGeometry(0.31, 0.36, 6), snowMat);
    apseRoof.position.set(0, 0.82, -0.68);
    cat.add(apseRoof);

    addGableRoof(cat, 0.68, 1.26, 0.48, 0.74, darkRoofMat);

    // Ornate Baroque stepped western gable (szczyt parawanowy)
    const gableBase = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.38, 0.07), brickMat);
    gableBase.position.set(0, 0.92, 0.62);
    cat.add(gableBase);

    const gableTop = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.26, 0.07), brickMat);
    gableTop.position.set(0, 1.2, 0.62);
    cat.add(gableTop);

    for (const px of [-0.22, -0.08, 0.08, 0.22]) {
      const pilaster = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.34, 0.085), whiteTrimMat);
      pilaster.position.set(px, 0.92, 0.62);
      cat.add(pilaster);
    }
    const gableCap = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.2, 4), whiteTrimMat);
    gableCap.rotation.y = Math.PI / 4;
    gableCap.position.set(0, 1.42, 0.62);
    cat.add(gableCap);

    addWindow(cat, 0, 0.45, 0.625, 0.14, 0.32, 0, stainedGlassMat);
    const portal = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.22, 0.05), darkRoofMat);
    portal.position.set(0, 0.11, 0.62);
    cat.add(portal);

    const turret = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.055, 0.25, 8), copperMat);
    turret.position.set(0, 1.24, -0.15);
    cat.add(turret);
    const turretSpire = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.24, 8), copperMat);
    turretSpire.position.set(0, 1.48, -0.15);
    cat.add(turretSpire);

    const crossV = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.14, 0.02), goldMat);
    crossV.position.set(0, 1.58, 0.62);
    cat.add(crossV);
    const crossH = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.02, 0.02), goldMat);
    crossH.position.set(0, 1.6, 0.62);
    cat.add(crossH);

    // Belfry (Dzwonnica)
    const belfry = new THREE.Group();
    const belfryBody = new THREE.Mesh(new THREE.BoxGeometry(0.42, 1.24, 0.42), brickMat);
    belfryBody.position.y = 0.62;
    belfryBody.castShadow = true;
    belfry.add(belfryBody);

    const belfryCornice = new THREE.Mesh(new THREE.BoxGeometry(0.47, 0.06, 0.47), whiteTrimMat);
    belfryCornice.position.y = 1.26;
    belfry.add(belfryCornice);

    for (const [fx, fz, ry] of [
      [0, 0.215, 0],
      [0, -0.215, Math.PI],
      [0.215, 0, Math.PI / 2],
      [-0.215, 0, -Math.PI / 2],
    ] as const) {
      addWindow(belfry, fx, 1.0, fz, 0.12, 0.24, ry, stainedGlassMat);
      addWindow(belfry, fx, 0.58, fz, 0.1, 0.18, ry, stainedGlassMat);
    }

    const belfrySpire = new THREE.Mesh(new THREE.ConeGeometry(0.31, 0.68, 4), copperMat);
    belfrySpire.rotation.y = Math.PI / 4;
    belfrySpire.position.y = 1.63;
    belfry.add(belfrySpire);

    const belfrySnow = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.4, 4), snowMat);
    belfrySnow.rotation.y = Math.PI / 4;
    belfrySnow.position.y = 1.51;
    belfry.add(belfrySnow);

    const bCrossV = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.16, 0.022), goldMat);
    bCrossV.position.y = 2.04;
    belfry.add(bCrossV);
    const bCrossH = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.022, 0.022), goldMat);
    bCrossH.position.y = 2.06;
    belfry.add(bCrossH);

    belfry.position.set(-0.62, 0, 0.36);
    cat.add(belfry);

    cat.position.set(-0.92, TOWN_Y + 0.03, -0.36);
    cat.rotation.y = 0.28;
    group.add(cat);
  };
  buildCathedral();

  // =========================================================
  // 5. Ratusz w Łomży (Classicist Old Town Hall)
  // =========================================================
  const buildRatusz = () => {
    const ratusz = new THREE.Group();
    const plasterMat = new THREE.MeshStandardMaterial({ color: 0xe8dcc2, roughness: 0.72 });

    const body = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.56, 0.58), plasterMat);
    body.position.y = 0.28;
    body.castShadow = true;
    body.receiveShadow = true;
    ratusz.add(body);

    const ryzalit = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.6, 0.66), plasterMat);
    ryzalit.position.y = 0.3;
    ryzalit.castShadow = true;
    ratusz.add(ryzalit);

    const cornice = new THREE.Mesh(new THREE.BoxGeometry(1.24, 0.05, 0.64), whiteTrimMat);
    cornice.position.y = 0.57;
    ratusz.add(cornice);

    for (const px of [-0.46, -0.28, -0.14, 0.14, 0.28, 0.46]) {
      const pil = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.54, 0.61), whiteTrimMat);
      pil.position.set(px, 0.28, 0);
      ratusz.add(pil);
    }

    const pedShape = new THREE.Shape();
    pedShape.moveTo(-0.24, 0);
    pedShape.lineTo(0.24, 0);
    pedShape.lineTo(0, 0.16);
    pedShape.closePath();
    const pedGeo = new THREE.ExtrudeGeometry(pedShape, { depth: 0.68, bevelEnabled: false });
    pedGeo.translate(0, 0, -0.34);
    const pediment = new THREE.Mesh(pedGeo, whiteTrimMat);
    pediment.position.y = 0.59;
    ratusz.add(pediment);

    const roof = new THREE.Mesh(new THREE.ConeGeometry(0.78, 0.34, 4), darkRoofMat);
    roof.rotation.y = Math.PI / 4;
    roof.scale.set(1.15, 1, 0.6);
    roof.position.y = 0.74;
    ratusz.add(roof);

    const roofSnow = new THREE.Mesh(new THREE.ConeGeometry(0.76, 0.32, 4), snowMat);
    roofSnow.rotation.y = Math.PI / 4;
    roofSnow.scale.set(1.15, 1, 0.6);
    roofSnow.position.y = 0.765;
    ratusz.add(roofSnow);

    for (const wx of [-0.4, -0.22, 0, 0.22, 0.4]) {
      const zOff = Math.abs(wx) < 0.15 ? 0.335 : 0.295;
      addWindow(ratusz, wx, 0.4, zOff, 0.08, 0.12, 0);
      addWindow(ratusz, wx, 0.19, zOff, 0.08, 0.12, 0);
      addWindow(ratusz, wx, 0.4, -zOff, 0.08, 0.12, Math.PI);
    }

    const tower = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.66, 0.32), plasterMat);
    tower.position.y = 1.07;
    tower.castShadow = true;
    ratusz.add(tower);

    const towerCornice = new THREE.Mesh(new THREE.BoxGeometry(0.37, 0.05, 0.37), whiteTrimMat);
    towerCornice.position.y = 1.4;
    ratusz.add(towerCornice);

    const clockMat = new THREE.MeshStandardMaterial({
      map: clockTex,
      emissive: 0xffe4a8,
      emissiveMap: clockTex,
      emissiveIntensity: 0,
      roughness: 0.4,
    });
    for (const [cx, cz, ry] of [
      [0, 0.165, 0],
      [0, -0.165, Math.PI],
      [0.165, 0, Math.PI / 2],
      [-0.165, 0, -Math.PI / 2],
    ] as const) {
      const face = new THREE.Mesh(new THREE.CircleGeometry(0.085, 24), clockMat);
      face.position.set(cx, 1.2, cz);
      face.rotation.y = ry;
      ratusz.add(face);
    }

    const dome = new THREE.Mesh(
      new THREE.SphereGeometry(0.18, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2),
      copperMat,
    );
    dome.position.y = 1.42;
    ratusz.add(dome);

    const lantern = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 0.12, 12), whiteTrimMat);
    lantern.position.y = 1.62;
    ratusz.add(lantern);

    const spire = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.28, 12), goldMat);
    spire.position.y = 1.81;
    ratusz.add(spire);

    ratusz.position.set(1.22, TOWN_Y + 0.03, 0.08);
    ratusz.rotation.y = -Math.PI / 2 + 0.22;
    group.add(ratusz);
    return clockMat;
  };
  const clockMat = buildRatusz();

  // =========================================================
  // 6. Stary Rynek Pastel Arcaded Townhouses (Kamienice)
  // =========================================================
  const buildKamienice = () => {
    const row = new THREE.Group();
    const houses = [
      { x: -0.76, w: 0.44, h: 0.56, d: 0.42, color: 0xc98a7e, roofColor: 0x7d362d },
      { x: -0.3, w: 0.46, h: 0.64, d: 0.44, color: 0xd8b16a, roofColor: 0x6b2f28 },
      { x: 0.18, w: 0.46, h: 0.58, d: 0.42, color: 0xb7c4ac, roofColor: 0x78352c },
      { x: 0.66, w: 0.44, h: 0.6, d: 0.42, color: 0xdfb99c, roofColor: 0x703128 },
    ];

    for (const h of houses) {
      const k = new THREE.Group();
      const wallMat = new THREE.MeshStandardMaterial({ color: h.color, roughness: 0.75 });
      const tileMat = new THREE.MeshStandardMaterial({ color: h.roofColor, roughness: 0.72 });

      const upper = new THREE.Mesh(new THREE.BoxGeometry(h.w, h.h - 0.18, h.d), wallMat);
      upper.position.set(0, 0.18 + (h.h - 0.18) / 2, 0);
      upper.castShadow = true;
      k.add(upper);

      const lower = new THREE.Mesh(new THREE.BoxGeometry(h.w - 0.02, 0.18, h.d - 0.12), wallMat);
      lower.position.set(0, 0.09, -0.05);
      k.add(lower);

      for (const px of [-h.w * 0.38, 0, h.w * 0.38]) {
        const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.19, 0.045), whiteTrimMat);
        pillar.position.set(px, 0.095, h.d / 2 - 0.03);
        k.add(pillar);
      }

      addGableRoof(k, h.w + 0.02, h.d + 0.02, 0.26, h.h, tileMat);
      const chimney = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.16, 0.06), brickMat);
      chimney.position.set(h.w * 0.22, h.h + 0.18, -0.06);
      k.add(chimney);

      for (const wx of [-h.w * 0.26, 0, h.w * 0.26]) {
        addWindow(k, wx, h.h - 0.11, h.d / 2 + 0.004, 0.07, 0.1, 0);
        addWindow(k, wx, h.h - 0.26, h.d / 2 + 0.004, 0.07, 0.1, 0);
      }
      addWindow(k, 0, 0.09, h.d / 2 - 0.11 + 0.004, 0.11, 0.12, 0);

      k.position.set(h.x, 0, 0);
      row.add(k);
    }

    row.position.set(0.32, TOWN_Y + 0.03, -1.22);
    row.rotation.y = -0.14;
    group.add(row);
  };
  buildKamienice();

  // =========================================================
  // 7. Hala Kultury & Pałac Biskupi
  // =========================================================
  const buildHalaKultury = () => {
    const hala = new THREE.Group();
    const sandstoneMat = new THREE.MeshStandardMaterial({ color: 0xe6dac4, roughness: 0.72 });

    const wings = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.24, 0.4), sandstoneMat);
    wings.position.y = 0.12;
    wings.castShadow = true;
    hala.add(wings);

    const centerHall = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.38, 0.46), sandstoneMat);
    centerHall.position.y = 0.19;
    centerHall.castShadow = true;
    hala.add(centerHall);

    addGableRoof(hala, 0.5, 0.48, 0.18, 0.38, darkRoofMat);

    const wingSnow = new THREE.Mesh(new THREE.BoxGeometry(0.87, 0.035, 0.43), snowMat);
    wingSnow.position.y = 0.25;
    hala.add(wingSnow);

    for (const wx of [-0.12, 0, 0.12]) {
      addWindow(hala, wx, 0.15, 0.235, 0.08, 0.18, 0);
      addWindow(hala, wx, 0.15, -0.235, 0.08, 0.18, Math.PI);
    }
    for (const wx of [-0.31, 0.31]) {
      addWindow(hala, wx, 0.13, 0.205, 0.09, 0.13, 0);
    }

    hala.position.set(-0.22, TOWN_Y + 0.025, 0.88);
    hala.rotation.y = 0.16;
    group.add(hala);
  };
  buildHalaKultury();

  const buildPalacBiskupi = () => {
    const palac = new THREE.Group();
    const creamMat = new THREE.MeshStandardMaterial({ color: 0xf1ead8, roughness: 0.7 });

    const mainBlock = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.34, 0.44), creamMat);
    mainBlock.position.y = 0.17;
    mainBlock.castShadow = true;
    palac.add(mainBlock);

    for (const cx of [-0.14, -0.05, 0.05, 0.14]) {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.02, 0.28, 10), whiteTrimMat);
      col.position.set(cx, 0.14, 0.25);
      palac.add(col);
    }

    const porticoRoof = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.12, 3), whiteTrimMat);
    porticoRoof.rotation.y = Math.PI / 6;
    porticoRoof.scale.set(1.2, 1, 0.6);
    porticoRoof.position.set(0, 0.33, 0.23);
    palac.add(porticoRoof);

    const roof = new THREE.Mesh(new THREE.ConeGeometry(0.58, 0.22, 4), darkRoofMat);
    roof.rotation.y = Math.PI / 4;
    roof.scale.set(1.2, 1, 0.65);
    roof.position.y = 0.44;
    palac.add(roof);

    const roofSnow = new THREE.Mesh(new THREE.ConeGeometry(0.56, 0.2, 4), snowMat);
    roofSnow.rotation.y = Math.PI / 4;
    roofSnow.scale.set(1.2, 1, 0.65);
    roofSnow.position.y = 0.46;
    palac.add(roofSnow);

    for (const wx of [-0.34, -0.22, 0.22, 0.34]) {
      addWindow(palac, wx, 0.2, 0.224, 0.06, 0.1, 0);
    }

    palac.position.set(-1.12, TOWN_Y + 0.03, -1.45);
    palac.rotation.y = 0.55;
    group.add(palac);
  };
  buildPalacBiskupi();

  // =========================================================
  // 8. Stary Rynek Christmas Tree, Fountain, Market Huts & Streetlamps
  // =========================================================
  const buildChristmasTree = () => {
    const tree = new THREE.Group();
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.06, 0.18, 8), woodMat);
    trunk.position.y = 0.09;
    tree.add(trunk);

    const pineMat = new THREE.MeshStandardMaterial({ color: 0x18452a, roughness: 0.85 });
    const layers = [
      { y: 0.28, r: 0.27, h: 0.32 },
      { y: 0.47, r: 0.21, h: 0.28 },
      { y: 0.64, r: 0.15, h: 0.24 },
      { y: 0.78, r: 0.09, h: 0.18 },
    ];
    for (const l of layers) {
      const cone = new THREE.Mesh(new THREE.ConeGeometry(l.r, l.h, 12), pineMat);
      cone.position.y = l.y;
      cone.castShadow = true;
      tree.add(cone);

      const snowRim = new THREE.Mesh(new THREE.ConeGeometry(l.r * 0.92, l.h * 0.45, 12), snowMat);
      snowRim.position.y = l.y + l.h * 0.25;
      tree.add(snowRim);
    }

    const star = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.06, 0),
      new THREE.MeshStandardMaterial({
        color: 0xffe07d,
        emissive: 0xffc13b,
        emissiveIntensity: 0,
        metalness: 0.7,
        roughness: 0.2,
      }),
    );
    star.position.y = 0.91;
    tree.add(star);
    twinkleMeshes.push(star);

    const bulbColors = [0xffcf6b, 0xff5454, 0xfff0b8];
    for (let i = 0; i < 16; i++) {
      const t = i / 16;
      const angle = i * 2.3;
      const y = 0.2 + t * 0.56;
      const r = 0.23 * (1 - t * 0.72);
      const col = bulbColors[i % bulbColors.length] ?? 0xffcf6b;
      const bulb = new THREE.Mesh(
        new THREE.SphereGeometry(0.022, 8, 8),
        new THREE.MeshStandardMaterial({
          color: col,
          emissive: col,
          emissiveIntensity: 0,
        }),
      );
      bulb.position.set(Math.cos(angle) * r, y, Math.sin(angle) * r);
      tree.add(bulb);
      twinkleMeshes.push(bulb);
    }

    tree.position.set(0.18, TOWN_Y + 0.05, 0.02);
    group.add(tree);
  };
  buildChristmasTree();

  const treeLight = new THREE.PointLight(0xffb85c, 0, 4.2, 1.4);
  treeLight.position.set(0.25, TOWN_Y + 0.8, 0.15);
  group.add(treeLight);

  // Stary Rynek winter fountain & two Christmas market stalls (jarmark)
  const fountain = new THREE.Group();
  const basin = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.22, 0.09, 8), stoneMat);
  basin.position.y = 0.045;
  fountain.add(basin);
  const fSnow = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.03, 8), snowMat);
  fSnow.position.y = 0.085;
  fountain.add(fSnow);
  const fCol = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.06, 0.16, 8), stoneMat);
  fCol.position.y = 0.14;
  fountain.add(fCol);
  fountain.position.set(0.55, TOWN_Y + 0.045, -0.35);
  group.add(fountain);

  const marketSpots: [number, number, number][] = [
    [-0.25, -0.38, 0.2],
    [-0.18, 0.28, -0.35],
  ];
  for (const [mx, mz, mrot] of marketSpots) {
    const stall = new THREE.Group();
    const cabin = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.16, 0.18), woodMat);
    cabin.position.y = 0.08;
    stall.add(cabin);
    addWindow(stall, 0, 0.09, 0.092, 0.14, 0.08, 0);
    addGableRoof(stall, 0.28, 0.22, 0.11, 0.16, new THREE.MeshStandardMaterial({ color: 0x87292e }));
    stall.position.set(mx, TOWN_Y + 0.045, mz);
    stall.rotation.y = mrot;
    group.add(stall);
  }

  // Vintage cast-iron streetlamps
  const ironMat = new THREE.MeshStandardMaterial({ color: 0x1e2022, roughness: 0.5, metalness: 0.7 });
  const lampLocations: [number, number, number][] = [
    [0.86, TOWN_Y + 0.045, 0.52],
    [0.24, TOWN_Y + 0.045, 0.58],
    [0.64, TOWN_Y + 0.045, -0.65],
    [-0.36, TOWN_Y + 0.045, 0.45],
    [-0.68, TOWN_Y + 0.03, 0.92],
    [1.18, VALLEY_Y + 0.04, 1.25],
    [-0.25, VALLEY_Y + 0.04, 1.32],
  ];
  for (const [lx, ly, lz] of lampLocations) {
    const lamp = new THREE.Group();
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.018, 0.28, 8), ironMat);
    post.position.y = 0.14;
    lamp.add(post);

    const bulb = new THREE.Mesh(
      new THREE.SphereGeometry(0.03, 10, 10),
      new THREE.MeshStandardMaterial({
        color: 0xffe4a0,
        emissive: 0xffb444,
        emissiveIntensity: 0,
      }),
    );
    bulb.position.y = 0.3;
    lamp.add(bulb);
    twinkleMeshes.push(bulb);

    const cap = new THREE.Mesh(new THREE.ConeGeometry(0.042, 0.035, 8), ironMat);
    cap.position.y = 0.33;
    lamp.add(cap);

    lamp.position.set(lx, ly, lz);
    group.add(lamp);
  }

  // Snow-dusted pine trees along the escarpment, Bulwary & cathedral grounds
  const pineMat = new THREE.MeshStandardMaterial({ color: 0x1c4a30, roughness: 0.88 });
  const pineSpots: [number, number, number, number][] = [
    [-1.85, TOWN_Y + 0.02, 0.55, 0.92],
    [-1.98, TOWN_Y + 0.02, 0.05, 0.78],
    [-1.78, TOWN_Y + 0.02, -0.92, 0.94],
    [-0.55, TOWN_Y + 0.02, -1.82, 0.85],
    [1.12, TOWN_Y + 0.02, -1.55, 0.82],
    [1.75, TOWN_Y + 0.02, -0.82, 0.92],
    [1.82, TOWN_Y + 0.02, 0.65, 0.8],
    [1.45, VALLEY_Y + 0.04, 1.18, 0.72],
    [-1.62, VALLEY_Y + 0.04, 1.05, 0.76],
    [0.08, VALLEY_Y + 0.04, 1.25, 0.66],
  ];
  for (const [px, py, pz, s] of pineSpots) {
    const p = new THREE.Group();
    const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.035, 0.12, 6), woodMat);
    tr.position.y = 0.06;
    p.add(tr);

    for (let tier = 0; tier < 3; tier++) {
      const r = (0.14 - tier * 0.035) * s;
      const h = (0.18 - tier * 0.02) * s;
      const y = 0.16 * s + tier * 0.11 * s;
      const c = new THREE.Mesh(new THREE.ConeGeometry(r, h, 8), pineMat);
      c.position.y = y;
      p.add(c);

      const cs = new THREE.Mesh(new THREE.ConeGeometry(r * 0.9, h * 0.5, 8), snowMat);
      cs.position.y = y + h * 0.25;
      p.add(cs);
    }

    p.position.set(px, py, pz);
    group.add(p);
  }

  const setLightsLevel = (level: number, elapsed: number) => {
    const clamped = Math.max(0, Math.min(1, level));

    warmWindowMat.color.copy(unlitGlassColor).lerp(litWindowColor, clamped);
    warmWindowMat.emissiveIntensity = 1.45 * clamped;

    stainedGlassMat.color.copy(unlitStainedColor).lerp(litStainedColor, clamped);
    stainedGlassMat.emissiveIntensity = 1.6 * clamped;

    clockMat.emissiveIntensity = 0.5 * clamped;

    const flicker = 1 + Math.sin(elapsed * 3.1) * 0.1 + Math.sin(elapsed * 5.7) * 0.05;
    treeLight.intensity = 2.4 * clamped * flicker;

    for (let i = 0; i < twinkleMeshes.length; i++) {
      const mesh = twinkleMeshes[i];
      if (!mesh) continue;
      const mat = mesh.material as THREE.MeshStandardMaterial;
      const twinkle = 0.78 + 0.22 * Math.sin(elapsed * 2.8 + i * 1.37);
      mat.emissiveIntensity = 1.85 * clamped * twinkle;
    }
  };

  return { group, setLightsLevel };
}
