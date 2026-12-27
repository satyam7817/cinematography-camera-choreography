// threejs_loader.js — Arc-Length & Kinematics-Aware Three.js Camera Move Player (Y-up, meters)
import * as THREE from 'three';

export const EASINGS = {
  linear: (t) => t,
  easeInOutCubic: (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
  easeInOutQuad: (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2),
  easeInOutSine: (t) => -(Math.cos(Math.PI * t) - 1) / 2,
  easeOutQuart: (t) => 1 - Math.pow(1 - t, 4),
  easeInOutExpo: (t) =>
    t === 0 ? 0 : t === 1 ? 1 : t < 0.5 ? Math.pow(2, 20 * t - 10) / 2 : (2 - Math.pow(2, -20 * t + 10)) / 2,
};

function sampleScalar(kfs, u) {
  if (!kfs || kfs.length === 0) return 0;
  if (u <= kfs[0].t) return kfs[0].v;
  if (u >= kfs[kfs.length - 1].t) return kfs[kfs.length - 1].v;
  for (let i = 0; i < kfs.length - 1; i++) {
    const a = kfs[i], b = kfs[i + 1];
    if (u >= a.t && u <= b.t) {
      const f = (u - a.t) / Math.max(1e-6, b.t - a.t);
      return a.v + (b.v - a.v) * f;
    }
  }
  return kfs[kfs.length - 1].v;
}

export class CameraMovePlayer {
  constructor(moveSpec) {
    this.spec = moveSpec;
    this.ease = EASINGS[moveSpec.easing] || EASINGS.easeInOutCubic;
    const posPts = moveSpec.tracks.position.map((k) => new THREE.Vector3(...k.v));
    const tgtPts = moveSpec.tracks.target.map((k) => new THREE.Vector3(...k.v));
    this.posCurve = posPts.length >= 2 ? new THREE.CatmullRomCurve3(posPts) : null;
    this.tgtCurve = tgtPts.length >= 2 ? new THREE.CatmullRomCurve3(tgtPts) : null;
    this.arcLengthM = this.posCurve ? this.posCurve.getLength() : 0;
    this.staticPos = posPts[0] || new THREE.Vector3(0, 1.6, 4.5);
    this.staticTgt = tgtPts[0] || new THREE.Vector3(0, 1.4, 0);
  }

  static async loadFromURL(url) {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`Failed to fetch camera move: ${res.status}`);
    return new CameraMovePlayer(await res.json());
  }

  applyToCamera(camera, normalizedTime, elapsedSec = 0, shakeEnabled = true) {
    const t0 = Math.min(1, Math.max(0, normalizedTime));
    const u = Math.min(1, Math.max(0, this.ease(t0)));
    const pos = this.posCurve ? this.posCurve.getPointAt(u) : this.staticPos.clone();
    const tgt = this.tgtCurve ? this.tgtCurve.getPointAt(u) : this.staticTgt.clone();

    const eps = 0.002;
    const uPrev = this.ease(Math.max(0, t0 - eps));
    const uNext = this.ease(Math.min(1, t0 + eps));
    const duDt = ((uNext - uPrev) / (2 * eps)) / Math.max(0.05, this.spec.duration_sec);
    const scrollMps = (this.spec.environment && this.spec.environment.world_scroll_mps) || 0;
    const instSpeedMps = Math.abs(duDt * this.arcLengthM) + scrollMps;

    if (shakeEnabled && this.spec.shake && this.spec.shake.enabled) {
      const amp = this.spec.shake.amplitude || 0.03;
      const freq = this.spec.shake.frequency || 4.5;
      const sx = (Math.sin(elapsedSec * freq) * 0.7 + Math.sin(elapsedSec * freq * 1.63 + 1.2) * 0.3) * amp;
      const sy = (Math.cos(elapsedSec * freq * 1.15) * 0.7 + Math.sin(elapsedSec * freq * 2.1 + 0.5) * 0.3) * amp * 0.85;
      pos.x += sx;
      pos.y += sy;
      tgt.x += sx * 0.6;
      tgt.y += sy * 0.6;
    }

    camera.position.copy(pos);
    camera.fov = sampleScalar(this.spec.tracks.fov, u);
    camera.updateProjectionMatrix();
    camera.lookAt(tgt);

    const rollDeg = sampleScalar(this.spec.tracks.roll_deg, u);
    if (Math.abs(rollDeg) > 1e-4) {
      camera.rotateZ(THREE.MathUtils.degToRad(rollDeg));
    }
    return {
      position: pos,
      target: tgt,
      fov: camera.fov,
      rollDeg,
      arcLengthM: this.arcLengthM,
      speedMps: instSpeedMps,
      speedKmh: instSpeedMps * 3.6,
      distanceToTargetM: pos.distanceTo(tgt),
      timeScale: sampleScalar(this.spec.tracks.time_scale, u),
    };
  }
}
