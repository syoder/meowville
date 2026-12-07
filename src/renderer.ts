import type { WorldState } from './game';
import type {
  CarryItem,
  CatProfile,
  CatState,
  ClimbZone,
  DogEnemy,
  HideBox,
  Platform,
  PushObject,
  TimeOfDay,
} from './types';

const VIEW_W = 1280;
const VIEW_H = 720;

const SKY_PALETTES: Record<
  TimeOfDay,
  {
    top: string;
    mid: string;
    bottom: string;
    silhouetteFar: string;
    silhouetteNear: string;
    windowGlow: string;
  }
> = {
  morning: {
    top: '#5f8fc9',
    mid: '#f4b68c',
    bottom: '#ffe8bd',
    silhouetteFar: '#7b6b8d',
    silhouetteNear: '#534563',
    windowGlow: '#fff4c2',
  },
  sunset: {
    top: '#392854',
    mid: '#b8506b',
    bottom: '#ff9e64',
    silhouetteFar: '#4c3259',
    silhouetteNear: '#332040',
    windowGlow: '#ffd479',
  },
  twilight: {
    top: '#141328',
    mid: '#28234a',
    bottom: '#4f3b69',
    silhouetteFar: '#241e3d',
    silhouetteNear: '#19142b',
    windowGlow: '#ffcf70',
  },
  kitchen: {
    top: '#f2d9b8',
    mid: '#e6c39c',
    bottom: '#cfa67e',
    silhouetteFar: '#c9a07a',
    silhouetteNear: '#b08460',
    windowGlow: '#fff8e1',
  },
  rainy: {
    top: '#182638',
    mid: '#294057',
    bottom: '#42627a',
    silhouetteFar: '#1f3145',
    silhouetteNear: '#152333',
    windowGlow: '#ffe099',
  },
  greenhouse: {
    top: '#0f2027',
    mid: '#1c3b3a',
    bottom: '#2c534c',
    silhouetteFar: '#17302d',
    silhouetteNear: '#112422',
    windowGlow: '#b8f2c2',
  },
};

export class Renderer {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private dpr: number;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width = VIEW_W * this.dpr;
    this.canvas.height = VIEW_H * this.dpr;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Could not acquire 2D canvas context');
    }
    this.ctx = ctx;
  }

  public render(world: WorldState): void {
    const ctx = this.ctx;
    ctx.save();
    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);

    this.drawSkyAndParallax(world);

    // Camera + screen shake transform
    let shakeX = 0;
    let shakeY = 0;
    if (world.shakeTimer > 0) {
      shakeX = (Math.random() - 0.5) * 2 * world.shakeIntensity;
      shakeY = (Math.random() - 0.5) * 2 * world.shakeIntensity;
    }

    ctx.save();
    ctx.translate(-Math.round(world.cameraX) + shakeX, -Math.round(world.cameraY) + shakeY);

    this.drawCheckpoints(world);
    this.drawClimbZones(world);
    this.drawPlatforms(world);
    this.drawPulleys(world);
    this.drawRoombas(world);
    this.drawHazards(world);
    this.drawSprinklers(world);
    this.drawPlateWires(world);
    this.drawPullCords(world);
    this.drawPlates(world);
    this.drawGates(world);
    this.drawGoal(world);
    this.drawYarns(world);
    this.drawBoxes(world, false);
    this.drawObjects(world);
    this.drawCarryItems(world);
    this.drawEchoDecoys(world);
    this.drawDogs(world);

    if (!world.cat.hiding) {
      this.drawPounceTrajectory(world);
      this.drawCat(world.cat, world.profile, world.time, world);
    }

    this.drawBoxes(world, true);
    this.drawSoundRings(world);
    this.drawParticles(world);
    this.drawProximityHints(world);
    this.drawInteractPrompt(world);

    ctx.restore();

    // Subtle 1.15x foreground ambient framing + Respawn Iris Wipe
    this.drawForegroundFraming(world);
    this.drawRespawnIris(world);

    ctx.restore();
  }

  private drawSkyAndParallax(world: WorldState): void {
    const ctx = this.ctx;
    const pal = SKY_PALETTES[world.level.timeOfDay];

    const grad = ctx.createLinearGradient(0, 0, 0, VIEW_H);
    grad.addColorStop(0, pal.top);
    grad.addColorStop(0.58, pal.mid);
    grad.addColorStop(1, pal.bottom);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);

    if (world.level.timeOfDay === 'twilight' || world.level.timeOfDay === 'greenhouse') {
      ctx.fillStyle = 'rgba(255, 248, 220, 0.85)';
      for (let i = 0; i < 46; i++) {
        const sx = (i * 197) % VIEW_W;
        const sy = 20 + ((i * 89) % 245);
        const twinkle = 0.35 + 0.65 * Math.abs(Math.sin(world.time * 1.8 + i));
        ctx.globalAlpha = twinkle;
        ctx.beginPath();
        ctx.arc(sx, sy, i % 3 === 0 ? 2 : 1.2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      // Crescent moon with soft aura
      const moonGrad = ctx.createRadialGradient(1060, 110, 20, 1060, 110, 115);
      moonGrad.addColorStop(0, 'rgba(255, 243, 196, 0.32)');
      moonGrad.addColorStop(1, 'rgba(255, 243, 196, 0)');
      ctx.fillStyle = moonGrad;
      ctx.beginPath();
      ctx.arc(1060, 110, 115, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#fff3c4';
      ctx.beginPath();
      ctx.arc(1060, 110, 36, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = pal.top;
      ctx.beginPath();
      ctx.arc(1074, 102, 32, 0, Math.PI * 2);
      ctx.fill();
    } else if (world.level.timeOfDay === 'kitchen') {
      this.drawKitchenBackdrop(world.cameraX, world.time);
    } else if (world.level.timeOfDay === 'rainy') {
      // Sweeping harbor lighthouse beam in the distance
      const sweep = Math.sin(world.time * 0.75) * 0.45;
      ctx.save();
      ctx.translate(1040, 270);
      ctx.rotate(sweep);
      const beam = ctx.createLinearGradient(0, 0, -480, 0);
      beam.addColorStop(0, 'rgba(255, 238, 175, 0.28)');
      beam.addColorStop(1, 'rgba(255, 238, 175, 0)');
      ctx.fillStyle = beam;
      ctx.beginPath();
      ctx.moveTo(0, -5);
      ctx.lineTo(-480, -72);
      ctx.lineTo(-480, 72);
      ctx.lineTo(0, 5);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    } else {
      const sunY = world.level.timeOfDay === 'morning' ? 140 : 250;
      const sunX = world.level.timeOfDay === 'morning' ? 260 : 980;
      const sunGrad = ctx.createRadialGradient(sunX, sunY, 15, sunX, sunY, 145);
      sunGrad.addColorStop(0, 'rgba(255, 249, 214, 0.95)');
      sunGrad.addColorStop(0.4, 'rgba(255, 220, 145, 0.45)');
      sunGrad.addColorStop(1, 'rgba(255, 200, 120, 0)');
      ctx.fillStyle = sunGrad;
      ctx.beginPath();
      ctx.arc(sunX, sunY, 145, 0, Math.PI * 2);
      ctx.fill();

      // Soft drifting clouds
      ctx.fillStyle =
        world.level.timeOfDay === 'morning'
          ? 'rgba(255, 250, 240, 0.45)'
          : 'rgba(255, 195, 160, 0.28)';
      for (let i = 0; i < 6; i++) {
        const cx =
          (((i * 260 + world.time * (8 + (i % 3) * 3) - world.cameraX * 0.06) % (VIEW_W + 240)) +
            (VIEW_W + 240)) %
            (VIEW_W + 240) -
          120;
        const cy = 75 + (i % 3) * 58;
        ctx.beginPath();
        ctx.arc(cx, cy, 26, 0, Math.PI * 2);
        ctx.arc(cx + 26, cy - 6, 32, 0, Math.PI * 2);
        ctx.arc(cx + 56, cy, 24, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    if (world.level.timeOfDay === 'greenhouse') {
      ctx.strokeStyle = 'rgba(180, 240, 215, 0.15)';
      ctx.lineWidth = 3;
      const span = 260;
      const ox = -(((world.cameraX * 0.2) % span + span) % span);
      for (let ax = ox; ax < VIEW_W + span; ax += span) {
        ctx.beginPath();
        ctx.arc(ax, VIEW_H, span * 0.72, Math.PI, 0);
        ctx.stroke();
      }
      // Hanging botanical vine silhouettes
      ctx.fillStyle = 'rgba(22, 62, 52, 0.45)';
      const vineSpan = 190;
      const vox = -(((world.cameraX * 0.14) % vineSpan + vineSpan) % vineSpan);
      for (let vx = vox; vx < VIEW_W + vineSpan; vx += vineSpan) {
        const sway = Math.sin(world.time * 1.4 + vx * 0.02) * 5;
        ctx.beginPath();
        ctx.moveTo(vx, 0);
        ctx.quadraticCurveTo(vx + sway, 65, vx + sway * 1.5, 115);
        ctx.lineWidth = 2;
        ctx.strokeStyle = 'rgba(72, 138, 102, 0.35)';
        ctx.stroke();
        for (let l = 1; l <= 4; l++) {
          ctx.beginPath();
          ctx.ellipse(vx + sway * (l * 0.35) + (l % 2 === 0 ? 7 : -7), l * 24, 8, 4, l % 2 === 0 ? 0.4 : -0.4, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    if (world.level.timeOfDay !== 'kitchen') {
      this.drawSkylineLayer(
        world.cameraX * 0.16,
        430,
        pal.silhouetteFar,
        pal.windowGlow,
        140,
        0.35,
        world.time,
        false
      );
      this.drawSkylineLayer(
        world.cameraX * 0.32,
        500,
        pal.silhouetteNear,
        pal.windowGlow,
        180,
        0.65,
        world.time,
        true
      );
    }

    if (world.level.timeOfDay === 'rainy') {
      ctx.strokeStyle = 'rgba(170, 220, 255, 0.28)';
      ctx.lineWidth = 1.5;
      for (let i = 0; i < 65; i++) {
        const rx =
          (((i * 97 - world.time * 140) % (VIEW_W + 60)) + VIEW_W + 60) % (VIEW_W + 60) - 30;
        const ry = (i * 131 + world.time * 520) % (VIEW_H + 40);
        ctx.beginPath();
        ctx.moveTo(rx, ry);
        ctx.lineTo(rx - 5, ry + 16);
        ctx.stroke();
      }
    }

    // Floating cozy dust motes / fireflies
    const isNight =
      world.level.timeOfDay === 'twilight' || world.level.timeOfDay === 'greenhouse';
    for (let i = 0; i < 22; i++) {
      const mx =
        (((i * 173 + world.time * (isNight ? 18 : 14) - world.cameraX * 0.2) % (VIEW_W + 40)) +
          VIEW_W +
          40) %
          (VIEW_W + 40) -
        20;
      const my = 90 + ((i * 97) % 460) + Math.sin(world.time * 1.6 + i) * 14;
      const pulse = isNight ? 0.35 + 0.55 * Math.abs(Math.sin(world.time * 2.5 + i)) : 0.28;
      ctx.fillStyle = isNight
        ? `rgba(255, 232, 130, ${pulse})`
        : `rgba(255, 240, 205, ${pulse})`;
      ctx.beginPath();
      ctx.arc(mx, my, isNight ? 2.5 : 2.1, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  private drawKitchenBackdrop(cameraX: number, time: number): void {
    const ctx = this.ctx;

    ctx.fillStyle = '#c49872';
    ctx.fillRect(0, 420, VIEW_W, VIEW_H - 420);
    ctx.fillStyle = '#a37754';
    ctx.fillRect(0, 414, VIEW_W, 10);

    // Integer-indexed checkered backsplash tiles (zero floating-point flicker!)
    const tile = 44;
    const ox = -(((cameraX * 0.22) % (tile * 2) + tile * 2) % (tile * 2));
    const rows = Math.ceil(414 / tile);
    const cols = Math.ceil(VIEW_W / tile) + 4;
    ctx.fillStyle = 'rgba(255, 248, 232, 0.18)';
    for (let row = 0; row < rows; row++) {
      const y = row * tile;
      const h = Math.min(tile, 414 - y);
      for (let col = -2; col < cols; col++) {
        if ((row + col) % 2 === 0) {
          ctx.fillRect(Math.round(ox + col * tile), y, tile, h);
        }
      }
    }

    const scrollX = cameraX * 0.26;
    const bayW = 340;
    const startIdx = Math.floor(scrollX / bayW) - 1;
    const count = Math.ceil(VIEW_W / bayW) + 3;

    for (let i = startIdx; i < startIdx + count; i++) {
      const bx = i * bayW - scrollX;
      const variant = ((i % 3) + 3) % 3;

      if (variant === 0) {
        const wx = bx + 60;
        const wy = 95;
        const ww = 165;
        const wh = 190;
        const sky = ctx.createLinearGradient(wx, wy, wx, wy + wh);
        sky.addColorStop(0, '#8dc6f2');
        sky.addColorStop(1, '#e8f5ff');
        ctx.fillStyle = sky;
        ctx.fillRect(wx, wy, ww, wh);
        const cx = wx + ((time * 8 + i * 47) % (ww - 40)) + 20;
        ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
        ctx.beginPath();
        ctx.arc(cx, wy + 52, 16, 0, Math.PI * 2);
        ctx.arc(cx + 16, wy + 48, 13, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#fff5e4';
        ctx.lineWidth = 6;
        ctx.strokeRect(wx, wy, ww, wh);
        ctx.beginPath();
        ctx.moveTo(wx + ww / 2, wy);
        ctx.lineTo(wx + ww / 2, wy + wh);
        ctx.moveTo(wx, wy + wh / 2);
        ctx.lineTo(wx + ww, wy + wh / 2);
        ctx.stroke();
        ctx.fillStyle = '#e07a5f';
        ctx.fillRect(wx - 14, wy - 6, 26, wh + 14);
        ctx.fillRect(wx + ww - 12, wy - 6, 26, wh + 14);
        ctx.fillStyle = '#a37754';
        ctx.fillRect(wx - 18, wy + wh + 2, ww + 36, 10);
      } else if (variant === 1) {
        ctx.fillStyle = '#ba8b63';
        ctx.fillRect(bx + 35, 65, 220, 125);
        ctx.strokeStyle = '#946945';
        ctx.lineWidth = 3;
        ctx.strokeRect(bx + 35, 65, 110, 125);
        ctx.strokeRect(bx + 145, 65, 110, 125);
        ctx.fillStyle = '#f2d388';
        ctx.fillRect(bx + 132, 128, 6, 22);
        ctx.fillRect(bx + 152, 128, 6, 22);

        ctx.fillStyle = '#6e5244';
        ctx.fillRect(bx + 55, 225, 180, 6);
        for (let p = 0; p < 3; p++) {
          const px = bx + 85 + p * 58;
          ctx.fillStyle = '#8c5339';
          ctx.fillRect(px - 2, 231, 4, 24);
          ctx.fillStyle = p === 1 ? '#d48455' : '#b86c44';
          ctx.beginPath();
          ctx.arc(px, 272, 18 + (p % 2) * 4, 0, Math.PI * 2);
          ctx.fill();
        }
      } else {
        const cx = bx + 145;
        const cy = 140;
        ctx.fillStyle = '#fff5e4';
        ctx.beginPath();
        ctx.arc(cx, cy, 34, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#8f654c';
        ctx.lineWidth = 5;
        ctx.stroke();
        ctx.strokeStyle = '#4a352c';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + Math.cos(time * 0.4) * 18, cy + Math.sin(time * 0.4) * 18);
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx, cy - 22);
        ctx.stroke();

        // Decorative counter + steaming tea kettle
        ctx.fillStyle = '#b3835d';
        ctx.fillRect(bx + 45, 315, 200, 100);
        ctx.fillStyle = '#d96b52';
        ctx.beginPath();
        ctx.arc(bx + 145, 303, 18, Math.PI, 0);
        ctx.fill();
        ctx.fillRect(bx + 127, 303, 36, 12);
        // Rising steam curls from kettle
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.32)';
        ctx.lineWidth = 2;
        const sy = (time * 24) % 34;
        ctx.beginPath();
        ctx.arc(bx + 145 + Math.sin(time * 2) * 3, 282 - sy, 5, 0, Math.PI * 1.4);
        ctx.stroke();
      }

      ctx.strokeStyle = 'rgba(110, 75, 50, 0.25)';
      ctx.lineWidth = 2;
      for (let w = 0; w < 4; w++) {
        ctx.strokeRect(bx + 18 + w * 82, 438, 66, 120);
      }
    }
  }

  private drawSkylineLayer(
    scrollX: number,
    baseY: number,
    color: string,
    windowColor: string,
    stepW: number,
    windowAlpha: number,
    time: number,
    withChimneys: boolean
  ): void {
    const ctx = this.ctx;
    const startIdx = Math.floor(scrollX / stepW) - 1;
    const count = Math.ceil(VIEW_W / stepW) + 3;

    for (let i = startIdx; i < startIdx + count; i++) {
      const bx = i * stepW - scrollX;
      const seed = Math.abs(Math.sin(i * 12.9898) * 43758.5453);
      const frac = seed - Math.floor(seed);
      const bh = 110 + Math.floor(frac * 150);
      const bw = stepW - 14;
      const by = baseY - bh + 180;

      ctx.fillStyle = color;
      ctx.fillRect(bx, by, bw, VIEW_H - by);

      ctx.beginPath();
      if (i % 2 === 0) {
        ctx.moveTo(bx - 6, by);
        ctx.lineTo(bx + bw / 2, by - 30);
        ctx.lineTo(bx + bw + 6, by);
      } else {
        ctx.moveTo(bx - 4, by);
        ctx.lineTo(bx + bw * 0.25, by - 22);
        ctx.lineTo(bx + bw * 0.85, by - 22);
        ctx.lineTo(bx + bw + 4, by);
      }
      ctx.closePath();
      ctx.fill();

      // Cozy chimneys with curling smoke wisps
      if (withChimneys && i % 3 === 0) {
        const chx = bx + bw * 0.72;
        const chy = by - 34;
        ctx.fillStyle = color;
        ctx.fillRect(chx, chy, 16, 28);
        ctx.fillStyle = 'rgba(255, 244, 232, 0.14)';
        for (let s = 0; s < 3; s++) {
          const t = ((time * 0.35 + s * 0.33 + i * 0.17) % 1);
          const sx = chx + 8 + Math.sin(t * 5 + i) * 10 + t * 18;
          const sy = chy - 4 - t * 48;
          ctx.beginPath();
          ctx.arc(sx, sy, 5 + t * 9, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      ctx.fillStyle = windowColor;
      ctx.globalAlpha = windowAlpha;
      const cols = Math.max(2, Math.floor(bw / 34));
      for (let r = 0; r < 3; r++) {
        for (let c = 0; c < cols; c++) {
          if ((i + r * 3 + c) % 3 === 0) continue;
          const wx = bx + 14 + c * 30;
          const wy = by + 22 + r * 34;
          if (wy + 18 < VIEW_H - 90) {
            ctx.fillRect(wx, wy, 14, 18);
          }
        }
      }
      ctx.globalAlpha = 1;
    }
  }

  private drawClimbZones(world: WorldState): void {
    for (const cz of world.level.climbs ?? []) {
      if (cz.kind === 'curtain') {
        this.drawCurtain(cz, world.time);
      } else if (cz.kind === 'ivy') {
        this.drawIvyTrellis(cz, world.time);
      } else {
        this.drawCargoNet(cz);
      }
    }
  }

  private drawCurtain(cz: ClimbZone, time: number): void {
    const ctx = this.ctx;
    const sway = Math.sin(time * 2.1 + cz.x * 0.02) * 3;
    // Curtain rod
    ctx.fillStyle = '#c49647';
    ctx.fillRect(cz.x - 6, cz.y - 4, cz.w + 12, 6);
    ctx.beginPath();
    ctx.arc(cz.x - 6, cz.y - 1, 5, 0, Math.PI * 2);
    ctx.arc(cz.x + cz.w + 6, cz.y - 1, 5, 0, Math.PI * 2);
    ctx.fill();

    // Pleated velvet drape
    const pleats = 3;
    const pw = cz.w / pleats;
    for (let i = 0; i < pleats; i++) {
      ctx.fillStyle = i % 2 === 0 ? '#a8384b' : '#c94c5e';
      ctx.beginPath();
      ctx.moveTo(cz.x + i * pw, cz.y + 2);
      ctx.lineTo(cz.x + (i + 1) * pw, cz.y + 2);
      ctx.lineTo(cz.x + (i + 1) * pw + sway, cz.y + cz.h);
      ctx.lineTo(cz.x + i * pw + sway, cz.y + cz.h);
      ctx.closePath();
      ctx.fill();
    }
    // Gold fringe hem
    ctx.fillStyle = '#ffd166';
    ctx.fillRect(cz.x + sway, cz.y + cz.h - 4, cz.w, 4);
  }

  private drawIvyTrellis(cz: ClimbZone, time: number): void {
    const ctx = this.ctx;
    // Wooden lattice frame
    ctx.strokeStyle = '#6e4c36';
    ctx.lineWidth = 3;
    ctx.strokeRect(cz.x + 2, cz.y, cz.w - 4, cz.h);
    ctx.lineWidth = 1.6;
    for (let y = cz.y + 18; y < cz.y + cz.h; y += 22) {
      ctx.beginPath();
      ctx.moveTo(cz.x + 2, y);
      ctx.lineTo(cz.x + cz.w - 2, y);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(cz.x + cz.w / 2, cz.y);
    ctx.lineTo(cz.x + cz.w / 2, cz.y + cz.h);
    ctx.stroke();

    // Lush swaying ivy leaves
    for (let y = cz.y + 10; y < cz.y + cz.h - 8; y += 16) {
      const sway = Math.sin(time * 2.4 + y * 0.08) * 2;
      const lx = cz.x + 10 + ((y * 7) % Math.max(8, cz.w - 20)) + sway;
      ctx.fillStyle = y % 32 === 0 ? '#4cb873' : '#358c58';
      ctx.beginPath();
      ctx.ellipse(lx, y, 8, 4.5, (y % 2 === 0 ? 0.5 : -0.5), 0, Math.PI * 2);
      ctx.fill();
    }
  }

  private drawCargoNet(cz: ClimbZone): void {
    const ctx = this.ctx;
    ctx.strokeStyle = '#c9a875';
    ctx.lineWidth = 2.4;
    ctx.strokeRect(cz.x + 2, cz.y + 2, cz.w - 4, cz.h - 4);
    for (let x = cz.x + 12; x < cz.x + cz.w - 4; x += 12) {
      ctx.beginPath();
      ctx.moveTo(x, cz.y + 2);
      ctx.lineTo(x, cz.y + cz.h - 2);
      ctx.stroke();
    }
    for (let y = cz.y + 14; y < cz.y + cz.h - 4; y += 14) {
      ctx.beginPath();
      ctx.moveTo(cz.x + 2, y);
      ctx.lineTo(cz.x + cz.w - 2, y);
      ctx.stroke();
    }
  }

  private drawPlatforms(world: WorldState): void {
    for (const p of world.level.platforms) {
      if (p.kind === 'awning') {
        this.drawAwning(p);
      } else if (p.kind === 'cushion') {
        this.drawCushion(p);
      } else if (p.kind === 'sacks') {
        this.drawFlourSacks(p);
      } else if (p.kind === 'toaster') {
        this.drawToaster(p, world.time);
      } else if (p.kind === 'clothesline') {
        this.drawClothesline(p, world.time);
      } else if (p.kind === 'oneway') {
        this.drawOneWayLedge(p, world.level.timeOfDay);
      } else if (p.kind === 'roof') {
        this.drawRoof(p);
      } else {
        this.drawSolid(p, world.level.timeOfDay);
      }
    }
  }

  private drawSolid(p: Platform, biome: TimeOfDay): void {
    const ctx = this.ctx;
    ctx.fillStyle = p.color ?? '#3e3242';
    ctx.fillRect(p.x, p.y, p.w, p.h);

    // Biome-aware surface texture
    ctx.save();
    ctx.beginPath();
    ctx.rect(p.x, p.y, p.w, p.h);
    ctx.clip();

    if (biome === 'kitchen' && p.h >= 50 && p.h <= 120) {
      // Butcher-block counter top & recessed cabinet panel
      ctx.fillStyle = '#d9b082';
      ctx.fillRect(p.x, p.y, p.w, 10);
      ctx.strokeStyle = 'rgba(70, 42, 24, 0.3)';
      ctx.lineWidth = 2;
      if (p.w >= 80) {
        ctx.strokeRect(p.x + 12, p.y + 18, p.w - 24, p.h - 28);
        ctx.fillStyle = '#f2d388';
        ctx.beginPath();
        ctx.arc(p.x + p.w - 22, p.y + p.h * 0.52, 3.5, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (biome === 'rainy') {
      // Weathered vertical harbor planks
      ctx.strokeStyle = 'rgba(0, 0, 0, 0.2)';
      ctx.lineWidth = 1.5;
      for (let x = p.x + 22; x < p.x + p.w; x += 22) {
        ctx.beginPath();
        ctx.moveTo(x, p.y);
        ctx.lineTo(x, p.y + p.h);
        ctx.stroke();
      }
    } else if (p.w <= 600 && p.h >= 24) {
      // Cozy staggered brick courses
      ctx.strokeStyle = 'rgba(0, 0, 0, 0.16)';
      ctx.lineWidth = 1.2;
      const bh = 16;
      const bw = 34;
      const maxRows = Math.min(18, Math.ceil(p.h / bh));
      for (let r = 0; r < maxRows; r++) {
        const y = p.y + r * bh;
        ctx.beginPath();
        ctx.moveTo(p.x, y);
        ctx.lineTo(p.x + p.w, y);
        ctx.stroke();
        const offset = (r % 2) * (bw / 2);
        for (let x = p.x + offset; x < p.x + p.w; x += bw) {
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.lineTo(x, y + bh);
          ctx.stroke();
        }
      }
    }

    ctx.restore();

    // Top rim highlight
    ctx.fillStyle = 'rgba(255, 232, 200, 0.18)';
    ctx.fillRect(p.x, p.y, p.w, 5);
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.22)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(p.x + 0.5, p.y + 0.5, p.w - 1, p.h - 1);
  }

  private drawRoof(p: Platform): void {
    const ctx = this.ctx;
    ctx.fillStyle = '#473647';
    ctx.fillRect(p.x, p.y, p.w, p.h);

    // Subtle eaves shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
    ctx.fillRect(p.x, p.y + 13, p.w, 8);

    // Warm dormer windows on tall roof facades
    if (p.h >= 120 && p.w >= 180) {
      for (let wx = p.x + 36; wx < p.x + p.w - 50; wx += 92) {
        ctx.fillStyle = '#2d2233';
        ctx.fillRect(wx - 3, p.y + 42, 34, 44);
        ctx.fillStyle = 'rgba(255, 214, 128, 0.55)';
        ctx.fillRect(wx, p.y + 45, 28, 38);
        ctx.strokeStyle = '#3c2d42';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(wx + 14, p.y + 45);
        ctx.lineTo(wx + 14, p.y + 83);
        ctx.moveTo(wx, p.y + 64);
        ctx.lineTo(wx + 28, p.y + 64);
        ctx.stroke();
      }
    }

    // Scalloped terracotta roof tiles overhanging top
    ctx.fillStyle = '#b85a46';
    ctx.fillRect(p.x - 5, p.y, p.w + 10, 12);
    ctx.fillStyle = '#df7d5e';
    for (let tx = p.x - 2; tx < p.x + p.w - 4; tx += 18) {
      ctx.beginPath();
      ctx.arc(tx + 9, p.y + 11, 8, 0, Math.PI);
      ctx.fill();
      ctx.fillRect(tx + 1, p.y, 14, 7);
    }
  }

  private drawOneWayLedge(p: Platform, biome: TimeOfDay): void {
    const ctx = this.ctx;
    if (biome === 'greenhouse') {
      // Wrought-iron filigree glass shelf
      ctx.fillStyle = 'rgba(160, 232, 212, 0.35)';
      ctx.fillRect(p.x, p.y, p.w, p.h);
      ctx.strokeStyle = '#3c665a';
      ctx.lineWidth = 2.5;
      ctx.strokeRect(p.x, p.y, p.w, p.h);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.38)';
      ctx.fillRect(p.x + 2, p.y + 2, p.w - 4, 3);
    } else {
      // Optional wrought-iron balcony railing behind longer outdoor ledges
      if (p.w >= 140 && biome !== 'kitchen') {
        ctx.strokeStyle = 'rgba(36, 28, 44, 0.45)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(p.x + 6, p.y - 18);
        ctx.lineTo(p.x + p.w - 6, p.y - 18);
        for (let rx = p.x + 12; rx < p.x + p.w - 8; rx += 18) {
          ctx.moveTo(rx, p.y - 18);
          ctx.lineTo(rx, p.y);
        }
        ctx.stroke();
      }
      ctx.fillStyle = '#8f6349';
      ctx.fillRect(p.x, p.y, p.w, p.h);
      ctx.fillStyle = '#ba8563';
      ctx.fillRect(p.x, p.y, p.w, 5);
      ctx.fillStyle = '#4a3531';
      ctx.fillRect(p.x + 8, p.y + p.h, 6, 9);
      ctx.fillRect(p.x + p.w - 14, p.y + p.h, 6, 9);
    }
  }

  private drawAwning(p: Platform): void {
    const ctx = this.ctx;
    const stripeW = 16;
    const count = Math.ceil(p.w / stripeW);
    for (let i = 0; i < count; i++) {
      const sx = p.x + i * stripeW;
      const sw = Math.min(stripeW, p.x + p.w - sx);
      ctx.fillStyle = i % 2 === 0 ? '#e85d52' : '#fff3e2';
      ctx.fillRect(sx, p.y, sw, p.h - 4);
      ctx.beginPath();
      ctx.arc(sx + sw / 2, p.y + p.h - 4, sw / 2, 0, Math.PI);
      ctx.fill();
    }
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.fillRect(p.x, p.y, p.w, 3);
  }

  private drawCushion(p: Platform): void {
    const ctx = this.ctx;
    ctx.fillStyle = 'rgba(0, 0, 0, 0.25)';
    ctx.beginPath();
    ctx.ellipse(p.x + p.w / 2, p.y + p.h, p.w * 0.48, 4, 0, 0, Math.PI * 2);
    ctx.fill();

    const grad = ctx.createLinearGradient(p.x, p.y, p.x, p.y + p.h);
    grad.addColorStop(0, '#ff8577');
    grad.addColorStop(0.55, '#e85d52');
    grad.addColorStop(1, '#b83c36');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.roundRect(p.x, p.y + 2, p.w, p.h - 2, 13);
    ctx.fill();

    ctx.strokeStyle = '#fff0d8';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(p.x + 8, p.y + p.h * 0.56);
    ctx.quadraticCurveTo(p.x + p.w / 2, p.y + p.h * 0.64, p.x + p.w - 8, p.y + p.h * 0.56);
    ctx.stroke();

    const tufts = Math.max(2, Math.floor(p.w / 36));
    for (let i = 0; i < tufts; i++) {
      const tx = p.x + ((i + 1) * p.w) / (tufts + 1);
      const ty = p.y + p.h * 0.36;
      ctx.fillStyle = '#992c27';
      ctx.beginPath();
      ctx.arc(tx, ty, 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffd6a5';
      ctx.beginPath();
      ctx.arc(tx, ty, 1.5, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = '#ffd166';
    ctx.beginPath();
    ctx.arc(p.x + 2, p.y + p.h * 0.55, 4, 0, Math.PI * 2);
    ctx.arc(p.x + p.w - 2, p.y + p.h * 0.55, 4, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = 'rgba(255, 255, 255, 0.28)';
    ctx.beginPath();
    ctx.ellipse(p.x + p.w / 2, p.y + 6, p.w * 0.36, 3, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  private drawFlourSacks(p: Platform): void {
    const ctx = this.ctx;
    ctx.fillStyle = 'rgba(0, 0, 0, 0.24)';
    ctx.beginPath();
    ctx.ellipse(p.x + p.w / 2, p.y + p.h, p.w * 0.48, 4, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#d9c2a3';
    ctx.beginPath();
    ctx.roundRect(p.x + 2, p.y + p.h * 0.42, p.w - 4, p.h * 0.58, 10);
    ctx.fill();
    ctx.strokeStyle = '#9c8260';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.fillStyle = '#efe0c8';
    ctx.beginPath();
    ctx.roundRect(p.x + 6, p.y + 2, p.w - 12, p.h * 0.56, 10);
    ctx.fill();
    ctx.strokeStyle = '#b09572';
    ctx.stroke();

    ctx.fillStyle = '#c94c4c';
    ctx.fillRect(p.x + p.w * 0.36, p.y + 4, 5, p.h * 0.5);
    ctx.fillRect(p.x + p.w * 0.62, p.y + 4, 5, p.h * 0.5);
  }

  private drawPullCords(world: WorldState): void {
    const ctx = this.ctx;
    for (const cord of world.pullCords) {
      const endX = cord.x + Math.sin(cord.swingAngle) * cord.length;
      const endY = cord.y + Math.cos(cord.swingAngle) * cord.length;
      const hi = world.highlightedId === cord.id;

      ctx.fillStyle = '#5c4b51';
      ctx.fillRect(cord.x - 8, cord.y - 4, 16, 6);

      ctx.strokeStyle = cord.toggled ? '#7ef29d' : '#f2d9b1';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(cord.x, cord.y);
      ctx.lineTo(endX, endY);
      ctx.stroke();

      if (hi) {
        ctx.fillStyle = 'rgba(255, 224, 130, 0.35)';
        ctx.beginPath();
        ctx.arc(endX, endY + 4, 14, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = cord.toggled ? '#57e389' : '#ff9f43';
      ctx.beginPath();
      ctx.arc(endX, endY + 4, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#fff3de';
      ctx.lineWidth = 2;
      ctx.stroke();
    }
  }

  private drawToaster(p: Platform, time: number): void {
    const ctx = this.ctx;
    const pop = Math.abs(Math.sin(time * 3.5)) * 3;
    ctx.fillStyle = '#e5a95c';
    ctx.beginPath();
    ctx.roundRect(p.x + 12, p.y - 8 - pop, p.w - 24, 12, 4);
    ctx.fill();
    ctx.fillStyle = '#c47d38';
    ctx.fillRect(p.x + 15, p.y - 5 - pop, p.w - 30, 5);

    ctx.fillStyle = '#d4dce6';
    ctx.beginPath();
    ctx.roundRect(p.x, p.y, p.w, p.h, 6);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(p.x + 6, p.y + 3, p.w - 12, 4);
    ctx.fillStyle = '#5c6675';
    ctx.fillRect(p.x + p.w - 10, p.y + 8, 6, 4);
  }

  private drawRoombas(world: WorldState): void {
    const ctx = this.ctx;
    for (const r of world.roombas) {
      // Draw subtle guide track rail so players read Roomba bounds & extensions!
      const cord = r.controlledByCordId
        ? world.pullCords.find((c) => c.id === r.controlledByCordId)
        : undefined;
      const activeMin = cord?.toggled && r.extendedMinX !== undefined ? r.extendedMinX : r.minX;
      const activeMax = cord?.toggled && r.extendedMaxX !== undefined ? r.extendedMaxX : r.maxX;

      ctx.strokeStyle = 'rgba(255, 226, 184, 0.25)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(activeMin, r.y + r.h + 1);
      ctx.lineTo(activeMax, r.y + r.h + 1);
      ctx.stroke();

      if (r.extendedMaxX && !cord?.toggled) {
        ctx.save();
        ctx.setLineDash([5, 6]);
        ctx.strokeStyle = 'rgba(255, 209, 102, 0.22)';
        ctx.beginPath();
        ctx.moveTo(activeMax, r.y + r.h + 1);
        ctx.lineTo(r.extendedMaxX, r.y + r.h + 1);
        ctx.stroke();
        ctx.restore();
      }

      ctx.fillStyle = 'rgba(0,0,0,0.28)';
      ctx.fillRect(r.x + 4, r.y + r.h - 2, r.w - 8, 4);
      ctx.fillStyle = '#2d3340';
      ctx.beginPath();
      ctx.roundRect(r.x, r.y, r.w, r.h, 8);
      ctx.fill();
      ctx.fillStyle = '#5a657d';
      ctx.fillRect(r.x + 6, r.y + 2, r.w - 12, 4);
      ctx.fillStyle = '#57e389';
      ctx.beginPath();
      ctx.arc(r.x + r.w / 2, r.y + r.h / 2 + 1, 3.5, 0, Math.PI * 2);
      ctx.fill();
      const bx = r.facing === 1 ? r.x + r.w - 6 : r.x + 6;
      ctx.fillStyle = '#74b9ff';
      ctx.beginPath();
      ctx.arc(bx, r.y + r.h / 2 + 1, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  private drawPulleys(world: WorldState): void {
    const ctx = this.ctx;
    for (const p of world.pulleys) {
      const lx = p.left.x + p.left.w / 2;
      const rx = p.right.x + p.right.w / 2;

      ctx.fillStyle = '#4a372c';
      ctx.fillRect(lx - 14, p.anchorY - 8, rx - lx + 28, 10);

      ctx.strokeStyle = '#e8d4b4';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(lx, p.left.y);
      ctx.lineTo(lx, p.anchorY);
      ctx.lineTo(rx, p.anchorY);
      ctx.lineTo(rx, p.right.y);
      ctx.stroke();

      for (const wx of [lx, rx]) {
        ctx.fillStyle = '#9aa5b1';
        ctx.beginPath();
        ctx.arc(wx, p.anchorY, 9, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#333b47';
        ctx.beginPath();
        ctx.arc(wx, p.anchorY, 3.5, 0, Math.PI * 2);
        ctx.fill();
      }

      for (const crate of [p.left, p.right]) {
        ctx.fillStyle = '#9c6b45';
        ctx.fillRect(crate.x, crate.y, crate.w, crate.h);
        ctx.fillStyle = '#c48d59';
        ctx.fillRect(crate.x, crate.y, crate.w, 5);
        ctx.strokeStyle = '#5c3c24';
        ctx.lineWidth = 2;
        ctx.strokeRect(crate.x + 1, crate.y + 1, crate.w - 2, crate.h - 2);
      }
    }
  }

  private drawSprinklers(world: WorldState): void {
    const ctx = this.ctx;
    for (const s of world.sprinklers) {
      const nozzleY = s.direction === 'down' ? s.y : s.y + s.h - 10;
      ctx.fillStyle = '#607385';
      ctx.fillRect(s.x + 4, nozzleY, s.w - 8, 10);
      const ledColor =
        s.state === 'active'
          ? '#4ecdc4'
          : s.state === 'warning'
            ? '#ffd166'
            : s.motionSensor
              ? '#ff6b6b'
              : '#57e389';
      ctx.fillStyle = ledColor;
      ctx.beginPath();
      ctx.arc(s.x + s.w / 2, nozzleY + 5, 3, 0, Math.PI * 2);
      ctx.fill();

      if (s.state === 'warning') {
        ctx.fillStyle = 'rgba(140, 225, 255, 0.75)';
        for (let i = 0; i < 3; i++) {
          const dy = (world.time * 180 + i * 35) % 60;
          ctx.beginPath();
          ctx.arc(s.x + 8 + i * 9, nozzleY + 12 + dy, 2.5, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (s.state === 'active') {
        const grad = ctx.createLinearGradient(s.x, s.y, s.x + s.w, s.y);
        grad.addColorStop(0, 'rgba(90, 195, 255, 0.35)');
        grad.addColorStop(0.5, 'rgba(170, 238, 255, 0.85)');
        grad.addColorStop(1, 'rgba(90, 195, 255, 0.35)');
        ctx.fillStyle = grad;
        ctx.fillRect(s.x + 2, s.y + 8, s.w - 4, s.h - 8);

        ctx.fillStyle = 'rgba(255, 255, 255, 0.65)';
        for (let i = 0; i < 6; i++) {
          const sy = s.y + 10 + ((world.time * 420 + i * 44) % Math.max(20, s.h - 24));
          ctx.fillRect(s.x + 6 + (i % 3) * 8, sy, 3, 14);
        }
      }
    }
  }

  private drawClothesline(p: Platform, time: number): void {
    const ctx = this.ctx;
    ctx.fillStyle = '#5c4338';
    ctx.fillRect(p.x - 4, p.y - 10, 6, 28);
    ctx.fillRect(p.x + p.w - 2, p.y - 10, 6, 28);

    ctx.strokeStyle = '#f2e4cf';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(p.x, p.y + 2);
    ctx.quadraticCurveTo(p.x + p.w / 2, p.y + 9, p.x + p.w, p.y + 2);
    ctx.stroke();

    const colors = ['#74b9ff', '#ff9ff3', '#ffeaa7', '#55efc4'];
    const items = Math.floor(p.w / 52);
    for (let i = 0; i < items; i++) {
      const ix = p.x + 26 + i * 50;
      const sway = Math.sin(time * 2.4 + i * 1.3) * 4;
      ctx.fillStyle = colors[i % colors.length];
      ctx.beginPath();
      ctx.moveTo(ix - 12, p.y + 5);
      ctx.lineTo(ix + 12, p.y + 5);
      ctx.lineTo(ix + 14 + sway, p.y + 34);
      ctx.lineTo(ix - 10 + sway, p.y + 34);
      ctx.closePath();
      ctx.fill();
    }
  }

  private drawHazards(world: WorldState): void {
    const ctx = this.ctx;
    for (const h of world.level.hazards) {
      const grad = ctx.createLinearGradient(h.x, h.y, h.x, h.y + h.h);
      grad.addColorStop(0, '#5ac4ff');
      grad.addColorStop(1, '#267ec4');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.roundRect(h.x, h.y, h.w, h.h, [6, 6, 0, 0]);
      ctx.fill();

      ctx.fillStyle = 'rgba(210, 245, 255, 0.75)';
      for (let rx = h.x + 8; rx < h.x + h.w - 18; rx += 32) {
        const wave = Math.sin(world.time * 4 + rx * 0.08) * 2;
        ctx.fillRect(rx, h.y + 2 + wave * 0.4, 18, 2.5);
      }
    }
  }

  private drawOrthogonalPipe(
    x1: number,
    y1: number,
    x2: number,
    y2: number,
    color: string
  ): void {
    const ctx = this.ctx;
    ctx.strokeStyle = color;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x1, y2);
    ctx.lineTo(x2, y2);
    ctx.stroke();
  }

  private drawPlateWires(world: WorldState): void {
    const ctx = this.ctx;
    ctx.save();
    ctx.setLineDash([7, 5]);
    ctx.lineDashOffset = -world.time * 18;
    ctx.lineWidth = 2.2;

    for (const plate of world.plates) {
      if (plate.targetGateId) {
        const gate = world.gates.find((g) => g.id === plate.targetGateId);
        if (gate) {
          this.drawOrthogonalPipe(
            plate.x + plate.w / 2,
            plate.y + plate.h,
            gate.x + gate.w / 2,
            gate.y + gate.h,
            plate.pressed ? '#7ef29d' : 'rgba(255, 226, 184, 0.28)'
          );
        }
      }
      for (const sp of world.sprinklers) {
        if (sp.disabledByPlateId === plate.id) {
          this.drawOrthogonalPipe(
            plate.x + plate.w / 2,
            plate.y + plate.h,
            sp.x + sp.w / 2,
            sp.y + 6,
            plate.pressed ? '#7ef29d' : 'rgba(124, 212, 255, 0.36)'
          );
        }
      }
    }

    for (const cord of world.pullCords) {
      const gateIds = [...(cord.targetGateIds ?? []), ...(cord.invertGateIds ?? [])];
      for (const gid of gateIds) {
        const gate = world.gates.find((g) => g.id === gid);
        if (!gate) continue;
        this.drawOrthogonalPipe(
          cord.x,
          cord.y,
          gate.x + gate.w / 2,
          gate.y + 8,
          cord.toggled ? '#7ef29d' : 'rgba(255, 209, 102, 0.32)'
        );
      }
      const spIds = [...(cord.targetSprinklerIds ?? []), ...(cord.invertSprinklerIds ?? [])];
      for (const sid of spIds) {
        const sp = world.sprinklers.find((s) => s.id === sid);
        if (!sp) continue;
        this.drawOrthogonalPipe(
          cord.x,
          cord.y,
          sp.x + sp.w / 2,
          sp.y + 6,
          cord.toggled ? '#7ef29d' : 'rgba(124, 212, 255, 0.38)'
        );
      }
    }
    ctx.restore();
  }

  private drawPlates(world: WorldState): void {
    const ctx = this.ctx;
    for (const p of world.plates) {
      const offset = p.pressed ? 4 : 0;
      ctx.fillStyle = '#332b38';
      ctx.fillRect(p.x - 4, p.y + 4, p.w + 8, p.h - 4);
      ctx.fillStyle = p.pressed ? '#57e389' : '#ff7b54';
      ctx.beginPath();
      ctx.roundRect(p.x, p.y + offset, p.w, p.h - offset, [4, 4, 0, 0]);
      ctx.fill();
    }
  }

  private drawGates(world: WorldState): void {
    const ctx = this.ctx;
    for (const g of world.gates) {
      const closedH = g.h * (1 - g.openProgress);
      if (closedH <= 2) continue;

      // Wrought-iron portcullis frame
      ctx.fillStyle = '#252030';
      ctx.fillRect(g.x, g.y, g.w, closedH);

      ctx.fillStyle = '#8b839e';
      ctx.fillRect(g.x + 4, g.y, 4, closedH);
      ctx.fillRect(g.x + g.w - 8, g.y, 4, closedH);

      // Horizontal wrought-iron crossbars
      ctx.fillStyle = '#4f4861';
      for (let cy = g.y + 22; cy < g.y + closedH - 16; cy += 28) {
        ctx.fillRect(g.x + 1, cy, g.w - 2, 4);
      }

      // Golden padlock badge on key-locked gates
      if (g.requiresKey && !g.unlockedByKey && closedH > 40) {
        const ly = g.y + closedH * 0.5;
        ctx.strokeStyle = '#ffd166';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(g.x + g.w / 2, ly - 5, 5, Math.PI, 0);
        ctx.stroke();
        ctx.fillStyle = '#ffd166';
        ctx.beginPath();
        ctx.roundRect(g.x + 4, ly - 4, g.w - 8, 12, 3);
        ctx.fill();
      } else {
        // Lock medallions per switch/cord
        const linkedPlates = world.plates.filter((p) => p.targetGateId === g.id);
        const linkedCords = world.pullCords.filter(
          (c) => c.targetGateIds?.includes(g.id) || c.invertGateIds?.includes(g.id)
        );
        const lockStates: boolean[] = [
          ...linkedPlates.map((pl) => pl.pressed),
          ...linkedCords.map((c) => (c.invertGateIds?.includes(g.id) ? !c.toggled : c.toggled)),
        ];
        if (g.requireAllPlates && lockStates.length > 1) {
          lockStates.forEach((active, idx) => {
            ctx.fillStyle = active ? '#57e389' : '#ff6b6b';
            const ly = g.y + closedH - 12 - idx * 14;
            if (ly > g.y + 4) {
              ctx.beginPath();
              ctx.arc(g.x + g.w / 2, ly, 4.2, 0, Math.PI * 2);
              ctx.fill();
            }
          });
        } else {
          ctx.fillStyle = g.isOpen ? '#57e389' : '#ff6b6b';
          ctx.beginPath();
          ctx.arc(g.x + g.w / 2, g.y + closedH - 12, 4.2, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }
  }

  private drawBoxes(world: WorldState, foregroundPass: boolean): void {
    const ctx = this.ctx;
    for (const box of world.level.boxes) {
      if (!foregroundPass) {
        ctx.fillStyle = '#8a5d3b';
        ctx.fillRect(box.x, box.y, box.w, box.h);
      } else {
        const hi = world.highlightedId === box.id;
        ctx.fillStyle = '#c48d59';
        ctx.fillRect(box.x, box.y + 8, box.w, box.h - 8);
        ctx.strokeStyle = hi ? '#ffe082' : '#754c29';
        ctx.lineWidth = hi ? 2.5 : 2;
        ctx.strokeRect(box.x, box.y + 8, box.w, box.h - 8);

        ctx.fillStyle = '#d9a46c';
        ctx.fillRect(box.x - 4, box.y + 4, box.w / 2 + 2, 7);
        ctx.fillRect(box.x + box.w / 2 + 2, box.y + 4, box.w / 2 + 2, 7);

        if (world.cat.hiding && this.catInsideBox(world.cat, box)) {
          ctx.fillStyle = '#1d1620';
          ctx.fillRect(box.x + 12, box.y + 16, box.w - 24, 12);
          ctx.fillStyle = world.profile.colors.eyes;
          ctx.beginPath();
          ctx.arc(box.x + box.w / 2 - 7, box.y + 22, 3.2, 0, Math.PI * 2);
          ctx.arc(box.x + box.w / 2 + 7, box.y + 22, 3.2, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }
  }

  private catInsideBox(cat: CatState, box: HideBox): boolean {
    const cx = cat.x + cat.w / 2;
    const cy = cat.y + cat.h / 2;
    return cx >= box.x && cx <= box.x + box.w && cy >= box.y && cy <= box.y + box.h;
  }

  private drawObjects(world: WorldState): void {
    const ctx = this.ctx;
    for (const o of world.objects) {
      if (o.broken) continue;
      if (world.highlightedId === o.id) {
        ctx.save();
        ctx.strokeStyle = 'rgba(255, 224, 130, 0.75)';
        ctx.lineWidth = 3;
        ctx.strokeRect(o.x - 2, o.y - 2, o.w + 4, o.h + 4);
        ctx.restore();
      }
      if (o.kind === 'crate') {
        this.drawBreakableCrate(o);
      } else if (o.kind === 'canister') {
        this.drawCanister(o);
      } else if (o.kind === 'fishcrate') {
        this.drawFishCrate(o);
      } else if (o.kind === 'weight') {
        this.drawClockWeight(o);
      } else {
        this.drawPot(o);
      }
    }
  }

  private drawCarryItems(world: WorldState): void {
    for (const ci of world.carryItems) {
      if (ci.consumed) continue;
      this.drawCarryItem(ci, world.time, world.highlightedId === ci.id);
    }
  }

  private drawCarryItem(ci: CarryItem, time: number, highlighted: boolean): void {
    const ctx = this.ctx;
    const bob = ci.carried ? 0 : Math.sin(time * 4 + ci.x * 0.05) * 2.5;
    const cx = ci.x + ci.w / 2;
    const cy = ci.y + ci.h / 2 + bob;

    if (highlighted) {
      ctx.fillStyle = 'rgba(255, 232, 130, 0.35)';
      ctx.beginPath();
      ctx.arc(cx, cy, 16, 0, Math.PI * 2);
      ctx.fill();
    }

    if (ci.kind === 'key') {
      ctx.strokeStyle = '#ffd166';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.arc(cx - 4, cy, 5, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = '#ffd166';
      ctx.fillRect(cx + 1, cy - 1.5, 10, 3);
      ctx.fillRect(cx + 6, cy + 1.5, 2.5, 4);
      ctx.fillRect(cx + 9.5, cy + 1.5, 2.5, 3);
    } else if (ci.kind === 'bone') {
      // Classic crisp cartoon dog bone
      ctx.fillStyle = '#fff5e4';
      ctx.strokeStyle = '#9e8c76';
      ctx.lineWidth = 1.4;
      // Knobby ends
      const knobs: Array<[number, number]> = [
        [cx - 8, cy - 3],
        [cx - 8, cy + 3],
        [cx + 8, cy - 3],
        [cx + 8, cy + 3],
      ];
      for (const [kx, ky] of knobs) {
        ctx.beginPath();
        ctx.arc(kx, ky, 3.4, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      // Center shaft
      ctx.fillRect(cx - 8, cy - 2.6, 16, 5.2);
      ctx.beginPath();
      ctx.moveTo(cx - 6, cy - 2.6);
      ctx.lineTo(cx + 6, cy - 2.6);
      ctx.moveTo(cx - 6, cy + 2.6);
      ctx.lineTo(cx + 6, cy + 2.6);
      ctx.stroke();
    } else {
      ctx.fillStyle = '#ffd166';
      ctx.beginPath();
      ctx.roundRect(cx - 7, cy - 6, 14, 13, 3);
      ctx.fill();
    }
  }

  private drawBreakableCrate(o: PushObject): void {
    const ctx = this.ctx;
    ctx.fillStyle = '#a87243';
    ctx.fillRect(o.x, o.y, o.w, o.h);
    ctx.strokeStyle = '#5c3b1e';
    ctx.lineWidth = 2.5;
    ctx.strokeRect(o.x + 1, o.y + 1, o.w - 2, o.h - 2);
    ctx.beginPath();
    ctx.moveTo(o.x + 4, o.y + 4);
    ctx.lineTo(o.x + o.w - 4, o.y + o.h - 4);
    ctx.moveTo(o.x + o.w - 4, o.y + 4);
    ctx.lineTo(o.x + 4, o.y + o.h - 4);
    ctx.stroke();
    if (o.breakable) {
      ctx.strokeStyle = '#ffe3b3';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(o.x + o.w * 0.48, o.y + 4);
      ctx.lineTo(o.x + o.w * 0.4, o.y + o.h * 0.45);
      ctx.lineTo(o.x + o.w * 0.56, o.y + o.h * 0.65);
      ctx.lineTo(o.x + o.w * 0.46, o.y + o.h - 5);
      ctx.stroke();
    }
  }

  private drawCanister(o: PushObject): void {
    const ctx = this.ctx;
    ctx.fillStyle = '#f7efe2';
    ctx.beginPath();
    ctx.roundRect(o.x + 2, o.y + 7, o.w - 4, o.h - 7, 5);
    ctx.fill();
    ctx.strokeStyle = '#b59d82';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.fillStyle = '#e07a5f';
    ctx.fillRect(o.x + 4, o.y + 16, o.w - 8, 8);
    ctx.fillStyle = '#9c6b45';
    ctx.fillRect(o.x, o.y + 3, o.w, 6);
    ctx.beginPath();
    ctx.arc(o.x + o.w / 2, o.y + 2, 3.5, 0, Math.PI * 2);
    ctx.fill();
  }

  private drawFishCrate(o: PushObject): void {
    const ctx = this.ctx;
    ctx.fillStyle = '#8c6244';
    ctx.fillRect(o.x, o.y + 3, o.w, o.h - 3);
    ctx.strokeStyle = '#4a3222';
    ctx.lineWidth = 1.8;
    ctx.strokeRect(o.x + 1, o.y + 4, o.w - 2, o.h - 5);
    ctx.fillStyle = '#b3825c';
    ctx.fillRect(o.x + 2, o.y + 7, o.w - 4, 5);
    ctx.fillRect(o.x + 2, o.y + 18, o.w - 4, 5);
    ctx.fillStyle = '#74b9ff';
    ctx.beginPath();
    ctx.ellipse(o.x + o.w / 2, o.y + 16, 6, 3.2, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  private drawClockWeight(o: PushObject): void {
    const ctx = this.ctx;
    ctx.strokeStyle = '#ffd166';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(o.x + o.w / 2, o.y + 5, 5, 0, Math.PI * 2);
    ctx.stroke();
    const grad = ctx.createLinearGradient(o.x, o.y, o.x + o.w, o.y);
    grad.addColorStop(0, '#c48f31');
    grad.addColorStop(0.45, '#ffd166');
    grad.addColorStop(1, '#9c6b1c');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.roundRect(o.x + 3, o.y + 9, o.w - 6, o.h - 9, 5);
    ctx.fill();
    ctx.strokeStyle = '#6e4a12';
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }

  private drawPot(o: PushObject): void {
    const ctx = this.ctx;
    ctx.fillStyle = '#55b868';
    ctx.beginPath();
    ctx.ellipse(o.x + o.w * 0.35, o.y - 4, 7, 4, -0.5, 0, Math.PI * 2);
    ctx.ellipse(o.x + o.w * 0.68, o.y - 5, 7, 4, 0.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#d16945';
    ctx.beginPath();
    ctx.moveTo(o.x + 2, o.y + 6);
    ctx.lineTo(o.x + o.w - 2, o.y + 6);
    ctx.lineTo(o.x + o.w - 5, o.y + o.h);
    ctx.lineTo(o.x + 5, o.y + o.h);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#e67e57';
    ctx.fillRect(o.x, o.y, o.w, 8);
    ctx.strokeStyle = '#873d26';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(o.x, o.y, o.w, 8);
  }

  private drawYarns(world: WorldState): void {
    const ctx = this.ctx;
    for (const y of world.yarns) {
      if (y.collected) continue;
      const bob = Math.sin(world.time * 3.4 + y.bobOffset) * 5;
      const py = y.y + bob;
      const r = y.r + 1;

      ctx.fillStyle = 'rgba(255, 130, 185, 0.22)';
      ctx.beginPath();
      ctx.arc(y.x, py, r + 6, 0, Math.PI * 2);
      ctx.fill();

      const tailSway = Math.sin(world.time * 4.5 + y.bobOffset) * 4;
      ctx.strokeStyle = '#ff6b9d';
      ctx.lineWidth = 2.6;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(y.x + r * 0.55, py + r * 0.65);
      ctx.bezierCurveTo(
        y.x + r + 5,
        py + r + 2,
        y.x + r + 2 + tailSway,
        py + r + 11,
        y.x + r + 10 + tailSway,
        py + r + 13
      );
      ctx.stroke();

      ctx.save();
      ctx.beginPath();
      ctx.arc(y.x, py, r, 0, Math.PI * 2);
      ctx.clip();

      const grad = ctx.createRadialGradient(y.x - 4, py - 4, 2, y.x, py, r);
      grad.addColorStop(0, '#ff94b8');
      grad.addColorStop(0.65, '#f0558c');
      grad.addColorStop(1, '#b82e61');
      ctx.fillStyle = grad;
      ctx.fillRect(y.x - r, py - r, r * 2, r * 2);

      ctx.strokeStyle = '#ffd1e3';
      ctx.lineWidth = 1.7;
      for (let i = -1; i <= 2; i++) {
        ctx.beginPath();
        ctx.arc(y.x - 8 + i * 5, py + 7 - i * 3, r * 0.95, -1.2, 0.6);
        ctx.stroke();
      }
      ctx.strokeStyle = '#d43b74';
      ctx.lineWidth = 1.7;
      for (let i = -1; i <= 2; i++) {
        ctx.beginPath();
        ctx.arc(y.x + 8 - i * 5, py + 8 - i * 2, r * 0.95, Math.PI - 0.6, Math.PI + 1.2);
        ctx.stroke();
      }
      ctx.strokeStyle = '#ffe6f0';
      ctx.lineWidth = 1.5;
      for (let i = 0; i < 3; i++) {
        ctx.beginPath();
        ctx.arc(y.x, py - 10 + i * 4, r * 0.85, 0.45, Math.PI - 0.45);
        ctx.stroke();
      }
      ctx.restore();

      ctx.strokeStyle = '#9c224f';
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.arc(y.x, py, r, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  private drawCheckpoints(world: WorldState): void {
    const ctx = this.ctx;
    for (const cp of world.checkpoints) {
      // Wrought-iron cat-eared street lantern
      ctx.fillStyle = '#3b3342';
      ctx.fillRect(cp.x - 3, cp.y - 54, 6, 54);
      ctx.fillRect(cp.x - 10, cp.y - 4, 20, 4);
      ctx.fillRect(cp.x - 9, cp.y - 52, 18, 4);

      if (cp.activated) {
        const glow = ctx.createRadialGradient(cp.x, cp.y - 44, 4, cp.x, cp.y - 44, 34);
        glow.addColorStop(0, 'rgba(255, 224, 125, 0.72)');
        glow.addColorStop(1, 'rgba(255, 209, 102, 0)');
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(cp.x, cp.y - 44, 34, 0, Math.PI * 2);
        ctx.fill();
      }

      // Lantern housing + tiny cat ears on cap
      ctx.fillStyle = cp.activated ? '#ffe285' : '#6f677a';
      ctx.beginPath();
      ctx.roundRect(cp.x - 7, cp.y - 50, 14, 15, 4);
      ctx.fill();
      ctx.fillStyle = '#3b3342';
      ctx.beginPath();
      ctx.moveTo(cp.x - 7, cp.y - 50);
      ctx.lineTo(cp.x - 4, cp.y - 58);
      ctx.lineTo(cp.x - 1, cp.y - 50);
      ctx.moveTo(cp.x + 1, cp.y - 50);
      ctx.lineTo(cp.x + 4, cp.y - 58);
      ctx.lineTo(cp.x + 7, cp.y - 50);
      ctx.fill();
    }
  }

  private drawGoal(world: WorldState): void {
    const ctx = this.ctx;
    const g = world.level.goal;

    ctx.fillStyle = '#7a4988';
    ctx.beginPath();
    ctx.roundRect(g.x, g.y + 8, g.w, g.h - 8, 12);
    ctx.fill();

    ctx.fillStyle = '#ffd6a5';
    ctx.beginPath();
    ctx.ellipse(g.x + g.w / 2, g.y + 14, g.w * 0.4, 9, 0, 0, Math.PI * 2);
    ctx.fill();

    if (!world.won) {
      const floatY = g.y - 22 + Math.sin(world.time * 3) * 5;
      ctx.fillStyle = '#ffd166';
      ctx.beginPath();
      ctx.ellipse(g.x + g.w / 2 - 3, floatY, 11, 6, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(g.x + g.w / 2 + 6, floatY);
      ctx.lineTo(g.x + g.w / 2 + 14, floatY - 6);
      ctx.lineTo(g.x + g.w / 2 + 14, floatY + 6);
      ctx.closePath();
      ctx.fill();
    }
  }

  private drawEchoDecoys(world: WorldState): void {
    const ctx = this.ctx;
    for (const d of world.echoDecoys) {
      const alpha = Math.max(0, d.life / d.maxLife);
      const pulse = 14 + Math.sin(world.time * 12) * 5;
      ctx.save();
      ctx.strokeStyle = `rgba(255, 224, 130, ${alpha * 0.75})`;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(d.x, d.y, pulse, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = `rgba(255, 232, 160, ${alpha * 0.4})`;
      ctx.beginPath();
      ctx.arc(d.x, d.y, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  private drawDogs(world: WorldState): void {
    const showSightCone = world.profile.perk === 'echo_sense';
    for (const dog of world.dogs) {
      if (showSightCone && dog.state !== 'stunned') {
        this.drawDogSightCone(dog);
      }
      this.drawDog(dog, world.time);
    }
  }

  private drawDogSightCone(dog: DogEnemy): void {
    const ctx = this.ctx;
    const cx = dog.x + dog.w / 2;
    const cy = dog.y + 14;
    ctx.save();
    const grad = ctx.createLinearGradient(cx, cy, cx + dog.facing * 200, cy);
    grad.addColorStop(0, 'rgba(255, 118, 117, 0.2)');
    grad.addColorStop(1, 'rgba(255, 118, 117, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + dog.facing * 200, cy - 34);
    ctx.lineTo(cx + dog.facing * 200, cy + 32);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  private drawDog(dog: DogEnemy, time: number): void {
    const ctx = this.ctx;
    const cx = dog.x + dog.w / 2;
    const cy = dog.y + dog.h / 2;
    const isStunned = dog.state === 'stunned';
    const isSniff = dog.state === 'investigate';

    ctx.save();
    ctx.translate(cx, cy + (isStunned ? 5 : 0));
    ctx.scale(dog.facing, isStunned ? 0.85 : 1);

    const legSwing = isStunned ? 0 : Math.sin(dog.walkPhase) * 6;
    // 4-leg animated gait
    ctx.fillStyle = '#4a3226';
    ctx.fillRect(-16 - legSwing, 8, 7, 14);
    ctx.fillRect(6 + legSwing, 8, 7, 14);
    ctx.fillStyle = '#5c4033';
    ctx.fillRect(-20 + legSwing, 8, 8, 14);
    ctx.fillRect(10 - legSwing, 8, 8, 14);

    // Body (wet sheen if soaked!)
    ctx.fillStyle = dog.soaked ? '#6c5243' : '#8b5e3c';
    ctx.beginPath();
    ctx.roundRect(-24, -10, 44, 24, 10);
    ctx.fill();

    // Collar
    ctx.fillStyle = '#e84545';
    ctx.fillRect(10, -10, 6, 20);

    // Head (dips down when sniffing!)
    const headY = isSniff ? -15 : -22;
    ctx.fillStyle = dog.soaked ? '#7c5d49' : '#9c6b45';
    ctx.beginPath();
    ctx.roundRect(10, headY, 22, 20, 7);
    ctx.fill();

    ctx.fillStyle = '#5c4033';
    ctx.beginPath();
    ctx.ellipse(14, headY + 10, 5, 9, 0.2, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#1f191a';
    ctx.beginPath();
    ctx.arc(31, headY + 9, 3.2, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#1f191a';
    ctx.beginPath();
    ctx.arc(23, headY + 7, 2.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#3b261c';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(19, headY + 2);
    ctx.lineTo(27, headY + 5);
    ctx.stroke();

    ctx.strokeStyle = '#8b5e3c';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-24, -4);
    ctx.lineTo(-31, -12 + Math.sin(time * (dog.state === 'alert' ? 16 : 8)) * 3);
    ctx.stroke();

    ctx.restore();

    ctx.save();
    ctx.font = 'bold 18px system-ui, sans-serif';
    ctx.textAlign = 'center';
    if (dog.state === 'alert') {
      ctx.fillStyle = '#ff5c5c';
      ctx.fillText('!', cx, dog.y - 10);
    } else if (dog.state === 'flee') {
      ctx.fillStyle = '#ff9f43';
      ctx.fillText('!!', cx, dog.y - 10);
    } else if (dog.state === 'investigate') {
      ctx.fillStyle = '#ffd166';
      ctx.fillText('?', cx, dog.y - 10);
    } else if (isStunned) {
      for (let i = 0; i < 3; i++) {
        const a = time * 5 + (i * Math.PI * 2) / 3;
        ctx.fillStyle = dog.soaked ? '#8be4ff' : '#ffe066';
        ctx.beginPath();
        ctx.arc(cx + Math.cos(a) * 16, dog.y - 12 + Math.sin(a) * 5, 3.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  private drawPounceTrajectory(world: WorldState): void {
    const cat = world.cat;
    if (!cat.chargingPounce) return;
    const ctx = this.ctx;
    const stats = world.profile.stats;
    const charge = Math.max(0.25, cat.pounceCharge);
    const vx = cat.facing * stats.pounceSpeedX * (0.65 + 0.35 * charge);
    const vy = -stats.pounceSpeedY * (0.75 + 0.25 * charge);
    const sx = cat.x + cat.w / 2;
    const sy = cat.y + cat.h / 2;

    ctx.save();
    for (let i = 1; i <= 6; i++) {
      const t = i * 0.07;
      const px = sx + vx * t;
      const py = sy + vy * t + 0.5 * 1450 * t * t;
      ctx.fillStyle = `rgba(255, 224, 130, ${0.82 - i * 0.1})`;
      ctx.beginPath();
      ctx.arc(px, py, 4.2 - i * 0.35, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  private drawCat(cat: CatState, profile: CatProfile, time: number, world: WorldState): void {
    const ctx = this.ctx;
    const c = profile.colors;
    const cx = cat.x + cat.w / 2;
    const bottomY = cat.y + cat.h;

    // Invulnerability blink feedback after respawn
    if (cat.hurtTimer > 0 && Math.floor(cat.hurtTimer * 16) % 2 === 0) {
      ctx.save();
      ctx.globalAlpha = 0.42;
      this.drawCatBody(cat, profile, time, world, cx, bottomY, c);
      ctx.restore();
      return;
    }

    this.drawCatBody(cat, profile, time, world, cx, bottomY, c);
  }

  private drawCatBody(
    cat: CatState,
    profile: CatProfile,
    time: number,
    world: WorldState,
    cx: number,
    bottomY: number,
    c: CatProfile['colors']
  ): void {
    const ctx = this.ctx;
    ctx.save();
    ctx.translate(cx, bottomY);

    const wiggle = cat.chargingPounce ? Math.sin(time * 42) * 2.2 : 0;
    ctx.translate(wiggle, 0);

    const isHiss = cat.hissTimer > 0;
    const isNap = world.won;
    const isGroom = !isNap && cat.idleTimer > 2.4;

    const sx = cat.facing * cat.squashX * (cat.chargingPounce ? 1.16 : 1);
    const sy = cat.squashY * (cat.chargingPounce ? 0.78 : isNap ? 0.85 : 1);
    ctx.scale(sx, sy);

    const bodyH = isNap ? 14 : cat.crouching ? 14 : isHiss ? 22 : 18;
    const bodyY = -bodyH - 4;
    const stride = Math.abs(cat.vx) > 20 && cat.onGround ? Math.sin(time * 18) * 5 : 0;

    // Cleo Ribbon Glide aura
    if (cat.gliding) {
      ctx.strokeStyle = 'rgba(130, 225, 255, 0.55)';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(0, bodyY + 6, 20, Math.PI * 1.1, Math.PI * 1.9);
      ctx.stroke();
    }

    // Animated Tail (puffs up during Hiss, curls peacefully during Nap!)
    const tailWag = isNap ? 0 : Math.sin(time * (cat.chargingPounce ? 14 : isHiss ? 18 : 4.5)) * 7;
    const tailColor = profile.pattern === 'siamese' ? c.secondary : c.primary;
    ctx.strokeStyle = tailColor;
    ctx.lineWidth = isHiss ? 7.5 : 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    if (isNap) {
      ctx.moveTo(-12, -5);
      ctx.bezierCurveTo(-18, -1, 4, 2, 11, -3);
    } else {
      ctx.moveTo(-12, bodyY + 6);
      ctx.bezierCurveTo(
        -24,
        bodyY - (isHiss ? 10 : 2),
        -26,
        bodyY - (isHiss ? 26 : 18) + tailWag,
        -15,
        bodyY - (isHiss ? 30 : 22) + tailWag
      );
    }
    ctx.stroke();

    // 4-Paw animated legs
    const pawColor =
      profile.pattern === 'tuxedo' || profile.pattern === 'siamese' ? c.secondary : c.primary;
    if (!isNap) {
      ctx.fillStyle = pawColor;
      ctx.globalAlpha = 0.72;
      ctx.beginPath();
      ctx.roundRect(-10 - stride, -6, 6, 7, 3);
      ctx.roundRect(3 + stride, -6, 6, 7, 3);
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.beginPath();
      ctx.roundRect(-13 + stride, -6, 7, 7, 3);
      ctx.roundRect(6 - stride, -6, 7, 7, 3);
      ctx.fill();
    }

    // Torso (arches upward during Hiss!)
    ctx.fillStyle = c.primary;
    ctx.beginPath();
    if (isHiss) {
      ctx.ellipse(-1, bodyY + bodyH * 0.45, 14, bodyH * 0.62, 0, 0, Math.PI * 2);
    } else {
      ctx.roundRect(-15, bodyY, 28, bodyH, 9);
    }
    ctx.fill();

    // Breed coat patterns on torso
    if (profile.pattern === 'tuxedo') {
      ctx.fillStyle = c.secondary;
      ctx.beginPath();
      ctx.ellipse(6, bodyY + bodyH - 4, 7, 5, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (profile.pattern === 'ginger') {
      ctx.fillStyle = c.accent;
      ctx.fillRect(-9, bodyY + 1, 4, 8);
      ctx.fillRect(-1, bodyY + 1, 4, 9);
      ctx.fillRect(6, bodyY + 1, 4, 7);
    } else if (profile.pattern === 'tortie') {
      ctx.fillStyle = c.secondary;
      ctx.beginPath();
      ctx.arc(-6, bodyY + 6, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = c.accent;
      ctx.beginPath();
      ctx.arc(3, bodyY + 10, 4.5, 0, Math.PI * 2);
      ctx.fill();
    } else if (profile.pattern === 'siamese') {
      // Subtle warm cream shading
      ctx.fillStyle = 'rgba(122, 93, 74, 0.22)';
      ctx.beginPath();
      ctx.ellipse(-2, bodyY + 6, 10, 5, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Tiny golden collar bell
    ctx.fillStyle = '#e85d52';
    ctx.fillRect(5, bodyY + 1, 6, 3);
    ctx.fillStyle = '#ffd166';
    ctx.beginPath();
    ctx.arc(10, bodyY + 5, 2.2, 0, Math.PI * 2);
    ctx.fill();

    // Head
    const headX = isNap ? 9 : 11;
    const headY = bodyY - (isNap ? -3 : cat.crouching ? 2 : 6);
    ctx.fillStyle = c.primary;
    ctx.beginPath();
    ctx.arc(headX, headY, 10.5, 0, Math.PI * 2);
    ctx.fill();

    if (profile.pattern === 'tortie') {
      ctx.fillStyle = c.secondary;
      ctx.beginPath();
      ctx.arc(headX + 4, headY - 3, 4.5, 0, Math.PI * 2);
      ctx.fill();
    } else if (profile.pattern === 'tuxedo') {
      ctx.fillStyle = c.secondary;
      ctx.beginPath();
      ctx.arc(headX + 5, headY + 4, 4.5, 0, Math.PI * 2);
      ctx.fill();
    } else if (profile.pattern === 'siamese') {
      // Iconic Siamese dark face mask
      ctx.fillStyle = c.secondary;
      ctx.beginPath();
      ctx.ellipse(headX + 5, headY + 1, 6.2, 5.4, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Ears (with occasional cute ear twitch!)
    const twitch = cat.earTwitchTimer < 0 ? 2.5 : 0;
    const earColor = profile.pattern === 'siamese' ? c.secondary : c.primary;
    ctx.fillStyle = earColor;
    ctx.beginPath();
    ctx.moveTo(headX - 8, headY - 6);
    ctx.lineTo(headX - 5 - twitch, headY - 17);
    ctx.lineTo(headX + 1, headY - 9);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(headX + 1, headY - 8);
    ctx.lineTo(headX + 7, headY - 17 + (isHiss ? 3 : 0));
    ctx.lineTo(headX + 10, headY - 5);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = c.innerEar;
    ctx.beginPath();
    ctx.moveTo(headX + 3, headY - 9);
    ctx.lineTo(headX + 7, headY - 14 + (isHiss ? 3 : 0));
    ctx.lineTo(headX + 8.5, headY - 7);
    ctx.closePath();
    ctx.fill();

    // Eye (blinking, peaceful closed during nap, or wide during hiss!)
    if (!isNap && cat.blinkTimer > 0) {
      ctx.fillStyle = c.eyes;
      ctx.beginPath();
      ctx.ellipse(headX + 4.5, headY - 1, 2.7, isHiss ? 3.8 : 3.2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#121218';
      ctx.fillRect(headX + 4, headY - 3, 1.3, 4);
    } else {
      ctx.strokeStyle = '#121218';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(headX + 4.5, headY - 1, 3, 0.2, Math.PI - 0.2);
      ctx.stroke();
    }

    // Nose & delicate whiskers
    ctx.fillStyle = c.nose;
    ctx.beginPath();
    ctx.arc(headX + 9.5, headY + 1.5, 1.8, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(headX + 8, headY + 2);
    ctx.lineTo(headX + 15, headY + 0.5);
    ctx.moveTo(headX + 8, headY + 3.5);
    ctx.lineTo(headX + 14.5, headY + 4.5);
    ctx.stroke();

    // Idle paw-groom bob after 2.4s stillness
    if (isGroom) {
      const lick = Math.sin(time * 8) * 2.5;
      ctx.fillStyle = pawColor;
      ctx.beginPath();
      ctx.arc(headX + 8, headY + 5 + lick, 3.2, 0, Math.PI * 2);
      ctx.fill();
    }

    // Swat paw swipe effect
    if (cat.swatTimer > 0) {
      ctx.strokeStyle = 'rgba(255, 245, 220, 0.9)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(headX + 14, bodyY + 4, 14, -0.9, 0.9);
      ctx.stroke();
    }

    ctx.restore();

    // Cozy Nap floating Zzz particles on Victory!
    if (isNap) {
      ctx.save();
      ctx.font = 'bold 16px system-ui, sans-serif';
      ctx.fillStyle = '#fff3c4';
      const zOff = (time * 22) % 28;
      ctx.globalAlpha = 1 - zOff / 28;
      ctx.fillText('Z', cx + 12 + zOff * 0.4, cat.y - 8 - zOff);
      ctx.font = 'bold 12px system-ui, sans-serif';
      ctx.fillText('z', cx + 22 + zOff * 0.3, cat.y - 22 - zOff * 0.8);
      ctx.restore();
    }

    // Pounce charge meter above cat
    if (cat.chargingPounce) {
      const bw = 42;
      const bh = 6;
      const bx = cx - bw / 2;
      const by = cat.y - 18;
      ctx.fillStyle = 'rgba(20, 16, 28, 0.75)';
      ctx.fillRect(bx - 1, by - 1, bw + 2, bh + 2);
      ctx.fillStyle = cat.pounceCharge > 0.85 ? '#ff9f43' : '#ffe082';
      ctx.fillRect(bx, by, bw * cat.pounceCharge, bh);
    }
  }

  private drawProximityHints(world: WorldState): void {
    const ctx = this.ctx;
    const cx = world.cat.x + world.cat.w / 2;
    const cy = world.cat.y + world.cat.h / 2;

    ctx.save();
    ctx.font = '600 13px system-ui, sans-serif';
    ctx.textAlign = 'center';
    for (const h of world.level.hints) {
      const dist = Math.hypot(cx - h.x, cy - h.y);
      if (dist > 340) continue;
      const alpha = Math.max(0, Math.min(1, 1 - (dist - 210) / 130));
      ctx.globalAlpha = alpha;

      const metrics = ctx.measureText(h.text);
      const pw = metrics.width + 24;
      const ph = 28;
      ctx.fillStyle = 'rgba(38, 28, 26, 0.86)';
      ctx.beginPath();
      ctx.roundRect(h.x - pw / 2, h.y - ph / 2, pw, ph, 10);
      ctx.fill();
      ctx.strokeStyle = 'rgba(224, 182, 134, 0.55)';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      ctx.fillStyle = '#fff4e0';
      ctx.fillText(h.text, h.x, h.y + 4.5);
    }
    ctx.restore();
  }

  private drawInteractPrompt(world: WorldState): void {
    const p = world.interactPrompt;
    if (!p) return;
    const ctx = this.ctx;
    const bob = Math.sin(world.time * 6) * 2.5;
    const text = `[${p.key}] ${p.label}`;

    ctx.save();
    ctx.font = '700 11.5px system-ui, sans-serif';
    ctx.textAlign = 'center';
    const pw = ctx.measureText(text).width + 16;
    const ph = 22;
    const py = p.y - 10 + bob;

    ctx.fillStyle = 'rgba(20, 16, 28, 0.88)';
    ctx.beginPath();
    ctx.roundRect(p.x - pw / 2, py - ph / 2, pw, ph, 8);
    ctx.fill();
    ctx.strokeStyle = '#ffd166';
    ctx.lineWidth = 1.3;
    ctx.stroke();

    ctx.fillStyle = '#ffe8a3';
    ctx.fillText(text, p.x, py + 4);
    ctx.restore();
  }

  private drawSoundRings(world: WorldState): void {
    const ctx = this.ctx;
    for (const r of world.soundRings) {
      const alpha = Math.max(0, r.life / r.maxLife);
      ctx.save();
      ctx.strokeStyle = r.color;
      ctx.globalAlpha = alpha * 0.85;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(r.x, r.y, r.radius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
  }

  private drawParticles(world: WorldState): void {
    const ctx = this.ctx;
    for (const p of world.particles) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  private drawForegroundFraming(world: WorldState): void {
    const ctx = this.ctx;
    // Soft cozy vignette at edges for depth
    const vig = ctx.createRadialGradient(
      VIEW_W / 2,
      VIEW_H / 2,
      VIEW_W * 0.36,
      VIEW_W / 2,
      VIEW_H / 2,
      VIEW_W * 0.68
    );
    vig.addColorStop(0, 'rgba(0, 0, 0, 0)');
    vig.addColorStop(1, 'rgba(12, 8, 22, 0.28)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);

    // Subtle 1.15x foreground silhouettes (hanging leaves in greenhouse, dark eaves outdoors)
    if (world.level.timeOfDay === 'greenhouse') {
      const ox = -(((world.cameraX * 1.15) % 480 + 480) % 480);
      ctx.fillStyle = 'rgba(8, 22, 18, 0.45)';
      for (let x = ox; x < VIEW_W + 240; x += 480) {
        ctx.beginPath();
        ctx.ellipse(x + 60, -8, 65, 28, 0.25, 0, Math.PI * 2);
        ctx.ellipse(x + 125, -10, 50, 22, -0.3, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  private drawRespawnIris(world: WorldState): void {
    const t = world.cat.respawnIrisTimer;
    if (t <= 0) return;
    const ctx = this.ctx;
    const progress = 1 - t / 0.36; // 0 -> 1
    const maxR = Math.hypot(VIEW_W, VIEW_H);
    const radius = Math.max(24, maxR * progress * progress);
    const sx = Math.max(0, Math.min(VIEW_W, world.cat.x + world.cat.w / 2 - world.cameraX));
    const sy = Math.max(0, Math.min(VIEW_H, world.cat.y + world.cat.h / 2 - world.cameraY));

    ctx.save();
    ctx.fillStyle = 'rgba(15, 11, 24, 0.88)';
    ctx.beginPath();
    ctx.rect(0, 0, VIEW_W, VIEW_H);
    ctx.arc(sx, sy, radius, 0, Math.PI * 2, true);
    ctx.fill('evenodd');
    ctx.restore();
  }
}
