import * as THREE from 'three';

function makeCanvas(width: number, height: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('2D canvas context unavailable');
  return [canvas, ctx];
}

function finalizeTexture(canvas: HTMLCanvasElement, srgb = true): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Rich antique mahogany / walnut wood grain texture for the turned pedestal.
 */
export function createWoodTexture(): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(512, 512);
  const grad = ctx.createLinearGradient(0, 0, 512, 0);
  grad.addColorStop(0, '#2a120b');
  grad.addColorStop(0.35, '#3b1b11');
  grad.addColorStop(0.7, '#261009');
  grad.addColorStop(1, '#2a120b');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  for (let y = 0; y < 512; y += 2) {
    const wave = Math.sin(y * 0.06) * 8 + Math.sin(y * 0.19) * 3;
    ctx.strokeStyle = y % 6 === 0 ? 'rgba(18, 7, 4, 0.45)' : 'rgba(92, 46, 28, 0.22)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.bezierCurveTo(170, y + wave, 340, y - wave, 512, y);
    ctx.stroke();
  }

  const tex = finalizeTexture(canvas, true);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

/**
 * Vintage antique gold & patinated bronze-gold frieze band wrapped around the
 * snow globe pedestal, featuring incrusted/chased Polish Christmas symbols
 * and Kurpie-inspired folk filigree without painted colors.
 */
export function createPolishBaseTextures(): {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
} {
  const W = 4096;
  const H = 512;
  // Cylinder circumference (~18.35) / height (1.27) = 14.45; canvas is 8:1,
  // so 1 canvas X pixel is 1.806x wider in 3D than 1 Y pixel.
  const X_COMPENSATE = 1 / 1.806;

  const [canvas, ctx] = makeCanvas(W, H);
  const [bumpCanvas, bCtx] = makeCanvas(W, H);
  const [roughCanvas, rCtx] = makeCanvas(W, H);

  // Recessed burnished dark-gold / antique bronze background
  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, '#4f3815');
  bg.addColorStop(0.14, '#755422');
  bg.addColorStop(0.5, '#8b662b');
  bg.addColorStop(0.86, '#755422');
  bg.addColorStop(1, '#4f3815');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Recessed areas are lower in bump and slightly more matte in roughness
  bCtx.fillStyle = '#383838';
  bCtx.fillRect(0, 0, W, H);
  rCtx.fillStyle = '#909090';
  rCtx.fillRect(0, 0, W, H);

  // Fine chased engine-turned guilloché texture across the recessed gold ground
  for (let i = 0; i < 160; i++) {
    const x = (i / 160) * W;
    ctx.strokeStyle = 'rgba(248, 224, 160, 0.08)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x, 56);
    ctx.lineTo(x, H - 56);
    ctx.stroke();

    bCtx.strokeStyle = '#484848';
    bCtx.lineWidth = 1.5;
    bCtx.beginPath();
    bCtx.moveTo(x, 56);
    bCtx.lineTo(x, H - 56);
    bCtx.stroke();
  }

  const setGoldStroke = (
    c: CanvasRenderingContext2D,
    mode: 'color' | 'bump' | 'rough',
    width = 3.5,
    color = '#f0d082',
  ) => {
    if (mode === 'color') c.strokeStyle = color;
    else if (mode === 'bump') c.strokeStyle = '#ececec';
    else c.strokeStyle = '#383838'; // shiny polished gold relief
    c.lineWidth = width;
    c.lineCap = 'round';
    c.lineJoin = 'round';
  };

  const setGoldFill = (
    c: CanvasRenderingContext2D,
    mode: 'color' | 'bump' | 'rough',
    color = '#ebd08a',
  ) => {
    if (mode === 'color') c.fillStyle = color;
    else if (mode === 'bump') c.fillStyle = '#f2f2f2';
    else c.fillStyle = '#323232';
  };

  const passes: Array<[CanvasRenderingContext2D, 'color' | 'bump' | 'rough']> = [
    [ctx, 'color'],
    [bCtx, 'bump'],
    [rCtx, 'rough'],
  ];

  // Top & bottom incrusted gold filigree borders
  for (const [c, mode] of passes) {
    setGoldFill(c, mode, '#e6c370');
    c.fillRect(0, 34, W, 12);
    c.fillRect(0, H - 46, W, 12);

    const step = 48;
    for (let x = 0; x < W; x += step) {
      c.save();
      c.translate(x + step / 2, 46);
      c.scale(X_COMPENSATE, 1);
      setGoldStroke(c, mode, 3, '#f6dc96');
      c.beginPath();
      c.arc(0, 0, 22, 0, Math.PI, false);
      c.stroke();
      c.restore();

      c.save();
      c.translate(x + step / 2, H - 46);
      c.scale(X_COMPENSATE, 1);
      setGoldStroke(c, mode, 3, '#f6dc96');
      c.beginPath();
      c.arc(0, 0, 22, Math.PI, Math.PI * 2, false);
      c.stroke();
      c.restore();
    }
  }

  // Incrusted medallion frame (geometrically circular in 3D!)
  const drawMedallion = (cx: number, cy: number, radius: number) => {
    for (const [c, mode] of passes) {
      c.save();
      c.translate(cx, cy);
      c.scale(X_COMPENSATE, 1);

      // Slightly darker gold recessed interior
      c.fillStyle = mode === 'color' ? '#66481b' : mode === 'bump' ? '#242424' : '#9c9c9c';
      c.beginPath();
      c.arc(0, 0, radius, 0, Math.PI * 2);
      c.fill();

      setGoldStroke(c, mode, 7, '#f2d488');
      c.stroke();

      setGoldStroke(c, mode, 2.5, '#fff0be');
      c.beginPath();
      c.arc(0, 0, radius - 13, 0, Math.PI * 2);
      c.stroke();

      // Tiny beaded gold pearls around the medallion
      setGoldFill(c, mode, '#fae29e');
      for (let i = 0; i < 24; i++) {
        const a = (i / 24) * Math.PI * 2;
        c.beginPath();
        c.arc(Math.cos(a) * (radius - 6), Math.sin(a) * (radius - 6), 2.5, 0, Math.PI * 2);
        c.fill();
      }
      c.restore();
    }
  };

  // Kurpie-inspired wycinanka gold filigree divider between medallions
  const drawFolkDivider = (cx: number, cy: number) => {
    for (const [c, mode] of passes) {
      c.save();
      c.translate(cx, cy);
      c.scale(X_COMPENSATE, 1);

      // 8-petal gold folk rosette
      for (let i = 0; i < 8; i++) {
        c.save();
        c.rotate((i * Math.PI) / 4);
        setGoldFill(c, mode, i % 2 === 0 ? '#f3d68b' : '#cfa24a');
        c.beginPath();
        c.moveTo(0, 0);
        c.quadraticCurveTo(10, -28, 0, -52);
        c.quadraticCurveTo(-10, -28, 0, 0);
        c.fill();
        c.restore();
      }

      // Center cabochon jewel
      setGoldFill(c, mode, '#fff0bd');
      c.beginPath();
      c.arc(0, 0, 9, 0, Math.PI * 2);
      c.fill();

      // Holly / wheat gold flourishes above and below
      for (const dir of [-1, 1]) {
        setGoldFill(c, mode, '#dfba64');
        c.beginPath();
        c.ellipse(-14, dir * 82, 16, 7, dir * 0.45, 0, Math.PI * 2);
        c.ellipse(14, dir * 82, 16, 7, -dir * 0.45, 0, Math.PI * 2);
        c.fill();

        setGoldFill(c, mode, '#fae19c');
        c.beginPath();
        c.arc(0, dir * 76, 6, 0, Math.PI * 2);
        c.arc(-8, dir * 86, 4.5, 0, Math.PI * 2);
        c.arc(8, dir * 86, 4.5, 0, Math.PI * 2);
        c.fill();
      }
      c.restore();
    }
  };

  const slots = 6;
  const slotWidth = W / slots;

  const drawSymbol = (slotIndex: number, cx: number, cy: number) => {
    drawMedallion(cx, cy, 134);

    for (const [c, mode] of passes) {
      c.save();
      c.translate(cx, cy);
      c.scale(X_COMPENSATE, 1);

      switch (slotIndex % 6) {
        case 0: {
          // Gwiazda Betlejemska / Kolędnicza (Polish 8-pointed Bethlehem star)
          for (let i = 0; i < 8; i++) {
            c.save();
            c.rotate((i * Math.PI) / 4);
            const len = i % 2 === 0 ? 92 : 56;
            setGoldFill(c, mode, i % 2 === 0 ? '#fae29e' : '#cfa24a');
            c.beginPath();
            c.moveTo(0, -len);
            c.lineTo(14, -14);
            c.lineTo(0, 0);
            c.lineTo(-14, -14);
            c.closePath();
            c.fill();
            c.restore();
          }
          setGoldFill(c, mode, '#fff3c4');
          c.beginPath();
          c.arc(0, 0, 14, 0, Math.PI * 2);
          c.fill();
          break;
        }

        case 1: {
          // Choinka (Incrusted Gold Christmas Tree with bombki & star)
          setGoldFill(c, mode, '#cfa148');
          c.fillRect(-10, 62, 20, 24);

          const tiers = [
            { y: -64, w: 38, h: 48 },
            { y: -28, w: 56, h: 52 },
            { y: 10, w: 74, h: 56 },
          ];
          for (const t of tiers) {
            setGoldFill(c, mode, '#e5bf69');
            c.beginPath();
            c.moveTo(0, t.y);
            c.lineTo(t.w, t.y + t.h);
            c.lineTo(-t.w, t.y + t.h);
            c.closePath();
            c.fill();
            setGoldStroke(c, mode, 3, '#fff0bc');
            c.stroke();
          }
          // Star topper
          setGoldFill(c, mode, '#fff2c2');
          c.beginPath();
          for (let i = 0; i < 10; i++) {
            const r = i % 2 === 0 ? 18 : 7;
            const a = (i * Math.PI) / 5 - Math.PI / 2;
            const px = Math.cos(a) * r;
            const py = -76 + Math.sin(a) * r;
            if (i === 0) c.moveTo(px, py);
            else c.lineTo(px, py);
          }
          c.closePath();
          c.fill();
          // Gold bauble reliefs
          const baubles: [number, number][] = [
            [-16, -24],
            [18, -10],
            [-28, 24],
            [4, 28],
            [32, 46],
            [-16, 50],
          ];
          setGoldFill(c, mode, '#fff4cc');
          for (const [bx, by] of baubles) {
            c.beginPath();
            c.arc(bx, by, 7, 0, Math.PI * 2);
            c.fill();
          }
          break;
        }

        case 2: {
          // Opłatek i Sianko (Christmas Wafer on Wigilia Hay / Wheat)
          setGoldStroke(c, mode, 3.5, '#e8c470');
          for (let i = -3; i <= 3; i++) {
            c.beginPath();
            c.moveTo(-72, 48 + i * 6);
            c.quadraticCurveTo(0, 30 + i * 3, 72, 46 - i * 5);
            c.stroke();
          }
          setGoldFill(c, mode, '#f7e09c');
          c.fillRect(-52, -44, 104, 68);
          setGoldStroke(c, mode, 3.5, '#9d7227');
          c.strokeRect(-52, -44, 104, 68);
          c.strokeRect(-42, -34, 84, 48);
          c.beginPath();
          c.moveTo(0, -26);
          c.lineTo(0, 6);
          c.moveTo(-16, -10);
          c.lineTo(16, -10);
          c.stroke();
          break;
        }

        case 3: {
          // Dzwonki Kolędowe (Incrusted Gold Christmas Bells & Ribbon)
          for (const dir of [-1, 1]) {
            c.save();
            c.translate(dir * 26, 8);
            c.rotate(dir * 0.25);
            setGoldFill(c, mode, '#f0d080');
            c.beginPath();
            c.moveTo(-18, -28);
            c.quadraticCurveTo(-26, 14, -34, 32);
            c.lineTo(34, 32);
            c.quadraticCurveTo(26, 14, 18, -28);
            c.closePath();
            c.fill();
            setGoldStroke(c, mode, 3, '#9a6e22');
            c.stroke();
            setGoldFill(c, mode, '#fff0bc');
            c.beginPath();
            c.arc(0, 38, 7, 0, Math.PI * 2);
            c.fill();
            c.restore();
          }
          setGoldFill(c, mode, '#fae29c');
          c.beginPath();
          c.ellipse(-22, -38, 22, 11, -0.35, 0, Math.PI * 2);
          c.ellipse(22, -38, 22, 11, 0.35, 0, Math.PI * 2);
          c.fill();
          c.beginPath();
          c.arc(0, -36, 9, 0, Math.PI * 2);
          c.fill();
          break;
        }

        case 4: {
          // Świeca Wigilijna (Chased Gold Candle & Pine Sprig)
          setGoldFill(c, mode, '#e8c16b');
          c.beginPath();
          c.ellipse(0, 64, 44, 12, 0, 0, Math.PI * 2);
          c.fill();
          setGoldFill(c, mode, '#f7e1a0');
          c.fillRect(-16, -16, 32, 78);
          setGoldStroke(c, mode, 2.5, '#9d7227');
          c.strokeRect(-16, -16, 32, 78);
          setGoldFill(c, mode, '#fff6d1');
          c.beginPath();
          c.moveTo(0, -68);
          c.quadraticCurveTo(18, -34, 0, -22);
          c.quadraticCurveTo(-18, -34, 0, -68);
          c.fill();
          setGoldStroke(c, mode, 3.5, '#e8c470');
          for (const dir of [-1, 1]) {
            c.beginPath();
            c.moveTo(0, 60);
            c.lineTo(dir * 52, 38);
            c.stroke();
          }
          break;
        }

        case 5: {
          // Tradycyjne Bombki (Chased Gold Baubles with folk star engraving)
          const drawBauble = (bx: number, by: number, r: number) => {
            setGoldStroke(c, mode, 3, '#f6dc96');
            c.beginPath();
            c.moveTo(bx, by - r - 22);
            c.lineTo(bx, by - r);
            c.stroke();

            setGoldFill(c, mode, '#e9c46f');
            c.beginPath();
            c.arc(bx, by, r, 0, Math.PI * 2);
            c.fill();
            c.stroke();

            setGoldStroke(c, mode, 2.5, '#fff3c4');
            c.beginPath();
            c.moveTo(bx - r + 5, by);
            c.lineTo(bx + r - 5, by);
            c.stroke();
          };
          drawBauble(-26, 12, 30);
          drawBauble(28, -10, 26);
          break;
        }
      }

      c.restore();
    }
  };

  for (let i = 0; i < slots; i++) {
    const cx = (i + 0.5) * slotWidth;
    drawSymbol(i, cx, H / 2);
    drawFolkDivider(i * slotWidth, H / 2);
    if (i === 0) {
      drawFolkDivider(W, H / 2);
    }
  }

  const map = finalizeTexture(canvas, true);
  map.wrapS = THREE.RepeatWrapping;
  const bumpMap = finalizeTexture(bumpCanvas, false);
  bumpMap.wrapS = THREE.RepeatWrapping;
  const roughnessMap = finalizeTexture(roughCanvas, false);
  roughnessMap.wrapS = THREE.RepeatWrapping;
  return { map, bumpMap, roughnessMap };
}

/**
 * Antique engraved brass nameplate texture reading "ŁOMŻA".
 * Aspect 1024x404 matches the 3D curved plaque (~2.53:1) so typography is crisp and undistorted.
 */
export function createNameplateTexture(): {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
} {
  const W = 1024;
  const H = 404;
  const [canvas, ctx] = makeCanvas(W, H);
  const [bumpCanvas, bCtx] = makeCanvas(W, H);

  // Brushed antique champagne-gold background
  const grad = ctx.createLinearGradient(0, 0, W, H);
  grad.addColorStop(0, '#a67b2e');
  grad.addColorStop(0.28, '#e8c46f');
  grad.addColorStop(0.5, '#fae39c');
  grad.addColorStop(0.75, '#cfa247');
  grad.addColorStop(1, '#8c6320');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);

  for (let y = 0; y < H; y += 2) {
    ctx.fillStyle = y % 4 === 0 ? 'rgba(255,255,255,0.06)' : 'rgba(60,36,8,0.06)';
    ctx.fillRect(0, y, W, 1);
  }

  bCtx.fillStyle = '#c8c8c8';
  bCtx.fillRect(0, 0, W, H);

  for (const [c, isBump] of [
    [ctx, false],
    [bCtx, true],
  ] as const) {
    c.strokeStyle = isBump ? '#4a4a4a' : '#3a2208';
    c.lineWidth = 7;
    c.strokeRect(20, 20, W - 40, H - 40);

    c.lineWidth = 3;
    c.strokeRect(34, 34, W - 68, H - 68);

    const rivets: [number, number][] = [
      [58, 58],
      [W - 58, 58],
      [58, H - 58],
      [W - 58, H - 58],
    ];
    for (const [rx, ry] of rivets) {
      c.fillStyle = isBump ? '#f2f2f2' : '#4a2e0d';
      c.beginPath();
      c.arc(rx, ry, 11, 0, Math.PI * 2);
      c.fill();
      if (!isBump) {
        c.fillStyle = '#fae39c';
        c.beginPath();
        c.arc(rx - 2, ry - 2, 5.5, 0, Math.PI * 2);
        c.fill();
      }
    }

    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.font = '700 156px "Playfair Display", "Cormorant Garamond", Georgia, "Times New Roman", serif';
    if (!isBump) {
      c.fillStyle = 'rgba(255, 244, 200, 0.55)';
      c.fillText('ŁOMŻA', W / 2, H / 2 - 18);
    }
    c.fillStyle = isBump ? '#222222' : '#2d1806';
    c.fillText('ŁOMŻA', W / 2, H / 2 - 22);

    c.font = '600 32px "Playfair Display", Georgia, serif';
    c.fillStyle = isBump ? '#3a3a3a' : '#47280b';
    c.fillText('✦  POLSKA  ✦', W / 2, H / 2 + 94);
  }

  return {
    map: finalizeTexture(canvas, true),
    bumpMap: finalizeTexture(bumpCanvas, false),
  };
}

/**
 * Mazovian Gothic red brick with dark vitrified zendrówka diamond accents for Łomża Cathedral.
 */
export function createBrickTexture(): {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
} {
  const W = 512;
  const H = 512;
  const [canvas, ctx] = makeCanvas(W, H);
  const [bumpCanvas, bCtx] = makeCanvas(W, H);

  ctx.fillStyle = '#c8baa6';
  ctx.fillRect(0, 0, W, H);
  bCtx.fillStyle = '#383838';
  bCtx.fillRect(0, 0, W, H);

  const rows = 24;
  const cols = 12;
  const rowH = H / rows;
  const colW = W / cols;

  for (let r = 0; r < rows; r++) {
    const offset = r % 2 === 0 ? 0 : colW * 0.5;
    for (let c = -1; c <= cols; c++) {
      const x = c * colW + offset;
      const y = r * rowH;

      // Subtle diamond pattern of dark zendrówka bricks
      const diamond = (Math.abs((r % 8) - 4) + Math.abs((c % 6) - 3)) === 3;
      const shade = ((r * 37 + c * 19) % 24) - 12;

      if (diamond) {
        ctx.fillStyle = '#4e2720';
      } else {
        const red = Math.min(255, Math.max(90, 146 + shade));
        const green = Math.min(255, Math.max(40, 62 + Math.floor(shade * 0.5)));
        const blue = Math.min(255, Math.max(30, 48 + Math.floor(shade * 0.4)));
        ctx.fillStyle = `rgb(${red}, ${green}, ${blue})`;
      }
      ctx.fillRect(x + 2, y + 2, colW - 4, rowH - 4);

      bCtx.fillStyle = '#c8c8c8';
      bCtx.fillRect(x + 2, y + 2, colW - 4, rowH - 4);
    }
  }

  const map = finalizeTexture(canvas, true);
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(2, 2);

  const bumpMap = finalizeTexture(bumpCanvas, false);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(2, 2);

  return { map, bumpMap };
}

/**
 * Vintage clock face for Łomża's Old Town Hall (Ratusz) tower.
 */
export function createClockFaceTexture(): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(256, 256);
  ctx.fillStyle = '#fff5df';
  ctx.beginPath();
  ctx.arc(128, 128, 122, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#9b742c';
  ctx.lineWidth = 10;
  ctx.stroke();

  ctx.strokeStyle = '#2d1c0b';
  ctx.lineWidth = 4;
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6;
    ctx.beginPath();
    ctx.moveTo(128 + Math.cos(a) * 90, 128 + Math.sin(a) * 90);
    ctx.lineTo(128 + Math.cos(a) * 106, 128 + Math.sin(a) * 106);
    ctx.stroke();
  }

  // Classic hands (~10:10)
  ctx.lineCap = 'round';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(128, 128);
  ctx.lineTo(128 - 44, 128 - 32);
  ctx.stroke();

  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(128, 128);
  ctx.lineTo(128 + 56, 128 - 48);
  ctx.stroke();

  ctx.fillStyle = '#9b742c';
  ctx.beginPath();
  ctx.arc(128, 128, 8, 0, Math.PI * 2);
  ctx.fill();

  return finalizeTexture(canvas, true);
}

/**
 * Soft glowing snowflake sprite texture.
 */
export function createSnowSpriteTexture(): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(128, 128);
  const grad = ctx.createRadialGradient(64, 64, 4, 64, 64, 60);
  grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
  grad.addColorStop(0.45, 'rgba(240, 248, 255, 0.85)');
  grad.addColorStop(0.8, 'rgba(210, 232, 255, 0.25)');
  grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  return finalizeTexture(canvas, true);
}
