import * as THREE from 'three';
import { COLLAR_Y, GLOBE_CENTER_Y, GLOBE_RADIUS } from './base';
import { createSnowSpriteTexture } from './textures';

const PARTICLE_COUNT = 1800;
const INNER_RADIUS = GLOBE_RADIUS - 0.14;
const FLOOR_Y = COLLAR_Y + 0.18;

export const SHAKE_DURATION = 1.15; // seconds of physical globe shaking
const HOLD_DURATION = 10.0; // seconds of snowfall & lights after shaking stops
const FADE_DURATION = 4.0; // seconds to gradually slow snow & turn off lights

type SnowPhase = 'idle' | 'shaking' | 'falling' | 'settling';

export interface SnowUpdateResult {
  lightLevel: number;
}

export interface SnowSystem {
  points: THREE.Points;
  shake: () => void;
  update: (dt: number, elapsed: number) => SnowUpdateResult;
}

function randomFloorSpot(target: THREE.Vector3, maxR: number): void {
  const angle = Math.random() * Math.PI * 2;
  const r = Math.sqrt(Math.random()) * (maxR - 0.3);
  target.set(Math.cos(angle) * r, FLOOR_Y, Math.sin(angle) * r);
}

/**
 * 3D snowfall particle system confined inside the glass sphere.
 * Starts settled and dark; shaking lifts the snow and turns on lights,
 * holds steady snowfall for 10s after shaking stops, then slows down and
 * gradually stops while dimming the lights.
 */
export function createSnowSystem(): SnowSystem {
  const positions = new Float32Array(PARTICLE_COUNT * 3);
  const velocities = new Float32Array(PARTICLE_COUNT * 3);
  const phases = new Float32Array(PARTICLE_COUNT);
  const speeds = new Float32Array(PARTICLE_COUNT);

  const tmp = new THREE.Vector3();
  for (let i = 0; i < PARTICLE_COUNT; i++) {
    randomFloorSpot(tmp, INNER_RADIUS);
    positions[i * 3] = tmp.x;
    positions[i * 3 + 1] = tmp.y;
    positions[i * 3 + 2] = tmp.z;

    phases[i] = Math.random() * Math.PI * 2;
    speeds[i] = 0.24 + Math.random() * 0.28;
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));

  const material = new THREE.PointsMaterial({
    map: createSnowSpriteTexture(),
    color: 0xffffff,
    size: 0.088,
    transparent: true,
    opacity: 0,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    sizeAttenuation: true,
  });

  const points = new THREE.Points(geometry, material);
  points.renderOrder = 1;
  points.visible = false;

  let phase: SnowPhase = 'idle';
  let phaseTimer = 0;
  let swirlEnergy = 0;
  let lightLevel = 0;

  const shake = () => {
    phase = 'shaking';
    phaseTimer = SHAKE_DURATION;
    swirlEnergy = 1.0;
    points.visible = true;

    const posAttr = geometry.getAttribute('position') as THREE.BufferAttribute;
    const arr = posAttr.array as Float32Array;

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const ix = i * 3;
      // Scatter settled floor snow upward into the lower/mid sphere with burst velocity
      if ((arr[ix + 1] ?? FLOOR_Y) <= FLOOR_Y + 0.08) {
        const angle = Math.random() * Math.PI * 2;
        const r = Math.sqrt(Math.random()) * (INNER_RADIUS - 0.35);
        arr[ix] = Math.cos(angle) * r;
        arr[ix + 1] = FLOOR_Y + Math.random() * 0.8;
        arr[ix + 2] = Math.sin(angle) * r;
      }

      const x = arr[ix] ?? 0;
      const z = arr[ix + 2] ?? 0;
      velocities[ix] = -z * 1.45 + (Math.random() - 0.5) * 2.8;
      velocities[ix + 1] = 1.6 + Math.random() * 3.1;
      velocities[ix + 2] = x * 1.45 + (Math.random() - 0.5) * 2.8;
    }
    posAttr.needsUpdate = true;
  };

  const update = (dt: number, elapsed: number): SnowUpdateResult => {
    const clampedDt = Math.min(dt, 0.05);

    if (phase === 'idle') {
      lightLevel = Math.max(0, lightLevel - clampedDt * 2.0);
      material.opacity = 0;
      points.visible = false;
      return { lightLevel };
    }

    let speedScale = 1.0;

    if (phase === 'shaking') {
      phaseTimer -= clampedDt;
      lightLevel = Math.min(1, lightLevel + clampedDt * 3.0);
      material.opacity = Math.min(0.9, material.opacity + clampedDt * 3.2);
      swirlEnergy = 1.0;
      if (phaseTimer <= 0) {
        phase = 'falling';
        phaseTimer = HOLD_DURATION;
      }
    } else if (phase === 'falling') {
      phaseTimer -= clampedDt;
      lightLevel = Math.min(1, lightLevel + clampedDt * 3.0);
      material.opacity = 0.9;
      swirlEnergy = Math.max(0, swirlEnergy - clampedDt * 0.38);
      if (phaseTimer <= 0) {
        phase = 'settling';
        phaseTimer = FADE_DURATION;
      }
    } else if (phase === 'settling') {
      phaseTimer = Math.max(0, phaseTimer - clampedDt);
      const t = phaseTimer / FADE_DURATION; // 1 -> 0
      const smooth = t * t * (3 - 2 * t);
      speedScale = smooth;
      lightLevel = smooth;
      material.opacity = 0.9 * smooth;
      swirlEnergy = 0;

      if (phaseTimer <= 0) {
        phase = 'idle';
        lightLevel = 0;
        material.opacity = 0;
        points.visible = false;
        return { lightLevel };
      }
    }

    const posAttr = geometry.getAttribute('position') as THREE.BufferAttribute;
    const arr = posAttr.array as Float32Array;

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const ix = i * 3;
      let x = arr[ix] ?? 0;
      let y = arr[ix + 1] ?? 0;
      let z = arr[ix + 2] ?? 0;

      let vx = velocities[ix] ?? 0;
      let vy = velocities[ix + 1] ?? 0;
      let vz = velocities[ix + 2] ?? 0;

      const pPhase = phases[i] ?? 0;
      const baseSpeed = (speeds[i] ?? 0.25) * speedScale;

      const swayX = Math.sin(elapsed * 0.9 + pPhase) * 0.14 * speedScale;
      const swayZ = Math.cos(elapsed * 0.75 + pPhase * 1.3) * 0.14 * speedScale;

      if (swirlEnergy > 0.02) {
        const swirl = swirlEnergy * 2.4;
        vx += (-z * swirl - vx * 0.9 + Math.sin(elapsed * 4 + pPhase) * swirlEnergy * 1.6) * clampedDt;
        vz += (x * swirl - vz * 0.9 + Math.cos(elapsed * 3.7 + pPhase) * swirlEnergy * 1.6) * clampedDt;
        const targetVy = -baseSpeed + swirlEnergy * 0.85 * Math.sin(elapsed * 3.2 + pPhase);
        vy += (targetVy - vy) * 1.5 * clampedDt;
      } else {
        vx += (swayX - vx) * 2.4 * clampedDt;
        vz += (swayZ - vz) * 2.4 * clampedDt;
        vy += (-baseSpeed - vy) * 2.4 * clampedDt;
      }

      x += vx * clampedDt;
      y += vy * clampedDt;
      z += vz * clampedDt;

      // Confine inside spherical glass dome
      const dy = y - GLOBE_CENTER_Y;
      const distSq = x * x + dy * dy + z * z;
      if (distSq > INNER_RADIUS * INNER_RADIUS) {
        const dist = Math.sqrt(distSq);
        const nx = x / dist;
        const ny = dy / dist;
        const nz = z / dist;
        x = nx * (INNER_RADIUS - 0.02);
        y = GLOBE_CENTER_Y + ny * (INNER_RADIUS - 0.02);
        z = nz * (INNER_RADIUS - 0.02);

        const dot = vx * nx + vy * ny + vz * nz;
        if (dot > 0) {
          vx -= 1.45 * dot * nx;
          vy -= 1.45 * dot * ny;
          vz -= 1.45 * dot * nz;
        }
      }

      if (y < FLOOR_Y) {
        if (swirlEnergy > 0.25) {
          y = FLOOR_Y;
          vy = Math.abs(vy) * 0.45 + swirlEnergy * 0.9;
        } else if (phase === 'falling') {
          // Keep steady snowfall cycling while within the 10s post-shake window
          const rx = (Math.random() - 0.5) * 4.4;
          const rz = (Math.random() - 0.5) * 4.4;
          const r2 = rx * rx + rz * rz;
          if (r2 < (INNER_RADIUS - 0.4) * (INNER_RADIUS - 0.4)) {
            const maxDy = Math.sqrt(INNER_RADIUS * INNER_RADIUS - r2);
            x = rx;
            z = rz;
            y = GLOBE_CENTER_Y + maxDy * (0.55 + Math.random() * 0.4);
          } else {
            x = (Math.random() - 0.5) * 2.2;
            z = (Math.random() - 0.5) * 2.2;
            y = GLOBE_CENTER_Y + 2.3;
          }
          vx = 0;
          vy = -baseSpeed;
          vz = 0;
        } else {
          // During gradual settling, let flakes rest on the ground instead of respawning
          y = FLOOR_Y;
          vx = 0;
          vy = 0;
          vz = 0;
        }
      }

      arr[ix] = x;
      arr[ix + 1] = y;
      arr[ix + 2] = z;
      velocities[ix] = vx;
      velocities[ix + 1] = vy;
      velocities[ix + 2] = vz;
    }

    posAttr.needsUpdate = true;
    return { lightLevel };
  };

  return { points, shake, update };
}
