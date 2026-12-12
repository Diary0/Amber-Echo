import { soundEngine } from './audio';
import { LEVELS } from './levels';
import {
  AmberOrb,
  DustMote,
  EchoWave,
  HudSnapshot,
  InputState,
  LevelCompleteStats,
  LevelDef,
  Particle,
  PlayerState,
  RuntimeBoulder,
  RuntimeCheckpoint,
  RuntimeGate,
  RuntimeLaser,
  RuntimePlatform,
  RuntimePressurePlate,
  RuntimeProjectile,
  RuntimeShard,
  RuntimeSpike,
  RuntimeSwitch,
  RuntimeTurret,
  SavedProgress,
} from './types';

// Tuned mobile-forgiving platformer constants
const GRAVITY = 1300;
const MAX_FALL_SPEED = 780;
const MOVE_SPEED = 280;
const GROUND_ACCEL = 2350;
const AIR_ACCEL = 1650;
const GROUND_FRICTION = 2100;
const AIR_FRICTION = 420;
const JUMP_VELOCITY = -595;
const COYOTE_TIME = 0.14;
const JUMP_BUFFER_TIME = 0.14;
const CRUMBLE_DURATION = 0.8;

export const ECHO_COOLDOWN = 3.2;
export const ECHO_REVEAL_DURATION = 4.5;
const ECHO_SPEED = 470;
const ECHO_MAX_RADIUS = 640;

const AMBER_THROW_SPEED = 720;
const AMBER_MAX_RANGE = 310;
const AMBER_FIELD_RADIUS = 118;
const AMBER_RECALL_SPEED = 1180;

const STORAGE_KEY = 'amber_echo_progress_v3';

export function formatTimeMs(ms: number): string {
  const safe = Math.max(0, Math.floor(ms));
  const totalSec = Math.floor(safe / 1000);
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  const centis = Math.floor((safe % 1000) / 10);
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}.${String(centis).padStart(2, '0')}`;
}

export function loadProgress(): SavedProgress {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<SavedProgress>;
      return {
        unlockedLevel:
          typeof parsed.unlockedLevel === 'number'
            ? Math.min(LEVELS.length - 1, Math.max(0, parsed.unlockedLevel))
            : 0,
        bestShards: parsed.bestShards || {},
        bestTimes: parsed.bestTimes || {},
        bestDeaths: parsed.bestDeaths || {},
        completedLevels: Array.isArray(parsed.completedLevels) ? parsed.completedLevels : [],
        totalDeaths: typeof parsed.totalDeaths === 'number' ? Math.max(0, parsed.totalDeaths) : 0,
      };
    }
  } catch {
    // Ignore storage errors
  }
  return {
    unlockedLevel: 0,
    bestShards: {},
    bestTimes: {},
    bestDeaths: {},
    completedLevels: [],
    totalDeaths: 0,
  };
}

export function saveProgress(progress: SavedProgress): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Ignore storage errors
  }
}

interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

function rectsOverlap(a: Rect, b: Rect): boolean {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

function circleIntersectsRect(cx: number, cy: number, r: number, rect: Rect): boolean {
  const closestX = Math.max(rect.x, Math.min(cx, rect.x + rect.w));
  const closestY = Math.max(rect.y, Math.min(cy, rect.y + rect.h));
  const dx = cx - closestX;
  const dy = cy - closestY;
  return dx * dx + dy * dy <= r * r;
}

function raycastRect(
  ox: number,
  oy: number,
  dx: number,
  dy: number,
  maxDist: number,
  rect: Rect
): number | null {
  let tmin = 0;
  let tmax = maxDist;

  if (Math.abs(dx) < 1e-6) {
    if (ox < rect.x || ox > rect.x + rect.w) return null;
  } else {
    const invD = 1 / dx;
    let t1 = (rect.x - ox) * invD;
    let t2 = (rect.x + rect.w - ox) * invD;
    if (t1 > t2) [t1, t2] = [t2, t1];
    tmin = Math.max(tmin, t1);
    tmax = Math.min(tmax, t2);
    if (tmin > tmax) return null;
  }

  if (Math.abs(dy) < 1e-6) {
    if (oy < rect.y || oy > rect.y + rect.h) return null;
  } else {
    const invD = 1 / dy;
    let t1 = (rect.y - oy) * invD;
    let t2 = (rect.y + rect.h - oy) * invD;
    if (t1 > t2) [t1, t2] = [t2, t1];
    tmin = Math.max(tmin, t1);
    tmax = Math.min(tmax, t2);
    if (tmin > tmax) return null;
  }

  return tmin >= 0 && tmin <= maxDist ? tmin : null;
}

function rayCircleIntersection(
  ox: number,
  oy: number,
  dx: number,
  dy: number,
  maxDist: number,
  cx: number,
  cy: number,
  r: number
): [number, number] | null {
  const fx = ox - cx;
  const fy = oy - cy;
  const b = 2 * (fx * dx + fy * dy);
  const c = fx * fx + fy * fy - r * r;
  const disc = b * b - 4 * c;
  if (disc < 0) return null;
  const sqrtDisc = Math.sqrt(disc);
  const t1 = (-b - sqrtDisc) * 0.5;
  const t2 = (-b + sqrtDisc) * 0.5;
  if (t2 < 0 || t1 > maxDist) return null;
  return [Math.max(0, t1), Math.min(maxDist, t2)];
}

function pointToSegmentDist(
  px: number,
  py: number,
  ax: number,
  ay: number,
  bx: number,
  by: number
): { dist: number; along: number } {
  const vx = bx - ax;
  const vy = by - ay;
  const lenSq = vx * vx + vy * vy;
  if (lenSq < 1e-6) {
    return { dist: Math.hypot(px - ax, py - ay), along: 0 };
  }
  const t = Math.max(0, Math.min(1, ((px - ax) * vx + (py - ay) * vy) / lenSq));
  const cx = ax + t * vx;
  const cy = ay + t * vy;
  return { dist: Math.hypot(px - cx, py - cy), along: t * Math.sqrt(lenSq) };
}

export class GameEngine {
  public level: LevelDef = LEVELS[0];
  public levelIndex = 0;

  public player!: PlayerState;
  public platforms: RuntimePlatform[] = [];
  public spikes: RuntimeSpike[] = [];
  public boulders: RuntimeBoulder[] = [];
  public lasers: RuntimeLaser[] = [];
  public turrets: RuntimeTurret[] = [];
  public projectiles: RuntimeProjectile[] = [];
  public switches: RuntimeSwitch[] = [];
  public pressurePlates: RuntimePressurePlate[] = [];
  public gates: RuntimeGate[] = [];
  public shards: RuntimeShard[] = [];
  public checkpoints: RuntimeCheckpoint[] = [];

  public echoWaves: EchoWave[] = [];
  public echoCooldown = 0;

  public amberOrb!: AmberOrb;
  public particles: Particle[] = [];
  public dust: DustMote[] = [];

  public camera = {
    x: 0,
    y: 0,
    lookAheadX: 0,
    lookAheadY: 0,
    shakeTime: 0,
    shakeIntensity: 0,
  };

  public time = 0;
  public elapsedTimeMs = 0;
  public deaths = 0;
  public portalAnim = 0;
  public levelCompleted = false;

  public input: InputState = {
    moveX: 0,
    jumpPressed: false,
    jumpJustPressed: false,
    echoJustPressed: false,
    isAiming: false,
    aimAngle: -0.35,
    aimPower: 1,
    pendingThrow: null,
    pendingRecall: false,
  };

  private onLevelCompleteCallback: ((stats: LevelCompleteStats) => void) | null = null;
  private onHudUpdateCallback: ((snapshot: HudSnapshot) => void) | null = null;
  private hudSyncTimer = 0;
  private projCounter = 0;

  constructor() {
    this.loadLevel(0);
  }

  public setCallbacks(
    onLevelComplete: (stats: LevelCompleteStats) => void,
    onHudUpdate: (snapshot: HudSnapshot) => void
  ): void {
    this.onLevelCompleteCallback = onLevelComplete;
    this.onHudUpdateCallback = onHudUpdate;
  }

  public clearInputs(): void {
    this.input.moveX = 0;
    this.input.jumpPressed = false;
    this.input.jumpJustPressed = false;
    this.input.echoJustPressed = false;
    this.input.isAiming = false;
    this.input.pendingThrow = null;
    this.input.pendingRecall = false;
  }

  public loadLevel(index: number): void {
    const safeIndex = Math.max(0, Math.min(LEVELS.length - 1, index));
    this.levelIndex = safeIndex;
    this.level = LEVELS[safeIndex];
    this.levelCompleted = false;
    this.deaths = 0;
    this.elapsedTimeMs = 0;
    this.echoWaves = [];
    this.echoCooldown = 0;
    this.particles = [];
    this.projectiles = [];
    soundEngine.stopAmberHum();

    this.platforms = this.level.platforms.map((p) => ({
      ...p,
      curX: p.x,
      curY: p.y,
      prevX: p.x,
      prevY: p.y,
      moveT: p.phaseOffset ?? 0,
      revealTimer: 0,
      frozen: false,
      crumbleState: 'intact',
      crumbleTimer: 0,
    }));

    this.spikes = this.level.spikes.map((s) => ({
      ...s,
      revealTimer: 0,
    }));

    this.boulders = this.level.boulders.map((b) => ({
      ...b,
      curX: b.x,
      curY: b.y,
      vy: 0,
      state: 'idle',
      stateTimer: 0,
      revealTimer: 0,
      frozen: false,
    }));

    this.lasers = this.level.lasers.map((l) => ({
      ...l,
      angle: l.minAngle,
      sweepT: l.phaseOffset ?? 0,
      endX: l.x,
      endY: l.y,
      beamLength: l.maxLength ?? 900,
      revealTimer: 0,
      frozen: false,
      stasisStartDist: null,
      stasisEndDist: null,
    }));

    this.turrets = (this.level.turrets ?? []).map((t) => ({
      ...t,
      cooldown: t.initialDelay ?? t.fireInterval * 0.6,
      chargeRatio: 0,
      frozen: false,
    }));

    this.switches = this.level.switches.map((sw) => ({
      ...sw,
      activated: false,
      activeTimer: 0,
      revealTimer: 0,
      pulseAnim: 0,
    }));

    this.pressurePlates = (this.level.pressurePlates ?? []).map((pp) => ({
      ...pp,
      pressed: false,
      pressDepth: 0,
      revealTimer: 0,
    }));

    this.gates = this.level.gates.map((g) => ({
      ...g,
      curY: g.y,
      openProgress: 0,
      frozen: false,
      timeRemaining: 0,
      maxTime: g.timedDuration ?? 0,
    }));

    this.shards = this.level.shards.map((sh, i) => ({
      ...sh,
      collected: false,
      revealTimer: 0,
      bobPhase: i * 1.7,
    }));

    this.checkpoints = this.level.checkpoints.map((cp) => ({
      ...cp,
      activated: false,
      glowProgress: 0,
    }));

    this.player = {
      x: this.level.spawn.x,
      y: this.level.spawn.y,
      vx: 0,
      vy: 0,
      w: 22,
      h: 30,
      facing: 1,
      onGround: false,
      coyoteTimer: 0,
      jumpBufferTimer: 0,
      jumpHeld: false,
      alive: true,
      respawnTimer: 0,
      bobPhase: 0,
      tail: [],
      spawnX: this.level.spawn.x,
      spawnY: this.level.spawn.y,
      standingPlatformId: null,
    };

    this.resetAmberOrb();
    this.initDust();

    this.camera.x = this.player.x;
    this.camera.y = this.player.y - 30;
    this.camera.lookAheadX = 60;
    this.camera.lookAheadY = 0;
    this.camera.shakeTime = 0;

    this.spawnParticles(this.player.x + 11, this.player.y + 15, '#7CE8FF', 16, 120);
    this.emitHudSnapshot();
  }

  private resetAmberOrb(): void {
    soundEngine.stopAmberHum();
    this.amberOrb = {
      state: 'idle',
      x: this.player ? this.player.x + 11 : 0,
      y: this.player ? this.player.y + 15 : 0,
      vx: 0,
      vy: 0,
      originX: 0,
      originY: 0,
      traveled: 0,
      maxRange: AMBER_MAX_RANGE,
      fieldRadius: AMBER_FIELD_RADIUS,
      currentFieldRadius: 0,
      fieldAge: 0,
      trail: [],
    };
  }

  private initDust(): void {
    this.dust = [];
    const count = Math.min(110, Math.floor((this.level.width * this.level.height) / 22000));
    for (let i = 0; i < count; i++) {
      this.dust.push({
        x: Math.random() * this.level.width,
        y: Math.random() * this.level.height,
        vx: (Math.random() - 0.5) * 14,
        vy: -4 - Math.random() * 10,
        size: 1 + Math.random() * 2.1,
        alpha: 0.15 + Math.random() * 0.45,
        phase: Math.random() * Math.PI * 2,
      });
    }
  }

  public addScreenShake(intensity: number, duration: number): void {
    this.camera.shakeIntensity = Math.max(this.camera.shakeIntensity, intensity);
    this.camera.shakeTime = Math.max(this.camera.shakeTime, duration);
  }

  public spawnParticles(
    x: number,
    y: number,
    color: string,
    count: number,
    speed: number,
    gravity = 0
  ): void {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const mag = (0.3 + Math.random() * 0.7) * speed;
      const life = 0.35 + Math.random() * 0.45;
      this.particles.push({
        x,
        y,
        vx: Math.cos(angle) * mag,
        vy: Math.sin(angle) * mag,
        life,
        maxLife: life,
        size: 1.5 + Math.random() * 2.8,
        color,
        alpha: 1,
        gravity,
      });
    }
  }

  public getHudSnapshot(): HudSnapshot {
    return {
      levelIndex: this.levelIndex,
      levelName: this.level.name,
      totalLevels: LEVELS.length,
      shardsCollected: this.shards.filter((s) => s.collected).length,
      totalShards: this.shards.length,
      echoCooldownRatio: Math.max(0, Math.min(1, this.echoCooldown / ECHO_COOLDOWN)),
      echoReady: this.echoCooldown <= 0.01,
      orbState: this.amberOrb.state,
      deaths: this.deaths,
      elapsedTimeMs: this.elapsedTimeMs,
    };
  }

  private emitHudSnapshot(): void {
    if (this.onHudUpdateCallback) {
      this.onHudUpdateCallback(this.getHudSnapshot());
    }
  }

  public triggerEcho(): void {
    if (!this.player.alive || this.echoCooldown > 0) return;
    this.echoCooldown = ECHO_COOLDOWN;
    const cx = this.player.x + this.player.w * 0.5;
    const cy = this.player.y + this.player.h * 0.5;
    this.echoWaves.push({
      x: cx,
      y: cy,
      radius: 12,
      maxRadius: ECHO_MAX_RADIUS,
      speed: ECHO_SPEED,
      alpha: 1,
      hitIds: new Set<string>(),
    });
    soundEngine.playEchoPulse();
    this.spawnParticles(cx, cy, '#7CE8FF', 18, 150);
    this.addScreenShake(2.2, 0.14);
    this.emitHudSnapshot();
  }

  public throwAmberOrb(angle: number): void {
    if (!this.player.alive) return;
    const cx = this.player.x + this.player.w * 0.5;
    const cy = this.player.y + this.player.h * 0.5;
    soundEngine.stopAmberHum();
    this.amberOrb.state = 'flying';
    this.amberOrb.x = cx;
    this.amberOrb.y = cy;
    this.amberOrb.originX = cx;
    this.amberOrb.originY = cy;
    this.amberOrb.vx = Math.cos(angle) * AMBER_THROW_SPEED;
    this.amberOrb.vy = Math.sin(angle) * AMBER_THROW_SPEED;
    this.amberOrb.traveled = 0;
    this.amberOrb.currentFieldRadius = 0;
    this.amberOrb.fieldAge = 0;
    this.amberOrb.trail = [{ x: cx, y: cy }];
    soundEngine.playAmberThrow();
    this.spawnParticles(cx, cy, '#FFD27D', 10, 110);
    this.emitHudSnapshot();
  }

  public recallAmberOrb(): void {
    if (this.amberOrb.state === 'idle' || this.amberOrb.state === 'recalling') return;
    this.amberOrb.state = 'recalling';
    this.amberOrb.currentFieldRadius = 0;
    soundEngine.playAmberRecall();
    this.spawnParticles(this.amberOrb.x, this.amberOrb.y, '#FFAA2B', 14, 140);
    this.emitHudSnapshot();
  }

  public computeAimTrajectory(angle: number): { points: Array<{ x: number; y: number }>; hitWall: boolean } {
    const cx = this.player.x + this.player.w * 0.5;
    const cy = this.player.y + this.player.h * 0.5;
    const dx = Math.cos(angle);
    const dy = Math.sin(angle);
    const step = 18;
    const points: Array<{ x: number; y: number }> = [];
    let hitWall = false;

    for (let dist = 24; dist <= AMBER_MAX_RANGE; dist += step) {
      const px = cx + dx * dist;
      const py = cy + dy * dist;

      let blocked = false;
      for (const p of this.platforms) {
        if (p.kind === 'crumbling' && p.crumbleState === 'broken') continue;
        if (p.kind === 'hidden' && p.revealTimer <= 0.05) continue;
        if (px >= p.curX && px <= p.curX + p.w && py >= p.curY && py <= p.curY + p.h) {
          blocked = true;
          break;
        }
      }
      if (!blocked) {
        for (const g of this.gates) {
          if (px >= g.x && px <= g.x + g.w && py >= g.curY && py <= g.curY + g.h) {
            blocked = true;
            break;
          }
        }
      }
      if (!blocked) {
        for (const b of this.boulders) {
          if (b.state === 'broken') continue;
          if (px >= b.curX && px <= b.curX + b.w && py >= b.curY && py <= b.curY + b.h) {
            blocked = true;
            break;
          }
        }
      }

      points.push({ x: px, y: py });
      if (blocked) {
        hitWall = true;
        break;
      }
    }

    return { points, hitWall };
  }

  public updateAmbientOnly(rawDt: number): void {
    const dt = Math.min(rawDt, 0.05);
    this.time += dt;
    this.portalAnim += dt;
    this.updateDust(dt);
    this.updateParticles(dt);
    this.player.bobPhase += dt * 3.1;
  }

  public update(rawDt: number): void {
    const dt = Math.min(rawDt, 0.05);
    this.time += dt;
    this.portalAnim += dt;
    if (!this.levelCompleted) {
      this.elapsedTimeMs += dt * 1000;
    }

    if (this.input.echoJustPressed) {
      this.triggerEcho();
      this.input.echoJustPressed = false;
    }
    if (this.input.pendingRecall) {
      this.recallAmberOrb();
      this.input.pendingRecall = false;
    }
    if (this.input.pendingThrow) {
      this.throwAmberOrb(this.input.pendingThrow.angle);
      this.input.pendingThrow = null;
    }

    if (this.echoCooldown > 0) {
      this.echoCooldown = Math.max(0, this.echoCooldown - dt);
    }

    this.updateEchoWaves(dt);
    this.updateAmberOrb(dt);
    this.updatePlatforms(dt);
    this.updateBoulders(dt);
    this.updateGatesAndSwitches(dt);
    this.updateLasers(dt);
    this.updateTurretsAndProjectiles(dt);

    if (!this.levelCompleted) {
      this.updatePlayer(dt);
    }

    this.updateCollectibles(dt);
    this.updateDust(dt);
    this.updateParticles(dt);
    this.updateCamera(dt);

    this.input.jumpJustPressed = false;

    this.hudSyncTimer += dt;
    if (this.hudSyncTimer >= 0.05) {
      this.hudSyncTimer = 0;
      this.emitHudSnapshot();
    }
  }

  private updateEchoWaves(dt: number): void {
    for (const p of this.platforms) {
      if (p.revealTimer > 0) p.revealTimer = Math.max(0, p.revealTimer - dt);
    }
    for (const s of this.spikes) {
      if (s.revealTimer > 0) s.revealTimer = Math.max(0, s.revealTimer - dt);
    }
    for (const b of this.boulders) {
      if (b.revealTimer > 0) b.revealTimer = Math.max(0, b.revealTimer - dt);
    }
    for (const l of this.lasers) {
      if (l.revealTimer > 0) l.revealTimer = Math.max(0, l.revealTimer - dt);
    }
    for (const sw of this.switches) {
      if (sw.revealTimer > 0) sw.revealTimer = Math.max(0, sw.revealTimer - dt);
    }
    for (const pp of this.pressurePlates) {
      if (pp.revealTimer > 0) pp.revealTimer = Math.max(0, pp.revealTimer - dt);
    }
    for (const sh of this.shards) {
      if (sh.revealTimer > 0) sh.revealTimer = Math.max(0, sh.revealTimer - dt);
    }

    for (let i = this.echoWaves.length - 1; i >= 0; i--) {
      const w = this.echoWaves[i];
      w.radius += w.speed * dt;
      w.alpha = Math.max(0, 1 - w.radius / w.maxRadius);

      const band = 42;
      const checkRectReveal = (id: string, rx: number, ry: number, rw: number, rh: number): boolean => {
        if (w.hitIds.has(id)) return false;
        const cx = rx + rw * 0.5;
        const cy = ry + rh * 0.5;
        const dist = Math.hypot(cx - w.x, cy - w.y);
        const halfDiag = Math.hypot(rw, rh) * 0.5;
        if (dist - halfDiag <= w.radius && dist + halfDiag >= w.radius - band - halfDiag) {
          w.hitIds.add(id);
          return true;
        }
        return false;
      };

      for (const p of this.platforms) {
        if (p.kind === 'hidden' || p.kind === 'crumbling') {
          if (checkRectReveal(p.id, p.curX, p.curY, p.w, p.h)) {
            p.revealTimer = ECHO_REVEAL_DURATION;
            this.spawnParticles(p.curX + p.w * 0.5, p.curY + p.h * 0.5, '#7CE8FF', 6, 45);
          }
        }
      }

      for (const s of this.spikes) {
        if (checkRectReveal(s.id, s.x, s.y, s.w, s.h)) {
          s.revealTimer = ECHO_REVEAL_DURATION;
          this.spawnParticles(s.x + s.w * 0.5, s.y + s.h * 0.5, '#FF8FA3', 4, 40);
        }
      }

      for (const b of this.boulders) {
        if (
          checkRectReveal(b.id, b.curX, b.curY, b.w, b.h) ||
          checkRectReveal(b.id + '_trig', b.triggerX, b.triggerY, b.triggerW, b.triggerH)
        ) {
          b.revealTimer = ECHO_REVEAL_DURATION;
        }
      }

      for (const l of this.lasers) {
        if (checkRectReveal(l.id, l.x - 16, l.y - 16, 32, 32)) {
          l.revealTimer = ECHO_REVEAL_DURATION;
        }
      }

      for (const sw of this.switches) {
        if (checkRectReveal(sw.id, sw.x - sw.radius, sw.y - sw.radius, sw.radius * 2, sw.radius * 2)) {
          sw.revealTimer = ECHO_REVEAL_DURATION;
          this.spawnParticles(sw.x, sw.y, '#7CE8FF', 10, 75);
        }
      }

      for (const pp of this.pressurePlates) {
        if (checkRectReveal(pp.id, pp.x, pp.y, pp.w, pp.h)) {
          pp.revealTimer = ECHO_REVEAL_DURATION;
        }
      }

      for (const sh of this.shards) {
        if (!sh.collected && checkRectReveal(sh.id, sh.x - 14, sh.y - 14, 28, 28)) {
          sh.revealTimer = ECHO_REVEAL_DURATION;
          this.spawnParticles(sh.x, sh.y, '#E6FBFF', 6, 55);
        }
      }

      if (w.radius >= w.maxRadius) {
        this.echoWaves.splice(i, 1);
      }
    }
  }

  private updateAmberOrb(dt: number): void {
    const orb = this.amberOrb;

    if (orb.state === 'flying') {
      const stepDist = Math.hypot(orb.vx * dt, orb.vy * dt);
      const steps = Math.max(1, Math.ceil(stepDist / 8));
      const subDt = dt / steps;
      let impacted = false;

      for (let s = 0; s < steps; s++) {
        orb.x += orb.vx * subDt;
        orb.y += orb.vy * subDt;
        orb.traveled += Math.hypot(orb.vx * subDt, orb.vy * subDt);

        for (const sw of this.switches) {
          if (Math.hypot(orb.x - sw.x, orb.y - sw.y) <= sw.radius + 14) {
            this.activateSwitch(sw);
          }
        }

        for (const p of this.platforms) {
          if (p.kind === 'crumbling' && p.crumbleState === 'broken') continue;
          if (
            orb.x >= p.curX - 4 &&
            orb.x <= p.curX + p.w + 4 &&
            orb.y >= p.curY - 4 &&
            orb.y <= p.curY + p.h + 4
          ) {
            impacted = true;
            break;
          }
        }
        if (!impacted) {
          for (const g of this.gates) {
            if (orb.x >= g.x - 4 && orb.x <= g.x + g.w + 4 && orb.y >= g.curY - 4 && orb.y <= g.curY + g.h + 4) {
              impacted = true;
              break;
            }
          }
        }
        if (!impacted) {
          for (const b of this.boulders) {
            if (b.state === 'broken') continue;
            if (orb.x >= b.curX - 4 && orb.x <= b.curX + b.w + 4 && orb.y >= b.curY - 4 && orb.y <= b.curY + b.h + 4) {
              impacted = true;
              break;
            }
          }
        }

        if (impacted || orb.traveled >= orb.maxRange) {
          this.deployAmberField();
          break;
        }
      }

      orb.trail.push({ x: orb.x, y: orb.y });
      if (orb.trail.length > 14) orb.trail.shift();
    } else if (orb.state === 'active') {
      orb.fieldAge += dt;
      orb.currentFieldRadius += (orb.fieldRadius - orb.currentFieldRadius) * Math.min(1, dt * 16);

      for (const sw of this.switches) {
        if (!sw.activated && Math.hypot(orb.x - sw.x, orb.y - sw.y) <= orb.currentFieldRadius * 0.45) {
          this.activateSwitch(sw);
        }
      }

      if (Math.random() < dt * 10) {
        const a = Math.random() * Math.PI * 2;
        const r = Math.random() * orb.currentFieldRadius * 0.85;
        this.particles.push({
          x: orb.x + Math.cos(a) * r,
          y: orb.y + Math.sin(a) * r,
          vx: (Math.random() - 0.5) * 8,
          vy: -6 - Math.random() * 10,
          life: 0.7,
          maxLife: 0.7,
          size: 1.5 + Math.random() * 1.8,
          color: '#FFD27D',
          alpha: 0.85,
        });
      }
    } else if (orb.state === 'recalling') {
      const targetX = this.player.x + this.player.w * 0.5;
      const targetY = this.player.y + this.player.h * 0.5;
      const dx = targetX - orb.x;
      const dy = targetY - orb.y;
      const dist = Math.hypot(dx, dy);

      orb.trail.push({ x: orb.x, y: orb.y });
      if (orb.trail.length > 16) orb.trail.shift();

      if (dist <= AMBER_RECALL_SPEED * dt + 14) {
        orb.state = 'idle';
        orb.trail = [];
        this.spawnParticles(targetX, targetY, '#FFD27D', 10, 95);
        this.emitHudSnapshot();
      } else {
        orb.x += (dx / dist) * AMBER_RECALL_SPEED * dt;
        orb.y += (dy / dist) * AMBER_RECALL_SPEED * dt;
      }
    }
  }

  private deployAmberField(): void {
    this.amberOrb.state = 'active';
    this.amberOrb.vx = 0;
    this.amberOrb.vy = 0;
    this.amberOrb.currentFieldRadius = 18;
    this.amberOrb.fieldAge = 0;
    this.amberOrb.trail = [];
    soundEngine.playAmberImpact();
    this.spawnParticles(this.amberOrb.x, this.amberOrb.y, '#FFAA2B', 22, 165);
    this.spawnParticles(this.amberOrb.x, this.amberOrb.y, '#FFD27D', 12, 95);
    this.addScreenShake(3.2, 0.16);
    this.emitHudSnapshot();
  }

  private isRectInAmberField(rect: Rect): boolean {
    if (this.amberOrb.state !== 'active') return false;
    return circleIntersectsRect(
      this.amberOrb.x,
      this.amberOrb.y,
      this.amberOrb.currentFieldRadius,
      rect
    );
  }

  private isPointInAmberField(x: number, y: number, extraRadius = 0): boolean {
    if (this.amberOrb.state !== 'active') return false;
    return Math.hypot(x - this.amberOrb.x, y - this.amberOrb.y) <= this.amberOrb.currentFieldRadius + extraRadius;
  }

  private updatePlatforms(dt: number): void {
    for (const p of this.platforms) {
      p.prevX = p.curX;
      p.prevY = p.curY;
      const frozen = this.isRectInAmberField({ x: p.curX, y: p.curY, w: p.w, h: p.h });
      p.frozen = frozen;

      if (p.kind === 'moving' && p.endX !== undefined && p.endY !== undefined) {
        if (!frozen) {
          p.moveT += dt * (p.speed ?? 0.5);
          const t = (1 - Math.cos(p.moveT * Math.PI * 2)) * 0.5;
          p.curX = p.x + (p.endX - p.x) * t;
          p.curY = p.y + (p.endY - p.y) * t;
        }
      } else if (p.kind === 'crumbling') {
        if (p.crumbleState === 'shaking') {
          if (!frozen) {
            p.crumbleTimer -= dt;
            if (p.crumbleTimer <= 0) {
              p.crumbleState = 'broken';
              p.crumbleTimer = 2.6;
              this.spawnParticles(p.curX + p.w * 0.5, p.curY + p.h * 0.5, '#64748B', 14, 130, 380);
              soundEngine.playBoulderBreak();
            }
          }
        } else if (p.crumbleState === 'broken') {
          if (!frozen) {
            p.crumbleTimer -= dt;
            if (p.crumbleTimer <= 0) {
              p.crumbleState = 'intact';
              p.crumbleTimer = 0;
              this.spawnParticles(p.curX + p.w * 0.5, p.curY + p.h * 0.5, '#7CE8FF', 8, 60);
            }
          }
        }
      }
    }
  }

  private activateSwitch(sw: RuntimeSwitch): void {
    const alreadyActiveAndPermanent = sw.activated && !sw.timedDuration;
    if (alreadyActiveAndPermanent) return;

    const firstTrigger = !sw.activated || (sw.timedDuration !== undefined && sw.activeTimer < sw.timedDuration * 0.85);
    sw.activated = true;
    if (sw.timedDuration) {
      sw.activeTimer = sw.timedDuration;
    }
    sw.revealTimer = ECHO_REVEAL_DURATION;
    sw.pulseAnim = 1;

    if (firstTrigger) {
      soundEngine.playSwitch();
      this.spawnParticles(sw.x, sw.y, '#7CE8FF', 24, 160);
      this.spawnParticles(sw.x, sw.y, '#FFD27D', 12, 100);
      this.addScreenShake(4.2, 0.25);
    }
  }

  private updateGatesAndSwitches(dt: number): void {
    // 1. Update Floor Pressure Plates (pressed by player OR resting/frozen boulder!)
    const playerFootRect: Rect = {
      x: this.player.x,
      y: this.player.y + this.player.h - 6,
      w: this.player.w,
      h: 10,
    };

    for (const pp of this.pressurePlates) {
      const plateZone: Rect = { x: pp.x, y: pp.y - 12, w: pp.w, h: pp.h + 14 };
      let nowPressed = this.player.alive && rectsOverlap(playerFootRect, plateZone);

      if (!nowPressed) {
        for (const b of this.boulders) {
          if (b.state === 'broken') continue;
          if (rectsOverlap({ x: b.curX, y: b.curY, w: b.w, h: b.h + 8 }, plateZone)) {
            nowPressed = true;
            break;
          }
        }
      }

      if (nowPressed && !pp.pressed) {
        soundEngine.playPlateClick();
        this.spawnParticles(pp.x + pp.w * 0.5, pp.y, '#FFD27D', 12, 80);
      }
      pp.pressed = nowPressed;
      const targetDepth = pp.pressed ? 1 : 0;
      pp.pressDepth += (targetDepth - pp.pressDepth) * Math.min(1, dt * 14);
    }

    // 2. Update Switches (timed switches tick down unless switch OR linked gate is frozen in Amber!)
    for (const sw of this.switches) {
      if (sw.pulseAnim > 0) sw.pulseAnim = Math.max(0, sw.pulseAnim - dt * 1.5);
      if (sw.timedDuration && sw.activated) {
        const linkedGate = this.gates.find((g) => g.id === sw.gateId);
        const gateFrozen =
          linkedGate !== undefined &&
          (this.isRectInAmberField({ x: linkedGate.x, y: linkedGate.curY, w: linkedGate.w, h: linkedGate.h }) ||
            this.isRectInAmberField({ x: linkedGate.x, y: linkedGate.y, w: linkedGate.w, h: linkedGate.h }));
        const switchFrozen = this.isPointInAmberField(sw.x, sw.y, sw.radius);

        if (!gateFrozen && !switchFrozen) {
          sw.activeTimer = Math.max(0, sw.activeTimer - dt);
          if (sw.activeTimer <= 0) {
            sw.activated = false;
          }
        }
      }
    }

    // 3. Update Gates (freeze completely if gate mechanism is inside Amber Stasis Field!)
    for (const g of this.gates) {
      const gateFrozen =
        this.isRectInAmberField({ x: g.x, y: g.curY, w: g.w, h: g.h }) ||
        this.isRectInAmberField({ x: g.x, y: g.y, w: g.w, h: g.h });
      g.frozen = gateFrozen;

      const linkedSwitch = this.switches.find((s) => s.gateId === g.id);
      const linkedPlate = this.pressurePlates.find((pp) => pp.gateId === g.id);

      const switchOpen = linkedSwitch ? linkedSwitch.activated : false;
      const plateOpen = linkedPlate ? linkedPlate.pressed : false;
      const shouldOpen = switchOpen || plateOpen;

      if (linkedSwitch?.timedDuration) {
        g.timeRemaining = linkedSwitch.activeTimer;
        g.maxTime = linkedSwitch.timedDuration;
      }

      if (!gateFrozen) {
        const target = shouldOpen ? 1 : 0;
        g.openProgress += (target - g.openProgress) * Math.min(1, dt * 4.8);
        g.curY = g.y + g.openOffsetY * g.openProgress;
      }
    }
  }

  private updateBoulders(dt: number): void {
    const playerRect: Rect = {
      x: this.player.x,
      y: this.player.y,
      w: this.player.w,
      h: this.player.h,
    };

    for (const b of this.boulders) {
      const bRect: Rect = { x: b.curX, y: b.curY, w: b.w, h: b.h };
      b.frozen = b.state !== 'broken' && this.isRectInAmberField(bRect);

      if (b.state === 'idle') {
        if (
          this.player.alive &&
          !b.frozen &&
          rectsOverlap(playerRect, {
            x: b.triggerX,
            y: b.triggerY,
            w: b.triggerW,
            h: b.triggerH,
          })
        ) {
          b.state = 'shaking';
          b.stateTimer = 0.24;
          b.revealTimer = Math.max(b.revealTimer, 3.0);
          this.spawnParticles(b.curX + b.w * 0.5, b.curY + b.h, '#94A3B8', 8, 60, 220);
        }
      } else if (b.state === 'shaking') {
        if (!b.frozen) {
          b.stateTimer -= dt;
          if (b.stateTimer <= 0) {
            b.state = 'falling';
            b.vy = 40;
          }
        }
      } else if (b.state === 'falling') {
        if (!b.frozen) {
          b.vy = Math.min(620, b.vy + 1050 * dt);
          b.curY += b.vy * dt;

          // If boulder can rest on a floor pressure plate, settle cleanly on impact!
          if (b.canRestOnPlate) {
            for (const pp of this.pressurePlates) {
              if (
                rectsOverlap(
                  { x: b.curX + 4, y: b.curY, w: b.w - 8, h: b.h },
                  { x: pp.x, y: pp.y - 4, w: pp.w, h: pp.h + 16 }
                )
              ) {
                b.curY = pp.y - b.h + 4;
                b.vy = 0;
                b.state = 'resting';
                soundEngine.playLand(1);
                this.addScreenShake(4.2, 0.2);
                this.spawnParticles(b.curX + b.w * 0.5, b.curY + b.h, '#FFD27D', 14, 110, 260);
                break;
              }
            }
          }

          if (b.state === 'resting') continue;

          let hitGround = false;
          for (const p of this.platforms) {
            if (p.kind === 'hidden' || (p.kind === 'crumbling' && p.crumbleState === 'broken')) continue;
            if (p.isWall) continue;
            if (
              rectsOverlap(
                { x: b.curX + 4, y: b.curY, w: b.w - 8, h: b.h },
                { x: p.curX, y: p.curY, w: p.w, h: p.h }
              )
            ) {
              hitGround = true;
              break;
            }
          }
          if (b.curY > this.level.height + 40) hitGround = true;

          if (hitGround) {
            b.state = 'broken';
            b.stateTimer = 1.65;
            soundEngine.playBoulderBreak();
            this.addScreenShake(4.5, 0.22);
            this.spawnParticles(b.curX + b.w * 0.5, b.curY + b.h * 0.5, '#64748B', 20, 180, 420);
          }
        }
      } else if (b.state === 'broken') {
        b.stateTimer -= dt;
        if (b.stateTimer <= 0) {
          b.state = 'idle';
          b.curX = b.x;
          b.curY = b.y;
          b.vy = 0;
          this.spawnParticles(b.curX + b.w * 0.5, b.curY + b.h * 0.5, '#475569', 8, 50);
        }
      }
    }
  }

  private updateTurretsAndProjectiles(dt: number): void {
    // 1. Update Wall Turrets
    for (const t of this.turrets) {
      t.frozen = this.isPointInAmberField(t.x, t.y, 16);
      if (t.frozen) continue;

      t.cooldown -= dt;
      t.chargeRatio = Math.max(0, Math.min(1, 1 - t.cooldown / Math.min(0.45, t.fireInterval)));

      if (t.cooldown <= 0) {
        t.cooldown = t.fireInterval;
        t.chargeRatio = 0;
        const mag = Math.hypot(t.dirX, t.dirY) || 1;
        const ux = t.dirX / mag;
        const uy = t.dirY / mag;
        this.projectiles.push({
          id: `proj_${++this.projCounter}`,
          x: t.x + ux * 14,
          y: t.y + uy * 14,
          vx: ux * t.projectileSpeed,
          vy: uy * t.projectileSpeed,
          radius: 7,
          life: 4.5,
          frozen: false,
        });
        soundEngine.playTurretFire();
        this.spawnParticles(t.x + ux * 12, t.y + uy * 12, '#FF8FA3', 6, 75);
      }
    }

    // 2. Update Energy Darts
    const playerHurtbox: Rect = {
      x: this.player.x + 4,
      y: this.player.y + 5,
      w: this.player.w - 8,
      h: this.player.h - 8,
    };

    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const pr = this.projectiles[i];
      pr.frozen = this.isPointInAmberField(pr.x, pr.y, pr.radius);

      if (pr.frozen) {
        continue;
      }

      pr.life -= dt;
      if (pr.life <= 0) {
        this.projectiles.splice(i, 1);
        continue;
      }

      pr.x += pr.vx * dt;
      pr.y += pr.vy * dt;

      // Check shield collision against boulders (frozen, falling, or resting!)
      let blocked = false;
      for (const b of this.boulders) {
        if (b.state === 'broken') continue;
        if (circleIntersectsRect(pr.x, pr.y, pr.radius, { x: b.curX, y: b.curY, w: b.w, h: b.h })) {
          blocked = true;
          soundEngine.playShieldBlock();
          this.spawnParticles(pr.x, pr.y, b.frozen ? '#FFD27D' : '#FF8FA3', 12, 130);
          break;
        }
      }

      // Check solid walls/platforms/gates
      if (!blocked) {
        for (const p of this.platforms) {
          if (p.kind === 'hidden' || (p.kind === 'crumbling' && p.crumbleState === 'broken')) continue;
          if (circleIntersectsRect(pr.x, pr.y, pr.radius - 2, { x: p.curX, y: p.curY, w: p.w, h: p.h })) {
            blocked = true;
            this.spawnParticles(pr.x, pr.y, '#FF8FA3', 7, 85);
            break;
          }
        }
      }
      if (!blocked) {
        for (const g of this.gates) {
          if (circleIntersectsRect(pr.x, pr.y, pr.radius, { x: g.x, y: g.curY, w: g.w, h: g.h })) {
            blocked = true;
            this.spawnParticles(pr.x, pr.y, '#FF8FA3', 7, 85);
            break;
          }
        }
      }

      if (blocked) {
        this.projectiles.splice(i, 1);
        continue;
      }

      // Check hit on player
      if (this.player.alive && circleIntersectsRect(pr.x, pr.y, pr.radius - 1, playerHurtbox)) {
        this.projectiles.splice(i, 1);
        this.killPlayer();
        return;
      }
    }
  }

  private updateLasers(dt: number): void {
    const orbActive = this.amberOrb.state === 'active';
    const orbX = this.amberOrb.x;
    const orbY = this.amberOrb.y;
    const orbR = this.amberOrb.currentFieldRadius;

    for (const l of this.lasers) {
      const maxLen = l.maxLength ?? 1000;

      const computeBeam = (angle: number) => {
        const dx = Math.cos(angle);
        const dy = Math.sin(angle);
        let bestDist = maxLen;

        for (const p of this.platforms) {
          if (p.kind === 'hidden') continue;
          if (p.kind === 'crumbling' && p.crumbleState === 'broken') continue;
          if (l.x >= p.curX - 2 && l.x <= p.curX + p.w + 2 && l.y >= p.curY - 2 && l.y <= p.curY + p.h + 2) {
            continue;
          }
          const t = raycastRect(l.x, l.y, dx, dy, bestDist, { x: p.curX, y: p.curY, w: p.w, h: p.h });
          if (t !== null && t > 8 && t < bestDist) bestDist = t;
        }
        for (const g of this.gates) {
          const t = raycastRect(l.x, l.y, dx, dy, bestDist, { x: g.x, y: g.curY, w: g.w, h: g.h });
          if (t !== null && t > 4 && t < bestDist) bestDist = t;
        }
        for (const b of this.boulders) {
          if (b.state === 'broken') continue;
          const t = raycastRect(l.x, l.y, dx, dy, bestDist, { x: b.curX, y: b.curY, w: b.w, h: b.h });
          if (t !== null && t > 4 && t < bestDist) bestDist = t;
        }
        return { dx, dy, dist: bestDist };
      };

      const preAngle = l.minAngle + (l.maxAngle - l.minAngle) * ((1 - Math.cos(l.sweepT)) * 0.5);
      const preBeam = computeBeam(preAngle);

      let frozen = false;
      let stasisSpan: [number, number] | null = null;
      if (orbActive) {
        if (Math.hypot(l.x - orbX, l.y - orbY) <= orbR + 12) {
          frozen = true;
          stasisSpan = [0, preBeam.dist];
        } else {
          const span = rayCircleIntersection(
            l.x,
            l.y,
            preBeam.dx,
            preBeam.dy,
            preBeam.dist,
            orbX,
            orbY,
            orbR
          );
          if (span) {
            frozen = true;
            stasisSpan = span;
          }
        }
      }

      l.frozen = frozen;
      if (!frozen) {
        l.sweepT += dt * l.speed;
      }

      l.angle = l.minAngle + (l.maxAngle - l.minAngle) * ((1 - Math.cos(l.sweepT)) * 0.5);
      const finalBeam = computeBeam(l.angle);
      l.beamLength = finalBeam.dist;
      l.endX = l.x + finalBeam.dx * finalBeam.dist;
      l.endY = l.y + finalBeam.dy * finalBeam.dist;
      l.stasisStartDist = stasisSpan ? stasisSpan[0] : null;
      l.stasisEndDist = stasisSpan ? stasisSpan[1] : null;
    }
  }

  private getSolidColliders(): Array<
    Rect & {
      id: string;
      isBoulder?: boolean;
      isMoving?: boolean;
      isCrumbling?: boolean;
      dx?: number;
      dy?: number;
      boulder?: RuntimeBoulder;
      platform?: RuntimePlatform;
    }
  > {
    const list: Array<
      Rect & {
        id: string;
        isBoulder?: boolean;
        isMoving?: boolean;
        isCrumbling?: boolean;
        dx?: number;
        dy?: number;
        boulder?: RuntimeBoulder;
        platform?: RuntimePlatform;
      }
    > = [];

    for (const p of this.platforms) {
      if (p.kind === 'crumbling' && p.crumbleState === 'broken') continue;
      list.push({
        id: p.id,
        x: p.curX,
        y: p.curY,
        w: p.w,
        h: p.h,
        isMoving: p.kind === 'moving',
        isCrumbling: p.kind === 'crumbling',
        dx: p.curX - p.prevX,
        dy: p.curY - p.prevY,
        platform: p,
      });
    }

    for (const g of this.gates) {
      list.push({ id: g.id, x: g.x, y: g.curY, w: g.w, h: g.h });
    }

    for (const b of this.boulders) {
      if (b.state === 'broken') continue;
      if (b.frozen || b.state === 'idle' || b.state === 'shaking' || b.state === 'resting') {
        list.push({
          id: b.id,
          x: b.curX,
          y: b.curY,
          w: b.w,
          h: b.h,
          isBoulder: true,
          boulder: b,
        });
      }
    }

    return list;
  }

  private updatePlayer(dt: number): void {
    const p = this.player;
    p.bobPhase += dt * 3.8;

    if (!p.alive) {
      p.respawnTimer -= dt;
      if (p.respawnTimer <= 0) {
        this.respawnPlayer();
      }
      return;
    }

    const colliders = this.getSolidColliders();

    if (p.onGround && p.standingPlatformId) {
      const riding = colliders.find((c) => c.id === p.standingPlatformId);
      if (riding && (riding.dx || riding.dy)) {
        p.x += riding.dx || 0;
        p.y += riding.dy || 0;
      }
    }

    const moveAxis = Math.abs(this.input.moveX) > 0.08 ? this.input.moveX : 0;
    if (moveAxis !== 0) {
      p.facing = moveAxis > 0 ? 1 : -1;
      const targetVx = moveAxis * MOVE_SPEED;
      const accel = p.onGround ? GROUND_ACCEL : AIR_ACCEL;
      if (p.vx < targetVx) {
        p.vx = Math.min(targetVx, p.vx + accel * dt);
      } else {
        p.vx = Math.max(targetVx, p.vx - accel * dt);
      }
    } else {
      const fric = p.onGround ? GROUND_FRICTION : AIR_FRICTION;
      if (Math.abs(p.vx) <= fric * dt) {
        p.vx = 0;
      } else {
        p.vx -= Math.sign(p.vx) * fric * dt;
      }
    }

    if (p.onGround) {
      p.coyoteTimer = COYOTE_TIME;
    } else {
      p.coyoteTimer = Math.max(0, p.coyoteTimer - dt);
    }

    if (this.input.jumpJustPressed) {
      p.jumpBufferTimer = JUMP_BUFFER_TIME;
    } else {
      p.jumpBufferTimer = Math.max(0, p.jumpBufferTimer - dt);
    }

    if (p.jumpBufferTimer > 0 && p.coyoteTimer > 0) {
      p.vy = JUMP_VELOCITY;
      p.onGround = false;
      p.coyoteTimer = 0;
      p.jumpBufferTimer = 0;
      p.jumpHeld = true;
      p.standingPlatformId = null;
      soundEngine.playJump();
      this.spawnParticles(p.x + p.w * 0.5, p.y + p.h, '#7CE8FF', 8, 85);
    }

    if (!this.input.jumpPressed && p.jumpHeld && p.vy < -160) {
      p.vy *= 0.56;
      p.jumpHeld = false;
    }
    if (!this.input.jumpPressed) {
      p.jumpHeld = false;
    }

    p.vy = Math.min(MAX_FALL_SPEED, p.vy + GRAVITY * dt);

    p.x += p.vx * dt;
    for (const c of colliders) {
      if (rectsOverlap({ x: p.x, y: p.y, w: p.w, h: p.h }, c)) {
        if (p.vx > 0) {
          p.x = c.x - p.w;
        } else if (p.vx < 0) {
          p.x = c.x + c.w;
        }
        p.vx = 0;
      }
    }

    const wasOnGround = p.onGround;
    const preVy = p.vy;
    p.onGround = false;
    p.standingPlatformId = null;
    p.y += p.vy * dt;

    for (const c of colliders) {
      if (rectsOverlap({ x: p.x, y: p.y, w: p.w, h: p.h }, c)) {
        if (p.vy >= 0) {
          p.y = c.y - p.h;
          p.vy = 0;
          p.onGround = true;
          p.standingPlatformId = c.id;

          if (c.isCrumbling && c.platform && c.platform.crumbleState === 'intact' && !c.platform.frozen) {
            c.platform.crumbleState = 'shaking';
            c.platform.crumbleTimer = CRUMBLE_DURATION;
          }
          if (c.platform && c.platform.kind === 'hidden') {
            c.platform.revealTimer = Math.max(c.platform.revealTimer, 1.4);
          }
        } else if (p.vy < 0) {
          p.y = c.y + c.h;
          p.vy = 0;
        }
      }
    }

    if (!wasOnGround && p.onGround && preVy > 180) {
      soundEngine.playLand(Math.min(1, preVy / 650));
      this.spawnParticles(p.x + p.w * 0.5, p.y + p.h, '#94A3B8', 5, 55);
    }

    const cx = p.x + p.w * 0.5;
    const cy = p.y + p.h * 0.5;
    p.tail.unshift({ x: cx, y: cy });
    if (p.tail.length > 14) p.tail.pop();

    const hurtbox: Rect = {
      x: p.x + 4,
      y: p.y + 5,
      w: p.w - 8,
      h: p.h - 8,
    };

    if (p.y > this.level.height + 60) {
      this.killPlayer();
      return;
    }

    for (const s of this.spikes) {
      const spikeHit: Rect = {
        x: s.x + 4,
        y: s.y + 4,
        w: Math.max(4, s.w - 8),
        h: Math.max(4, s.h - 6),
      };
      if (rectsOverlap(hurtbox, spikeHit)) {
        s.revealTimer = Math.max(s.revealTimer, 2.2);
        this.killPlayer();
        return;
      }
    }

    for (const b of this.boulders) {
      if (b.state === 'falling' && !b.frozen) {
        if (rectsOverlap(hurtbox, { x: b.curX + 5, y: b.curY + 6, w: b.w - 10, h: b.h - 10 })) {
          this.killPlayer();
          return;
        }
      }
    }

    for (const l of this.lasers) {
      const { dist, along } = pointToSegmentDist(cx, cy, l.x, l.y, l.endX, l.endY);
      if (dist <= 11) {
        const insideStasis =
          l.stasisStartDist !== null &&
          l.stasisEndDist !== null &&
          along >= l.stasisStartDist - 6 &&
          along <= l.stasisEndDist + 6;
        if (!insideStasis) {
          this.killPlayer();
          return;
        }
      }
    }

    for (const sw of this.switches) {
      if (Math.hypot(cx - sw.x, cy - sw.y) <= sw.radius + 16) {
        this.activateSwitch(sw);
      }
    }

    const portalDist = Math.hypot(cx - this.level.portal.x, cy - this.level.portal.y);
    if (portalDist <= 38) {
      this.completeLevel();
    }
  }

  private updateCollectibles(dt: number): void {
    const cx = this.player.x + this.player.w * 0.5;
    const cy = this.player.y + this.player.h * 0.5;

    for (const sh of this.shards) {
      sh.bobPhase += dt * 3.0;
      if (!sh.collected && this.player.alive) {
        if (Math.hypot(cx - sh.x, cy - sh.y) <= 28) {
          sh.collected = true;
          soundEngine.playShard();
          this.spawnParticles(sh.x, sh.y, '#7CE8FF', 18, 130);
          this.spawnParticles(sh.x, sh.y, '#FFD27D', 10, 85);
          this.emitHudSnapshot();
        }
      }
    }

    // Checkpoints glow as atmospheric lanterns (deaths respawn at level start per run rules)
    for (const cp of this.checkpoints) {
      if (cp.activated) {
        cp.glowProgress = Math.min(1, cp.glowProgress + dt * 2.5);
      } else if (this.player.alive && Math.hypot(cx - cp.x, cy - (cp.y - 24)) <= 42) {
        cp.activated = true;
        soundEngine.playShard();
        this.spawnParticles(cp.x, cp.y - 22, '#FFD27D', 16, 110);
      }
    }
  }

  private killPlayer(): void {
    if (!this.player.alive) return;
    this.player.alive = false;
    this.player.respawnTimer = 0.6;
    this.deaths += 1;

    // Persist cumulative campaign deaths immediately
    const progress = loadProgress();
    progress.totalDeaths = (progress.totalDeaths ?? 0) + 1;
    saveProgress(progress);

    soundEngine.playDeath();
    this.addScreenShake(7, 0.28);
    this.spawnParticles(this.player.x + 11, this.player.y + 15, '#7CE8FF', 26, 220);
    this.spawnParticles(this.player.x + 11, this.player.y + 15, '#E6FBFF', 14, 150);
    this.resetAmberOrb();
    this.emitHudSnapshot();
  }

  private respawnPlayer(): void {
    const p = this.player;
    // Always respawn at the start of the level while keeping the run timer & death count running
    p.x = this.level.spawn.x;
    p.y = this.level.spawn.y;
    p.vx = 0;
    p.vy = 0;
    p.alive = true;
    p.onGround = false;
    p.tail = [];
    this.projectiles = [];

    for (const pl of this.platforms) {
      if (pl.kind === 'crumbling') {
        pl.crumbleState = 'intact';
        pl.crumbleTimer = 0;
      }
    }
    for (const b of this.boulders) {
      b.state = 'idle';
      b.curX = b.x;
      b.curY = b.y;
      b.vy = 0;
      b.frozen = false;
    }
    for (const sw of this.switches) {
      if (sw.timedDuration) {
        sw.activated = false;
        sw.activeTimer = 0;
      }
    }

    this.spawnParticles(p.x + 11, p.y + 15, '#7CE8FF', 16, 110);
  }

  private completeLevel(): void {
    if (this.levelCompleted) return;
    this.levelCompleted = true;
    soundEngine.playPortal();
    this.spawnParticles(this.level.portal.x, this.level.portal.y, '#7CE8FF', 30, 210);
    this.spawnParticles(this.level.portal.x, this.level.portal.y, '#FFD27D', 24, 175);

    const shardsCollected = this.shards.filter((s) => s.collected).length;
    const finalTimeMs = Math.max(10, Math.round(this.elapsedTimeMs));
    const runDeaths = this.deaths;

    const progress = loadProgress();
    const prevBestTime = progress.bestTimes[this.levelIndex];
    const isNewTimeRecord = prevBestTime === undefined || finalTimeMs < prevBestTime;
    const bestTimeMs = isNewTimeRecord ? finalTimeMs : prevBestTime;

    const prevBestDeaths = progress.bestDeaths[this.levelIndex];
    const bestDeaths =
      prevBestDeaths === undefined ? runDeaths : Math.min(prevBestDeaths, runDeaths);

    if (!progress.completedLevels.includes(this.levelIndex)) {
      progress.completedLevels.push(this.levelIndex);
    }
    progress.bestShards[this.levelIndex] = Math.max(
      progress.bestShards[this.levelIndex] ?? 0,
      shardsCollected
    );
    progress.bestTimes[this.levelIndex] = bestTimeMs;
    progress.bestDeaths[this.levelIndex] = bestDeaths;
    progress.unlockedLevel = Math.max(
      progress.unlockedLevel,
      Math.min(LEVELS.length - 1, this.levelIndex + 1)
    );
    saveProgress(progress);

    if (this.onLevelCompleteCallback) {
      this.onLevelCompleteCallback({
        levelIndex: this.levelIndex,
        levelName: this.level.name,
        timeMs: finalTimeMs,
        bestTimeMs,
        isNewTimeRecord,
        deaths: runDeaths,
        bestDeaths,
        isFlawless: runDeaths === 0,
        shards: shardsCollected,
        totalShards: this.shards.length,
      });
    }
  }

  private updateDust(dt: number): void {
    for (const d of this.dust) {
      d.phase += dt * 1.4;
      d.x += (d.vx + Math.sin(d.phase) * 5) * dt;
      d.y += d.vy * dt;
      if (d.y < 0) d.y = this.level.height;
      if (d.x < 0) d.x = this.level.width;
      if (d.x > this.level.width) d.x = 0;
    }
  }

  private updateParticles(dt: number): void {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const pt = this.particles[i];
      pt.life -= dt;
      if (pt.life <= 0) {
        this.particles.splice(i, 1);
        continue;
      }
      if (pt.gravity) pt.vy += pt.gravity * dt;
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.vx *= Math.pow(0.2, dt);
      pt.alpha = Math.max(0, pt.life / pt.maxLife);
    }
  }

  private updateCamera(dt: number): void {
    const targetLookX = this.player.facing * 92 + this.player.vx * 0.14;
    const targetLookY = this.player.vy < -180 ? -45 : this.player.vy > 260 ? 55 : -24;

    this.camera.lookAheadX += (targetLookX - this.camera.lookAheadX) * Math.min(1, dt * 3.6);
    this.camera.lookAheadY += (targetLookY - this.camera.lookAheadY) * Math.min(1, dt * 3.2);

    const desiredX = this.player.x + this.player.w * 0.5 + this.camera.lookAheadX;
    const desiredY = this.player.y + this.player.h * 0.5 + this.camera.lookAheadY;

    this.camera.x += (desiredX - this.camera.x) * Math.min(1, dt * 6.5);
    this.camera.y += (desiredY - this.camera.y) * Math.min(1, dt * 5.8);

    if (this.camera.shakeTime > 0) {
      this.camera.shakeTime = Math.max(0, this.camera.shakeTime - dt);
      if (this.camera.shakeTime === 0) this.camera.shakeIntensity = 0;
    }
  }
}
