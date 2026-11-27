const WALL_ANGLE = 0.35;
const WALL_TX = Math.cos(WALL_ANGLE);
const WALL_TY = Math.sin(WALL_ANGLE);
const WALL_NX = WALL_TY;
const WALL_NY = -WALL_TX;

const USINE_PAD_COLORS = ['#d97706', '#0a0a0a', '#e11d48', '#2563eb'];

/**
 * High-DPI living architectural renderer with 5 distinct animated Eras, Era wardrobes, Boss Ω, and zero collisions.
 */
export class GameRenderer {
  constructor(canvas, simulation, stateManager) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.sim = simulation;
    this.sm = stateManager;

    this.width = 1280;
    this.height = 720;
    this.dpr = 1;
    this.baseScale = 1;
    this.originX = 640;
    this.originY = 360;
    this.paperPattern = this.createPaperGrainPattern();

    this.resize();
  }

  createPaperGrainPattern() {
    const tile = document.createElement('canvas');
    tile.width = 96;
    tile.height = 96;
    const tctx = tile.getContext('2d');
    let seed = 17;
    for (let i = 0; i < 190; i += 1) {
      seed = (seed * 9301 + 49297) % 233280;
      const px = seed % 96;
      seed = (seed * 9301 + 49297) % 233280;
      const py = seed % 96;
      tctx.fillStyle = i % 3 === 0 ? 'rgba(10, 10, 10, 0.024)' : 'rgba(10, 10, 10, 0.014)';
      tctx.fillRect(px, py, 1, 1);
    }
    return this.ctx.createPattern(tile, 'repeat');
  }

  resize() {
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.canvas.width = Math.floor(this.width * this.dpr);
    this.canvas.height = Math.floor(this.height * this.dpr);

    const isPortrait = this.width < 680;
    this.baseScale = isPortrait
      ? Math.min(this.width / 460, this.height / 690)
      : Math.min(this.width / 790, this.height / 550);

    this.originX = this.width * 0.5;
    this.originY = this.height * (isPortrait ? 0.44 : 0.45);
    this.sim.setViewportPortrait(isPortrait);
  }

  getActiveScale() {
    return this.baseScale * this.sim.cameraZoom * (1 + this.sim.zoomPunch);
  }

  screenToWorld(clientX, clientY) {
    const rect = this.canvas.getBoundingClientRect();
    const sx = clientX - rect.left;
    const sy = clientY - rect.top;
    const scale = this.getActiveScale();
    return {
      x: (sx - this.originX) / scale,
      y: (sy - this.originY) / scale
    };
  }

  render() {
    const ctx = this.ctx;
    const stats = this.sm.computeStats();
    const buffs = this.sm.buffs;
    const reduced = this.sm.state.settings.reducedMotion;
    const scale = this.getActiveScale();

    const halfW = (this.width / scale) * 0.65 + 260;
    const halfH = (this.height / scale) * 0.65 + 260;

    ctx.save();
    ctx.scale(this.dpr, this.dpr);
    ctx.fillStyle = stats.era.bgTint || '#ffffff';
    ctx.fillRect(0, 0, this.width, this.height);
    if (this.paperPattern) {
      ctx.fillStyle = this.paperPattern;
      ctx.fillRect(0, 0, this.width, this.height);
    }

    // Subtle architectural drafting registration marks at viewport corners
    ctx.strokeStyle = 'rgba(10, 10, 10, 0.14)';
    ctx.lineWidth = 1;
    const m = 8;
    const leg = 10;
    ctx.beginPath();
    ctx.moveTo(m, m + leg);
    ctx.lineTo(m, m);
    ctx.lineTo(m + leg, m);
    ctx.moveTo(this.width - m - leg, m);
    ctx.lineTo(this.width - m, m);
    ctx.lineTo(this.width - m, m + leg);
    ctx.moveTo(m, this.height - m - leg);
    ctx.lineTo(m, this.height - m);
    ctx.lineTo(m + leg, this.height - m);
    ctx.moveTo(this.width - m - leg, this.height - m);
    ctx.lineTo(this.width - m, this.height - m);
    ctx.lineTo(this.width - m, this.height - m - leg);
    ctx.stroke();

    let shakeX = 0;
    let shakeY = 0;
    if (!reduced && this.sim.trauma > 0.01) {
      const mag = this.sim.trauma * this.sim.trauma * 11;
      shakeX = (Math.random() - 0.5) * 2 * mag;
      shakeY = (Math.random() - 0.5) * 2 * mag;
    }

    ctx.translate(this.originX + shakeX, this.originY + shakeY);
    ctx.scale(scale, scale);

    this.drawArchitecturalBackdrop(ctx, stats, halfW, halfH);
    this.drawFloorConveyors(ctx, halfH);
    this.drawArchiveTowers(ctx);
    this.drawAnvil(ctx, stats, buffs);
    this.drawInkDecals(ctx);
    this.drawBarrierWalls(ctx, stats, halfW, halfH);
    this.drawVehicles(ctx);
    this.drawEntities(ctx, stats, buffs);
    this.drawChainArcs(ctx);
    this.drawPaperJam(ctx);
    this.drawShockwaves(ctx);
    this.drawAutoArms(ctx, stats);
    this.drawMainStamp(ctx, stats, buffs);
    this.drawParticles(ctx);
    this.drawFloatingTexts(ctx);
    this.drawWorldComboPill(ctx, stats, buffs);

    ctx.restore();

    if (buffs.feverTimer > 0 && !reduced) {
      this.drawFeverSpeedlines(ctx);
    }
  }

  drawArchitecturalBackdrop(ctx, stats, halfW, halfH) {
    const eraIdx = stats.era.index;
    const outerRing = this.sim.getOuterRingRadius(stats);
    const gateHalf = Math.max(92, stats.stampRadius * 1.12);
    ctx.save();

    // Era-distinct precision drafting grid
    ctx.strokeStyle = stats.era.gridColor || 'rgba(10, 10, 10, 0.04)';
    ctx.lineWidth = 1;
    const step = 48;
    const gxStart = Math.floor(-halfW / step) * step;
    const gyStart = Math.floor(-halfH / step) * step;
    for (let gx = gxStart; gx <= halfW; gx += step) {
      ctx.beginPath();
      ctx.moveTo(gx, -halfH);
      ctx.lineTo(gx, halfH);
      ctx.stroke();
    }
    for (let gy = gyStart; gy <= halfH; gy += step) {
      ctx.beginPath();
      ctx.moveTo(-halfW, gy);
      ctx.lineTo(halfW, gy);
      ctx.stroke();
    }

    // Era-specific floor architecture & live animated counter props
    if (eraIdx === 0) {
      ctx.strokeStyle = 'rgba(120, 53, 15, 0.05)';
      ctx.lineWidth = 1;
      for (let py = -halfH; py <= halfH; py += 96) {
        ctx.beginPath();
        ctx.moveTo(-halfW, py + 24);
        ctx.lineTo(halfW, py + 24);
        ctx.stroke();
      }
      ctx.fillStyle = 'rgba(120, 53, 15, 0.06)';
      ctx.strokeStyle = 'rgba(120, 53, 15, 0.25)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.roundRect(-stats.stampRadius * 1.05, -stats.stampRadius * 0.65, stats.stampRadius * 2.1, stats.stampRadius * 1.3, 12);
      ctx.fill();
      ctx.stroke();

      // Brass ink-pad tray cleanly behind left counter wall
      const ix = -(gateHalf + 26) * WALL_TX + 24 * WALL_NX;
      const iy = -(gateHalf + 26) * WALL_TY + 24 * WALL_NY;
      ctx.save();
      ctx.translate(ix, iy);
      ctx.rotate(WALL_ANGLE);
      ctx.fillStyle = '#fef3c7';
      ctx.strokeStyle = '#78350f';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.roundRect(-14, -10, 28, 20, 4);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#e11d48';
      ctx.fillRect(-10, -6, 20, 12);
      ctx.restore();

      // Ticking analog Bureau Clock behind right counter wall
      const cx = (gateHalf + 30) * WALL_TX + 26 * WALL_NX;
      const cy = (gateHalf + 30) * WALL_TY + 26 * WALL_NY;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#78350f';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, 13, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      const secAngle = (this.sim.time * 0.9) % (Math.PI * 2);
      const hrAngle = (this.sim.time * 0.08) % (Math.PI * 2);
      ctx.strokeStyle = '#0a0a0a';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(hrAngle) * 6, Math.sin(hrAngle) * 6);
      ctx.stroke();
      ctx.strokeStyle = '#e11d48';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(secAngle) * 9.5, Math.sin(secAngle) * 9.5);
      ctx.stroke();
      ctx.restore();
    } else if (eraIdx === 1) {
      ctx.fillStyle = 'rgba(51, 65, 85, 0.22)';
      ctx.font = '800 10px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      [-92, 0, 92].forEach((off, idx) => {
        const lx = off * WALL_TX - 165 * WALL_NX;
        const ly = off * WALL_TY - 165 * WALL_NY;
        ctx.save();
        ctx.translate(lx, ly);
        ctx.rotate(WALL_ANGLE);
        ctx.fillText(`0${idx + 1}`, 0, 0);
        ctx.restore();
      });

      // Digital Ticket Display behind right counter wall
      const tx = (gateHalf + 34) * WALL_TX + 26 * WALL_NX;
      const ty = (gateHalf + 34) * WALL_TY + 26 * WALL_NY;
      ctx.save();
      ctx.translate(tx, ty);
      ctx.rotate(WALL_ANGLE);
      ctx.fillStyle = '#0f172a';
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.roundRect(-22, -10, 44, 20, 4);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#e11d48';
      ctx.font = '800 9px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`N°${String(this.sm.state.runEntries % 10000).padStart(4, '0')}`, 0, 1);
      ctx.restore();
    } else if (eraIdx === 2) {
      const spot = ctx.createRadialGradient(0, 0, 10, 0, 0, stats.stampRadius * 1.9);
      spot.addColorStop(0, 'rgba(255, 255, 255, 0.72)');
      spot.addColorStop(1, 'rgba(244, 245, 248, 0)');
      ctx.fillStyle = spot;
      ctx.beginPath();
      ctx.arc(0, 0, stats.stampRadius * 1.9, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = 'rgba(10, 10, 10, 0.14)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, stats.stampRadius + 14, 0, Math.PI * 2);
      ctx.stroke();

      // Pneumatic steam hopper unit behind left counter wall
      const sx = -(gateHalf + 30) * WALL_TX + 26 * WALL_NX;
      const sy = -(gateHalf + 30) * WALL_TY + 26 * WALL_NY;
      ctx.save();
      ctx.translate(sx, sy);
      ctx.fillStyle = '#e4e4e7';
      ctx.strokeStyle = '#0a0a0a';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.roundRect(-14, -12, 28, 22, 4);
      ctx.fill();
      ctx.stroke();
      const pulseR = 2 + ((this.sim.time * 3) % 3) * 2.5;
      ctx.fillStyle = 'rgba(225, 29, 72, 0.22)';
      ctx.beginPath();
      ctx.arc(0, -18 - ((this.sim.time * 12) % 10), pulseR, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    } else if (eraIdx === 3) {
      ctx.strokeStyle = 'rgba(30, 58, 138, 0.12)';
      ctx.lineWidth = 1.4;
      ctx.setLineDash([4, 10]);
      for (const rad of [outerRing + 78, outerRing + 132]) {
        ctx.beginPath();
        ctx.arc(0, 0, rad, -Math.PI, 0);
        ctx.stroke();
      }
      ctx.setLineDash([]);

      // Spinning holographic wireframe globe behind left counter wall
      const gx = -(gateHalf + 36) * WALL_TX + 30 * WALL_NX;
      const gy = -(gateHalf + 36) * WALL_TY + 30 * WALL_NY;
      ctx.save();
      ctx.translate(gx, gy);
      ctx.strokeStyle = 'rgba(30, 58, 138, 0.45)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(0, 0, 14, 0, Math.PI * 2);
      ctx.stroke();
      const tilt = Math.abs(Math.cos(this.sim.time * 1.1)) * 14;
      ctx.beginPath();
      ctx.ellipse(0, 0, Math.max(2, tilt), 14, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-14, 0);
      ctx.lineTo(14, 0);
      ctx.stroke();
      ctx.restore();
    } else if (eraIdx >= 4) {
      ctx.save();
      ctx.strokeStyle = 'rgba(180, 83, 9, 0.08)';
      ctx.lineWidth = 1.4;
      for (let i = 0; i < 16; i += 1) {
        const ang = (i / 16) * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(Math.cos(ang) * (outerRing + 8), Math.sin(ang) * (outerRing + 8));
        ctx.lineTo(Math.cos(ang) * (outerRing + 280), Math.sin(ang) * (outerRing + 280));
        ctx.stroke();
      }
      ctx.restore();
    }

    // Era watermark cleanly outside outerRing (upper-left validated courtyard)
    const wmAlong = -Math.max(210, outerRing + 60);
    const wmDepth = Math.max(138, outerRing * 0.72);
    ctx.save();
    ctx.translate(wmAlong * WALL_TX + wmDepth * WALL_NX, wmAlong * WALL_TY + wmDepth * WALL_NY);
    ctx.rotate(WALL_ANGLE);
    ctx.fillStyle = eraIdx === 4 ? 'rgba(180, 83, 9, 0.16)' : 'rgba(10, 10, 10, 0.07)';
    ctx.font = '800 22px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(stats.era.shortName.toUpperCase(), 0, 0);
    ctx.restore();

    // Era II+: Stanchions & guide ropes along 3 lanes
    if (eraIdx >= 1) {
      ctx.strokeStyle =
        eraIdx === 1
          ? 'rgba(225, 29, 72, 0.34)'
          : eraIdx >= 3
          ? 'rgba(30, 58, 138, 0.28)'
          : 'rgba(10, 10, 10, 0.22)';
      ctx.lineWidth = 2.2;
      for (const laneEdge of [-46, 46]) {
        const x1 = laneEdge * WALL_TX - 36 * WALL_NX;
        const y1 = laneEdge * WALL_TY - 36 * WALL_NY;
        const x2 = laneEdge * WALL_TX - 210 * WALL_NX;
        const y2 = laneEdge * WALL_TY - 210 * WALL_NY;
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
        for (const d of [36, 120, 210]) {
          const px = laneEdge * WALL_TX - d * WALL_NX;
          const py = laneEdge * WALL_TY - d * WALL_NY;
          ctx.fillStyle = '#0a0a0a';
          ctx.beginPath();
          ctx.arc(px, py, 3.2, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    // Era III+: twin pneumatic tube rails connecting anvil to Archive stacks
    if (eraIdx >= 2 && this.sim.archiveStacks.length > 0) {
      const targetArchive = this.sim.archiveStacks[2];
      const baseStartX = (stats.stampRadius * 0.55) * WALL_TX + (stats.stampRadius * 0.45) * WALL_NX;
      const baseStartY = (stats.stampRadius * 0.55) * WALL_TY + (stats.stampRadius * 0.45) * WALL_NY;
      const endX = targetArchive.x;
      const endY = targetArchive.y - 10;

      for (const tubeIdx of [0, 1]) {
        const off = tubeIdx === 0 ? -4 : 4;
        const sx = baseStartX + off * WALL_NX;
        const sy = baseStartY + off * WALL_NY;
        const ex = endX + off * WALL_NX;
        const ey = endY + off * WALL_NY;
        ctx.strokeStyle = 'rgba(10, 10, 10, 0.22)';
        ctx.lineWidth = 3.2;
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.lineTo(ex, ey);
        ctx.stroke();

        const capT = (this.sim.time * 0.55 + tubeIdx * 0.5) % 1;
        const capX = sx + (ex - sx) * capT;
        const capY = sy + (ey - sy) * capT;
        ctx.fillStyle = tubeIdx === 0 ? '#e11d48' : '#0a0a0a';
        ctx.beginPath();
        ctx.arc(capX, capY, 3.8, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Era IV+: sweeping continental radar arc around the anvil
    if (eraIdx >= 3) {
      ctx.save();
      ctx.rotate(this.sim.time * 0.8);
      ctx.strokeStyle = eraIdx === 4 ? 'rgba(180, 83, 9, 0.34)' : 'rgba(30, 58, 138, 0.26)';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(0, 0, stats.stampRadius + 38, 0, 1.15);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, 0, stats.stampRadius + 38, Math.PI, Math.PI + 1.15);
      ctx.stroke();
      ctx.restore();
    }

    // Era V: gilded planetary compass meridian with INNER cardinal letters & orbiting satellites
    if (eraIdx >= 4) {
      const mRad = stats.stampRadius + 56;
      ctx.save();
      ctx.strokeStyle = 'rgba(180, 83, 9, 0.38)';
      ctx.lineWidth = 1.8;
      ctx.setLineDash([6, 8]);
      ctx.beginPath();
      ctx.arc(0, 0, mRad, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      for (let t = 0; t < 12; t += 1) {
        const ang = (t / 12) * Math.PI * 2;
        const inner = t % 3 === 0 ? mRad - 7 : mRad - 4;
        ctx.beginPath();
        ctx.moveTo(Math.cos(ang) * inner, Math.sin(ang) * inner);
        ctx.lineTo(Math.cos(ang) * (mRad + 3), Math.sin(ang) * (mRad + 3));
        ctx.stroke();
      }

      // Place zoom-compensated circular cardinal medallions clear of TAMPON pill and middle conveyor
      const medScale = 1 / Math.max(0.52, this.sim.cameraZoom);
      const southAng = Math.PI * 0.5 - 0.36;
      const cardinals = [
        ['N', 0, -(mRad - 13)],
        ['S', Math.cos(southAng) * (mRad - 14), Math.sin(southAng) * (mRad - 14)],
        ['O', -(mRad - 13), 0],
        ['E', mRad - 13, 0]
      ];
      for (const [ch, lx, ly] of cardinals) {
        ctx.save();
        ctx.translate(lx, ly);
        ctx.scale(medScale, medScale);
        ctx.fillStyle = '#fef3c7';
        ctx.strokeStyle = 'rgba(180, 83, 9, 0.72)';
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.arc(0, 0, 8.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#92400e';
        ctx.font = '800 9px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(ch, 0, 0.5);
        ctx.restore();
      }

      // Orbiting golden diplomatic satellites
      for (let sat = 0; sat < 2; sat += 1) {
        const satAng = this.sim.time * 0.65 + sat * Math.PI;
        const satX = Math.cos(satAng) * (mRad + 4);
        const satY = Math.sin(satAng) * (mRad + 4);
        ctx.fillStyle = '#d97706';
        ctx.strokeStyle = '#0a0a0a';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(satX, satY, 4.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
    }

    // Arrival Quays placed dynamically outside outer rings and above dock
    if (stats.busTier > 0) {
      for (const q of this.sim.getBayPositions(stats)) {
        ctx.save();
        ctx.translate(q.x, q.y);
        ctx.rotate(WALL_ANGLE);
        ctx.strokeStyle = 'rgba(10, 10, 10, 0.25)';
        ctx.lineWidth = 1.5;
        ctx.setLineDash([6, 5]);
        ctx.strokeRect(-42, -16, 84, 32);
        ctx.setLineDash([]);
        ctx.fillStyle = 'rgba(10, 10, 10, 0.38)';
        ctx.font = '800 8px "Plus Jakarta Sans", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(stats.era.vehicle.toUpperCase(), 0, 24);
        ctx.restore();
      }
    }

    ctx.restore();
  }

  drawFloorConveyors(ctx, halfH) {
    const tapisLvl = this.sm.getRunLevel('tapis');
    const eraIdx = this.sm.getCurrentEra().index;
    const laneCount = tapisLvl > 0 ? 3 : 1;
    const speed = (28 + tapisLvl * 14) * this.sim.time;
    const maxLen = halfH + 260;

    ctx.save();
    for (let lane = -Math.floor(laneCount / 2); lane <= Math.floor(laneCount / 2); lane += 1) {
      const offsetX = lane * 92;
      ctx.save();
      ctx.translate(offsetX * WALL_TX, offsetX * WALL_TY);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(-WALL_NX * maxLen, -WALL_NY * maxLen);
      ctx.strokeStyle = tapisLvl > 0 ? '#e4e4e7' : '#f1f1f3';
      ctx.lineWidth = tapisLvl > 0 ? 34 : 26;
      ctx.stroke();

      if (eraIdx >= 3) {
        ctx.strokeStyle = eraIdx === 4 ? 'rgba(180, 83, 9, 0.24)' : 'rgba(30, 58, 138, 0.2)';
        ctx.lineWidth = 1.6;
        for (const rOff of [-12, 12]) {
          ctx.beginPath();
          ctx.moveTo(rOff * WALL_TX, rOff * WALL_TY);
          ctx.lineTo(rOff * WALL_TX - WALL_NX * maxLen, rOff * WALL_TY - WALL_NY * maxLen);
          ctx.stroke();
        }
        ctx.strokeStyle = eraIdx === 4 ? 'rgba(180, 83, 9, 0.14)' : 'rgba(30, 58, 138, 0.14)';
        ctx.lineWidth = 2;
        for (let sd = 40; sd < maxLen - 30; sd += 26) {
          const sx = -WALL_NX * sd;
          const sy = -WALL_NY * sd;
          ctx.beginPath();
          ctx.moveTo(sx - WALL_TX * 11, sy - WALL_TY * 11);
          ctx.lineTo(sx + WALL_TX * 11, sy + WALL_TY * 11);
          ctx.stroke();
        }
      }

      if (tapisLvl > 0) {
        ctx.strokeStyle = '#d4d4d8';
        ctx.lineWidth = 2;
        const step = 34;
        const phase = speed % step;
        for (let d = 48 + ((step - phase) % step); d < maxLen - 20; d += step) {
          const cx = -WALL_NX * d;
          const cy = -WALL_NY * d;
          ctx.beginPath();
          ctx.moveTo(cx - WALL_TX * 10 - WALL_NX * 5, cy - WALL_TY * 10 - WALL_NY * 5);
          ctx.lineTo(cx + WALL_NX * 3, cy + WALL_NY * 3);
          ctx.lineTo(cx + WALL_TX * 10 - WALL_NX * 5, cy + WALL_TY * 10 - WALL_NY * 5);
          ctx.stroke();
        }
      }
      ctx.restore();
    }
    ctx.restore();
  }

  drawArchiveTowers(ctx) {
    for (const stack of this.sim.archiveStacks) {
      if (stack.height < 2) continue;
      ctx.save();
      ctx.translate(stack.x, stack.y);

      const w = 18;
      const h = stack.height;
      ctx.fillStyle = 'rgba(10, 10, 10, 0.08)';
      ctx.fillRect(-w / 2 + 3, -3, w, 6);

      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#0a0a0a';
      ctx.lineWidth = 1.4;
      ctx.fillRect(-w / 2, -h, w, h);
      ctx.strokeRect(-w / 2, -h, w, h);

      ctx.beginPath();
      for (let py = 5; py < h - 3; py += 5) {
        ctx.moveTo(-w / 2 + 2, -py);
        ctx.lineTo(w / 2 - 2, -py);
      }
      ctx.strokeStyle = '#d4d4d8';
      ctx.lineWidth = 1;
      ctx.stroke();

      ctx.fillStyle = '#e11d48';
      ctx.fillRect(-4, -h + 2, 8, 3);
      ctx.restore();
    }
  }

  drawAnvil(ctx, stats, buffs) {
    const r = stats.stampRadius;
    const pulseOffset = this.sim.anvilPulse * 5;
    ctx.save();

    ctx.beginPath();
    ctx.arc(0, 0, r + pulseOffset * 0.4, 0, Math.PI * 2);
    ctx.lineWidth = stats.era.index === 4 ? 2.6 : 2;
    ctx.strokeStyle = stats.era.index === 4 ? '#d97706' : '#d4d4d8';
    ctx.stroke();

    if (stats.era.index === 4) {
      ctx.beginPath();
      ctx.arc(0, 0, r - 6 + pulseOffset * 0.3, 0, Math.PI * 2);
      ctx.lineWidth = 1.2;
      ctx.strokeStyle = 'rgba(180, 83, 9, 0.45)';
      ctx.stroke();
    }

    const feverRatio =
      buffs.feverTimer > 0 ? Math.min(1, buffs.feverTimer / stats.feverDuration) : buffs.feverGauge / 100;
    if (feverRatio > 0.01) {
      ctx.beginPath();
      ctx.arc(0, 0, r + 5, -Math.PI * 0.5, -Math.PI * 0.5 + Math.PI * 2 * Math.min(1, feverRatio));
      ctx.strokeStyle = '#e11d48';
      ctx.lineWidth = buffs.feverTimer > 0 ? 5 : 3.5;
      ctx.lineCap = 'round';
      ctx.stroke();
    }

    ctx.beginPath();
    ctx.arc(0, 0, Math.min(34, r * 0.42) + pulseOffset, 0, Math.PI * 2);
    ctx.lineWidth = 1.8;
    ctx.strokeStyle = '#0a0a0a';
    ctx.stroke();

    if (buffs.vortexTimer > 0) {
      ctx.save();
      ctx.rotate(this.sim.vortexAngle);
      ctx.strokeStyle = 'rgba(225, 29, 72, 0.5)';
      ctx.lineWidth = 2.2;
      for (let i = 0; i < 4; i += 1) {
        ctx.rotate(Math.PI * 0.5);
        ctx.beginPath();
        ctx.arc(0, 0, r * 0.72, 0.2, 1.3);
        ctx.stroke();
      }
      ctx.restore();
    }

    ctx.restore();
  }

  drawInkDecals(ctx) {
    for (const decal of this.sim.inkDecals) {
      ctx.save();
      ctx.translate(decal.x, decal.y);
      ctx.rotate(decal.angle);
      ctx.globalAlpha = Math.min(0.62, decal.life * 0.7);

      if (decal.label) {
        const isBlack = !decal.isRed;
        const isGold = decal.label === 'REFUSÉ' || decal.label === 'PARFAIT';
        const color = isGold ? '#d97706' : isBlack ? '#18181b' : '#e11d48';
        const bw = Math.max(36, decal.radius * 2.1);
        const bh = Math.max(15, decal.radius * 0.84);

        ctx.strokeStyle = color;
        ctx.lineWidth = 2;
        ctx.strokeRect(-bw / 2, -bh / 2, bw, bh);
        ctx.lineWidth = 0.8;
        ctx.strokeRect(-bw / 2 + 2.5, -bh / 2 + 2.5, bw - 5, bh - 5);

        ctx.fillStyle = color;
        ctx.font = `800 ${Math.max(8, Math.floor(bh * 0.56))}px "Plus Jakarta Sans", sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(decal.label, 0, 1);
      } else {
        ctx.strokeStyle = '#e11d48';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(0, 0, decal.radius * 0.72, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  drawBarrierWalls(ctx, stats, halfW, halfH) {
    const gateHalf = Math.max(92, stats.stampRadius * 1.12);
    const farDist = Math.hypot(halfW, halfH) + 280;
    const accentWall = stats.era.accentWall || '#0a0a0a';

    this.drawWallSegment(ctx, -farDist, -gateHalf, accentWall, stats.era.index);
    this.drawWallSegment(ctx, gateHalf, farDist, accentWall, stats.era.index);

    ctx.save();
    ctx.strokeStyle = accentWall;
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.arc(0, 0, gateHalf, WALL_ANGLE + Math.PI - 0.52, WALL_ANGLE + Math.PI);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, gateHalf, WALL_ANGLE, WALL_ANGLE + 0.52);
    ctx.stroke();

    for (const sign of [-1, 1]) {
      const px = sign * gateHalf * WALL_TX;
      const py = sign * gateHalf * WALL_TY;
      ctx.fillStyle = accentWall;
      ctx.fillRect(px - 4, py - 26, 8, 28);
      if (stats.era.index >= 2) {
        ctx.fillStyle = stats.era.index === 4 ? '#d97706' : '#e11d48';
        ctx.beginPath();
        ctx.arc(px, py - 26, 4.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  drawWallSegment(ctx, startAlong, endAlong, accentWall, eraIndex) {
    const x1 = startAlong * WALL_TX;
    const y1 = startAlong * WALL_TY;
    const x2 = endAlong * WALL_TX;
    const y2 = endAlong * WALL_TY;

    ctx.save();
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.lineTo(x2, y2 - 22);
    ctx.lineTo(x1, y1 - 22);
    ctx.closePath();
    ctx.fillStyle = eraIndex === 0 ? '#fefce8' : '#ffffff';
    ctx.fill();
    ctx.strokeStyle = accentWall;
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(x1, y1 - 22);
    ctx.lineTo(x2, y2 - 22);
    ctx.strokeStyle = accentWall;
    ctx.lineWidth = eraIndex >= 4 ? 3.5 : 2.5;
    ctx.stroke();

    const length = Math.abs(endAlong - startAlong);
    const panels = Math.floor(length / 28);
    const dir = endAlong > startAlong ? 1 : -1;
    ctx.beginPath();
    for (let i = 1; i < panels; i += 1) {
      const a = startAlong + dir * i * 28;
      const px = a * WALL_TX;
      const py = a * WALL_TY;
      ctx.moveTo(px, py);
      ctx.lineTo(px, py - 22);
    }
    ctx.strokeStyle = '#d4d4d8';
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.restore();
  }

  /**
   * Living animated vehicles with headlight beams on arrival, extended boarding ramp while unloading, and exhaust plumes.
   */
  drawVehicles(ctx) {
    for (const v of this.sim.vehicles) {
      ctx.save();
      ctx.translate(v.x, v.y);
      ctx.rotate(WALL_ANGLE);

      const frontSign = v.side > 0 ? -1 : 1;

      if (v.state === 'arriving') {
        // Warm headlight beam cones
        ctx.fillStyle = 'rgba(254, 240, 138, 0.32)';
        ctx.beginPath();
        ctx.moveTo(frontSign * 34, -6);
        ctx.lineTo(frontSign * 78, -18);
        ctx.lineTo(frontSign * 78, 18);
        ctx.lineTo(frontSign * 34, 6);
        ctx.closePath();
        ctx.fill();
      } else if (v.state === 'unloading') {
        // Deployed boarding ramp extending outward toward open approach tarmac
        ctx.fillStyle = '#27272a';
        ctx.strokeStyle = '#0a0a0a';
        ctx.lineWidth = 1.2;
        ctx.fillRect(-10, 12, 20, 12);
        ctx.strokeRect(-10, 12, 20, 12);
        ctx.fillStyle = '#e11d48';
        ctx.fillRect(-8, 20, 16, 2);
      }

      if (v.state === 'arriving' || v.state === 'leaving') {
        const puffPhase = (this.sim.time * 8) % 1;
        ctx.fillStyle = v.eraIndex >= 4 ? 'rgba(217, 119, 6, 0.35)' : 'rgba(113, 113, 122, 0.25)';
        ctx.beginPath();
        ctx.arc(-frontSign * (38 + puffPhase * 16), 0, 3 + puffPhase * 4, 0, Math.PI * 2);
        ctx.fill();
      }

      if (v.isHeavyConvoy) {
        const len = 82;
        const wid = 30;
        ctx.fillStyle = 'rgba(0,0,0,0.16)';
        ctx.fillRect(-len / 2 + 3, -wid / 2 + 5, len, wid);
        ctx.fillStyle = '#0a0a0a';
        for (const wx of [-28, 0, 28]) {
          ctx.fillRect(wx - 5, -wid / 2 - 2.5, 10, 3);
          ctx.fillRect(wx - 5, wid / 2 - 0.5, 10, 3);
        }
        ctx.fillStyle = '#18181b';
        ctx.strokeStyle = '#0a0a0a';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(-len / 2, -wid / 2, len, wid, 5);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#e11d48';
        ctx.fillRect(-len / 2 + 8, -3, len - 16, 6);
        const pulse = 0.5 + 0.5 * Math.sin(this.sim.time * 16);
        ctx.fillStyle = pulse > 0.5 ? '#e11d48' : '#d97706';
        ctx.beginPath();
        ctx.arc(0, 0, 4.5, 0, Math.PI * 2);
        ctx.fill();
      } else if (v.eraIndex >= 4) {
        const wid = 34;
        ctx.fillStyle = 'rgba(225, 29, 72, 0.14)';
        ctx.beginPath();
        ctx.ellipse(-frontSign * 38, 0, 12, 8, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.strokeStyle = '#0a0a0a';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(frontSign * 42, 0);
        ctx.lineTo(frontSign * 14, -wid / 2);
        ctx.lineTo(-frontSign * 34, -wid / 2 + 4);
        ctx.lineTo(-frontSign * 38, 0);
        ctx.lineTo(-frontSign * 34, wid / 2 - 4);
        ctx.lineTo(frontSign * 14, wid / 2);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#0a0a0a';
        ctx.fillRect(-14, -5, 28, 10);
        ctx.fillStyle = '#e11d48';
        ctx.fillRect(frontSign * 12, -4, 8, 8);
      } else if (v.eraIndex === 3) {
        const len = 84;
        const wid = 24;
        ctx.fillStyle = 'rgba(0,0,0,0.12)';
        ctx.fillRect(-len / 2 + 3, -wid / 2 + 5, len, wid);
        ctx.fillStyle = '#ffffff';
        ctx.strokeStyle = '#0a0a0a';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(-len / 2, -wid / 2, len, wid, 10);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#0a0a0a';
        ctx.fillRect(frontSign > 0 ? len / 2 - 14 : -len / 2 + 4, -wid / 2 + 4, 10, wid - 8);
        ctx.fillStyle = '#e11d48';
        ctx.fillRect(-len / 2 + 12, -2, len - 28, 4);
      } else if (v.eraIndex === 2) {
        const wid = 25;
        for (const segX of [-22, 22]) {
          ctx.fillStyle = 'rgba(0,0,0,0.12)';
          ctx.fillRect(segX - 18, -wid / 2 + 5, 36, wid);
          ctx.fillStyle = '#ffffff';
          ctx.strokeStyle = '#0a0a0a';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.roundRect(segX - 18, -wid / 2, 36, wid, 5);
          ctx.fill();
          ctx.stroke();
        }
        ctx.fillStyle = '#0a0a0a';
        ctx.fillRect(-6, -wid / 2 + 2, 12, wid - 4);
        ctx.fillRect(frontSign > 0 ? 32 : -39, -wid / 2 + 4, 6, wid - 8);
      } else {
        const len = v.eraIndex === 1 ? 64 : 48;
        const wid = 24;
        ctx.fillStyle = 'rgba(0,0,0,0.13)';
        ctx.beginPath();
        ctx.roundRect(-len / 2 + 3, -wid / 2 + 5, len, wid, 6);
        ctx.fill();
        ctx.fillStyle = '#0a0a0a';
        for (const wx of [-len * 0.3, len * 0.3]) {
          ctx.fillRect(wx - 5, -wid / 2 - 2.5, 10, 3);
          ctx.fillRect(wx - 5, wid / 2 - 0.5, 10, 3);
        }
        ctx.fillStyle = '#ffffff';
        ctx.strokeStyle = '#0a0a0a';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(-len / 2, -wid / 2, len, wid, 6);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#0a0a0a';
        ctx.fillRect(frontSign > 0 ? len / 2 - 10 : -len / 2 + 4, -wid / 2 + 4, 6, wid - 8);
        ctx.fillStyle = '#e4e4e7';
        ctx.fillRect(-len / 2 + 13, -wid / 2 + 4, len - 26, 4);
        ctx.fillRect(-len / 2 + 13, wid / 2 - 8, len - 26, 4);
      }

      if (v.state === 'unloading') {
        const flash = Math.sin(this.sim.time * 18) > 0;
        ctx.fillStyle = flash ? '#e11d48' : '#d97706';
        ctx.fillRect(-6, -15, 12, 3);

        if (!v.expressSealed) {
          const pulse = 0.55 + 0.45 * Math.sin(this.sim.time * 9);
          ctx.save();
          ctx.strokeStyle = v.isHeavyConvoy ? `rgba(217, 119, 6, ${0.45 + pulse * 0.4})` : `rgba(225, 29, 72, ${0.45 + pulse * 0.4})`;
          ctx.lineWidth = 1.8;
          ctx.setLineDash([5, 4]);
          ctx.beginPath();
          ctx.roundRect(-48, -22, 96, 44, 10);
          ctx.stroke();
          ctx.setLineDash([]);

          ctx.fillStyle = v.isHeavyConvoy ? '#d97706' : '#e11d48';
          ctx.strokeStyle = '#0a0a0a';
          ctx.lineWidth = 1.3;
          ctx.beginPath();
          ctx.roundRect(-34, -36, 68, 15, 7.5);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#ffffff';
          ctx.font = '800 8px "Plus Jakarta Sans", sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(v.isHeavyConvoy ? 'DOUANE ×2' : 'CACHET ×1,5', 0, -28);
          ctx.restore();
        }
      } else if (v.expressSealed) {
        ctx.save();
        ctx.rotate(-0.14);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
        ctx.strokeStyle = '#e11d48';
        ctx.lineWidth = 1.4;
        ctx.fillRect(-20, -6, 40, 12);
        ctx.strokeRect(-20, -6, 40, 12);
        ctx.fillStyle = '#e11d48';
        ctx.font = '800 7.5px "Plus Jakarta Sans", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('DOUANE', 0, 0.5);
        ctx.restore();
      }

      ctx.restore();
    }
  }

  /**
   * Draw citizens in Pass 1 and Fraudsters / Faux VIPs strictly on top in Pass 2.
   */
  drawEntities(ctx, stats, buffs) {
    const list = this.sim.entities;
    list.sort((a, b) => a.y - b.y);

    const isCharging =
      (this.sim.pointerDown || this.sim.spaceCharging) && !this.sim.isSwiping && this.sim.holdTime > 0.1;
    const chargeProgress = isCharging ? Math.min(1, this.sim.holdTime / stats.seismicChargeTime) : 0;
    const chargeRad = stats.stampRadius * (1 + chargeProgress * 0.9) * stats.seismicRadiusMult;
    const stampPos = this.sim.stampPos;
    const eraIdx = stats.era.index;
    const feverActive = buffs.feverTimer > 0;

    const badActors = [];
    for (const ent of list) {
      if (ent.archetype === 'fraudster' || ent.archetype === 'impostor') {
        badActors.push(ent);
      } else {
        this.drawSingleEntity(ctx, ent, eraIdx, feverActive, isCharging, stampPos, chargeRad);
      }
    }
    for (const bad of badActors) {
      this.drawSingleEntity(ctx, bad, eraIdx, feverActive, isCharging, stampPos, chargeRad);
    }
  }

  drawSingleEntity(ctx, ent, eraIdx, feverActive, isCharging, stampPos, chargeRad) {
    ctx.save();
    const stride = ent.state === 'flying' || ent.state === 'rejected' ? 0 : Math.sin(ent.walkPhase) * 2.4;
    const bob = Math.abs(stride);

    if (ent.state === 'flying' && ent.z > 4) {
      ctx.strokeStyle = 'rgba(225, 29, 72, 0.35)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(ent.x, ent.y - ent.z);
      ctx.lineTo(ent.x - ent.vx * 0.04, ent.y - ent.z - ent.vy * 0.04 + ent.vz * 0.02);
      ctx.stroke();
    }

    ctx.fillStyle = 'rgba(10, 10, 10, 0.14)';
    ctx.beginPath();
    const shadowScale = Math.max(0.45, 1 - ent.z / 260);
    ctx.ellipse(ent.x + 1, ent.y + 3, ent.radius * 0.9 * shadowScale, ent.radius * 0.45 * shadowScale, 0, 0, Math.PI * 2);
    ctx.fill();

    const inPanic =
      isCharging && ent.state === 'waiting' && Math.hypot(ent.x - stampPos.x, ent.y - stampPos.y) <= chargeRad;

    ctx.translate(ent.x, ent.y - ent.z - bob);
    if (ent.tumbleAngle) ctx.rotate(ent.tumbleAngle);

    if (ent.state === 'waiting' && ent.archetype === 'urgent' && ent.urgentTimer > 0) {
      const ratio = ent.urgentTimer / ent.urgentMax;
      ctx.strokeStyle = '#e11d48';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, -6, 13, -Math.PI * 0.5, -Math.PI * 0.5 + Math.PI * 2 * ratio);
      ctx.stroke();
    }

    if (ent.archetype === 'golden') {
      ctx.fillStyle = 'rgba(217, 119, 6, 0.24)';
      ctx.beginPath();
      ctx.arc(0, -6, 15, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#d97706';
      ctx.strokeStyle = '#0a0a0a';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.roundRect(-4.5, -9, 9, 11, 3);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, -13.5, 4.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else if (ent.archetype === 'fraudster') {
      const ringR = 14.5 + Math.sin(this.sim.time * 10) * 1.8;
      ctx.save();
      ctx.strokeStyle = '#d97706';
      ctx.lineWidth = 2;
      ctx.setLineDash([4, 3]);
      ctx.beginPath();
      ctx.arc(0, -6, ringR, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      ctx.fillStyle = 'rgba(217, 119, 6, 0.28)';
      ctx.beginPath();
      ctx.arc(0, -6, 12.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#d97706';
      ctx.strokeStyle = '#0a0a0a';
      ctx.lineWidth = 1.7;
      ctx.beginPath();
      ctx.roundRect(-4.2, -9, 8.4, 10, 2.5);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#0a0a0a';
      ctx.beginPath();
      ctx.arc(0, -12.5, 3.6, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#d97706';
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(0, -22, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.font = '800 9px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('!', 0, -21.5);
    } else if (ent.archetype === 'impostor') {
      const ringR = 15 + Math.sin(this.sim.time * 10) * 1.8;
      ctx.save();
      ctx.strokeStyle = '#e11d48';
      ctx.lineWidth = 2;
      ctx.setLineDash([4, 3]);
      ctx.beginPath();
      ctx.arc(0, -7, ringR, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      ctx.fillStyle = 'rgba(217, 119, 6, 0.24)';
      ctx.beginPath();
      ctx.arc(0, -7, 13, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#18181b';
      ctx.strokeStyle = '#e11d48';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.roundRect(-3.8, -8.5, 7.6, 9.5, 2.5);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, -12, 3.4, 0, Math.PI * 2);
      ctx.fill();

      ctx.save();
      ctx.translate(0, -16);
      ctx.rotate(-0.28);
      ctx.fillStyle = '#d97706';
      ctx.strokeStyle = '#e11d48';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(-4, 0);
      ctx.lineTo(-4.5, -4.5);
      ctx.lineTo(-1.5, -2);
      ctx.lineTo(0, -5.5);
      ctx.lineTo(1.5, -2);
      ctx.lineTo(4.5, -4.5);
      ctx.lineTo(4, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      ctx.fillStyle = '#e11d48';
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(7.5, -21, 5.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.font = '800 8px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('?', 7.5, -20.5);

      if (this.sim.paperJam?.isBoss && ent.state === 'waiting') {
        ctx.fillStyle = '#d97706';
        ctx.strokeStyle = '#0a0a0a';
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.roundRect(-36, 7, 72, 13, 6.5);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#ffffff';
        ctx.font = '800 7.5px "Plus Jakarta Sans", sans-serif';
        ctx.fillText('REJETER -4 PV Ω', 0, 13.8);
      }
    } else if (ent.archetype === 'armored') {
      ctx.fillStyle = '#27272a';
      ctx.strokeStyle = '#0a0a0a';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(-5.5, -10.5, 11, 12, 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, -14, 3.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      for (let p = 0; p < ent.hp; p += 1) {
        ctx.fillStyle = '#e11d48';
        ctx.fillRect(-3 + p * 4, -7, 2.5, 2.5);
      }
    } else if (ent.archetype === 'mega') {
      ctx.fillStyle = '#0a0a0a';
      ctx.fillRect(-6, -15, 12, 16);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(-3.5, -12, 2.5, 2.5);
      ctx.fillRect(1, -12, 2.5, 2.5);
      ctx.fillRect(-3.5, -7, 2.5, 2.5);
      ctx.fillRect(1, -7, 2.5, 2.5);
    } else {
      ctx.strokeStyle = '#0a0a0a';
      ctx.lineWidth = 1.8;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-1.8, 0);
      ctx.lineTo(-1.8 + stride * 0.7, 3.5);
      ctx.moveTo(1.8, 0);
      ctx.lineTo(1.8 - stride * 0.7, 3.5);
      ctx.stroke();

      // Expressive arms: raised up in Seismic panic or brisk swing during Fever
      if (inPanic) {
        ctx.strokeStyle = '#e11d48';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(-3.5, -6);
        ctx.lineTo(-6.5, -14);
        ctx.moveTo(3.5, -6);
        ctx.lineTo(6.5, -14);
        ctx.stroke();
        // Panic sweat drops
        ctx.fillStyle = '#38bdf8';
        ctx.beginPath();
        ctx.arc(-5, -16, 1.3, 0, Math.PI * 2);
        ctx.arc(5, -16, 1.3, 0, Math.PI * 2);
        ctx.fill();
      } else if (feverActive) {
        ctx.strokeStyle = '#0a0a0a';
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.moveTo(-3.4, -7);
        ctx.lineTo(-5.5, -4 + stride * 0.8);
        ctx.moveTo(3.4, -7);
        ctx.lineTo(5.5, -4 - stride * 0.8);
        ctx.stroke();
      }

      ctx.fillStyle = '#0a0a0a';
      ctx.beginPath();
      ctx.roundRect(-3.6, -8.5, 7.2, 9, 2.5);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(0, -12, 3.3, 0, Math.PI * 2);
      ctx.fill();

      // Era-themed citizen wardrobe details
      if (ent.archetype === 'citizen' || ent.archetype === 'urgent') {
        if (eraIdx === 0) {
          ctx.fillStyle = '#78350f';
          ctx.beginPath();
          ctx.ellipse(0.6, -15, 3.8, 1.4, -0.25, 0, Math.PI * 2);
          ctx.fill();
        } else if (eraIdx === 1) {
          ctx.fillStyle = '#334155';
          ctx.fillRect(-3.6, -15.6, 7.2, 1.8);
        } else if (eraIdx === 2) {
          ctx.fillStyle = '#e11d48';
          ctx.fillRect(-0.7, -8, 1.4, 4.5);
        } else if (eraIdx === 3) {
          ctx.fillStyle = '#38bdf8';
          ctx.fillRect(-3.3, -13, 6.6, 1.6);
        } else if (eraIdx >= 4) {
          ctx.fillStyle = '#fbbf24';
          ctx.fillRect(-3.5, -13.2, 7, 1.7);
        }
      }

      if (ent.state === 'waiting') {
        ctx.fillStyle = ent.archetype === 'urgent' ? '#ffe4e6' : eraIdx >= 4 ? '#fef3c7' : '#ffffff';
        ctx.strokeStyle = ent.archetype === 'urgent' ? '#e11d48' : eraIdx >= 3 ? '#1e3a8a' : '#0a0a0a';
        ctx.lineWidth = 1.1;
        ctx.fillRect(2.5, -7.5, 5, 6);
        ctx.strokeRect(2.5, -7.5, 5, 6);
      }

      if (ent.isProtester) {
        ctx.strokeStyle = '#0a0a0a';
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.moveTo(-5, -4);
        ctx.lineTo(-5, -16);
        ctx.stroke();
        ctx.fillStyle = '#e11d48';
        ctx.fillRect(-9, -20, 8, 5);
      }
    }

    if (ent.archetype === 'vip') {
      ctx.fillStyle = '#d97706';
      ctx.strokeStyle = '#0a0a0a';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(-4, -15.5);
      ctx.lineTo(-4.5, -20);
      ctx.lineTo(-1.5, -17.5);
      ctx.lineTo(0, -21);
      ctx.lineTo(1.5, -17.5);
      ctx.lineTo(4.5, -20);
      ctx.lineTo(4, -15.5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    if (ent.batchWeight > 1 && ent.state === 'waiting') {
      ctx.fillStyle = '#0a0a0a';
      ctx.font = '800 8px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText(`×${ent.batchWeight}`, 0, -18);
    }

    if (ent.state === 'flying' || ent.state === 'exiting') {
      ctx.fillStyle = '#e11d48';
      ctx.beginPath();
      ctx.arc(2.5, -6, 3.2, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  drawChainArcs(ctx) {
    for (const arc of this.sim.chainArcs) {
      const alpha = Math.max(0, arc.life / arc.maxLife);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = '#e11d48';
      ctx.lineWidth = 2.2;
      const mx = (arc.x1 + arc.x2) * 0.5 + (Math.random() - 0.5) * 14;
      const my = (arc.y1 + arc.y2) * 0.5 + (Math.random() - 0.5) * 14;
      ctx.beginPath();
      ctx.moveTo(arc.x1, arc.y1);
      ctx.lineTo(mx, my);
      ctx.lineTo(arc.x2, arc.y2);
      ctx.stroke();
      ctx.restore();
    }
  }

  drawPaperJam(ctx) {
    const jam = this.sim.paperJam;
    if (!jam) return;
    ctx.save();
    ctx.translate(jam.x, jam.y);
    const jiggle = jam.hitAnim * 4;
    ctx.translate((Math.random() - 0.5) * jiggle, -jam.hitAnim * 6);

    const layers = jam.isBoss ? 7 : 5;
    for (let layer = 0; layer < layers; layer += 1) {
      const yOff = -layer * 7;
      ctx.save();
      ctx.rotate(((layer % 2 === 0 ? 1 : -1) * 0.05) * (layer + 1));
      ctx.fillStyle = jam.isBoss ? '#fef3c7' : '#ffffff';
      ctx.strokeStyle = jam.isBoss ? '#d97706' : '#0a0a0a';
      ctx.lineWidth = jam.isBoss ? 2.4 : 2;
      const w = jam.isBoss ? 66 : 56;
      const h = jam.isBoss ? 32 : 28;
      ctx.fillRect(-w / 2, yOff - h / 2, w, h);
      ctx.strokeRect(-w / 2, yOff - h / 2, w, h);
      ctx.restore();
    }

    const badgeY = jam.isBoss ? -62 : -48;
    const badgeW = jam.isBoss ? 104 : 72;
    ctx.fillStyle = jam.isBoss ? '#d97706' : '#e11d48';
    ctx.beginPath();
    ctx.roundRect(-badgeW / 2, badgeY, badgeW, 17, 8.5);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = '800 9px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(
      jam.isBoss ? `MÉGA-AUDIT Ω ${Math.ceil(jam.hp)}/${jam.maxHp}` : `CERFA ${Math.ceil(jam.hp)}/${jam.maxHp}`,
      0,
      badgeY + 8.5
    );
    ctx.restore();
  }

  drawShockwaves(ctx) {
    for (const s of this.sim.shockwaves) {
      const alpha = Math.max(0, s.life / s.maxLife);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = s.color;
      ctx.lineWidth = s.lineWidth;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.radius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
  }

  drawAutoArms(ctx, stats) {
    if (stats.autoArmsCount <= 0) return;

    const gantryR = stats.stampRadius + 24;
    const gateHalf = Math.max(92, stats.stampRadius * 1.12);
    const doctrine = this.sm.state.doctrine || 'equilibre';

    ctx.save();
    ctx.strokeStyle = 'rgba(10, 10, 10, 0.25)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, gantryR, 0, Math.PI * 2);
    ctx.stroke();

    for (const sign of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(sign * gateHalf * WALL_TX, sign * gateHalf * WALL_TY - 10);
      ctx.lineTo(sign * gantryR * WALL_TX, sign * gantryR * WALL_TY);
      ctx.stroke();
    }
    ctx.restore();

    if (doctrine === 'brigade') {
      const detector = this.sim.getBrigadeDetectorCenter(stats);
      ctx.save();
      ctx.strokeStyle = 'rgba(217, 119, 6, 0.36)';
      ctx.lineWidth = 1.6;
      ctx.setLineDash([5, 5]);
      ctx.beginPath();
      ctx.arc(detector.x, detector.y, detector.radius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    for (let i = 0; i < stats.autoArmsCount; i += 1) {
      const arm = this.sim.autoArmStates[i];
      const baseX = Math.cos(arm.angle) * gantryR;
      const baseY = Math.sin(arm.angle) * gantryR;

      const restX = baseX * 0.62;
      const restY = baseY * 0.62;
      const curX = restX + (arm.targetX - restX) * arm.slamAnim;
      const curY = restY + (arm.targetY - restY) * arm.slamAnim;
      const headHeight = (1 - arm.slamAnim) * 16;

      ctx.save();
      ctx.strokeStyle = '#0a0a0a';
      ctx.lineWidth = 4;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(baseX, baseY);
      ctx.lineTo((baseX + curX) * 0.5, (baseY + curY) * 0.5 - 24);
      ctx.lineTo(curX, curY - headHeight - 8);
      ctx.stroke();

      ctx.fillStyle = '#0a0a0a';
      ctx.beginPath();
      ctx.arc(baseX, baseY, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(baseX, baseY, 3.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#0a0a0a';
      ctx.beginPath();
      ctx.roundRect(curX - 9, curY - headHeight - 10, 18, 10, 3);
      ctx.fill();
      ctx.fillStyle = doctrine === 'usine' ? USINE_PAD_COLORS[i] : doctrine === 'brigade' && i === 0 ? '#d97706' : '#e11d48';
      ctx.fillRect(curX - 8, curY - headHeight - 2, 16, 3);
      ctx.restore();
    }
  }

  drawMainStamp(ctx, stats, buffs) {
    const { x, y } = this.sim.stampPos;
    const slam = this.sim.stampSlamAnim;
    const isCharging = (this.sim.pointerDown || this.sim.spaceCharging) && !this.sim.isSwiping && this.sim.holdTime > 0.1;
    const ratio = isCharging ? this.sim.holdTime / stats.seismicChargeTime : 0;
    const chargeProgress = Math.min(1, ratio);
    const inSweetSpot = ratio >= 1 && ratio <= 1.45;

    const sizeMult = Math.min(1.65, 1 + this.sm.getRunLevel('taille') * 0.04);
    const mat = stats.era.stampMaterial;

    ctx.save();
    ctx.translate(x, y);

    if (isCharging) {
      const chargeRad = stats.stampRadius * (1 + chargeProgress * 0.9) * stats.seismicRadiusMult;
      ctx.beginPath();
      ctx.arc(0, 0, chargeRad, 0, Math.PI * 2);
      ctx.strokeStyle = inSweetSpot ? '#d97706' : chargeProgress >= 1 ? '#e11d48' : '#0a0a0a';
      ctx.lineWidth = chargeProgress >= 1 ? 4.2 : 2.5;
      ctx.setLineDash(chargeProgress >= 1 ? [] : [8, 6]);
      ctx.stroke();
      ctx.setLineDash([]);

      if (inSweetSpot) {
        ctx.save();
        ctx.strokeStyle = 'rgba(217, 119, 6, 0.38)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 0, chargeRad + 5, 0, Math.PI * 2);
        ctx.stroke();

        const calloutY = -(chargeRad + 18);
        ctx.fillStyle = '#d97706';
        ctx.strokeStyle = '#0a0a0a';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.roundRect(-64, calloutY - 10, 128, 20, 10);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#ffffff';
        ctx.font = '800 9.5px "Plus Jakarta Sans", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('RELÂCHER · PARFAIT ×2', 0, calloutY + 0.5);
        ctx.restore();
      }
    }

    const hoverZ = isCharging ? 34 + chargeProgress * 18 : 24 * (1 - slam);
    const squashX = (1 + slam * 0.16) * sizeMult;
    const squashY = (1 - slam * 0.14) * sizeMult;

    ctx.fillStyle = 'rgba(10, 10, 10, 0.18)';
    ctx.beginPath();
    ctx.ellipse(0, 4, 24 * squashX, 11 * squashY, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.translate(0, -hoverZ);
    ctx.scale(squashX, squashY);

    ctx.fillStyle = buffs.goldenInkTimer > 0 || buffs.supremeDecreeTimer > 0 ? '#d97706' : '#e11d48';
    ctx.strokeStyle = '#0a0a0a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(-22, -6, 44, 10, 3);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = mat === 'imperial' ? '#fef3c7' : mat === 'steel' ? '#e4e4e7' : '#ffffff';
    ctx.beginPath();
    ctx.roundRect(-20, -18, 40, 14, 3);
    ctx.fill();
    ctx.stroke();

    if (mat === 'hydraulic' || mat === 'prism' || mat === 'imperial') {
      ctx.fillStyle = '#0a0a0a';
      ctx.fillRect(-17, -28, 4, 10);
      ctx.fillRect(13, -28, 4, 10);
    }

    ctx.fillStyle = mat === 'imperial' ? '#d97706' : '#0a0a0a';
    ctx.fillRect(-5, -38, 10, 20);
    ctx.beginPath();
    ctx.roundRect(-14, -52, 28, 15, 7);
    ctx.fill();

    if (mat === 'imperial') {
      ctx.fillStyle = '#d97706';
      ctx.strokeStyle = '#0a0a0a';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(-7, -52);
      ctx.lineTo(-8, -59);
      ctx.lineTo(-3, -55);
      ctx.lineTo(0, -61);
      ctx.lineTo(3, -55);
      ctx.lineTo(8, -59);
      ctx.lineTo(7, -52);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    ctx.restore();
  }

  drawParticles(ctx) {
    for (const p of this.sim.particles) {
      const alpha = Math.max(0, p.life / p.maxLife);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      if (p.isPaper) {
        ctx.fillStyle = '#ffffff';
        ctx.strokeStyle = '#0a0a0a';
        ctx.lineWidth = 1;
        ctx.fillRect(-p.size * 0.5, -p.size * 0.7, p.size, p.size * 1.3);
        ctx.strokeRect(-p.size * 0.5, -p.size * 0.7, p.size, p.size * 1.3);
      } else {
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(0, 0, p.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  drawFloatingTexts(ctx) {
    for (const ft of this.sim.floatingTexts) {
      const alpha = Math.min(1, (ft.life / ft.maxLife) * 1.5);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.font = `800 ${Math.round(14 * ft.scale)}px "Plus Jakarta Sans", sans-serif`;
      ctx.textAlign = 'center';
      ctx.lineJoin = 'round';
      ctx.miterLimit = 2;
      ctx.lineWidth = 3.6;
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.94)';
      ctx.strokeText(ft.text, ft.x, ft.y);
      ctx.fillStyle = ft.color;
      ctx.fillText(ft.text, ft.x, ft.y);
      ctx.restore();
    }
  }

  /**
   * Anchor TAMPON xN and VIP/FRAUDE badges cleanly outside outerRing so Era V compass N is completely readable.
   */
  drawWorldComboPill(ctx, stats, buffs) {
    const outerRing = this.sim.getOuterRingRadius(stats);
    const yBase = -(outerRing + 38);
    const badgeY = yBase - 38;
    const badgeX = 96;

    if (this.sim.queuedVipCount > 0) {
      ctx.save();
      ctx.translate(-badgeX, badgeY);
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#0a0a0a';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.roundRect(-27, -11, 54, 22, 11);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#0a0a0a';
      ctx.font = '800 10.5px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`VIP ${this.sim.queuedVipCount}`, 0, 0);
      ctx.restore();
    }

    if (this.sim.queuedFraudCount > 0) {
      ctx.save();
      ctx.translate(badgeX, badgeY);
      ctx.fillStyle = this.sim.queuedFraudInZoneCount > 0 ? '#d97706' : '#52525b';
      ctx.strokeStyle = '#0a0a0a';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.roundRect(-34, -11, 68, 22, 11);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.font = '800 10px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`FRAUDE ${this.sim.queuedFraudCount}`, 0, 0);
      ctx.restore();
    }

    if (buffs.combo <= 0) return;

    const tier = this.sm.getComboTier(buffs.combo);

    ctx.save();
    ctx.translate(0, yBase);

    const label = `TAMPON ×${Math.floor(buffs.combo)}`;
    ctx.font = '800 19px "Plus Jakarta Sans", sans-serif';
    const textWidth = ctx.measureText(label).width;
    const pillW = Math.max(138, textWidth + 30);
    const pillH = 34;

    ctx.fillStyle = buffs.feverTimer > 0 ? '#e11d48' : tier === 'COSMIQUE' ? '#d97706' : '#0a0a0a';
    ctx.beginPath();
    ctx.roundRect(-pillW / 2, -pillH / 2, pillW, pillH, 9);
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, 0, 1);

    const pctBonus = Math.round((stats.comboMult - 1) * 100);
    if (pctBonus > 0) {
      const multText = tier ? `${tier} +${pctBonus}%` : `+${pctBonus} %`;
      ctx.font = '800 10.5px "Plus Jakarta Sans", sans-serif';
      const mw = ctx.measureText(multText).width + 14;
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#0a0a0a';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.roundRect(pillW / 2 + 6, -12, mw, 22, 11);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#0a0a0a';
      ctx.fillText(multText, pillW / 2 + 6 + mw / 2, -1);
    }

    const ratio = Math.max(0, Math.min(1, buffs.comboDecayTimer / stats.comboDecayDuration));
    ctx.fillStyle = '#e4e4e7';
    ctx.fillRect(-pillW * 0.36, pillH / 2 + 6, pillW * 0.72, 3);
    ctx.fillStyle = buffs.feverTimer > 0 ? '#e11d48' : '#0a0a0a';
    ctx.fillRect(-pillW * 0.36, pillH / 2 + 6, pillW * 0.72 * ratio, 3);

    ctx.restore();
  }

  drawFeverSpeedlines(ctx) {
    ctx.save();
    ctx.scale(this.dpr, this.dpr);
    ctx.strokeStyle = 'rgba(225, 29, 72, 0.22)';
    ctx.lineWidth = 2;
    const cx = this.width * 0.5;
    const cy = this.height * 0.5;
    const outer = Math.hypot(cx, cy);
    for (let i = 0; i < 16; i += 1) {
      const ang = (i / 16) * Math.PI * 2 + this.sim.time * 1.4;
      const inner = outer * (0.68 + 0.08 * Math.sin(this.sim.time * 12 + i));
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(ang) * inner, cy + Math.sin(ang) * inner);
      ctx.lineTo(cx + Math.cos(ang) * outer, cy + Math.sin(ang) * outer);
      ctx.stroke();
    }
    ctx.restore();
  }
}
