import { SoundFX } from './audio';
import { InputManager } from './input';
import { LEVELS } from './levels';
import {
  canStandUp,
  getSolidRects,
  hasLineOfSight,
  moveBodyWithCollisions,
  rectsOverlap,
} from './physics';
import { Renderer } from './renderer';
import type {
  CarryItem,
  CatProfile,
  CatState,
  Checkpoint,
  DogEnemy,
  EchoDecoy,
  Gate,
  InteractPrompt,
  LevelDefinition,
  Particle,
  PressurePlate,
  PulleyPair,
  PullCord,
  PushObject,
  Rect,
  Roomba,
  SoundRing,
  Sprinkler,
  YarnBall,
} from './types';

const GRAVITY = 1450;
const STAND_H = 30;
const CROUCH_H = 18;
const CAT_W = 34;

export interface GameCallbacks {
  onHudUpdate: (info: {
    levelNumber: number;
    levelName: string;
    catName: string;
    yarnCollected: number;
    yarnTotal: number;
    timeSeconds: number;
    carryingLabel: string | null;
  }) => void;
  onLevelComplete: (info: {
    levelId: string;
    levelIndex: number;
    levelName: string;
    catId: string;
    yarnCollected: number;
    yarnTotal: number;
    timeSeconds: number;
    parTimeSeconds: number;
    hasNextLevel: boolean;
  }) => void;
}

export interface WorldState {
  level: LevelDefinition;
  cat: CatState;
  profile: CatProfile;
  objects: PushObject[];
  carryItems: CarryItem[];
  pullCords: PullCord[];
  plates: PressurePlate[];
  gates: Gate[];
  roombas: Roomba[];
  sprinklers: Sprinkler[];
  pulleys: PulleyPair[];
  yarns: YarnBall[];
  dogs: DogEnemy[];
  checkpoints: Checkpoint[];
  particles: Particle[];
  soundRings: SoundRing[];
  echoDecoys: EchoDecoy[];
  interactPrompt: InteractPrompt | null;
  highlightedId: string | null;
  cameraX: number;
  cameraY: number;
  lookAheadX: number;
  cameraFocusX: number | null;
  cameraFocusY: number | null;
  cameraFocusTimer: number;
  shakeTimer: number;
  shakeIntensity: number;
  hitstopTimer: number;
  time: number;
  elapsedLevelTime: number;
  won: boolean;
  winCardShown: boolean;
}

export class Game {
  private renderer: Renderer;
  private input: InputManager;
  public audio: SoundFX;
  private callbacks: GameCallbacks;

  private lastTimestamp = 0;
  private accumulator = 0;
  private running = false;
  private paused = true;

  private currentLevelIndex = 0;
  private currentProfile: CatProfile;
  private world: WorldState;
  private actionHoldTime = 0;
  private meowHoldTime = 0;
  private hissFiredThisHold = false;
  private sustainedMoveDir: -1 | 0 | 1 = 0;
  private sustainedMoveTimer = 0;
  private hudTickTimer = 0;

  constructor(
    canvas: HTMLCanvasElement,
    initialProfile: CatProfile,
    callbacks: GameCallbacks
  ) {
    this.renderer = new Renderer(canvas);
    this.input = new InputManager();
    this.audio = new SoundFX();
    this.callbacks = callbacks;
    this.currentProfile = initialProfile;
    this.world = this.createWorld(LEVELS[0], initialProfile);
  }

  public startLoop(): void {
    if (this.running) return;
    this.running = true;
    this.lastTimestamp = performance.now();
    const tick = (now: number) => {
      if (!this.running) return;
      const rawDt = Math.min((now - this.lastTimestamp) / 1000, 0.05);
      this.lastTimestamp = now;

      if (!this.paused) {
        const fixedDt = 1 / 60;
        this.accumulator += rawDt;
        while (this.accumulator >= fixedDt) {
          this.step(fixedDt);
          this.accumulator -= fixedDt;
        }
      } else {
        this.world.time += rawDt;
      }

      this.renderer.render(this.world);
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }

  public startLevel(levelIndex: number, profile: CatProfile): void {
    this.currentLevelIndex = Math.max(0, Math.min(levelIndex, LEVELS.length - 1));
    this.currentProfile = profile;
    this.world = this.createWorld(LEVELS[this.currentLevelIndex], profile);
    this.actionHoldTime = 0;
    this.meowHoldTime = 0;
    this.hissFiredThisHold = false;
    this.sustainedMoveDir = 0;
    this.sustainedMoveTimer = 0;
    this.input.clear();
    this.paused = false;
    this.audio.playMusic(this.world.level.timeOfDay, false);
    this.emitHud();
  }

  public restartLevel(): void {
    this.startLevel(this.currentLevelIndex, this.currentProfile);
  }

  public resetToCheckpoint(): void {
    const w = this.world;
    if (w.won) return;
    // Reset cat to last checkpoint & reset un-consumed nearby objects that might have gotten knocked away
    for (const obj of w.objects) {
      if (!obj.broken && !obj.immovable) {
        // Reset objects within 850px of checkpoint so puzzle rooms reset cleanly without wiping earlier gates
        if (Math.abs(obj.startX - w.cat.respawnX) < 950) {
          obj.x = obj.startX;
          obj.y = obj.startY;
          obj.vx = 0;
          obj.vy = 0;
        }
      }
    }
    for (const item of w.carryItems) {
      if (!item.consumed && Math.abs(item.startX - w.cat.respawnX) < 950) {
        item.x = item.startX;
        item.y = item.startY;
        item.vx = 0;
        item.vy = 0;
        item.carried = false;
      }
    }
    w.cat.carryingItemId = null;
    this.respawnCat(false);
    this.emitHud();
  }

  public setPaused(paused: boolean): void {
    this.paused = paused;
    if (paused) {
      this.input.clear();
      this.audio.setMusicMenuMode(true);
    } else if (!this.world.won) {
      this.audio.setMusicMenuMode(false);
    }
  }

  public isPaused(): boolean {
    return this.paused;
  }

  public isWon(): boolean {
    return this.world.won;
  }

  public getCurrentLevelIndex(): number {
    return this.currentLevelIndex;
  }

  public getCurrentProfile(): CatProfile {
    return this.currentProfile;
  }

  public switchProfileMidRun(profile: CatProfile): void {
    this.currentProfile = profile;
    this.world.profile = profile;
    this.emitHud();
  }

  public previewLevel(levelIndex: number, profile: CatProfile): void {
    this.currentLevelIndex = Math.max(0, Math.min(levelIndex, LEVELS.length - 1));
    this.currentProfile = profile;
    this.world = this.createWorld(LEVELS[this.currentLevelIndex], profile);
    if (this.audio.isMusicPlaying()) {
      this.audio.playMusic(this.world.level.timeOfDay, true);
    }
  }

  private createWorld(level: LevelDefinition, profile: CatProfile): WorldState {
    const cat: CatState = {
      x: level.spawn.x,
      y: level.spawn.y,
      w: CAT_W,
      h: STAND_H,
      vx: 0,
      vy: 0,
      facing: 1,
      onGround: false,
      onOneWay: false,
      climbing: false,
      wallDir: 0,
      lastWallDir: 0,
      lastKickedWallDir: 0,
      wallCoyoteTimer: 0,
      wallJumpLockTimer: 0,
      wallClingTimer: 0,
      coyoteTimer: 0,
      jumpBufferTimer: 0,
      crouching: false,
      hiding: false,
      pounceCharge: 0,
      chargingPounce: false,
      pounceTimer: 0,
      bellyDropping: false,
      gliding: false,
      swatTimer: 0,
      meowCooldown: 0,
      hissTimer: 0,
      hurtTimer: 0,
      carryingItemId: null,
      idleTimer: 0,
      animTime: 0,
      squashX: 1,
      squashY: 1,
      blinkTimer: 2.5,
      earTwitchTimer: 3.2,
      respawnX: level.spawn.x,
      respawnY: level.spawn.y,
      respawnIrisTimer: 0,
      winNapTimer: 0,
    };

    const objects: PushObject[] = level.objects.map((o) => ({
      id: o.id,
      kind: o.kind,
      x: o.x,
      y: o.y,
      w: o.w,
      h: o.h,
      vx: 0,
      vy: 0,
      onGround: false,
      startX: o.x,
      startY: o.y,
      weight: o.weight ?? 1,
      breakable: o.breakable ?? false,
      broken: false,
      immovable: o.immovable ?? false,
    }));

    const carryItems: CarryItem[] = (level.carryItems ?? []).map((ci) => ({
      id: ci.id,
      kind: ci.kind,
      x: ci.x,
      y: ci.y,
      w: 20,
      h: 18,
      vx: 0,
      vy: 0,
      onGround: false,
      startX: ci.x,
      startY: ci.y,
      carried: false,
      consumed: false,
      targetGateId: ci.targetGateId,
    }));

    const pullCords: PullCord[] = (level.pullCords ?? []).map((c) => ({
      id: c.id,
      x: c.x,
      y: c.y,
      length: c.length ?? 62,
      toggled: c.initialToggled ?? false,
      cooldown: 0,
      swingAngle: 0,
      targetGateIds: c.targetGateIds,
      invertGateIds: c.invertGateIds,
      targetSprinklerIds: c.targetSprinklerIds,
      invertSprinklerIds: c.invertSprinklerIds,
    }));

    const plates: PressurePlate[] = level.plates.map((p) => ({
      ...p,
      pressed: false,
    }));

    const gates: Gate[] = level.gates.map((g) => ({
      ...g,
      openProgress: 0,
      isOpen: false,
      unlockedByKey: false,
    }));

    const roombas: Roomba[] = (level.roombas ?? []).map((r) => ({
      ...r,
      vx: r.speed,
      facing: 1,
    }));

    const sprinklers: Sprinkler[] = (level.sprinklers ?? []).map((s) => ({
      ...s,
      phaseOffset: s.phaseOffset ?? 0,
      state: 'off',
      timer: s.phaseOffset ?? 0,
    }));

    const pulleys: PulleyPair[] = (level.pulleys ?? []).map((p) => {
      const cw = p.crateW ?? 88;
      const ch = p.crateH ?? 20;
      return {
        id: p.id,
        anchorY: p.anchorY,
        travel: p.travel,
        offset: 0,
        left: { x: p.leftX, y: p.leftBaseY, w: cw, h: ch, baseY: p.leftBaseY, dy: 0 },
        right: { x: p.rightX, y: p.rightBaseY, w: cw, h: ch, baseY: p.rightBaseY, dy: 0 },
      };
    });

    const yarns: YarnBall[] = level.yarns.map((y, idx) => ({
      id: y.id,
      x: y.x,
      y: y.y,
      r: 13,
      collected: false,
      bobOffset: idx * 1.4,
    }));

    const dogs: DogEnemy[] = level.dogs.map((d) => ({
      id: d.id,
      x: d.x,
      y: d.y,
      w: 56,
      h: 44,
      vx: 78,
      vy: 0,
      facing: 1,
      patrolMinX: d.patrolMinX,
      patrolMaxX: d.patrolMaxX,
      state: 'patrol',
      stateTimer: 0,
      investigateX: null,
      startX: d.x,
      startY: d.y,
      walkPhase: 0,
      soaked: false,
    }));

    const checkpoints: Checkpoint[] = level.checkpoints.map((c) => ({
      x: c.x,
      y: c.y,
      activated: false,
    }));

    return {
      level,
      cat,
      profile,
      objects,
      carryItems,
      pullCords,
      plates,
      gates,
      roombas,
      sprinklers,
      pulleys,
      yarns,
      dogs,
      checkpoints,
      particles: [],
      soundRings: [],
      echoDecoys: [],
      interactPrompt: null,
      highlightedId: null,
      cameraX: Math.max(0, Math.min(Math.max(0, level.width - 1280), level.spawn.x - 300)),
      cameraY: Math.max(0, Math.min(Math.max(0, level.height - 720), level.spawn.y - 420)),
      lookAheadX: 0,
      cameraFocusX: null,
      cameraFocusY: null,
      cameraFocusTimer: 0,
      shakeTimer: 0,
      shakeIntensity: 0,
      hitstopTimer: 0,
      time: 0,
      elapsedLevelTime: 0,
      won: false,
      winCardShown: false,
    };
  }

  private emitHud(): void {
    const w = this.world;
    const collected = w.yarns.filter((y) => y.collected).length;
    const carried = w.carryItems.find((ci) => ci.id === w.cat.carryingItemId);
    const carryingLabel = carried
      ? carried.kind === 'key'
        ? '🔑 Key'
        : carried.kind === 'bone'
          ? '🦴 Bone'
          : '⚖️ Weight'
      : null;

    this.callbacks.onHudUpdate({
      levelNumber: w.level.number,
      levelName: w.level.name,
      catName: w.profile.name,
      yarnCollected: collected,
      yarnTotal: w.yarns.length,
      timeSeconds: w.elapsedLevelTime,
      carryingLabel,
    });
  }

  private step(dt: number): void {
    this.input.update();

    const w = this.world;
    w.time += dt;

    // Cozy Nap Victory Sequence before showing Win Card
    if (w.won) {
      w.cat.animTime += dt;
      w.cat.winNapTimer += dt;
      this.updateParticlesAndRings(dt);
      this.updateCamera(dt);
      if (!w.winCardShown && w.cat.winNapTimer >= 0.95) {
        w.winCardShown = true;
        this.paused = true;
        const collected = w.yarns.filter((y) => y.collected).length;
        this.callbacks.onLevelComplete({
          levelId: w.level.id,
          levelIndex: this.currentLevelIndex,
          levelName: w.level.name,
          catId: w.profile.id,
          yarnCollected: collected,
          yarnTotal: w.yarns.length,
          timeSeconds: w.elapsedLevelTime,
          parTimeSeconds: w.level.parTimeSeconds,
          hasNextLevel: this.currentLevelIndex < LEVELS.length - 1,
        });
      }
      return;
    }

    if (this.input.isJustPressed('restart')) {
      this.restartLevel();
      return;
    }
    if (this.input.isJustPressed('checkpoint')) {
      this.resetToCheckpoint();
      return;
    }

    // Brief respawn iris wipe
    if (w.cat.respawnIrisTimer > 0) {
      w.cat.respawnIrisTimer = Math.max(0, w.cat.respawnIrisTimer - dt);
    }

    // Crisp hitstop freeze on chunky impacts
    if (w.hitstopTimer > 0) {
      w.hitstopTimer = Math.max(0, w.hitstopTimer - dt);
      this.updateParticlesAndRings(dt * 0.35);
      return;
    }

    w.elapsedLevelTime += dt;
    this.hudTickTimer += dt;
    if (this.hudTickTimer >= 0.15) {
      this.hudTickTimer = 0;
      this.emitHud();
    }

    this.updateRoombas(dt);
    this.updatePulleys(dt);
    this.updatePullCords(dt);
    this.updateEchoDecoys(dt);
    this.updateCat(dt);
    this.updateObjects(dt);
    this.updateCarryItems(dt);
    this.updatePlatesAndGates(dt);
    this.updateSprinklers(dt);
    this.updateDogs(dt);
    this.updateCollectiblesAndCheckpoints();
    this.updateInteractPrompt();
    this.updateParticlesAndRings(dt);
    this.updateCamera(dt);
  }

  private getSolidCrates(excludeId?: string): Rect[] {
    const rects: Rect[] = [];
    for (const o of this.world.objects) {
      if (!o.broken && o.immovable && o.kind === 'crate' && o.id !== excludeId) {
        rects.push(o);
      }
    }
    return rects;
  }

  private getDynamicOneWayRects(excludeObjectId?: string): Rect[] {
    const rects: Rect[] = [];
    for (const r of this.world.roombas) {
      rects.push(r);
    }
    for (const p of this.world.pulleys) {
      rects.push(p.left, p.right);
    }
    for (const o of this.world.objects) {
      if (!o.broken && o.kind === 'crate' && !o.immovable && o.id !== excludeObjectId) {
        rects.push(o);
      }
    }
    return rects;
  }

  private updateCat(dt: number): void {
    const w = this.world;
    const cat = w.cat;
    const stats = w.profile.stats;
    const perk = w.profile.perk;
    const solidCrates = this.getSolidCrates();

    cat.animTime += dt;
    cat.squashX += (1 - cat.squashX) * Math.min(1, dt * 14);
    cat.squashY += (1 - cat.squashY) * Math.min(1, dt * 14);

    cat.blinkTimer -= dt;
    if (cat.blinkTimer < -0.12) {
      cat.blinkTimer = 2.4 + Math.random() * 2.6;
    }
    cat.earTwitchTimer -= dt;
    if (cat.earTwitchTimer < -0.18) {
      cat.earTwitchTimer = 2.8 + Math.random() * 3.5;
    }

    if (cat.swatTimer > 0) cat.swatTimer = Math.max(0, cat.swatTimer - dt);
    if (cat.pounceTimer > 0) cat.pounceTimer = Math.max(0, cat.pounceTimer - dt);
    if (cat.meowCooldown > 0) cat.meowCooldown = Math.max(0, cat.meowCooldown - dt);
    if (cat.hissTimer > 0) cat.hissTimer = Math.max(0, cat.hissTimer - dt);
    if (cat.hurtTimer > 0) cat.hurtTimer = Math.max(0, cat.hurtTimer - dt);
    if (cat.wallJumpLockTimer > 0) cat.wallJumpLockTimer = Math.max(0, cat.wallJumpLockTimer - dt);

    if (cat.wallDir !== 0 && !cat.onGround && !cat.climbing) {
      cat.lastWallDir = cat.wallDir;
      cat.wallCoyoteTimer = 0.15;
    } else {
      cat.wallCoyoteTimer = Math.max(0, cat.wallCoyoteTimer - dt);
    }

    const moveLeft = this.input.isHeld('left');
    const moveRight = this.input.isHeld('right');
    const moveUp = this.input.isHeld('up');
    const moveDown = this.input.isHeld('down');
    const moveDir = (moveRight ? 1 : 0) - (moveLeft ? 1 : 0);

    if (moveDir !== 0) {
      cat.facing = moveDir as 1 | -1;
      if (this.sustainedMoveDir === moveDir) {
        this.sustainedMoveTimer += dt;
      } else {
        this.sustainedMoveDir = moveDir as 1 | -1;
        this.sustainedMoveTimer = 0;
      }
    } else {
      this.sustainedMoveDir = 0;
      this.sustainedMoveTimer = 0;
    }

    // Track idle stillness for cute sitting / paw-groom animation
    if (
      cat.onGround &&
      Math.abs(cat.vx) < 8 &&
      !cat.crouching &&
      !cat.chargingPounce &&
      !cat.climbing &&
      cat.hissTimer <= 0
    ) {
      cat.idleTimer += dt;
    } else {
      cat.idleTimer = 0;
    }

    // Mouth-Carry Pick Up / Drop / Toss (F / C / G)
    if (this.input.isJustPressed('carry')) {
      this.handleCarryAction();
    }

    // Tap E = Meow (Attract) | Hold E >= 0.2s = Arch-Back Hiss (Repel)
    if (this.input.isJustPressed('meow')) {
      this.meowHoldTime = 0;
      this.hissFiredThisHold = false;
    }
    if (this.input.isHeld('meow')) {
      this.meowHoldTime += dt;
      if (this.meowHoldTime >= 0.22 && !this.hissFiredThisHold && cat.meowCooldown <= 0) {
        this.hissFiredThisHold = true;
        this.performHiss();
      }
    }
    if (this.input.isJustReleased('meow')) {
      if (!this.hissFiredThisHold && cat.meowCooldown <= 0) {
        this.performMeow();
      }
      this.meowHoldTime = 0;
      this.hissFiredThisHold = false;
    }

    // Claw-Climb detection (curtains, ivy trellises, harbor cargo nets)
    const overlappingClimb = (w.level.climbs ?? []).find((cz) => rectsOverlap(cat, cz));
    if (!cat.climbing && overlappingClimb && (moveUp || (moveDown && !cat.onGround))) {
      cat.climbing = true;
      cat.lastKickedWallDir = 0;
      cat.crouching = false;
      cat.hiding = false;
      cat.bellyDropping = false;
      cat.gliding = false;
      if (cat.h !== STAND_H && canStandUp(cat, STAND_H, w.level.platforms, w.gates, solidCrates)) {
        cat.y -= STAND_H - cat.h;
        cat.h = STAND_H;
      }
      cat.vx = 0;
      cat.vy = 0;
    }
    if (cat.climbing && !overlappingClimb) {
      cat.climbing = false;
    }

    if (cat.climbing) {
      const climbSpeed = 185;
      cat.vx = moveDir * climbSpeed * 0.8;
      cat.vy = ((moveDown ? 1 : 0) - (moveUp ? 1 : 0)) * climbSpeed;
      if (this.input.isJustPressed('jump') && !moveUp) {
        // Spacebar leaps cleanly off the climbable surface
        cat.climbing = false;
        cat.vy = -stats.jumpSpeed * 0.88;
        cat.vx = moveDir * stats.moveSpeed;
        this.audio.playJump(false);
        cat.squashX = 0.82;
        cat.squashY = 1.2;
      } else {
        moveBodyWithCollisions(
          cat,
          dt,
          w.level.platforms,
          w.gates,
          true,
          [],
          solidCrates,
          true
        );
        cat.onGround = false;
        cat.onOneWay = false;
        cat.wallDir = 0;
        return;
      }
    }

    // Crouch & cardboard box hiding
    const wantCrouch = moveDown && cat.onGround;
    if (wantCrouch && !cat.crouching) {
      cat.y += STAND_H - CROUCH_H;
      cat.h = CROUCH_H;
      cat.crouching = true;
      cat.squashX = 1.18;
      cat.squashY = 0.82;
    } else if (!wantCrouch && cat.crouching) {
      if (canStandUp(cat, STAND_H, w.level.platforms, w.gates, solidCrates)) {
        cat.y -= STAND_H - CROUCH_H;
        cat.h = STAND_H;
        cat.crouching = false;
      }
    }

    cat.hiding = false;
    if (cat.crouching && cat.onGround) {
      for (const box of w.level.boxes) {
        if (rectsOverlap(cat, box)) {
          cat.hiding = true;
          break;
        }
      }
    }

    // Marmalade Breed Perk: Mid-air Belly-Drop (tap Down while airborne)
    if (
      perk === 'heavy_pound' &&
      !cat.onGround &&
      !cat.bellyDropping &&
      this.input.isJustPressed('down') &&
      cat.vy > -120
    ) {
      cat.bellyDropping = true;
      cat.vx *= 0.25;
      cat.vy = 690;
      cat.squashX = 1.22;
      cat.squashY = 0.8;
      this.audio.playPounce();
    }

    // Swat (tap < 0.28s) vs Charged Pounce (deliberate hold >= 0.28s)
    if (this.input.isJustPressed('action')) {
      this.actionHoldTime = 0;
    }
    if (this.input.isHeld('action')) {
      this.actionHoldTime += dt;
      if (this.actionHoldTime >= 0.28 && cat.onGround && !cat.hiding) {
        cat.chargingPounce = true;
        cat.pounceCharge = Math.min(1, (this.actionHoldTime - 0.28) / 0.42);
      }
    }
    if (this.input.isJustReleased('action')) {
      if (cat.chargingPounce && this.actionHoldTime >= 0.28) {
        const charge = Math.max(0.25, cat.pounceCharge);
        cat.vx = cat.facing * stats.pounceSpeedX * (0.65 + 0.35 * charge);
        cat.vy = -stats.pounceSpeedY * (0.75 + 0.25 * charge);
        cat.onGround = false;
        cat.coyoteTimer = 0;
        cat.pounceTimer = 0.34;
        cat.squashX = 1.28;
        cat.squashY = 0.74;
        this.audio.playPounce();
        this.spawnBurst(cat.x + cat.w / 2, cat.y + cat.h, 8, '#ffe6c7', 130);
      } else {
        this.performSwat();
      }
      cat.chargingPounce = false;
      cat.pounceCharge = 0;
      this.actionHoldTime = 0;
    }
    if (!this.input.isHeld('action')) {
      cat.chargingPounce = false;
      cat.pounceCharge = 0;
    }

    // Horizontal velocity
    const maxSpeed = cat.crouching ? stats.crouchSpeed : stats.moveSpeed;
    if (cat.chargingPounce || cat.bellyDropping) {
      cat.vx *= Math.pow(0.001, dt);
    } else if (cat.wallJumpLockTimer > 0) {
      cat.vx *= Math.pow(0.7, dt);
    } else if (cat.pounceTimer > 0) {
      if (moveDir !== 0 && Math.sign(moveDir) !== Math.sign(cat.vx)) {
        cat.vx += moveDir * 900 * dt;
      }
    } else {
      const accel = cat.onGround ? 2400 : 1550;
      const targetVx = moveDir * maxSpeed;
      if (cat.vx < targetVx) {
        cat.vx = Math.min(targetVx, cat.vx + accel * dt);
      } else if (cat.vx > targetVx) {
        cat.vx = Math.max(targetVx, cat.vx - accel * dt);
      }
    }

    // Jump buffering & coyote time
    if (cat.onGround) {
      cat.coyoteTimer = 0.11;
      cat.wallClingTimer = 1.2;
      cat.lastKickedWallDir = 0;
      cat.gliding = false;
    } else {
      cat.coyoteTimer = Math.max(0, cat.coyoteTimer - dt);
    }

    if (this.input.isJustPressed('jump')) {
      cat.jumpBufferTimer = 0.12;
    } else {
      cat.jumpBufferTimer = Math.max(0, cat.jumpBufferTimer - dt);
    }

    // Drop through one-way platform with Down + Jump
    let dropThrough = false;
    if (cat.onOneWay && moveDown && this.input.isJustPressed('jump')) {
      dropThrough = true;
      cat.y += 4;
      cat.onGround = false;
      cat.onOneWay = false;
      cat.jumpBufferTimer = 0;
    }

    // Execute Jump or Wall-Kick
    if (cat.jumpBufferTimer > 0 && !dropThrough) {
      if (cat.coyoteTimer > 0) {
        if (cat.crouching && canStandUp(cat, STAND_H, w.level.platforms, w.gates, solidCrates)) {
          cat.y -= STAND_H - CROUCH_H;
          cat.h = STAND_H;
          cat.crouching = false;
        }
        // Slight weight feel when carrying an item (Cleo has Nimble Jaws: zero penalty!)
        const carryFactor = cat.carryingItemId && perk !== 'ribbon_glide' ? 0.94 : 1.0;
        cat.vy = -stats.jumpSpeed * carryFactor;
        cat.onGround = false;
        cat.coyoteTimer = 0;
        cat.jumpBufferTimer = 0;
        cat.squashX = 0.8;
        cat.squashY = 1.24;
        this.audio.playJump(false);
        this.spawnBurst(cat.x + cat.w / 2, cat.y + cat.h, 6, '#f4e3cf', 90);
      } else if ((cat.wallDir !== 0 || cat.wallCoyoteTimer > 0) && !cat.onGround) {
        const kickWall = cat.wallDir !== 0 ? cat.wallDir : cat.lastWallDir;
        // Require alternating walls (prevents scaling a single flat wall endlessly!)
        if (kickWall !== 0 && kickWall !== cat.lastKickedWallDir) {
          cat.vx = -kickWall * stats.wallJumpX;
          cat.vy = -stats.wallJumpY;
          cat.facing = (-kickWall) as 1 | -1;
          cat.jumpBufferTimer = 0;
          cat.wallCoyoteTimer = 0;
          cat.wallJumpLockTimer = 0.16;
          cat.lastKickedWallDir = kickWall;
          cat.squashX = 0.82;
          cat.squashY = 1.22;
          this.audio.playJump(true);
          const wallX = kickWall === 1 ? cat.x + cat.w : cat.x;
          this.spawnBurst(wallX, cat.y + cat.h / 2, 7, '#ffdfba', 110);
        }
      }
    }

    // Variable jump height
    if (!this.input.isHeld('jump') && cat.vy < -220 && cat.pounceTimer <= 0) {
      cat.vy *= 0.85;
    }

    // Gravity + Breed Perks (Mochi Wall-Cling, Cleo Ribbon Glide)
    cat.vy += GRAVITY * dt;
    cat.gliding = false;

    if (!cat.onGround && cat.wallDir !== 0 && cat.vy > 0 && !cat.bellyDropping) {
      if (perk === 'wall_cling' && cat.wallClingTimer > 0) {
        cat.wallClingTimer = Math.max(0, cat.wallClingTimer - dt);
        cat.vy = 0;
        if (Math.random() < 0.25) {
          const wx = cat.wallDir === 1 ? cat.x + cat.w : cat.x;
          w.particles.push({
            x: wx,
            y: cat.y + 8,
            vx: -cat.wallDir * 25,
            vy: -20,
            size: 2.2,
            color: '#fff0c2',
            life: 0.2,
            maxLife: 0.2,
            gravity: 100,
          });
        }
      } else if (cat.vy > 115) {
        cat.vy = 115;
      }
    } else if (
      perk === 'ribbon_glide' &&
      !cat.onGround &&
      cat.vy > 60 &&
      this.input.isHeld('jump') &&
      !cat.bellyDropping
    ) {
      cat.gliding = true;
      cat.vy = Math.min(cat.vy, 115);
    }

    if (cat.vy > 920) cat.vy = 920;

    // Pre-collision Smash Check so Charged Pounce & Marmalade Belly-Drop shatter SOLID breakable crates!
    if (cat.pounceTimer > 0 || cat.bellyDropping) {
      const smashProbe: Rect = {
        x: cat.x + (cat.pounceTimer > 0 ? cat.facing * 8 : -2),
        y: cat.y + (cat.bellyDropping ? 8 : -2),
        w: cat.w + 4,
        h: cat.h + (cat.bellyDropping ? 10 : 4),
      };
      for (const obj of w.objects) {
        if (!obj.broken && obj.breakable && rectsOverlap(smashProbe, obj)) {
          this.smashCrate(obj);
          if (cat.bellyDropping) {
            cat.vy = -340;
            cat.bellyDropping = false;
          } else {
            cat.vx *= 0.45;
            cat.vy = -150;
          }
        }
      }
    }

    // Move with collisions (re-fetch solid crates in case one just shattered!)
    const wasOnGround = cat.onGround;
    const prevVy = cat.vy;
    const dynamicPlatforms = this.getDynamicOneWayRects();
    const activeSolidCrates = this.getSolidCrates();
    const res = moveBodyWithCollisions(
      cat,
      dt,
      w.level.platforms,
      w.gates,
      dropThrough,
      dynamicPlatforms,
      activeSolidCrates,
      true
    );
    cat.onGround = res.onGround;
    cat.onOneWay = res.onOneWay;
    cat.wallDir = res.hitWallDir;

    if (res.bouncedVelocity !== null) {
      cat.bellyDropping = false;
      cat.lastKickedWallDir = 0;
      cat.squashX = 0.76;
      cat.squashY = 1.3;
      this.audio.playBounce();
      this.spawnBurst(cat.x + cat.w / 2, cat.y + cat.h, 10, '#ff9f43', 140);
    } else if (!wasOnGround && cat.onGround) {
      if (cat.bellyDropping) {
        cat.bellyDropping = false;
        cat.squashX = 1.35;
        cat.squashY = 0.68;
        this.audio.playCrateSmash();
        this.triggerShake(0.2, 7);
        this.spawnBurst(cat.x + cat.w / 2, cat.y + cat.h, 14, '#ffbe76', 180);
        // Shockwave nudges nearby pots!
        for (const obj of w.objects) {
          if (!obj.broken && !obj.immovable) {
            const dx = obj.x + obj.w / 2 - (cat.x + cat.w / 2);
            const dy = Math.abs(obj.y + obj.h - (cat.y + cat.h));
            if (Math.abs(dx) < 110 && dy < 40) {
              obj.vx = Math.sign(dx || cat.facing) * 200;
              obj.vy = -140;
            }
          }
        }
      } else if (prevVy > 220) {
        cat.squashX = 1.24;
        cat.squashY = 0.78;
        this.spawnBurst(cat.x + cat.w / 2, cat.y + cat.h, 5, '#e8d5c0', 75);
      }
    }

    // Subtle sprint paw-dust particles
    if (cat.onGround && Math.abs(cat.vx) > 220 && Math.random() < 0.22) {
      w.particles.push({
        x: cat.x + cat.w / 2 - cat.facing * 10,
        y: cat.y + cat.h - 2,
        vx: -cat.facing * 25,
        vy: -18,
        size: 2.5,
        color: 'rgba(244, 227, 207, 0.75)',
        life: 0.25,
        maxLife: 0.25,
        gravity: 40,
      });
    }

    // Physical pushing: object glides smoothly in front of your paws and never clips behind you!
    for (const obj of w.objects) {
      if (obj.broken || obj.immovable) continue;
      if (rectsOverlap(cat, obj)) {
        const catCenter = cat.x + cat.w / 2;
        const objCenter = obj.x + obj.w / 2;
        if (Math.abs(cat.y + cat.h - (obj.y + obj.h)) < 24 && Math.abs(cat.vx) > 10) {
          const pushDir = (cat.vx > 0 ? 1 : -1) as 1 | -1;
          // Only push if the object is actually in front of the cat in its movement direction
          const inFront = pushDir === 1 ? objCenter >= catCenter - 4 : objCenter <= catCenter + 4;
          if (inFront) {
            const pushSpeed = Math.min(200, Math.max(140, Math.abs(cat.vx) * 0.78));
            obj.vx = pushDir * pushSpeed;
            cat.vx = pushDir * pushSpeed;
            if (pushDir === 1) {
              cat.x = Math.min(cat.x, obj.x - cat.w + 2);
            } else {
              cat.x = Math.max(cat.x, obj.x + obj.w - 2);
            }
          }
        }
      }
    }

    // Pouncing through a pull-cord toggles it!
    if (cat.pounceTimer > 0) {
      for (const cord of w.pullCords) {
        if (cord.cooldown > 0) continue;
        const cordBox: Rect = { x: cord.x - 16, y: cord.y, w: 32, h: cord.length + 14 };
        if (rectsOverlap(cat, cordBox)) {
          this.togglePullCord(cord, cat.facing);
        }
      }
    }

    // Hazard check (water puddles & falling out of world)
    if (cat.respawnIrisTimer <= 0) {
      for (const haz of w.level.hazards) {
        if (rectsOverlap(cat, haz)) {
          this.audio.playSplash();
          this.spawnBurst(cat.x + cat.w / 2, haz.y, 14, '#7cd4ff', 170);
          this.respawnCat(true);
          return;
        }
      }
    }
    if (cat.y > w.level.height + 120) {
      this.respawnCat(true);
    }
  }

  private smashCrate(obj: PushObject): void {
    obj.broken = true;
    this.world.hitstopTimer = 0.045;
    this.audio.playCrateSmash();
    this.triggerShake(0.24, 7);
    this.spawnBurst(obj.x + obj.w / 2, obj.y + obj.h / 2, 20, '#c9935b', 220);
  }

  private handleCarryAction(): void {
    const w = this.world;
    const cat = w.cat;

    if (cat.carryingItemId) {
      const item = w.carryItems.find((ci) => ci.id === cat.carryingItemId);
      if (item) {
        item.carried = false;
        item.x = cat.x + (cat.facing === 1 ? cat.w - 4 : -item.w + 4);
        item.y = cat.y + 4;
        item.vx = cat.facing * (120 + Math.abs(cat.vx) * 0.45);
        item.vy = -125;
        item.onGround = false;
        this.audio.playSwat();
      }
      cat.carryingItemId = null;
      this.emitHud();
      return;
    }

    // Pick up closest carryable item within 52px
    const cx = cat.x + cat.w / 2;
    const cy = cat.y + cat.h / 2;
    let best: CarryItem | null = null;
    let bestDist = 54;
    for (const item of w.carryItems) {
      if (item.consumed || item.carried) continue;
      const d = Math.hypot(item.x + item.w / 2 - cx, item.y + item.h / 2 - cy);
      if (d < bestDist) {
        bestDist = d;
        best = item;
      }
    }
    if (best) {
      best.carried = true;
      best.vx = 0;
      best.vy = 0;
      cat.carryingItemId = best.id;
      this.audio.playPickup();
      this.spawnBurst(best.x + best.w / 2, best.y + best.h / 2, 8, '#ffe082', 90);
      this.emitHud();
    }
  }

  private performMeow(): void {
    const w = this.world;
    const cat = w.cat;
    const stats = w.profile.stats;
    cat.meowCooldown = 0.6;
    this.audio.playMeow(stats.meowPitch);

    const mx = cat.x + cat.w / 2;
    const my = cat.y + cat.h / 2;
    w.soundRings.push({
      x: mx,
      y: my,
      radius: 12,
      maxRadius: stats.meowRadius,
      life: 0.55,
      maxLife: 0.55,
      color: '#ffe082',
    });

    // Ember's Echo Meow leaves a shimmering 2.5s sound decoy where she meowed!
    if (w.profile.perk === 'echo_sense') {
      w.echoDecoys.push({
        x: mx,
        y: my,
        life: 2.5,
        maxLife: 2.5,
        radius: stats.meowRadius,
      });
    }

    this.alertDogsToMeow(mx, my, stats.meowRadius);
  }

  private performHiss(): void {
    const w = this.world;
    const cat = w.cat;
    cat.meowCooldown = 0.7;
    cat.hissTimer = 0.45;
    cat.squashX = 0.84;
    cat.squashY = 1.28;
    this.audio.playHiss();

    const cx = cat.x + cat.w / 2;
    const cy = cat.y + cat.h / 2;
    const hissRadius = 185;
    w.soundRings.push({
      x: cx,
      y: cy,
      radius: 14,
      maxRadius: hissRadius,
      life: 0.35,
      maxLife: 0.35,
      color: '#ff7675',
    });

    let scaredAny = false;
    for (const dog of w.dogs) {
      if (dog.state === 'stunned') continue;
      const dcx = dog.x + dog.w / 2;
      const dcy = dog.y + dog.h / 2;
      if (Math.hypot(dcx - cx, dcy - cy) <= hissRadius) {
        const awayDir = (dcx >= cx ? 1 : -1) as 1 | -1;
        dog.state = 'flee';
        dog.stateTimer = 1.25;
        dog.facing = awayDir;
        dog.investigateX = Math.max(
          dog.patrolMinX - 110,
          Math.min(dog.patrolMaxX + 110, dcx + awayDir * 155)
        );
        scaredAny = true;
        this.spawnBurst(dcx, dog.y + 8, 10, '#ff9f43', 130);
      }
    }
    if (scaredAny) {
      w.hitstopTimer = 0.035;
      this.audio.playBark();
      this.triggerShake(0.14, 4);
    }
  }

  private performSwat(): void {
    const w = this.world;
    const cat = w.cat;
    cat.swatTimer = 0.18;
    this.audio.playSwat();

    const reach = 34;
    const swatBox = {
      x: cat.facing === 1 ? cat.x + cat.w - 4 : cat.x - reach + 4,
      y: cat.y - 6,
      w: reach,
      h: cat.h + 10,
    };

    let hitSomething = false;
    for (const obj of w.objects) {
      if (obj.broken || obj.immovable) continue;
      if (rectsOverlap(swatBox, obj)) {
        const probe = {
          x: cat.facing === 1 ? obj.x + obj.w : obj.x - 6,
          y: obj.y + 4,
          w: 6,
          h: obj.h - 8,
        };
        let pinnedAhead = false;
        for (const p of w.level.platforms) {
          if ((p.kind === 'solid' || p.kind === 'roof') && rectsOverlap(probe, p)) {
            pinnedAhead = true;
            break;
          }
        }
        if (!pinnedAhead) {
          for (const g of w.gates) {
            if (g.openProgress < 0.85 && rectsOverlap(probe, g)) {
              pinnedAhead = true;
              break;
            }
          }
        }

        const dir = pinnedAhead ? -cat.facing : cat.facing;
        obj.vx = dir * (pinnedAhead ? w.profile.stats.swatForce * 0.75 : w.profile.stats.swatForce);
        obj.vy = -175;
        obj.onGround = false;
        hitSomething = true;
        this.audio.playClatter();
        this.triggerShake(0.12, 4);
        this.spawnBurst(obj.x + obj.w / 2, obj.y + obj.h / 2, 10, '#f3a683', 160);
      }
    }

    // Swatting a pull-cord toggles its linked gates / sprinklers / Roomba tracks!
    for (const cord of w.pullCords) {
      if (cord.cooldown > 0) continue;
      const cordBox: Rect = { x: cord.x - 20, y: cord.y, w: 40, h: cord.length + 20 };
      if (rectsOverlap(swatBox, cordBox)) {
        this.togglePullCord(cord, cat.facing);
        hitSomething = true;
      }
    }

    // Balanced dog nose-swat: brief 1.3s stagger + knockback (environmental traps give full 5.5s stuns!)
    for (const dog of w.dogs) {
      if (rectsOverlap(swatBox, dog)) {
        dog.state = 'stunned';
        dog.stateTimer = Math.max(dog.stateTimer, 1.35);
        dog.vx = cat.facing * 200;
        dog.vy = -90;
        hitSomething = true;
        this.audio.playBark();
        this.triggerShake(0.12, 4);
        this.spawnBurst(dog.x + dog.w / 2, dog.y + 12, 9, '#ffe066', 140);
      }
    }

    if (!hitSomething) {
      const fx = cat.facing === 1 ? cat.x + cat.w + 8 : cat.x - 8;
      this.spawnBurst(fx, cat.y + cat.h / 2, 4, '#fff2dc', 80);
    }
  }

  private updateObjects(dt: number): void {
    const w = this.world;
    for (const obj of w.objects) {
      if (obj.broken || obj.immovable) continue;
      obj.vy += GRAVITY * dt;
      if (obj.vy > 850) obj.vy = 850;

      const prevVy = obj.vy;
      const wasOnGround = obj.onGround;
      const dynamicPlatforms = this.getDynamicOneWayRects(obj.id);
      const solidCrates = this.getSolidCrates(obj.id);
      const res = moveBodyWithCollisions(
        obj,
        dt,
        w.level.platforms,
        w.gates,
        false,
        dynamicPlatforms,
        solidCrates
      );
      obj.onGround = res.onGround;

      if (obj.onGround) {
        obj.vx *= Math.pow(0.002, dt);
        if (Math.abs(obj.vx) < 4) obj.vx = 0;
      } else {
        obj.vx *= Math.pow(0.55, dt);
      }

      if (!wasOnGround && obj.onGround && prevVy > 220) {
        this.audio.playClatter();
        this.triggerShake(0.12, 4);
        this.spawnBurst(obj.x + obj.w / 2, obj.y + obj.h, 8, '#e69a73', 110);
      }

      // Falling pot/weight bonks grumpy dogs for a full 6s environmental stun!
      if (!obj.onGround && obj.vy > 140) {
        for (const dog of w.dogs) {
          if (dog.state !== 'stunned' && rectsOverlap(obj, dog)) {
            dog.state = 'stunned';
            dog.stateTimer = 6.0;
            dog.soaked = false;
            dog.vx = 0;
            obj.vy = -180;
            obj.vx = obj.vx >= 0 ? 110 : -110;
            w.hitstopTimer = 0.045;
            this.audio.playClatter();
            this.audio.playBark();
            this.triggerShake(0.22, 7);
            this.spawnBurst(dog.x + dog.w / 2, dog.y + 8, 16, '#ffe066', 190);
          }
        }
      }

      // Reset pot if it falls into water or off map
      let lost = obj.y > w.level.height + 100;
      for (const haz of w.level.hazards) {
        if (rectsOverlap(obj, haz)) lost = true;
      }
      if (lost) {
        obj.x = obj.startX;
        obj.y = obj.startY;
        obj.vx = 0;
        obj.vy = 0;
        this.spawnBurst(obj.x + obj.w / 2, obj.y + obj.h / 2, 8, '#ffffff', 90);
      }
    }
  }

  private updateCarryItems(dt: number): void {
    const w = this.world;
    const cat = w.cat;
    const dynamicPlatforms = this.getDynamicOneWayRects();
    const solidCrates = this.getSolidCrates();

    for (const item of w.carryItems) {
      if (item.consumed) continue;

      if (item.carried) {
        item.x = cat.x + (cat.facing === 1 ? cat.w - 6 : -item.w + 6);
        item.y = cat.y + (cat.crouching ? 2 : 6);
        item.vx = 0;
        item.vy = 0;
        item.onGround = false;

        // Carrying a Key near its locked gate unlocks it automatically!
        if (item.kind === 'key') {
          for (const gate of w.gates) {
            if (!gate.requiresKey || gate.unlockedByKey) continue;
            if (item.targetGateId && item.targetGateId !== gate.id) continue;
            const gateBox: Rect = {
              x: gate.x - 36,
              y: gate.y - 16,
              w: gate.w + 72,
              h: gate.h + 32,
            };
            if (rectsOverlap(cat, gateBox)) {
              gate.unlockedByKey = true;
              item.consumed = true;
              item.carried = false;
              cat.carryingItemId = null;
              this.audio.playUnlock();
              this.triggerShake(0.14, 4);
              this.spawnBurst(gate.x + gate.w / 2, gate.y + gate.h / 2, 18, '#ffd166', 170);
              this.emitHud();
              break;
            }
          }
        }
        continue;
      }

      // Dropped carryable item physics
      item.vy += GRAVITY * dt;
      if (item.vy > 760) item.vy = 760;
      const res = moveBodyWithCollisions(
        item,
        dt,
        w.level.platforms,
        w.gates,
        false,
        dynamicPlatforms,
        solidCrates
      );
      item.onGround = res.onGround;
      if (item.onGround) {
        item.vx *= Math.pow(0.002, dt);
        if (Math.abs(item.vx) < 4) item.vx = 0;
      }

      // Dropped Dog Bone lures nearby dogs & keeps them happily distracted!
      if (item.kind === 'bone' && item.onGround) {
        const fx = item.x + item.w / 2;
        const fy = item.y + item.h / 2;
        for (const dog of w.dogs) {
          if (dog.state === 'stunned' || dog.state === 'flee') continue;
          const dx = fx - (dog.x + dog.w / 2);
          const dy = Math.abs(fy - (dog.y + dog.h / 2));
          if (Math.abs(dx) < 340 && dy < 85) {
            dog.state = 'investigate';
            dog.stateTimer = 2.5;
            dog.investigateX = Math.max(
              dog.patrolMinX - 110,
              Math.min(dog.patrolMaxX + 110, fx)
            );
          }
        }
      }

      // Respawn if lost in water or off-world
      let lost = item.y > w.level.height + 100;
      for (const haz of w.level.hazards) {
        if (rectsOverlap(item, haz)) lost = true;
      }
      if (lost) {
        item.x = item.startX;
        item.y = item.startY;
        item.vx = 0;
        item.vy = 0;
        this.spawnBurst(item.x + item.w / 2, item.y + item.h / 2, 8, '#ffe082', 90);
      }
    }
  }

  private updatePlatesAndGates(dt: number): void {
    const w = this.world;
    for (const plate of w.plates) {
      const wasPressed = plate.pressed;
      const sensor = {
        x: plate.x + 2,
        y: plate.y - 6,
        w: plate.w - 4,
        h: plate.h + 6,
      };
      let pressed = rectsOverlap(w.cat, sensor);
      if (!pressed) {
        for (const obj of w.objects) {
          if (!obj.broken && rectsOverlap(obj, sensor)) {
            pressed = true;
            break;
          }
        }
      }
      if (!pressed) {
        for (const ci of w.carryItems) {
          if (!ci.consumed && !ci.carried && ci.kind === 'miniweight' && rectsOverlap(ci, sensor)) {
            pressed = true;
            break;
          }
        }
      }
      if (!pressed) {
        for (const dog of w.dogs) {
          if (rectsOverlap(dog, sensor)) {
            pressed = true;
            break;
          }
        }
      }
      plate.pressed = pressed;
      if (pressed && !wasPressed) {
        const distToCat = Math.abs(plate.x + plate.w / 2 - (w.cat.x + w.cat.w / 2));
        if (distToCat < 750) {
          this.audio.playSwitch();
          this.spawnBurst(plate.x + plate.w / 2, plate.y, 8, '#8be9fd', 100);
        }
        // Only pan camera to an offscreen gate if the cat is actively near the switch (never for offscreen patrolling dogs!)
        if (plate.targetGateId && distToCat < 420) {
          const g = w.gates.find((gt) => gt.id === plate.targetGateId);
          if (g && Math.abs(g.x - (w.cameraX + 640)) > 520) {
            this.focusCameraBriefly(g.x, g.y + g.h / 2, 0.7);
          }
        }
      }
    }

    for (const gate of w.gates) {
      if (gate.requiresKey && !gate.unlockedByKey) {
        gate.isOpen = false;
        gate.openProgress += (0 - gate.openProgress) * Math.min(1, dt * 6);
        continue;
      }

      const linked = w.plates.filter((p) => p.targetGateId === gate.id);
      const plateOpen =
        linked.length > 0 &&
        (gate.requireAllPlates ? linked.every((p) => p.pressed) : linked.some((p) => p.pressed));

      let cordControlled = false;
      let cordOpen = false;
      for (const cord of w.pullCords) {
        if (cord.targetGateIds?.includes(gate.id)) {
          cordControlled = true;
          if (cord.toggled) cordOpen = true;
        }
        if (cord.invertGateIds?.includes(gate.id)) {
          cordControlled = true;
          if (!cord.toggled) cordOpen = true;
        }
      }

      let shouldOpen = false;
      if (gate.requiresKey && gate.unlockedByKey && linked.length === 0 && !cordControlled) {
        shouldOpen = true;
      } else if (linked.length > 0 && cordControlled) {
        shouldOpen = gate.requireAllPlates ? plateOpen && cordOpen : plateOpen || cordOpen;
      } else if (cordControlled) {
        shouldOpen = cordOpen;
      } else {
        shouldOpen = plateOpen;
      }

      gate.isOpen = shouldOpen;
      const target = shouldOpen ? 1 : 0;
      gate.openProgress += (target - gate.openProgress) * Math.min(1, dt * 6);
    }
  }

  private togglePullCord(cord: PullCord, dir: 1 | -1): void {
    cord.toggled = !cord.toggled;
    cord.cooldown = 0.25;
    cord.swingAngle = dir * 0.65;
    this.audio.playSwitch();
    this.spawnBurst(cord.x, cord.y + cord.length, 10, '#ffd166', 120);

    // Briefly pan camera if toggling an offscreen gate
    const gid = cord.targetGateIds?.[0] ?? cord.invertGateIds?.[0];
    if (gid) {
      const g = this.world.gates.find((gt) => gt.id === gid);
      if (g && Math.abs(g.x - (this.world.cameraX + 640)) > 520) {
        this.focusCameraBriefly(g.x, g.y + g.h / 2, 0.7);
      }
    }
  }

  private updatePullCords(dt: number): void {
    for (const cord of this.world.pullCords) {
      if (cord.cooldown > 0) cord.cooldown = Math.max(0, cord.cooldown - dt);
      cord.swingAngle *= Math.pow(0.02, dt);
    }
  }

  private updateEchoDecoys(dt: number): void {
    const w = this.world;
    for (let i = w.echoDecoys.length - 1; i >= 0; i--) {
      const d = w.echoDecoys[i];
      d.life -= dt;
      if (d.life <= 0) {
        w.echoDecoys.splice(i, 1);
        continue;
      }
      this.alertDogsToMeow(d.x, d.y, d.radius);
    }
  }

  private isStandingOn(body: Rect, plat: Rect): boolean {
    const horiz = body.x + body.w > plat.x + 2 && body.x < plat.x + plat.w - 2;
    const vert = Math.abs(body.y + body.h - plat.y) <= 6;
    return horiz && vert;
  }

  private updateRoombas(dt: number): void {
    const w = this.world;
    for (const r of w.roombas) {
      let minX = r.minX;
      let maxX = r.maxX;
      if (r.controlledByCordId) {
        const cord = w.pullCords.find((c) => c.id === r.controlledByCordId);
        if (cord?.toggled) {
          minX = r.extendedMinX ?? minX;
          maxX = r.extendedMaxX ?? maxX;
        }
      }

      const catRiding = w.cat.onGround && this.isStandingOn(w.cat, r);
      const ridingObjs = w.objects.filter(
        (o) => !o.broken && !o.immovable && o.onGround && this.isStandingOn(o, r)
      );
      const ridingItems = w.carryItems.filter(
        (ci) => !ci.consumed && !ci.carried && ci.onGround && this.isStandingOn(ci, r)
      );

      const dx = r.vx * dt;
      r.x += dx;
      if (r.x <= minX) {
        r.x = minX;
        r.facing = 1;
        r.vx = Math.abs(r.speed);
      } else if (r.x + r.w >= maxX) {
        r.x = maxX - r.w;
        r.facing = -1;
        r.vx = -Math.abs(r.speed);
      }

      if (catRiding) w.cat.x += dx;
      for (const o of ridingObjs) o.x += dx;
      for (const ci of ridingItems) ci.x += dx;
    }
  }

  private isCenteredOn(body: Rect, plat: Rect): boolean {
    const cx = body.x + body.w / 2;
    const horiz = cx >= plat.x && cx <= plat.x + plat.w;
    const vert = Math.abs(body.y + body.h - plat.y) <= 6;
    return horiz && vert;
  }

  private updatePulleys(dt: number): void {
    const w = this.world;
    const catWeight = w.profile.stats.pulleyWeight;
    const solids = getSolidRects(w.level.platforms, w.gates, this.getSolidCrates());

    const safeShiftY = (body: Rect, dy: number): void => {
      if (dy === 0) return;
      const test: Rect = { x: body.x, y: body.y + dy, w: body.w, h: body.h };
      if (!solids.some((s) => rectsOverlap(test, s))) {
        body.y += dy;
      }
    };

    for (const p of w.pulleys) {
      let leftWeight = 0;
      let rightWeight = 0;

      const catOnLeft = w.cat.onGround && this.isCenteredOn(w.cat, p.left);
      const catOnRight = w.cat.onGround && this.isCenteredOn(w.cat, p.right);
      if (catOnLeft) leftWeight += catWeight;
      if (catOnRight) rightWeight += catWeight;

      const objsOnLeft = w.objects.filter(
        (o) => !o.broken && o.onGround && this.isCenteredOn(o, p.left)
      );
      const objsOnRight = w.objects.filter(
        (o) => !o.broken && o.onGround && this.isCenteredOn(o, p.right)
      );
      for (const o of objsOnLeft) leftWeight += 1.6 * o.weight;
      for (const o of objsOnRight) rightWeight += 1.6 * o.weight;

      const itemsOnLeft = w.carryItems.filter(
        (ci) =>
          !ci.consumed &&
          !ci.carried &&
          ci.kind === 'miniweight' &&
          ci.onGround &&
          this.isCenteredOn(ci, p.left)
      );
      const itemsOnRight = w.carryItems.filter(
        (ci) =>
          !ci.consumed &&
          !ci.carried &&
          ci.kind === 'miniweight' &&
          ci.onGround &&
          this.isCenteredOn(ci, p.right)
      );
      for (const _i of itemsOnLeft) leftWeight += 1.4;
      for (const _i of itemsOnRight) rightWeight += 1.4;

      const targetOffset =
        leftWeight > rightWeight ? 1 : rightWeight > leftWeight ? -1 : 0;
      const prevLeftY = p.left.y;
      const prevRightY = p.right.y;

      // Crisp settle speed prevents bunny-hop pulley cheese
      const speed = targetOffset === 0 ? 5.2 : 3.4;
      p.offset += (targetOffset - p.offset) * Math.min(1, dt * speed);
      p.left.y = p.left.baseY + p.offset * p.travel;
      p.right.y = p.right.baseY - p.offset * p.travel;
      p.left.dy = p.left.y - prevLeftY;
      p.right.dy = p.right.y - prevRightY;

      if (catOnLeft) safeShiftY(w.cat, p.left.dy);
      if (catOnRight) safeShiftY(w.cat, p.right.dy);
      for (const o of objsOnLeft) safeShiftY(o, p.left.dy);
      for (const o of objsOnRight) safeShiftY(o, p.right.dy);
      for (const ci of itemsOnLeft) safeShiftY(ci, p.left.dy);
      for (const ci of itemsOnRight) safeShiftY(ci, p.right.dy);
    }
  }

  private updateSprinklers(dt: number): void {
    const w = this.world;
    const cat = w.cat;
    for (const s of w.sprinklers) {
      if (s.disabledByPlateId) {
        const plate = w.plates.find((p) => p.id === s.disabledByPlateId);
        if (plate?.pressed) {
          s.state = 'off';
          continue;
        }
      }

      let cordDisabled = false;
      for (const cord of w.pullCords) {
        if (cord.targetSprinklerIds?.includes(s.id) && cord.toggled) {
          cordDisabled = true;
        }
        if (cord.invertSprinklerIds?.includes(s.id) && !cord.toggled) {
          cordDisabled = true;
        }
      }
      if (cordDisabled) {
        s.state = 'off';
        continue;
      }

      if (s.motionSensor) {
        const sensorZone: Rect = {
          x: s.x - 45,
          y: s.y - 16,
          w: s.w + 90,
          h: s.h + 32,
        };
        const detectsCat = !cat.hiding && rectsOverlap(cat, sensorZone);
        const detectsDog = w.dogs.some((d) => d.state !== 'stunned' && rectsOverlap(d, sensorZone));
        if (detectsCat || detectsDog) {
          if (s.state === 'off') {
            s.state = 'warning';
            s.timer = 0.55;
          } else if (s.state === 'warning') {
            s.timer -= dt;
            if (s.timer <= 0) {
              s.state = 'active';
              s.timer = 0.85;
            }
          } else {
            s.timer = Math.max(s.timer, 0.35);
          }
        } else {
          if (s.state === 'active' || s.state === 'warning') {
            s.timer -= dt;
            if (s.timer <= 0) s.state = 'off';
          }
        }
      } else {
        s.timer = (s.timer + dt) % s.period;
        const warnLead = 0.55;
        if (s.timer < s.activeDuration) {
          s.state = 'active';
        } else if (s.timer > s.period - warnLead) {
          s.state = 'warning';
        } else {
          s.state = 'off';
        }
      }

      if (s.state === 'active') {
        if (!cat.hiding && cat.hurtTimer <= 0 && rectsOverlap(cat, s)) {
          this.audio.playSplash();
          this.spawnBurst(cat.x + cat.w / 2, cat.y + cat.h / 2, 14, '#7cd4ff', 170);
          this.respawnCat(true);
          return;
        }
        // Active sprinklers soak & stun grumpy dogs for 5.5s!
        for (const dog of w.dogs) {
          if (dog.state !== 'stunned' && rectsOverlap(dog, s)) {
            dog.state = 'stunned';
            dog.stateTimer = 5.5;
            dog.soaked = true;
            dog.vx = -dog.facing * 50;
            this.audio.playSplash();
            this.audio.playBark();
            this.spawnBurst(dog.x + dog.w / 2, dog.y + 10, 16, '#7cd4ff', 165);
          }
        }
      }
    }
  }

  private alertDogsToMeow(mx: number, my: number, radius: number): void {
    for (const dog of this.world.dogs) {
      if (dog.state === 'stunned' || dog.state === 'flee') continue;
      const dx = dog.x + dog.w / 2 - mx;
      const dy = dog.y + dog.h / 2 - my;
      if (Math.hypot(dx, dy) <= radius) {
        dog.state = 'investigate';
        dog.stateTimer = 4.2;
        const margin = 120;
        dog.investigateX = Math.max(
          dog.patrolMinX - margin,
          Math.min(dog.patrolMaxX + margin, mx)
        );
      }
    }
  }

  private updateDogs(dt: number): void {
    const w = this.world;
    const cat = w.cat;
    const solids = getSolidRects(w.level.platforms, w.gates, this.getSolidCrates());

    for (const dog of w.dogs) {
      if (dog.state === 'stunned') {
        dog.stateTimer -= dt;
        dog.vx *= Math.pow(0.01, dt);
        if (Math.abs(dog.vx) < 4) dog.vx = 0;
        dog.vy += GRAVITY * dt;
        if (dog.vy > 850) dog.vy = 850;
        moveBodyWithCollisions(dog, dt, w.level.platforms, w.gates, false, [], this.getSolidCrates());
        // Wet-dog shake-off droplets near end of soak stun!
        if (dog.soaked && dog.stateTimer < 1.1 && Math.random() < 0.35) {
          w.particles.push({
            x: dog.x + dog.w / 2 + (Math.random() - 0.5) * 28,
            y: dog.y + 10,
            vx: (Math.random() - 0.5) * 140,
            vy: -60 - Math.random() * 60,
            size: 2.8,
            color: '#8be4ff',
            life: 0.3,
            maxLife: 0.3,
            gravity: 340,
          });
        }
        if (dog.stateTimer <= 0) {
          dog.state = 'patrol';
          dog.soaked = false;
        }
        continue;
      }

      const dogCenterX = dog.x + dog.w / 2;
      const dogEyeY = dog.y + 14;
      const catCenterX = cat.x + cat.w / 2;
      const catCenterY = cat.y + cat.h / 2;
      const dx = catCenterX - dogCenterX;
      const dy = Math.abs(cat.y + cat.h - (dog.y + dog.h));

      // Dogs happily chewing a dropped Dog Bone ignore the cat (and stay parked on switches!)
      const distractedByBone = w.carryItems.some(
        (ci) =>
          !ci.consumed &&
          !ci.carried &&
          ci.kind === 'bone' &&
          ci.onGround &&
          Math.abs(ci.x + ci.w / 2 - dogCenterX) < 42 &&
          Math.abs(ci.y + ci.h - (dog.y + dog.h)) < 48
      );

      // True wall-occluded line-of-sight!
      const inSightCone =
        !distractedByBone &&
        !cat.hiding &&
        cat.hurtTimer <= 0 &&
        dy < 68 &&
        Math.abs(dx) < 205 &&
        (Math.sign(dx) === dog.facing || Math.abs(dx) < 48);
      const canSeeCat =
        inSightCone &&
        dog.state !== 'flee' &&
        hasLineOfSight(dogCenterX, dogEyeY, catCenterX, catCenterY, solids);

      if (canSeeCat) {
        if (dog.state !== 'alert') {
          this.audio.playBark();
          this.spawnBurst(dogCenterX, dog.y, 6, '#ff6b6b', 90);
        }
        dog.state = 'alert';
        dog.stateTimer = 1.6;
      }

      if (dog.state === 'flee' && dog.investigateX !== null) {
        dog.stateTimer -= dt;
        const dist = dog.investigateX - dogCenterX;
        if (Math.abs(dist) > 12) {
          dog.facing = dist >= 0 ? 1 : -1;
          dog.vx = dog.facing * 150;
        } else {
          dog.vx = 0;
        }
        if (dog.stateTimer <= 0) {
          dog.state = 'patrol';
          dog.investigateX = null;
        }
      } else if (dog.state === 'alert') {
        dog.stateTimer -= dt;
        dog.facing = dx >= 0 ? 1 : -1;
        dog.vx = dog.facing * 150;
        if (dog.x < dog.patrolMinX - 80 && dog.vx < 0) dog.vx = 0;
        if (dog.x + dog.w > dog.patrolMaxX + 80 && dog.vx > 0) dog.vx = 0;
        if (dog.stateTimer <= 0 && !canSeeCat) {
          dog.state = 'patrol';
        }
      } else if (dog.state === 'investigate' && dog.investigateX !== null) {
        dog.stateTimer -= dt;
        const dist = dog.investigateX - dogCenterX;
        if (Math.abs(dist) > 14) {
          dog.facing = dist >= 0 ? 1 : -1;
          dog.vx = dog.facing * 98;
        } else {
          dog.vx = 0;
        }
        if (dog.stateTimer <= 0) {
          dog.state = 'patrol';
          dog.investigateX = null;
        }
      } else {
        dog.vx = dog.facing * 78;
        if (dog.x <= dog.patrolMinX) {
          dog.x = dog.patrolMinX;
          dog.facing = 1;
        } else if (dog.x + dog.w >= dog.patrolMaxX) {
          dog.x = dog.patrolMaxX - dog.w;
          dog.facing = -1;
        }
      }

      dog.vy += GRAVITY * dt;
      if (dog.vy > 850) dog.vy = 850;
      const res = moveBodyWithCollisions(
        dog,
        dt,
        w.level.platforms,
        w.gates,
        false,
        [],
        this.getSolidCrates()
      );
      if (res.hitWallDir !== 0 && dog.state === 'patrol') {
        dog.facing = (-res.hitWallDir) as 1 | -1;
      }
      if (Math.abs(dog.vx) > 5) {
        dog.walkPhase += dt * Math.abs(dog.vx) * 0.1;
      }

      // Check collision with cat
      if (!cat.hiding && cat.hurtTimer <= 0 && !distractedByBone && rectsOverlap(cat, dog)) {
        if (cat.vy >= -20 && cat.y + cat.h < dog.y + dog.h * 0.72) {
          dog.state = 'stunned';
          dog.stateTimer = 2.2;
          dog.vx = 0;
          cat.vy = -445;
          cat.squashX = 0.8;
          cat.squashY = 1.24;
          this.audio.playBounce();
          this.audio.playBark();
          this.triggerShake(0.14, 4);
          this.spawnBurst(dogCenterX, dog.y + 8, 10, '#ffe066', 140);
        } else if (dog.state !== 'flee') {
          this.audio.playBark();
          this.respawnCat(true);
          return;
        }
      }
    }
  }

  private updateCollectiblesAndCheckpoints(): void {
    const w = this.world;
    const cat = w.cat;
    const cx = cat.x + cat.w / 2;
    const cy = cat.y + cat.h / 2;

    for (const yarn of w.yarns) {
      if (yarn.collected) continue;
      if (Math.hypot(cx - yarn.x, cy - yarn.y) < yarn.r + 22) {
        yarn.collected = true;
        this.audio.playYarn();
        this.spawnBurst(yarn.x, yarn.y, 14, '#ff7eb6', 150);
        this.emitHud();
      }
    }

    for (const cp of w.checkpoints) {
      if (!cp.activated && Math.abs(cx - cp.x) < 42 && Math.abs(cat.y + cat.h - cp.y) < 60) {
        cp.activated = true;
        cat.respawnX = cp.x - cat.w / 2;
        cat.respawnY = cp.y - STAND_H - 2;
        this.audio.playSwitch();
        this.spawnBurst(cp.x, cp.y - 38, 14, '#ffd166', 130);
      }
    }

    if (!w.won && rectsOverlap(cat, w.level.goal)) {
      w.won = true;
      cat.winNapTimer = 0;
      cat.vx = 0;
      cat.vy = 0;
      cat.x = w.level.goal.x + w.level.goal.w / 2 - cat.w / 2;
      cat.y = w.level.goal.y + 10 - cat.h / 2;
      cat.crouching = true;
      cat.climbing = false;
      this.audio.fadeOutMusic(0.3);
      this.audio.playPurr();
      this.audio.playWin();
      this.spawnBurst(
        w.level.goal.x + w.level.goal.w / 2,
        w.level.goal.y,
        24,
        '#ffd166',
        180
      );
    }
  }

  private updateInteractPrompt(): void {
    const w = this.world;
    const cat = w.cat;
    w.interactPrompt = null;
    w.highlightedId = null;
    if (cat.hiding || w.won) return;

    const cx = cat.x + cat.w / 2;
    const cy = cat.y + cat.h / 2;

    // 1. Carryable items
    if (!cat.carryingItemId) {
      for (const ci of w.carryItems) {
        if (ci.consumed || ci.carried) continue;
        if (Math.hypot(ci.x + ci.w / 2 - cx, ci.y + ci.h / 2 - cy) < 56) {
          w.highlightedId = ci.id;
          w.interactPrompt = { x: ci.x + ci.w / 2, y: ci.y - 16, key: 'F', label: 'Grab' };
          return;
        }
      }
    }

    // 2. Pull cords
    for (const cord of w.pullCords) {
      const dist = Math.hypot(cord.x - cx, cord.y + cord.length - cy);
      if (dist < 62) {
        w.highlightedId = cord.id;
        w.interactPrompt = { x: cord.x, y: cord.y + cord.length - 26, key: 'Shift', label: 'Pull' };
        return;
      }
    }

    // 3. Hide boxes
    for (const box of w.level.boxes) {
      if (rectsOverlap(cat, box)) {
        w.highlightedId = box.id;
        w.interactPrompt = { x: box.x + box.w / 2, y: box.y - 14, key: 'S', label: 'Hide' };
        return;
      }
    }

    // 4. Pushable or breakable objects
    for (const obj of w.objects) {
      if (obj.broken) continue;
      if (Math.hypot(obj.x + obj.w / 2 - cx, obj.y + obj.h / 2 - cy) < 62) {
        w.highlightedId = obj.id;
        w.interactPrompt = obj.breakable
          ? { x: obj.x + obj.w / 2, y: obj.y - 16, key: 'Hold Shift', label: 'Smash' }
          : { x: obj.x + obj.w / 2, y: obj.y - 16, key: 'Shift', label: 'Swat' };
        return;
      }
    }
  }

  private respawnCat(withIris: boolean): void {
    const cat = this.world.cat;
    cat.x = cat.respawnX;
    cat.y = cat.respawnY;
    cat.vx = 0;
    cat.vy = 0;
    cat.h = STAND_H;
    cat.crouching = false;
    cat.hiding = false;
    cat.climbing = false;
    cat.bellyDropping = false;
    cat.gliding = false;
    cat.chargingPounce = false;
    cat.pounceCharge = 0;
    cat.hurtTimer = 1.0;
    cat.respawnIrisTimer = withIris ? 0.36 : 0;
    this.triggerShake(0.2, 6);
    this.spawnBurst(cat.x + cat.w / 2, cat.y + cat.h / 2, 12, '#ffffff', 130);
  }

  private updateParticlesAndRings(dt: number): void {
    const w = this.world;
    for (let i = w.particles.length - 1; i >= 0; i--) {
      const p = w.particles[i];
      p.life -= dt;
      if (p.life <= 0) {
        w.particles.splice(i, 1);
        continue;
      }
      p.vy += p.gravity * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
    }

    for (let i = w.soundRings.length - 1; i >= 0; i--) {
      const r = w.soundRings[i];
      r.life -= dt;
      if (r.life <= 0) {
        w.soundRings.splice(i, 1);
        continue;
      }
      const t = 1 - r.life / r.maxLife;
      r.radius = 12 + (r.maxRadius - 12) * t;
    }
  }

  private focusCameraBriefly(x: number, y: number, duration: number): void {
    this.world.cameraFocusX = x;
    this.world.cameraFocusY = y;
    this.world.cameraFocusTimer = duration;
  }

  private updateCamera(dt: number): void {
    const w = this.world;
    const viewW = 1280;
    const viewH = 720;

    if (w.cameraFocusTimer > 0) {
      w.cameraFocusTimer = Math.max(0, w.cameraFocusTimer - dt);
    }

    // Ramped look-ahead: only shifts after 0.25s of sustained horizontal movement (eliminates camera whip!)
    const targetLookAhead =
      this.sustainedMoveTimer > 0.25 ? this.sustainedMoveDir * 95 : w.lookAheadX * 0.92;
    w.lookAheadX += (targetLookAhead - w.lookAheadX) * Math.min(1, dt * 4.5);

    // Gentle vertical peek when holding Up/Down while idle on ground
    let peekY = 0;
    if (w.cat.onGround && Math.abs(w.cat.vx) < 10 && !w.cat.climbing) {
      if (this.input.isHeld('up')) peekY = -85;
      else if (this.input.isHeld('down') && !w.cat.hiding) peekY = 75;
    }

    const focusX =
      w.cameraFocusTimer > 0 && w.cameraFocusX !== null
        ? w.cameraFocusX
        : w.cat.x + w.cat.w / 2 + w.lookAheadX;
    const focusY =
      w.cameraFocusTimer > 0 && w.cameraFocusY !== null
        ? w.cameraFocusY
        : w.cat.y + w.cat.h / 2 + peekY;

    const targetX = focusX - viewW / 2;
    const clampedX = Math.max(0, Math.min(Math.max(0, w.level.width - viewW), targetX));
    w.cameraX += (clampedX - w.cameraX) * Math.min(1, dt * 6.5);

    const targetY = focusY - viewH * 0.56;
    const minCameraY = w.level.height > viewH ? -170 : 0;
    const clampedY = Math.max(minCameraY, Math.min(Math.max(0, w.level.height - viewH), targetY));
    w.cameraY += (clampedY - w.cameraY) * Math.min(1, dt * 6.5);

    if (w.shakeTimer > 0) {
      w.shakeTimer = Math.max(0, w.shakeTimer - dt);
    }
  }

  private triggerShake(duration: number, intensity: number): void {
    this.world.shakeTimer = Math.max(this.world.shakeTimer, duration);
    this.world.shakeIntensity = Math.max(this.world.shakeIntensity, intensity);
  }

  private spawnBurst(x: number, y: number, count: number, color: string, speed: number): void {
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.5;
      const spd = speed * (0.45 + Math.random() * 0.75);
      this.world.particles.push({
        x,
        y,
        vx: Math.cos(angle) * spd,
        vy: Math.sin(angle) * spd - 40,
        size: 3 + Math.random() * 4,
        color,
        life: 0.35 + Math.random() * 0.25,
        maxLife: 0.6,
        gravity: 380,
      });
    }
  }
}
