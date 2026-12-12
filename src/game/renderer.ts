import { ECHO_REVEAL_DURATION, GameEngine } from './engine';
import { RuntimeSpike } from './types';

// Palette constants tailored for high-contrast OLED legibility
const VOID_BLACK = '#07080C';
const SILHOUETTE_FILL = '#141926';
const RIM_LIGHT = '#232C42';
const RIM_HIGHLIGHT = '#364566';
const CYAN_GLOW = '#7CE8FF';
const CYAN_CORE = '#E6FBFF';
const AMBER_PRIMARY = '#FFAA2B';
const AMBER_LIGHT = '#FFD27D';
const HAZARD_CRIMSON = '#FF4D6D';
const HAZARD_LIGHT = '#FF9EB0';

export class GameRenderer {
  private lightCanvas: HTMLCanvasElement;
  private lightCtx: CanvasRenderingContext2D;

  constructor() {
    this.lightCanvas = document.createElement('canvas');
    const ctx = this.lightCanvas.getContext('2d');
    if (!ctx) throw new Error('Failed to initialize offscreen lightmap');
    this.lightCtx = ctx;
  }

  public render(
    ctx: CanvasRenderingContext2D,
    engine: GameEngine,
    viewportW: number,
    viewportH: number,
    isTitleMode: boolean
  ): void {
    // Natively tuned for Landscape 16:9 / 20:9 mobile aspect ratios while remaining responsive
    const isPortrait = viewportH > viewportW;
    const targetWorldHeight = isPortrait ? 660 : 520;
    const targetWorldWidth = isPortrait ? 620 : 940;
    const scale = Math.min(viewportW / targetWorldWidth, viewportH / targetWorldHeight);
    const viewW = viewportW / scale;
    const viewH = viewportH / scale;

    let camX = engine.camera.x - viewW * 0.5;
    let camY = engine.camera.y - viewH * 0.5;
    camX = Math.max(0, Math.min(Math.max(0, engine.level.width - viewW), camX));
    camY = Math.max(0, Math.min(Math.max(0, engine.level.height - viewH), camY));

    if (engine.camera.shakeTime > 0) {
      const mag = engine.camera.shakeIntensity * (engine.camera.shakeTime / 0.25);
      camX += (Math.random() - 0.5) * mag * 2;
      camY += (Math.random() - 0.5) * mag * 2;
    }

    // 1. Deep void backdrop
    ctx.fillStyle = VOID_BLACK;
    ctx.fillRect(0, 0, viewportW, viewportH);

    // 2. Parallax ancient subterranean cavern silhouettes
    this.drawParallaxBackdrop(ctx, viewportW, viewportH, camX, camY, engine.time);

    // 3. World Space Layer
    ctx.save();
    ctx.scale(scale, scale);
    ctx.translate(-camX, -camY);

    this.drawMovingTracks(ctx, engine);
    this.drawWorldHints(ctx, engine);
    this.drawPlatforms(ctx, engine, false);
    this.drawPressurePlates(ctx, engine, false);
    this.drawGates(ctx, engine, false);
    this.drawBoulders(ctx, engine, false);
    this.drawSpikes(ctx, engine, false);
    this.drawCheckpoints(ctx, engine);
    this.drawExitPortalBase(ctx, engine);
    this.drawDust(ctx, engine, camX, camY, viewW, viewH);

    ctx.restore();

    // 4. Dynamic Radial Darkness & Lighting Mask
    this.renderLightingMask(ctx, engine, viewportW, viewportH, scale, camX, camY, isTitleMode);

    // 5. Emissive & Bioluminescent Pass ON TOP of darkness
    ctx.save();
    ctx.scale(scale, scale);
    ctx.translate(-camX, -camY);

    this.drawPlatforms(ctx, engine, true);
    this.drawPressurePlates(ctx, engine, true);
    this.drawGates(ctx, engine, true);
    this.drawSpikes(ctx, engine, true);
    this.drawBoulders(ctx, engine, true);
    this.drawSwitches(ctx, engine);
    this.drawShards(ctx, engine);
    this.drawLasers(ctx, engine);
    this.drawTurretsAndProjectiles(ctx, engine);
    this.drawExitPortalGlow(ctx, engine);

    this.drawEchoWaves(ctx, engine);
    this.drawAmberFieldAndOrb(ctx, engine);

    if (engine.input.isAiming && engine.player.alive && !isTitleMode) {
      this.drawAimTrajectory(ctx, engine);
    }

    if (engine.player.alive) {
      this.drawPlayerSpirit(ctx, engine);
    }

    this.drawParticles(ctx, engine);

    ctx.restore();
  }

  private drawParallaxBackdrop(
    ctx: CanvasRenderingContext2D,
    w: number,
    h: number,
    camX: number,
    camY: number,
    time: number
  ): void {
    const bgGrad = ctx.createLinearGradient(0, 0, 0, h);
    bgGrad.addColorStop(0, '#07080C');
    bgGrad.addColorStop(0.55, '#0B0E18');
    bgGrad.addColorStop(1, '#07080C');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, w, h);

    ctx.save();
    const p1 = -(camX * 0.16) % 340;
    const py1 = -(camY * 0.08);
    ctx.fillStyle = '#0D111C';
    for (let x = p1 - 340; x < w + 340; x += 340) {
      ctx.fillRect(x + 40, py1 - 40, 44, h + 120);
      ctx.fillRect(x + 30, py1 + h * 0.18, 64, 14);
      ctx.beginPath();
      ctx.moveTo(x + 84, py1 + h * 0.22);
      ctx.quadraticCurveTo(x + 190, py1 + h * 0.06, x + 280, py1 + h * 0.22);
      ctx.lineTo(x + 280, py1 + h * 0.25);
      ctx.quadraticCurveTo(x + 190, py1 + h * 0.1, x + 84, py1 + h * 0.25);
      ctx.closePath();
      ctx.fill();
    }

    const p2 = -(camX * 0.3) % 240;
    ctx.fillStyle = '#101522';
    for (let x = p2 - 240; x < w + 240; x += 240) {
      ctx.beginPath();
      ctx.moveTo(x + 15, 0);
      ctx.lineTo(x + 38, 72 + Math.sin(x * 0.05) * 20);
      ctx.lineTo(x + 62, 0);
      ctx.closePath();
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(x + 130, 0);
      ctx.lineTo(x + 146, 48);
      ctx.lineTo(x + 165, 0);
      ctx.closePath();
      ctx.fill();
    }

    const mistGrad = ctx.createLinearGradient(0, h * 0.72, 0, h);
    mistGrad.addColorStop(0, 'rgba(20, 25, 38, 0)');
    mistGrad.addColorStop(1, `rgba(28, 38, 60, ${0.18 + Math.sin(time * 0.6) * 0.03})`);
    ctx.fillStyle = mistGrad;
    ctx.fillRect(0, h * 0.72, w, h * 0.28);
    ctx.restore();
  }

  private drawMovingTracks(ctx: CanvasRenderingContext2D, engine: GameEngine): void {
    ctx.save();
    for (const p of engine.platforms) {
      if (p.kind !== 'moving' || p.endX === undefined || p.endY === undefined) continue;
      const sx = p.x + p.w * 0.5;
      const sy = p.y + p.h * 0.5;
      const ex = p.endX + p.w * 0.5;
      const ey = p.endY + p.h * 0.5;

      ctx.strokeStyle = 'rgba(54, 69, 102, 0.45)';
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 8]);
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(ex, ey);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.fillStyle = RIM_HIGHLIGHT;
      ctx.beginPath();
      ctx.arc(sx, sy, 3.5, 0, Math.PI * 2);
      ctx.arc(ex, ey, 3.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  private drawWorldHints(ctx: CanvasRenderingContext2D, engine: GameEngine): void {
    ctx.save();
    ctx.textAlign = 'center';
    for (const h of engine.level.hints) {
      const dist = Math.hypot(engine.player.x - h.x, engine.player.y - h.y);
      const proximity = Math.max(0.28, Math.min(0.82, 1 - dist / 520));
      ctx.fillStyle = `rgba(180, 210, 240, ${proximity * 0.58})`;
      ctx.font = '600 13px "Cinzel", Georgia, serif';
      ctx.fillText(h.title.toUpperCase(), h.x, h.y);
      if (h.subtitle) {
        ctx.fillStyle = `rgba(148, 175, 208, ${proximity * 0.52})`;
        ctx.font = '400 11px "Plus Jakarta Sans", sans-serif';
        ctx.fillText(h.subtitle, h.x, h.y + 18);
      }
    }
    ctx.restore();
  }

  private drawPlatforms(ctx: CanvasRenderingContext2D, engine: GameEngine, emissivePass: boolean): void {
    for (const p of engine.platforms) {
      if (p.kind === 'crumbling' && p.crumbleState === 'broken') {
        if (emissivePass && p.revealTimer > 0) {
          this.drawWireframeRect(ctx, p.curX, p.curY, p.w, p.h, 0.25, CYAN_GLOW);
        }
        continue;
      }

      if (p.kind === 'hidden') {
        if (emissivePass) {
          let alpha = this.revealAlpha(p.revealTimer);
          if (p.frozen) alpha = Math.max(alpha, 0.85);
          if (alpha > 0.01) {
            const color = p.frozen ? AMBER_LIGHT : CYAN_GLOW;
            this.drawWireframeRect(ctx, p.curX, p.curY, p.w, p.h, alpha, color);
          }
        }
        continue;
      }

      if (!emissivePass) {
        const shakeX = p.crumbleState === 'shaking' && !p.frozen ? (Math.random() - 0.5) * 4 : 0;
        const shakeY = p.crumbleState === 'shaking' && !p.frozen ? (Math.random() - 0.5) * 2.5 : 0;
        const x = p.curX + shakeX;
        const y = p.curY + shakeY;

        ctx.fillStyle = SILHOUETTE_FILL;
        ctx.fillRect(x, y, p.w, p.h);

        ctx.strokeStyle = p.kind === 'moving' ? '#334366' : RIM_LIGHT;
        ctx.lineWidth = 1.5;
        ctx.strokeRect(x + 0.75, y + 0.75, p.w - 1.5, p.h - 1.5);

        if (!p.isWall) {
          ctx.fillStyle = p.kind === 'moving' ? '#435882' : '#2C3854';
          ctx.fillRect(x + 2, y, p.w - 4, 2.5);
        }

        if (p.kind === 'crumbling') {
          ctx.strokeStyle = p.crumbleState === 'shaking' ? '#CBD5E1' : '#354363';
          ctx.lineWidth = 1.3;
          ctx.beginPath();
          ctx.moveTo(x + p.w * 0.28, y + 2);
          ctx.lineTo(x + p.w * 0.34, y + p.h * 0.55);
          ctx.lineTo(x + p.w * 0.25, y + p.h - 2);
          ctx.moveTo(x + p.w * 0.68, y + 2);
          ctx.lineTo(x + p.w * 0.62, y + p.h * 0.6);
          ctx.lineTo(x + p.w * 0.73, y + p.h - 2);
          ctx.stroke();
        }
      } else {
        if (p.frozen && (p.kind === 'moving' || p.kind === 'crumbling')) {
          this.drawAmberFrozenOutline(ctx, p.curX, p.curY, p.w, p.h);
        } else if (p.kind === 'moving') {
          ctx.fillStyle = 'rgba(255, 210, 125, 0.48)';
          ctx.fillRect(p.curX + p.w * 0.5 - 10, p.curY + p.h * 0.5 - 1.5, 20, 3);
        } else if (p.kind === 'crumbling' && p.revealTimer > 0) {
          this.drawWireframeRect(ctx, p.curX, p.curY, p.w, p.h, this.revealAlpha(p.revealTimer) * 0.65, CYAN_GLOW);
        }
      }
    }
  }

  private drawPressurePlates(ctx: CanvasRenderingContext2D, engine: GameEngine, emissivePass: boolean): void {
    for (const pp of engine.pressurePlates) {
      const yOff = pp.pressDepth * 5;
      if (!emissivePass) {
        ctx.fillStyle = '#1E273B';
        ctx.fillRect(pp.x, pp.y + yOff, pp.w, pp.h - yOff * 0.5);
        ctx.strokeStyle = '#3B4B6E';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(pp.x, pp.y + yOff, pp.w, pp.h - yOff * 0.5);
      } else {
        ctx.save();
        const color = pp.pressed ? AMBER_LIGHT : CYAN_GLOW;
        ctx.fillStyle = pp.pressed ? 'rgba(255, 210, 125, 0.9)' : 'rgba(124, 232, 255, 0.55)';
        ctx.fillRect(pp.x + 8, pp.y + yOff, pp.w - 16, 3);
        // Subtle floor rune markers
        ctx.strokeStyle = color;
        ctx.lineWidth = 1.2;
        ctx.strokeRect(pp.x + 1, pp.y + yOff, pp.w - 2, Math.max(4, pp.h - yOff * 0.5));
        ctx.restore();
      }
    }
  }

  private drawGates(ctx: CanvasRenderingContext2D, engine: GameEngine, emissivePass: boolean): void {
    for (const g of engine.gates) {
      const linkedSwitch = engine.switches.find((s) => s.gateId === g.id);
      const linkedPlate = engine.pressurePlates.find((pp) => pp.gateId === g.id);
      const isLit = (linkedSwitch?.activated ?? false) || (linkedPlate?.pressed ?? false);

      if (!emissivePass) {
        ctx.fillStyle = '#182032';
        ctx.fillRect(g.x, g.curY, g.w, g.h);
        ctx.strokeStyle = '#3B4C70';
        ctx.lineWidth = 2;
        ctx.strokeRect(g.x + 1, g.curY + 1, g.w - 2, g.h - 2);
      } else {
        ctx.save();
        if (g.frozen) {
          this.drawAmberFrozenOutline(ctx, g.x, g.curY, g.w, g.h);
        }

        // Ancient vertical rune channel on gate
        ctx.strokeStyle = g.frozen
          ? AMBER_LIGHT
          : isLit
            ? CYAN_GLOW
            : 'rgba(124, 232, 255, 0.25)';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(g.x + g.w * 0.5, g.curY + 14);
        ctx.lineTo(g.x + g.w * 0.5, g.curY + g.h - 14);
        ctx.stroke();

        // Timed gate countdown bar right above the doorway
        if (g.maxTime > 0 && g.timeRemaining > 0) {
          const ratio = Math.max(0, Math.min(1, g.timeRemaining / g.maxTime));
          const barW = 46;
          const bx = g.x + g.w * 0.5 - barW * 0.5;
          const by = g.y - 16;
          ctx.fillStyle = 'rgba(7, 8, 12, 0.75)';
          ctx.fillRect(bx, by, barW, 5);
          ctx.fillStyle = g.frozen ? AMBER_LIGHT : CYAN_GLOW;
          ctx.fillRect(bx, by, barW * ratio, 5);
        }
        ctx.restore();
      }
    }
  }

  private drawBoulders(ctx: CanvasRenderingContext2D, engine: GameEngine, emissivePass: boolean): void {
    for (const b of engine.boulders) {
      if (b.state === 'broken') continue;

      if (!emissivePass) {
        if (b.hidden && b.state === 'idle' && b.revealTimer <= 0) continue;
        const shakeX = b.state === 'shaking' && !b.frozen ? (Math.random() - 0.5) * 5 : 0;
        const x = b.curX + shakeX;
        const y = b.curY;

        ctx.fillStyle = '#1A2133';
        ctx.fillRect(x, y, b.w, b.h);
        ctx.strokeStyle = b.state === 'resting' ? '#4C5E85' : '#33415E';
        ctx.lineWidth = 1.8;
        ctx.strokeRect(x + 1, y + 1, b.w - 2, b.h - 2);

        ctx.strokeStyle = '#28334D';
        ctx.lineWidth = 1.2;
        ctx.strokeRect(x + 10, y + 10, b.w - 20, b.h - 20);
      } else {
        const alpha = this.revealAlpha(b.revealTimer);
        if (alpha > 0.02) {
          this.drawWireframeRect(ctx, b.curX, b.curY, b.w, b.h, alpha * 0.9, CYAN_GLOW);
          if (b.state === 'idle') {
            ctx.save();
            ctx.strokeStyle = `rgba(124, 232, 255, ${alpha * 0.38})`;
            ctx.lineWidth = 1.2;
            ctx.setLineDash([5, 6]);
            ctx.strokeRect(b.triggerX, b.triggerY, b.triggerW, b.triggerH);
            ctx.restore();
          }
        }

        if (b.frozen) {
          this.drawAmberFrozenOutline(ctx, b.curX, b.curY, b.w, b.h);
        }
      }
    }
  }

  private drawSpikes(ctx: CanvasRenderingContext2D, engine: GameEngine, emissivePass: boolean): void {
    for (const s of engine.spikes) {
      if (!emissivePass) {
        if (s.hidden && s.revealTimer <= 0.05) continue;
        this.drawSpikeGeometry(ctx, s, '#251927', '#5E2B3D', 1);
      } else {
        const alpha = this.revealAlpha(s.revealTimer);
        if (alpha > 0.02) {
          this.drawSpikeGeometry(ctx, s, `rgba(255, 77, 109, ${alpha * 0.28})`, HAZARD_LIGHT, alpha);
        } else if (!s.hidden) {
          this.drawSpikeGeometry(ctx, s, 'rgba(255, 77, 109, 0.14)', 'rgba(255, 143, 163, 0.45)', 0.7);
        }
      }
    }
  }

  private drawSpikeGeometry(
    ctx: CanvasRenderingContext2D,
    s: RuntimeSpike,
    fill: string,
    stroke: string,
    alpha: number
  ): void {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = fill;
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 1.4;

    const toothW = 14;
    const count = Math.max(1, Math.floor(s.w / toothW));
    const actualW = s.w / count;

    ctx.beginPath();
    if (s.direction === 'up') {
      for (let i = 0; i < count; i++) {
        const x0 = s.x + i * actualW;
        ctx.moveTo(x0, s.y + s.h);
        ctx.lineTo(x0 + actualW * 0.5, s.y);
        ctx.lineTo(x0 + actualW, s.y + s.h);
      }
    } else {
      for (let i = 0; i < count; i++) {
        const x0 = s.x + i * actualW;
        ctx.moveTo(x0, s.y);
        ctx.lineTo(x0 + actualW * 0.5, s.y + s.h);
        ctx.lineTo(x0 + actualW, s.y);
      }
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  private drawTurretsAndProjectiles(ctx: CanvasRenderingContext2D, engine: GameEngine): void {
    // Wall turrets
    for (const t of engine.turrets) {
      ctx.save();
      ctx.translate(t.x, t.y);
      const ang = Math.atan2(t.dirY, t.dirX);
      ctx.rotate(ang);

      ctx.fillStyle = '#1E273B';
      ctx.strokeStyle = t.frozen ? AMBER_LIGHT : HAZARD_LIGHT;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(-10, -12);
      ctx.lineTo(14, -7);
      ctx.lineTo(14, 7);
      ctx.lineTo(-10, 12);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Charge telegraph glow right before firing
      if (t.chargeRatio > 0.15) {
        ctx.fillStyle = t.frozen
          ? 'rgba(255, 210, 125, 0.7)'
          : `rgba(255, 77, 109, ${t.chargeRatio * 0.85})`;
        ctx.beginPath();
        ctx.arc(14, 0, 3 + t.chargeRatio * 5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // Energy dart projectiles
    for (const pr of engine.projectiles) {
      ctx.save();
      ctx.translate(pr.x, pr.y);
      const ang = Math.atan2(pr.vy, pr.vx);
      ctx.rotate(ang);

      // Outer energy halo
      const haloColor = pr.frozen ? 'rgba(255, 170, 43, 0.45)' : 'rgba(255, 77, 109, 0.42)';
      ctx.fillStyle = haloColor;
      ctx.beginPath();
      ctx.ellipse(-4, 0, 15, 7, 0, 0, Math.PI * 2);
      ctx.fill();

      // Sharp spear-like dart core
      ctx.fillStyle = pr.frozen ? AMBER_LIGHT : '#FFE3E8';
      ctx.strokeStyle = pr.frozen ? AMBER_PRIMARY : HAZARD_CRIMSON;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(10, 0);
      ctx.lineTo(-8, -4.5);
      ctx.lineTo(-4, 0);
      ctx.lineTo(-8, 4.5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.restore();
    }
  }

  private drawLasers(ctx: CanvasRenderingContext2D, engine: GameEngine): void {
    for (const l of engine.lasers) {
      const dx = Math.cos(l.angle);
      const dy = Math.sin(l.angle);

      ctx.save();
      ctx.fillStyle = '#1E273B';
      ctx.strokeStyle = l.frozen ? AMBER_LIGHT : HAZARD_LIGHT;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(l.x, l.y, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      const drawBeamSegment = (d0: number, d1: number, crystallized: boolean) => {
        if (d1 <= d0) return;
        const x0 = l.x + dx * d0;
        const y0 = l.y + dy * d0;
        const x1 = l.x + dx * d1;
        const y1 = l.y + dy * d1;

        if (crystallized) {
          ctx.strokeStyle = 'rgba(255, 170, 43, 0.35)';
          ctx.lineWidth = 10;
          ctx.beginPath();
          ctx.moveTo(x0, y0);
          ctx.lineTo(x1, y1);
          ctx.stroke();

          ctx.strokeStyle = AMBER_LIGHT;
          ctx.lineWidth = 2.5;
          ctx.setLineDash([6, 5]);
          ctx.beginPath();
          ctx.moveTo(x0, y0);
          ctx.lineTo(x1, y1);
          ctx.stroke();
          ctx.setLineDash([]);
        } else {
          ctx.strokeStyle = 'rgba(255, 77, 109, 0.28)';
          ctx.lineWidth = 11;
          ctx.beginPath();
          ctx.moveTo(x0, y0);
          ctx.lineTo(x1, y1);
          ctx.stroke();

          ctx.strokeStyle = HAZARD_CRIMSON;
          ctx.lineWidth = 3.5;
          ctx.beginPath();
          ctx.moveTo(x0, y0);
          ctx.lineTo(x1, y1);
          ctx.stroke();

          ctx.strokeStyle = '#FFE3E8';
          ctx.lineWidth = 1.3;
          ctx.beginPath();
          ctx.moveTo(x0, y0);
          ctx.lineTo(x1, y1);
          ctx.stroke();
        }
      };

      if (l.stasisStartDist !== null && l.stasisEndDist !== null) {
        drawBeamSegment(8, l.stasisStartDist, false);
        drawBeamSegment(l.stasisStartDist, l.stasisEndDist, true);
        drawBeamSegment(l.stasisEndDist, l.beamLength, false);
      } else {
        drawBeamSegment(8, l.beamLength, false);
      }

      ctx.fillStyle = l.frozen ? AMBER_LIGHT : HAZARD_LIGHT;
      ctx.beginPath();
      ctx.arc(l.endX, l.endY, 3.8 + Math.sin(engine.time * 22) * 1.1, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    }
  }

  private drawSwitches(ctx: CanvasRenderingContext2D, engine: GameEngine): void {
    for (const sw of engine.switches) {
      const reveal = sw.activated ? 1 : sw.hidden ? this.revealAlpha(sw.revealTimer) : 0.85;
      if (reveal <= 0.02) continue;

      ctx.save();
      ctx.globalAlpha = reveal;
      const color = sw.activated ? AMBER_LIGHT : CYAN_GLOW;

      ctx.translate(sw.x, sw.y);
      ctx.rotate(Math.PI * 0.25 + (sw.activated ? engine.time * 0.6 : 0));
      ctx.fillStyle = sw.activated ? 'rgba(255, 170, 43, 0.25)' : 'rgba(124, 232, 255, 0.14)';
      ctx.strokeStyle = color;
      ctx.lineWidth = 2;
      const s = sw.radius * 0.9;
      ctx.fillRect(-s, -s, s * 2, s * 2);
      ctx.strokeRect(-s, -s, s * 2, s * 2);

      ctx.fillStyle = sw.activated ? AMBER_LIGHT : CYAN_CORE;
      ctx.fillRect(-4, -4, 8, 8);
      ctx.restore();
    }
  }

  private drawShards(ctx: CanvasRenderingContext2D, engine: GameEngine): void {
    for (const sh of engine.shards) {
      if (sh.collected) continue;
      const dist = Math.hypot(engine.player.x - sh.x, engine.player.y - sh.y);
      const proximityReveal = Math.max(0, 1 - dist / 170);
      const alpha = sh.hidden ? Math.max(this.revealAlpha(sh.revealTimer), proximityReveal) : 1;
      if (alpha <= 0.03) continue;

      const bobY = sh.y + Math.sin(sh.bobPhase) * 5;
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(sh.x, bobY);

      const grad = ctx.createRadialGradient(0, 0, 2, 0, 0, 22);
      grad.addColorStop(0, 'rgba(124, 232, 255, 0.55)');
      grad.addColorStop(1, 'rgba(124, 232, 255, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(0, 0, 22, 0, Math.PI * 2);
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(0, -12);
      ctx.lineTo(8, 0);
      ctx.lineTo(0, 12);
      ctx.lineTo(-8, 0);
      ctx.closePath();
      ctx.fillStyle = CYAN_CORE;
      ctx.fill();
      ctx.strokeStyle = CYAN_GLOW;
      ctx.lineWidth = 1.6;
      ctx.stroke();

      ctx.restore();
    }
  }

  private drawCheckpoints(ctx: CanvasRenderingContext2D, engine: GameEngine): void {
    for (const cp of engine.checkpoints) {
      ctx.save();
      ctx.fillStyle = '#1D2538';
      ctx.fillRect(cp.x - 4, cp.y - 34, 8, 34);
      ctx.strokeStyle = '#334263';
      ctx.lineWidth = 1.2;
      ctx.strokeRect(cp.x - 4, cp.y - 34, 8, 34);

      const lit = cp.activated;
      ctx.fillStyle = lit ? AMBER_LIGHT : '#2A344D';
      ctx.beginPath();
      ctx.arc(cp.x, cp.y - 38, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  private drawExitPortalBase(ctx: CanvasRenderingContext2D, engine: GameEngine): void {
    const { x, y } = engine.level.portal;
    ctx.save();
    ctx.fillStyle = '#192133';
    ctx.strokeStyle = '#334264';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x, y + 8, 36, Math.PI, 0);
    ctx.lineTo(x + 36, y + 58);
    ctx.lineTo(x + 26, y + 58);
    ctx.lineTo(x + 26, y + 8);
    ctx.arc(x, y + 8, 26, 0, Math.PI, true);
    ctx.lineTo(x - 26, y + 58);
    ctx.lineTo(x - 36, y + 58);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  private drawExitPortalGlow(ctx: CanvasRenderingContext2D, engine: GameEngine): void {
    const { x, y } = engine.level.portal;
    const t = engine.portalAnim;
    ctx.save();

    const grad = ctx.createRadialGradient(x, y, 4, x, y, 46);
    grad.addColorStop(0, 'rgba(230, 251, 255, 0.92)');
    grad.addColorStop(0.35, 'rgba(124, 232, 255, 0.45)');
    grad.addColorStop(0.7, 'rgba(255, 170, 43, 0.18)');
    grad.addColorStop(1, 'rgba(124, 232, 255, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(x, y, 46, 0, Math.PI * 2);
    ctx.fill();

    ctx.translate(x, y);
    ctx.strokeStyle = 'rgba(124, 232, 255, 0.8)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(0, 0, 20 + Math.sin(t * 2.5) * 2, t, t + Math.PI * 1.4);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(255, 210, 125, 0.85)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(0, 0, 13, -t * 1.5, -t * 1.5 + Math.PI * 1.2);
    ctx.stroke();

    ctx.restore();
  }

  private renderLightingMask(
    ctx: CanvasRenderingContext2D,
    engine: GameEngine,
    viewportW: number,
    viewportH: number,
    scale: number,
    camX: number,
    camY: number,
    isTitleMode: boolean
  ): void {
    const lmScale = 0.5;
    const lw = Math.max(1, Math.floor(viewportW * lmScale));
    const lh = Math.max(1, Math.floor(viewportH * lmScale));

    if (this.lightCanvas.width !== lw || this.lightCanvas.height !== lh) {
      this.lightCanvas.width = lw;
      this.lightCanvas.height = lh;
    }

    const lctx = this.lightCtx;
    lctx.globalCompositeOperation = 'source-over';
    lctx.clearRect(0, 0, lw, lh);

    const darkness = isTitleMode ? 0.78 : engine.level.ambientDarkness;
    lctx.fillStyle = `rgba(7, 8, 12, ${darkness})`;
    lctx.fillRect(0, 0, lw, lh);

    lctx.globalCompositeOperation = 'destination-out';

    const punchLight = (wx: number, wy: number, radiusWorld: number, strength = 1) => {
      const sx = (wx - camX) * scale * lmScale;
      const sy = (wy - camY) * scale * lmScale;
      const sr = radiusWorld * scale * lmScale;
      if (sx + sr < 0 || sx - sr > lw || sy + sr < 0 || sy - sr > lh) return;

      const grad = lctx.createRadialGradient(sx, sy, sr * 0.08, sx, sy, sr);
      grad.addColorStop(0, `rgba(0, 0, 0, ${strength})`);
      grad.addColorStop(0.55, `rgba(0, 0, 0, ${strength * 0.52})`);
      grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      lctx.fillStyle = grad;
      lctx.beginPath();
      lctx.arc(sx, sy, sr, 0, Math.PI * 2);
      lctx.fill();
    };

    if (engine.player.alive) {
      const px = engine.player.x + engine.player.w * 0.5;
      const py = engine.player.y + engine.player.h * 0.5;
      const pulse = Math.sin(engine.time * 2.8) * 8;
      punchLight(px, py, 165 + pulse, 0.96);
    }

    for (const w of engine.echoWaves) {
      const sx = (w.x - camX) * scale * lmScale;
      const sy = (w.y - camY) * scale * lmScale;
      const innerR = Math.max(0, (w.radius - 95) * scale * lmScale);
      const outerR = (w.radius + 55) * scale * lmScale;
      const grad = lctx.createRadialGradient(sx, sy, innerR, sx, sy, outerR);
      grad.addColorStop(0, 'rgba(0,0,0,0)');
      grad.addColorStop(0.62, `rgba(0,0,0,${w.alpha * 0.85})`);
      grad.addColorStop(1, 'rgba(0,0,0,0)');
      lctx.fillStyle = grad;
      lctx.beginPath();
      lctx.arc(sx, sy, outerR, 0, Math.PI * 2);
      lctx.fill();
    }

    if (engine.amberOrb.state === 'flying' || engine.amberOrb.state === 'recalling') {
      punchLight(engine.amberOrb.x, engine.amberOrb.y, 95, 0.88);
    } else if (engine.amberOrb.state === 'active') {
      punchLight(engine.amberOrb.x, engine.amberOrb.y, engine.amberOrb.currentFieldRadius + 75, 0.95);
    }

    for (const cp of engine.checkpoints) {
      if (cp.activated) {
        punchLight(cp.x, cp.y - 34, 125 * cp.glowProgress, 0.85);
      } else {
        punchLight(cp.x, cp.y - 34, 52, 0.35);
      }
    }
    punchLight(engine.level.portal.x, engine.level.portal.y, 155, 0.92);

    for (const l of engine.lasers) {
      punchLight(l.x, l.y, 70, 0.45);
    }
    for (const t of engine.turrets) {
      punchLight(t.x, t.y, 75, 0.5);
    }
    for (const pr of engine.projectiles) {
      punchLight(pr.x, pr.y, 58, 0.65);
    }
    for (const pp of engine.pressurePlates) {
      punchLight(pp.x + pp.w * 0.5, pp.y, pp.pressed ? 110 : 65, pp.pressed ? 0.8 : 0.4);
    }

    ctx.drawImage(this.lightCanvas, 0, 0, viewportW, viewportH);
  }

  private drawEchoWaves(ctx: CanvasRenderingContext2D, engine: GameEngine): void {
    for (const w of engine.echoWaves) {
      ctx.save();
      ctx.strokeStyle = `rgba(124, 232, 255, ${w.alpha * 0.92})`;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.arc(w.x, w.y, w.radius, 0, Math.PI * 2);
      ctx.stroke();

      if (w.radius > 24) {
        ctx.strokeStyle = `rgba(124, 232, 255, ${w.alpha * 0.35})`;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(w.x, w.y, w.radius - 18, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  private drawAmberFieldAndOrb(ctx: CanvasRenderingContext2D, engine: GameEngine): void {
    const orb = engine.amberOrb;
    if (orb.state === 'idle') return;

    ctx.save();

    if (orb.trail.length > 1) {
      for (let i = 1; i < orb.trail.length; i++) {
        const ratio = i / orb.trail.length;
        ctx.strokeStyle = `rgba(255, 170, 43, ${ratio * 0.85})`;
        ctx.lineWidth = ratio * 6;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(orb.trail[i - 1].x, orb.trail[i - 1].y);
        ctx.lineTo(orb.trail[i].x, orb.trail[i].y);
        ctx.stroke();
      }
    }

    if (orb.state === 'active' && orb.currentFieldRadius > 4) {
      const r = orb.currentFieldRadius;
      const grad = ctx.createRadialGradient(orb.x, orb.y, r * 0.1, orb.x, orb.y, r);
      grad.addColorStop(0, 'rgba(255, 210, 125, 0.18)');
      grad.addColorStop(0.7, 'rgba(255, 170, 43, 0.11)');
      grad.addColorStop(1, 'rgba(255, 170, 43, 0.24)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(orb.x, orb.y, r, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = AMBER_PRIMARY;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(orb.x, orb.y, r, 0, Math.PI * 2);
      ctx.stroke();

      ctx.save();
      ctx.translate(orb.x, orb.y);
      ctx.rotate(orb.fieldAge * 0.35);
      ctx.strokeStyle = 'rgba(255, 210, 125, 0.42)';
      ctx.lineWidth = 1.2;
      ctx.setLineDash([4, 10]);
      ctx.beginPath();
      ctx.arc(0, 0, r - 8, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
    }

    const coreGrad = ctx.createRadialGradient(orb.x, orb.y, 2, orb.x, orb.y, 18);
    coreGrad.addColorStop(0, '#FFF7E0');
    coreGrad.addColorStop(0.4, AMBER_LIGHT);
    coreGrad.addColorStop(0.75, 'rgba(255, 170, 43, 0.45)');
    coreGrad.addColorStop(1, 'rgba(255, 170, 43, 0)');
    ctx.fillStyle = coreGrad;
    ctx.beginPath();
    ctx.arc(orb.x, orb.y, 18, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#FFF9E8';
    ctx.beginPath();
    ctx.arc(orb.x, orb.y, 5.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  private drawAimTrajectory(ctx: CanvasRenderingContext2D, engine: GameEngine): void {
    const { points } = engine.computeAimTrajectory(engine.input.aimAngle);
    if (points.length === 0) return;

    ctx.save();
    points.forEach((pt, idx) => {
      const ratio = 1 - idx / (points.length + 2);
      ctx.fillStyle = `rgba(255, 210, 125, ${0.35 + ratio * 0.6})`;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, 2.2 + ratio * 1.4, 0, Math.PI * 2);
      ctx.fill();
    });

    const end = points[points.length - 1];
    ctx.strokeStyle = 'rgba(255, 170, 43, 0.45)';
    ctx.lineWidth = 1.4;
    ctx.setLineDash([5, 6]);
    ctx.beginPath();
    ctx.arc(end.x, end.y, engine.amberOrb.fieldRadius, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.strokeStyle = AMBER_LIGHT;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(end.x, end.y, 7, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  private drawPlayerSpirit(ctx: CanvasRenderingContext2D, engine: GameEngine): void {
    const p = engine.player;
    const cx = p.x + p.w * 0.5;
    const bob = p.onGround ? Math.sin(p.bobPhase) * 2.2 : 0;
    const cy = p.y + p.h * 0.5 + bob;

    ctx.save();

    if (p.tail.length > 1) {
      for (let i = 1; i < p.tail.length; i++) {
        const ratio = 1 - i / p.tail.length;
        ctx.strokeStyle = `rgba(124, 232, 255, ${ratio * 0.42})`;
        ctx.lineWidth = ratio * 9;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(p.tail[i - 1].x, p.tail[i - 1].y);
        ctx.lineTo(p.tail[i].x, p.tail[i].y);
        ctx.stroke();
      }
    }

    const aura = ctx.createRadialGradient(cx, cy, 3, cx, cy, 26);
    aura.addColorStop(0, 'rgba(230, 251, 255, 0.9)');
    aura.addColorStop(0.45, 'rgba(124, 232, 255, 0.42)');
    aura.addColorStop(1, 'rgba(124, 232, 255, 0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(cx, cy, 26, 0, Math.PI * 2);
    ctx.fill();

    const lean = Math.max(-0.22, Math.min(0.22, p.vx / 900));
    ctx.translate(cx, cy);
    ctx.rotate(lean);

    ctx.beginPath();
    ctx.moveTo(0, -15);
    ctx.bezierCurveTo(10, -7, 11, 8, 0, 14);
    ctx.bezierCurveTo(-11, 8, -10, -7, 0, -15);
    ctx.closePath();

    const bodyGrad = ctx.createLinearGradient(0, -15, 0, 14);
    bodyGrad.addColorStop(0, '#FFFFFF');
    bodyGrad.addColorStop(0.55, CYAN_CORE);
    bodyGrad.addColorStop(1, CYAN_GLOW);
    ctx.fillStyle = bodyGrad;
    ctx.fill();

    const eyeOffsetX = p.facing * 2.8;
    ctx.fillStyle = '#0B1324';
    ctx.beginPath();
    ctx.ellipse(eyeOffsetX - 2.3, -1, 1.3, 2.2, 0, 0, Math.PI * 2);
    ctx.ellipse(eyeOffsetX + 2.3, -1, 1.3, 2.2, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  private drawDust(
    ctx: CanvasRenderingContext2D,
    engine: GameEngine,
    camX: number,
    camY: number,
    viewW: number,
    viewH: number
  ): void {
    ctx.save();
    for (const d of engine.dust) {
      if (d.x < camX - 20 || d.x > camX + viewW + 20 || d.y < camY - 20 || d.y > camY + viewH + 20) {
        continue;
      }
      ctx.fillStyle = `rgba(180, 220, 245, ${d.alpha * 0.55})`;
      ctx.beginPath();
      ctx.arc(d.x, d.y, d.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  private drawParticles(ctx: CanvasRenderingContext2D, engine: GameEngine): void {
    ctx.save();
    for (const pt of engine.particles) {
      ctx.globalAlpha = pt.alpha;
      ctx.fillStyle = pt.color;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  private drawWireframeRect(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number,
    alpha: number,
    color: string
  ): void {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = color === AMBER_LIGHT ? 'rgba(255, 170, 43, 0.14)' : 'rgba(124, 232, 255, 0.11)';
    ctx.fillRect(x, y, w, h);

    ctx.strokeStyle = color;
    ctx.lineWidth = 1.8;
    ctx.strokeRect(x + 0.9, y + 0.9, w - 1.8, h - 1.8);

    const tick = Math.min(8, w * 0.2, h * 0.35);
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(x, y + tick);
    ctx.lineTo(x, y);
    ctx.lineTo(x + tick, y);
    ctx.moveTo(x + w - tick, y);
    ctx.lineTo(x + w, y);
    ctx.lineTo(x + w, y + tick);
    ctx.stroke();

    ctx.restore();
  }

  private drawAmberFrozenOutline(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number
  ): void {
    ctx.save();
    ctx.fillStyle = 'rgba(255, 170, 43, 0.22)';
    ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = AMBER_LIGHT;
    ctx.lineWidth = 2.2;
    ctx.strokeRect(x + 1, y + 1, w - 2, h - 2);
    ctx.restore();
  }

  private revealAlpha(timer: number): number {
    if (timer <= 0) return 0;
    const normalized = timer / ECHO_REVEAL_DURATION;
    if (normalized > 0.3) return 0.92;
    return (normalized / 0.3) * 0.92;
  }
}
