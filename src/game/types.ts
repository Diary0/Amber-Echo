export type GameScreen = 'TITLE' | 'PLAYING' | 'PAUSED' | 'LEVEL_SELECT' | 'LEVEL_COMPLETE' | 'GAME_COMPLETE';

export type PlatformKind = 'solid' | 'hidden' | 'moving' | 'crumbling';

export interface PlatformDef {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  kind: PlatformKind;
  // Moving platform properties
  endX?: number;
  endY?: number;
  speed?: number; // cycles per second
  phaseOffset?: number;
  // Optional decoration hint
  isWall?: boolean;
}

export interface SpikeDef {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  direction: 'up' | 'down' | 'left' | 'right';
  hidden?: boolean;
}

export interface BoulderDef {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  triggerX: number;
  triggerY: number;
  triggerW: number;
  triggerH: number;
  hidden?: boolean;
  /** If true, boulder lands solidly on a floor pressure plate instead of shattering */
  canRestOnPlate?: boolean;
}

export interface LaserDef {
  id: string;
  x: number; // pivot X
  y: number; // pivot Y
  minAngle: number; // radians
  maxAngle: number; // radians
  speed: number; // angular oscillation speed
  phaseOffset?: number;
  maxLength?: number;
  hidden?: boolean;
}

export interface TurretDef {
  id: string;
  x: number;
  y: number;
  dirX: number; // unit direction X (e.g. -1 for left)
  dirY: number; // unit direction Y
  fireInterval: number; // seconds between shots
  projectileSpeed: number; // px/s
  initialDelay?: number;
}

export interface SwitchDef {
  id: string;
  x: number;
  y: number;
  radius: number;
  gateId: string;
  hidden?: boolean;
  /** If set, switch opens gate for this many seconds before closing unless frozen */
  timedDuration?: number;
}

export interface PressurePlateDef {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  gateId: string;
  hidden?: boolean;
}

export interface GateDef {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  openOffsetY: number; // slides up or down when opened
  timedDuration?: number;
}

export interface ShardDef {
  id: string;
  x: number;
  y: number;
  hidden?: boolean;
}

export interface CheckpointDef {
  id: string;
  x: number;
  y: number;
}

export interface WorldHintDef {
  x: number;
  y: number;
  title: string;
  subtitle?: string;
}

export interface LevelDef {
  index: number;
  name: string;
  subtitle: string;
  isMilestone?: boolean;
  width: number;
  height: number;
  ambientDarkness: number; // 0.85 to 0.96
  spawn: { x: number; y: number };
  portal: { x: number; y: number };
  platforms: PlatformDef[];
  spikes: SpikeDef[];
  boulders: BoulderDef[];
  lasers: LaserDef[];
  turrets?: TurretDef[];
  switches: SwitchDef[];
  pressurePlates?: PressurePlateDef[];
  gates: GateDef[];
  shards: ShardDef[];
  checkpoints: CheckpointDef[];
  hints: WorldHintDef[];
}

// Runtime entity states
export interface RuntimePlatform extends PlatformDef {
  curX: number;
  curY: number;
  prevX: number;
  prevY: number;
  moveT: number;
  revealTimer: number;
  frozen: boolean;
  // Crumbling state
  crumbleState: 'intact' | 'shaking' | 'broken';
  crumbleTimer: number;
}

export interface RuntimeSpike extends SpikeDef {
  revealTimer: number;
}

export interface RuntimeBoulder extends BoulderDef {
  curX: number;
  curY: number;
  vy: number;
  state: 'idle' | 'shaking' | 'falling' | 'resting' | 'broken';
  stateTimer: number;
  revealTimer: number;
  frozen: boolean;
}

export interface RuntimeLaser extends LaserDef {
  angle: number;
  sweepT: number;
  endX: number;
  endY: number;
  beamLength: number;
  revealTimer: number;
  frozen: boolean;
  stasisStartDist: number | null;
  stasisEndDist: number | null;
}

export interface RuntimeTurret extends TurretDef {
  cooldown: number;
  chargeRatio: number; // 0..1 visual telegraph right before shot
  frozen: boolean;
}

export interface RuntimeProjectile {
  id: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  life: number;
  frozen: boolean;
}

export interface RuntimeSwitch extends SwitchDef {
  activated: boolean;
  activeTimer: number; // > 0 when timed switch is counting down
  revealTimer: number;
  pulseAnim: number;
}

export interface RuntimePressurePlate extends PressurePlateDef {
  pressed: boolean;
  pressDepth: number; // 0..1 animation
  revealTimer: number;
}

export interface RuntimeGate extends GateDef {
  curY: number;
  openProgress: number; // 0 = closed, 1 = open
  frozen: boolean;
  timeRemaining: number; // > 0 when timed gate is currently open and ticking down
  maxTime: number;
}

export interface RuntimeShard extends ShardDef {
  collected: boolean;
  revealTimer: number;
  bobPhase: number;
}

export interface RuntimeCheckpoint extends CheckpointDef {
  activated: boolean;
  glowProgress: number;
}

export interface EchoWave {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  speed: number;
  alpha: number;
  hitIds: Set<string>;
}

export type AmberOrbState = 'idle' | 'flying' | 'active' | 'recalling';

export interface AmberOrb {
  state: AmberOrbState;
  x: number;
  y: number;
  vx: number;
  vy: number;
  originX: number;
  originY: number;
  traveled: number;
  maxRange: number;
  fieldRadius: number;
  currentFieldRadius: number;
  fieldAge: number;
  trail: Array<{ x: number; y: number }>;
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
  alpha: number;
  gravity?: number;
}

export interface DustMote {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  phase: number;
}

export interface PlayerState {
  x: number;
  y: number;
  vx: number;
  vy: number;
  w: number;
  h: number;
  facing: 1 | -1;
  onGround: boolean;
  coyoteTimer: number;
  jumpBufferTimer: number;
  jumpHeld: boolean;
  alive: boolean;
  respawnTimer: number;
  bobPhase: number;
  tail: Array<{ x: number; y: number }>;
  spawnX: number;
  spawnY: number;
  standingPlatformId: string | null;
}

export interface InputState {
  moveX: number; // -1 to 1
  jumpPressed: boolean;
  jumpJustPressed: boolean;
  echoJustPressed: boolean;
  // Amber orb aiming
  isAiming: boolean;
  aimAngle: number; // radians
  aimPower: number; // 0..1
  pendingThrow: { angle: number } | null;
  pendingRecall: boolean;
}

export interface HudSnapshot {
  levelIndex: number;
  levelName: string;
  totalLevels: number;
  shardsCollected: number;
  totalShards: number;
  echoCooldownRatio: number; // 0 = ready, 1 = just triggered
  echoReady: boolean;
  orbState: AmberOrbState;
  deaths: number;
  elapsedTimeMs: number;
}

export interface LevelCompleteStats {
  levelIndex: number;
  levelName: string;
  timeMs: number;
  bestTimeMs: number;
  isNewTimeRecord: boolean;
  deaths: number;
  bestDeaths: number;
  isFlawless: boolean;
  shards: number;
  totalShards: number;
}

export interface SavedProgress {
  unlockedLevel: number;
  bestShards: Record<number, number>;
  bestTimes: Record<number, number>;
  bestDeaths: Record<number, number>;
  completedLevels: number[];
  totalDeaths: number;
}
