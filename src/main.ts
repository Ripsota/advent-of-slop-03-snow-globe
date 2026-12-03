import './style.css';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import {
  BASE_BOTTOM_Y,
  createSnowGlobeBase,
  GLOBE_CENTER_Y,
  GLOBE_RADIUS,
} from './base';
import { createLomzaDiorama } from './lomzaScene';
import { MusicBoxPlayer } from './music';
import { createSnowSystem, SHAKE_DURATION } from './snow';

const ARCHIVAL_PHOTOS = [
  './photos/01-stary-rynek-1912.jpg',
  './photos/02-stary-rynek-ratusz-1912.jpg',
  './photos/03-katedra-1924.jpg',
  './photos/04-wjazd-piatnica-1916.jpg',
  './photos/05-rynek-pocztowy-1913.jpg',
  './photos/06-aleja-glowna-1914.jpg',
  './photos/07-deptak-1912.jpg',
  './photos/08-benedyktynki-1916.jpg',
  './photos/09-gora-kapucynska-1912.jpg',
  './photos/10-kapucyni-1924.jpg',
];

const app = document.querySelector<HTMLElement>('#app');
if (!app) throw new Error('Missing #app in index.html');

// Build UI overlay + archival photo backdrop
app.innerHTML = `
  <div class="photo-backdrop" aria-hidden="true">
    <img class="photo-slide" id="photo-a" alt="" />
    <img class="photo-slide" id="photo-b" alt="" />
    <div class="photo-vignette"></div>
  </div>

  <header class="vintage-header">
    <div class="vintage-kicker">Pamiątka z Podlasia • Boże Narodzenie</div>
    <h1 class="vintage-title">Łomża Snow Globe</h1>
    <p class="vintage-subtitle">Stary Rynek, Katedra &amp; Ratusz nad Narwią</p>
  </header>

  <div class="controls-dock">
    <div class="controls-bar">
      <button type="button" class="vintage-btn" id="shake-btn">
        <span class="btn-icon" aria-hidden="true">❄</span>
        <span>Shake Globe</span>
      </button>
      <div class="music-unit">
        <button type="button" class="vintage-btn" id="music-btn" aria-pressed="false">
          <span class="btn-icon" aria-hidden="true">♪</span>
          <span id="music-label">Polish Carols: Off</span>
        </button>
        <div class="carol-caption" id="now-playing" aria-live="polite">
          <span>♪</span>
          <span id="track-name"></span>
        </div>
      </div>
    </div>
    <div class="hint-text">Drag to turn • Scroll to zoom • Space to shake</div>
  </div>
`;

// Renderer
const renderer = new THREE.WebGLRenderer({
  antialias: true,
  alpha: true,
  preserveDrawingBuffer: true,
});
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.12;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
app.prepend(renderer.domElement);

// Scene & Camera
const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0x160d0f, 0.022);

const camera = new THREE.PerspectiveCamera(
  36,
  window.innerWidth / window.innerHeight,
  0.1,
  80,
);
camera.position.set(0.15, 2.0, 14.3);

const controls = new OrbitControls(camera, renderer.domElement);
controls.target.set(0, 0.42, 0);
controls.enableDamping = true;
controls.dampingFactor = 0.06;
controls.enablePan = false;
controls.minDistance = 7.5;
controls.maxDistance = 18.5;
controls.minPolarAngle = Math.PI * 0.16;
controls.maxPolarAngle = Math.PI * 0.55;
controls.update();

// Procedural warm parlor environment map for crisp brass & glass reflections
function buildParlorEnvMap(): THREE.Texture {
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(0x1a1114);

  const warmPanel = new THREE.Mesh(
    new THREE.PlaneGeometry(14, 10),
    new THREE.MeshBasicMaterial({ color: 0xffd79b, side: THREE.DoubleSide }),
  );
  warmPanel.position.set(7, 5, 7);
  warmPanel.lookAt(0, 0, 0);
  envScene.add(warmPanel);

  const candleStrip = new THREE.Mesh(
    new THREE.PlaneGeometry(6, 12),
    new THREE.MeshBasicMaterial({ color: 0xffb35c, side: THREE.DoubleSide }),
  );
  candleStrip.position.set(-8, 3, 5);
  candleStrip.lookAt(0, 0, 0);
  envScene.add(candleStrip);

  const moonlightPanel = new THREE.Mesh(
    new THREE.PlaneGeometry(12, 10),
    new THREE.MeshBasicMaterial({ color: 0x7ca7e6, side: THREE.DoubleSide }),
  );
  moonlightPanel.position.set(-4, 7, -8);
  moonlightPanel.lookAt(0, 0, 0);
  envScene.add(moonlightPanel);

  const envRT = pmrem.fromScene(envScene, 0.04);
  pmrem.dispose();
  return envRT.texture;
}

scene.environment = buildParlorEnvMap();

// Lighting: warm antique parlor key + cool winter moonlight rim + soft bounce
const hemiLight = new THREE.HemisphereLight(0xa8c6f0, 0x3b2217, 0.9);
scene.add(hemiLight);

const warmKeyLight = new THREE.DirectionalLight(0xffe1b0, 2.1);
warmKeyLight.position.set(5.5, 8.5, 6.5);
warmKeyLight.castShadow = true;
warmKeyLight.shadow.mapSize.set(1024, 1024);
warmKeyLight.shadow.camera.near = 2;
warmKeyLight.shadow.camera.far = 24;
warmKeyLight.shadow.camera.left = -5;
warmKeyLight.shadow.camera.right = 5;
warmKeyLight.shadow.camera.top = 5;
warmKeyLight.shadow.camera.bottom = -5;
warmKeyLight.shadow.bias = -0.001;
scene.add(warmKeyLight);

const winterRimLight = new THREE.DirectionalLight(0x9bc4ff, 1.05);
winterRimLight.position.set(-6.5, 5.0, -5.5);
scene.add(winterRimLight);

const plaqueFillLight = new THREE.PointLight(0xffcf87, 1.6, 10, 1.5);
plaqueFillLight.position.set(0, -0.6, 5.2);
scene.add(plaqueFillLight);

// Contact shadow plane so the archival Łomża photographs remain visible behind the globe
const shadowPlane = new THREE.Mesh(
  new THREE.PlaneGeometry(24, 24),
  new THREE.ShadowMaterial({ opacity: 0.52 }),
);
shadowPlane.rotation.x = -Math.PI / 2;
shadowPlane.position.y = BASE_BOTTOM_Y;
shadowPlane.receiveShadow = true;
scene.add(shadowPlane);

// Slow fading slideshow of 10 archival black-and-white photos of Łomża
function initArchivalBackdrop(): void {
  const slideA = document.querySelector<HTMLImageElement>('#photo-a');
  const slideB = document.querySelector<HTMLImageElement>('#photo-b');
  if (!slideA || !slideB) return;

  let currentIndex = 0;
  let activeSlide = slideA;
  let standbySlide = slideB;

  const showPhoto = (index: number) => {
    const src = ARCHIVAL_PHOTOS[index % ARCHIVAL_PHOTOS.length]!;
    standbySlide.classList.remove('is-visible');
    standbySlide.src = src;
    void standbySlide.decode().then(
      () => {
        void standbySlide.offsetWidth;
        standbySlide.classList.add('is-visible');
        activeSlide.classList.remove('is-visible');
        const prev = activeSlide;
        activeSlide = standbySlide;
        standbySlide = prev;
      },
      () => {
        /* ignore decode errors */
      },
    );
  };

  showPhoto(currentIndex);
  window.setInterval(() => {
    currentIndex = (currentIndex + 1) % ARCHIVAL_PHOTOS.length;
    showPhoto(currentIndex);
  }, 8500);
}
initArchivalBackdrop();

// Subtle warm parlor bokeh embers in background
const emberCount = 120;
const emberPos = new Float32Array(emberCount * 3);
for (let i = 0; i < emberCount; i++) {
  const angle = Math.random() * Math.PI * 2;
  const dist = 7.5 + Math.random() * 11;
  emberPos[i * 3] = Math.cos(angle) * dist;
  emberPos[i * 3 + 1] = -1.5 + Math.random() * 8;
  emberPos[i * 3 + 2] = Math.sin(angle) * dist - 2;
}
const emberGeo = new THREE.BufferGeometry();
emberGeo.setAttribute('position', new THREE.BufferAttribute(emberPos, 3));
const emberMat = new THREE.PointsMaterial({
  color: 0xffcc7a,
  size: 0.14,
  transparent: true,
  opacity: 0.35,
  depthWrite: false,
  blending: THREE.AdditiveBlending,
});
scene.add(new THREE.Points(emberGeo, emberMat));

// Snow Globe Assembly (pivots gently when shaken)
const globeAssembly = new THREE.Group();
scene.add(globeAssembly);

const { group: baseGroup, windUpKey } = createSnowGlobeBase();
globeAssembly.add(baseGroup);

const { group: lomzaGroup, setLightsLevel } = createLomzaDiorama();
globeAssembly.add(lomzaGroup);

const snowSystem = createSnowSystem();
globeAssembly.add(snowSystem.points);

// Crystal Glass Sphere + delicate Fresnel rim halo
const glassGeo = new THREE.SphereGeometry(GLOBE_RADIUS, 64, 64);
const glassMat = new THREE.MeshPhysicalMaterial({
  color: 0xe6f2ff,
  transparent: true,
  opacity: 0.15,
  roughness: 0.035,
  metalness: 0.04,
  clearcoat: 1.0,
  clearcoatRoughness: 0.03,
  ior: 1.52,
  reflectivity: 1.0,
  envMapIntensity: 2.35,
  depthWrite: false,
});
const glassSphere = new THREE.Mesh(glassGeo, glassMat);
glassSphere.position.y = GLOBE_CENTER_Y;
glassSphere.renderOrder = 2;
globeAssembly.add(glassSphere);

// Subtle Fresnel rim shell for vintage hand-blown crystal edge highlight
const fresnelMat = new THREE.ShaderMaterial({
  transparent: true,
  depthWrite: false,
  blending: THREE.AdditiveBlending,
  uniforms: {
    uColor: { value: new THREE.Color(0xcde2ff) },
  },
  vertexShader: `
    varying vec3 vNormalW;
    varying vec3 vViewDir;
    void main() {
      vec4 worldPos = modelMatrix * vec4(position, 1.0);
      vNormalW = normalize(mat3(modelMatrix) * normal);
      vViewDir = normalize(cameraPosition - worldPos.xyz);
      gl_Position = projectionMatrix * viewMatrix * worldPos;
    }
  `,
  fragmentShader: `
    uniform vec3 uColor;
    varying vec3 vNormalW;
    varying vec3 vViewDir;
    void main() {
      float ndotv = clamp(dot(normalize(vNormalW), normalize(vViewDir)), 0.0, 1.0);
      float rim = pow(1.0 - ndotv, 4.2);
      gl_FragColor = vec4(uColor, rim * 0.42);
    }
  `,
});
const fresnelShell = new THREE.Mesh(new THREE.SphereGeometry(GLOBE_RADIUS + 0.008, 64, 64), fresnelMat);
fresnelShell.position.y = GLOBE_CENTER_Y;
fresnelShell.renderOrder = 3;
globeAssembly.add(fresnelShell);

// Music Box & Shake Interactions
const musicBox = new MusicBoxPlayer();

const shakeBtn = document.querySelector<HTMLButtonElement>('#shake-btn')!;
const musicBtn = document.querySelector<HTMLButtonElement>('#music-btn')!;
const musicLabel = document.querySelector<HTMLSpanElement>('#music-label')!;
const nowPlaying = document.querySelector<HTMLDivElement>('#now-playing')!;
const trackName = document.querySelector<HTMLSpanElement>('#track-name')!;

let physicalShakeTimer = 0;

function triggerShake(): void {
  physicalShakeTimer = SHAKE_DURATION;
  snowSystem.shake();
  musicBox.playShakeChime();
}

shakeBtn.addEventListener('click', triggerShake);

window.addEventListener('keydown', (e) => {
  if (e.code === 'Space' && document.activeElement !== musicBtn) {
    e.preventDefault();
    triggerShake();
  }
});

trackName.textContent = musicBox.getCurrentTrack();

musicBox.onTrackChange((title) => {
  trackName.textContent = title;
});

musicBtn.addEventListener('click', () => {
  const playing = musicBox.toggle();
  musicBtn.classList.toggle('is-active', playing);
  musicBtn.setAttribute('aria-pressed', String(playing));
  musicLabel.textContent = playing ? 'Polish Carols: On' : 'Polish Carols: Off';
  nowPlaying.classList.toggle('is-active', playing);
  trackName.textContent = musicBox.getCurrentTrack();
});

// Resize handler
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

// Animation Loop
const clock = new THREE.Clock();

function animate(): void {
  requestAnimationFrame(animate);

  const dt = clock.getDelta();
  const elapsed = clock.elapsedTime;

  // Physical damped rocking of the globe during shake
  if (physicalShakeTimer > 0) {
    physicalShakeTimer = Math.max(0, physicalShakeTimer - dt);
    const t = SHAKE_DURATION - physicalShakeTimer;
    const decay = Math.exp(-3.4 * t);
    globeAssembly.rotation.z = Math.sin(t * 26) * 0.14 * decay;
    globeAssembly.rotation.x = Math.cos(t * 19) * 0.06 * decay;
    globeAssembly.position.y = Math.abs(Math.sin(t * 22)) * 0.14 * decay;
  } else {
    globeAssembly.rotation.z *= 0.88;
    globeAssembly.rotation.x *= 0.88;
    globeAssembly.position.y *= 0.88;
  }

  // Wind-up key turns softly when carols are playing
  if (musicBox.isPlaying()) {
    windUpKey.rotation.x += dt * 1.4;
  }

  const { lightLevel } = snowSystem.update(dt, elapsed);
  setLightsLevel(lightLevel, elapsed);

  controls.update();
  renderer.render(scene, camera);
}

animate();
