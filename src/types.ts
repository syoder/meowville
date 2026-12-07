export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface Vec2 {
  x: number;
  y: number;
}

export type CatPattern = 'tuxedo' | 'ginger' | 'tortie' | 'siamese';
export type CatBreedPerk = 'wall_cling' | 'heavy_pound' | 'echo_sense' | 'ribbon_glide';

export interface CatProfile {
  id: string;
  name: string;
  breed: string;
  pattern: CatPattern;
  perk: CatBreedPerk;
  traitLabel: string;
  swatch: string;
  colors: {
    primary: string;
    secondary: string;
    accent: string;
    eyes: string;
    nose: string;
    innerEar: string;
  };
  stats: {
    moveSpeed: number;
    crouchSpeed: number;
    jumpSpeed: number;
    wallJumpX: number;
    wallJumpY: number;
    pounceSpeedX: number;
    pounceSpeedY: number;
    swatForce: number;
    meowRadius: number;
    meowPitch: number;
    pulleyWeight: number;
  };
}

export type PlatformKind =
  | 'solid'
  | 'oneway'
  | 'awning'
  | 'cushion'
  | 'sacks'
  | 'toaster'
  | 'clothesline'
  | 'roof';

export interface Platform extends Rect {
  kind: PlatformKind;
  color?: string;
  bounceVelocity?: number;
}

export interface ClimbZone extends Rect {
  id: string;
  kind: 'curtain' | 'ivy' | 'net';
}

export interface Hazard extends Rect {
  kind: 'puddle';
}

export interface HideBox extends Rect {
  id: string;
}

export type PushObjectKind = 'pot' | 'canister' | 'fishcrate' | 'weight' | 'crate';

export interface PushObject extends Rect {
  id: string;
  kind: PushObjectKind;
  vx: number;
  vy: number;
  onGround: boolean;
  startX: number;
  startY: number;
  weight: number;
  breakable?: boolean;
  broken?: boolean;
  immovable?: boolean;
}

export type CarryItemKind = 'key' | 'bone' | 'miniweight';

export interface CarryItem extends Rect {
  id: string;
  kind: CarryItemKind;
  vx: number;
  vy: number;
  onGround: boolean;
  startX: number;
  startY: number;
  carried: boolean;
  consumed?: boolean;
  targetGateId?: string;
}

export interface PullCord {
  id: string;
  x: number;
  y: number;
  length: number;
  toggled: boolean;
  cooldown: number;
  swingAngle: number;
  targetGateIds?: string[];
  invertGateIds?: string[];
  targetSprinklerIds?: string[];
  invertSprinklerIds?: string[];
}

export interface PressurePlate extends Rect {
  id: string;
  targetGateId?: string;
  pressed: boolean;
}

export interface Gate extends Rect {
  id: string;
  openProgress: number; // 0 = closed, 1 = open
  isOpen: boolean;
  requireAllPlates?: boolean;
  requiresKey?: boolean;
  unlockedByKey?: boolean;
}

export interface Roomba extends Rect {
  id: string;
  minX: number;
  maxX: number;
  extendedMinX?: number;
  extendedMaxX?: number;
  controlledByCordId?: string;
  speed: number;
  vx: number;
  facing: 1 | -1;
}

export interface Sprinkler extends Rect {
  id: string;
  direction: 'up' | 'down';
  period: number;
  activeDuration: number;
  phaseOffset: number;
  motionSensor?: boolean;
  disabledByPlateId?: string;
  state: 'off' | 'warning' | 'active';
  timer: number;
}

export interface PulleyCrate extends Rect {
  baseY: number;
  dy: number;
}

export interface PulleyPair {
  id: string;
  anchorY: number;
  travel: number;
  offset: number; // -1 (left up, right down) to +1 (left down, right up)
  left: PulleyCrate;
  right: PulleyCrate;
}

export interface YarnBall {
  id: string;
  x: number;
  y: number;
  r: number;
  collected: boolean;
  bobOffset: number;
}

export interface DogEnemy extends Rect {
  id: string;
  vx: number;
  vy: number;
  facing: 1 | -1;
  patrolMinX: number;
  patrolMaxX: number;
  state: 'patrol' | 'alert' | 'investigate' | 'flee' | 'stunned';
  stateTimer: number;
  investigateX: number | null;
  startX: number;
  startY: number;
  walkPhase: number;
  soaked?: boolean;
}

export interface Checkpoint {
  x: number;
  y: number;
  activated: boolean;
}

export interface HintSign {
  x: number;
  y: number;
  text: string;
}

export interface LevelGoal extends Rect {}

export type TimeOfDay = 'morning' | 'sunset' | 'twilight' | 'kitchen' | 'rainy' | 'greenhouse';

export interface LevelDefinition {
  id: string;
  number: number;
  name: string;
  subtitle: string;
  parTimeSeconds: number;
  timeOfDay: TimeOfDay;
  width: number;
  height: number;
  spawn: Vec2;
  goal: LevelGoal;
  platforms: Platform[];
  climbs?: ClimbZone[];
  hazards: Hazard[];
  boxes: HideBox[];
  objects: Array<{
    id: string;
    kind: PushObjectKind;
    x: number;
    y: number;
    w: number;
    h: number;
    weight?: number;
    breakable?: boolean;
    immovable?: boolean;
  }>;
  carryItems?: Array<{
    id: string;
    kind: CarryItemKind;
    x: number;
    y: number;
    targetGateId?: string;
  }>;
  pullCords?: Array<{
    id: string;
    x: number;
    y: number;
    length?: number;
    initialToggled?: boolean;
    targetGateIds?: string[];
    invertGateIds?: string[];
    targetSprinklerIds?: string[];
    invertSprinklerIds?: string[];
  }>;
  plates: Array<{
    id: string;
    x: number;
    y: number;
    w: number;
    h: number;
    targetGateId?: string;
  }>;
  gates: Array<{
    id: string;
    x: number;
    y: number;
    w: number;
    h: number;
    requireAllPlates?: boolean;
    requiresKey?: boolean;
  }>;
  roombas?: Array<{
    id: string;
    x: number;
    y: number;
    w: number;
    h: number;
    minX: number;
    maxX: number;
    extendedMinX?: number;
    extendedMaxX?: number;
    controlledByCordId?: string;
    speed: number;
  }>;
  sprinklers?: Array<{
    id: string;
    x: number;
    y: number;
    w: number;
    h: number;
    direction: 'up' | 'down';
    period: number;
    activeDuration: number;
    phaseOffset?: number;
    motionSensor?: boolean;
    disabledByPlateId?: string;
  }>;
  pulleys?: Array<{
    id: string;
    anchorY: number;
    travel: number;
    leftX: number;
    leftBaseY: number;
    rightX: number;
    rightBaseY: number;
    crateW?: number;
    crateH?: number;
  }>;
  yarns: Array<{ id: string; x: number; y: number }>;
  dogs: Array<{
    id: string;
    x: number;
    y: number;
    patrolMinX: number;
    patrolMaxX: number;
  }>;
  checkpoints: Array<{ x: number; y: number }>;
  hints: HintSign[];
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  life: number;
  maxLife: number;
  gravity: number;
}

export interface SoundRing {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  life: number;
  maxLife: number;
  color: string;
}

export interface EchoDecoy {
  x: number;
  y: number;
  life: number;
  maxLife: number;
  radius: number;
}

export interface InteractPrompt {
  x: number;
  y: number;
  key: string;
  label: string;
}

export interface CatState {
  x: number;
  y: number;
  w: number;
  h: number;
  vx: number;
  vy: number;
  facing: 1 | -1;
  onGround: boolean;
  onOneWay: boolean;
  climbing: boolean;
  wallDir: -1 | 0 | 1;
  lastWallDir: -1 | 0 | 1;
  lastKickedWallDir: -1 | 0 | 1;
  wallCoyoteTimer: number;
  wallJumpLockTimer: number;
  wallClingTimer: number;
  coyoteTimer: number;
  jumpBufferTimer: number;
  crouching: boolean;
  hiding: boolean;
  pounceCharge: number;
  chargingPounce: boolean;
  pounceTimer: number;
  bellyDropping: boolean;
  gliding: boolean;
  swatTimer: number;
  meowCooldown: number;
  hissTimer: number;
  hurtTimer: number;
  carryingItemId: string | null;
  idleTimer: number;
  animTime: number;
  squashX: number;
  squashY: number;
  blinkTimer: number;
  earTwitchTimer: number;
  respawnX: number;
  respawnY: number;
  respawnIrisTimer: number; // > 0 during brief respawn transition
  winNapTimer: number; // > 0 during cozy nap celebration before Win card
}
