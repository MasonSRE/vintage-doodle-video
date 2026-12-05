/**
 * doodle_scenes.js — 8 Enriched Open-Source p5.js Physics & Storytelling Scenes
 * Depends on window.DoodleCore (doodle_core.js). 100% deterministic at timestamp `t`, zero external images.
 *
 * Scenes:
 *   1. vessels  — 实验室连通器倒水（工作台 + 摆动压力表 + 水花飞溅 + 刻度烧瓶 + 情绪气泡）
 *   2. balance  — 杠杆天平翻盘（量角器指针 + 冲击波纹 + 金星礼花粒子 + 左盘石块弹性弹跳）
 *   3. gravity  — 引力星系归位（背景星辰 + 球体拖尾弧线 + 扩散引力波 + 椭圆金轨锁定）
 *   4. radar    — 心理雷达扫描（黄铜雷达框 + 实时示波器降噪曲线 + 杂音点扫灭火花 + 靶心锁定框）
 *   5. museum   — 精神博物馆清杂（双顶射灯光束 + 展板金徽 + 扫帚把焦躁线团抛物线扫飞出画）
 *   6. airflow  — 伯努利风洞起飞（多层视差手绘云朵 + 纸飞机 + 真实弯曲机翼流线 + 闪星尾迹）
 *   7. gears    — 机械齿轮系统（5枚精确咬合啮合齿轮 + 卡顿线团弹飞 + 顺滑加速与流向光标）
 *   8. domino   — 多米诺破局连锁（8块递增复古骨牌级联倾倒 + 撞击尘烟 + 金牌破局礼花）
 */
(function (global) {
  "use strict";

  const C = global.DoodleCore;

  // =========================================================================
  // SCENE 1: VESSELS (Enriched Vintage Physics Lab + Gauge + Splash + Bubbles)
  // =========================================================================
  function drawIonicColumn(p, cx, topY, pal, boil) {
    p.push();
    p.fill(pal.cream);
    p.stroke(pal.ink);
    p.strokeWeight(7);
    p.strokeJoin(p.ROUND);
    p.rect(cx - 72, topY + 62, 144, 420, 8);
    C.drawInkLine(p, cx - 32, topY + 84, cx - 32, topY + 460, 5.5, pal.ink, boil, 101);
    C.drawInkLine(p, cx + 0, topY + 84, cx + 0, topY + 460, 5.5, pal.ink, boil, 102);
    C.drawInkLine(p, cx + 32, topY + 84, cx + 32, topY + 460, 5.5, pal.ink, boil, 103);
    p.rect(cx - 122, topY, 244, 68, 22);
    for (const s of [-1, 1]) {
      p.fill(pal.cream);
      p.ellipse(cx + s * 116, topY + 38, 72, 72);
      p.noFill();
      p.strokeWeight(6);
      p.arc(cx + s * 116, topY + 38, 42, 42, 0, p.PI * 1.65);
      p.arc(cx + s * 116, topY + 38, 20, 20, 0.5, p.PI * 1.9);
    }
    p.pop();
  }

  function drawPressureGauge(p, cx, cy, r, fillRatio, pal, boil) {
    p.push();
    p.translate(cx, cy);
    // Brass outer dial
    C.drawInkBlob(p, 0, 0, r, r, { fillColor: pal.gold, shadeColor: "#C69428", inkColor: pal.ink, strokeW: 6.5, boil, seed: 161, wobble: 0.9, points: 22 });
    C.drawInkBlob(p, 0, 0, r * 0.78, r * 0.78, { fillColor: pal.cream, inkColor: pal.ink, strokeW: 4.5, boil, seed: 162, wobble: 0.6, points: 20 });
    // Danger red zone arc on right
    p.noFill();
    p.stroke(pal.coral);
    p.strokeWeight(10);
    p.arc(0, 0, r * 1.24, r * 1.24, -0.5, 0.55);
    // Tick marks
    p.stroke(pal.ink);
    p.strokeWeight(3.5);
    for (let i = 0; i <= 8; i++) {
      const a = -Math.PI * 1.15 + (i / 8) * Math.PI * 1.3;
      p.line(Math.cos(a) * r * 0.54, Math.sin(a) * r * 0.54, Math.cos(a) * r * 0.70, Math.sin(a) * r * 0.70);
    }
    // Animated swinging needle
    const needleAng = -Math.PI * 1.12 + C.clamp(fillRatio, 0, 1) * Math.PI * 1.25;
    p.stroke(pal.coral);
    p.strokeWeight(6);
    p.strokeCap(p.ROUND);
    p.line(0, 0, Math.cos(needleAng) * r * 0.58, Math.sin(needleAng) * r * 0.58);
    p.fill(pal.ink);
    p.noStroke();
    p.ellipse(0, 0, 14, 14);
    p.pop();
  }

  function drawFlask(p, cx, baseY, bw, bh, level, t, idx, pal, boil, hasSplash) {
    const neckW = bw * 0.36;
    const topY = baseY - bh;
    const ctx = p.drawingContext;

    const traceFlask = () => {
      ctx.beginPath();
      ctx.moveTo(cx - neckW * 0.5, topY);
      ctx.lineTo(cx + neckW * 0.5, topY);
      ctx.lineTo(cx + neckW * 0.5, topY + bh * 0.28);
      ctx.bezierCurveTo(cx + bw * 0.64, topY + bh * 0.42, cx + bw * 0.62, baseY, cx + bw * 0.36, baseY);
      ctx.lineTo(cx - bw * 0.36, baseY);
      ctx.bezierCurveTo(cx - bw * 0.62, baseY, cx - bw * 0.64, topY + bh * 0.42, cx - neckW * 0.5, topY + bh * 0.28);
      ctx.closePath();
    };

    ctx.save();
    traceFlask();
    ctx.fillStyle = "rgba(185, 236, 246, 0.78)";
    ctx.fill();
    ctx.clip();

    const waterY = baseY - bh * C.clamp(level, 0.16, 0.84);
    ctx.fillStyle = pal.accent;
    ctx.beginPath();
    ctx.moveTo(cx - bw, baseY + 20);
    for (let x = cx - bw; x <= cx + bw; x += 12) {
      const wy = waterY + Math.sin(x * 0.05 + t * 6.4 + idx * 1.4) * 8.5;
      ctx.lineTo(x, wy);
    }
    ctx.lineTo(cx + bw, baseY + 20);
    ctx.closePath();
    ctx.fill();

    // Bright foam meniscus surface ribbon
    ctx.strokeStyle = "rgba(255, 255, 255, 0.78)";
    ctx.lineWidth = 5;
    ctx.beginPath();
    for (let x = cx - bw; x <= cx + bw; x += 12) {
      const wy = waterY + Math.sin(x * 0.05 + t * 6.4 + idx * 1.4) * 8.5;
      if (x === cx - bw) ctx.moveTo(x, wy);
      else ctx.lineTo(x, wy);
    }
    ctx.stroke();

    // Rising translucent bubbles + tiny spark dots inside liquid
    for (let b = 0; b < 6; b++) {
      const bp = (t * 0.85 + idx * 0.31 + b * 0.19) % 1;
      const bx = cx + Math.sin(b * 3.1 + idx + t * 2.0) * bw * 0.28;
      const by = baseY - 12 - bp * (baseY - waterY - 12);
      const br = 6 + (b % 3) * 4.5;
      ctx.fillStyle = "rgba(255, 255, 255, 0.58)";
      ctx.beginPath();
      ctx.arc(bx, by, br, 0, Math.PI * 2);
      ctx.fill();
    }

    // Splashing droplets bouncing inside Flask 1 right where water hits!
    if (hasSplash) {
      for (let d = 0; d < 5; d++) {
        const dp = (t * 2.8 + d * 0.21) % 1;
        const dx = cx + (d - 2) * 14 * dp;
        const dy = waterY - Math.sin(dp * Math.PI) * (36 + (d % 2) * 18);
        ctx.fillStyle = "#FFFFFF";
        ctx.beginPath();
        ctx.arc(dx, dy, 5 * (1 - dp * 0.4), 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();

    // Crisp outer glass ink stroke + measurement graduation ticks + glass highlight
    ctx.save();
    traceFlask();
    ctx.strokeStyle = pal.ink;
    ctx.lineWidth = 7.5;
    ctx.lineJoin = "round";
    ctx.stroke();
    ctx.restore();

    p.push();
    p.stroke("rgba(21, 17, 16, 0.55)");
    p.strokeWeight(3.5);
    p.strokeCap(p.ROUND);
    for (let g = 1; g <= 4; g++) {
      const gy = baseY - g * 46;
      p.line(cx + bw * 0.24, gy, cx + bw * (g % 2 === 0 ? 0.39 : 0.33), gy);
    }
    // Curved white glass reflection arc
    p.noFill();
    p.stroke("rgba(255, 255, 255, 0.72)");
    p.strokeWeight(5);
    p.arc(cx - bw * 0.14, baseY - bh * 0.32, bw * 0.52, bh * 0.44, p.PI + 0.3, p.PI + 1.15);
    p.pop();

    C.drawInkRoundedRect(p, cx - neckW * 0.66, topY - 14, neckW * 1.32, 22, 10, {
      fillColor: pal.accentLight, inkColor: pal.ink, strokeW: 6.5, shadow: false, boil, seed: 140 + idx,
    });
  }

  function drawSceneVessels(p, w, h, t, dur, cfg, pal) {
    const boil = Math.floor(t * 6);
    const prog = C.clamp(t / Math.max(0.5, dur), 0, 1);
    const zoomP = C.easeOutCubic(C.clamp(prog / 0.55, 0, 1));
    const camZoom = 1.24 - 0.24 * zoomP;
    const camX = w * 0.5 + (1 - zoomP) * -85;
    const camY = h * 0.48 + (1 - zoomP) * -55;

    p.push();
    p.translate(w * 0.5, h * 0.5);
    p.scale(camZoom);
    p.translate(-camX, -camY);

    // Vintage wooden lab workbench table spanning across flasks
    C.drawInkRoundedRect(p, 620, 784, 1140, 46, 12, {
      fillColor: "#8C593B", inkColor: pal.ink, strokeW: 7, shadow: true, boil, seed: 188,
    });
    // Lab legs
    p.push();
    p.fill("#6F4329");
    p.stroke(pal.ink);
    p.strokeWeight(7);
    p.rect(680, 830, 36, 260);
    p.rect(1640, 830, 36, 260);
    p.pop();

    // Background brass pressure gauge swinging up as vessels fill!
    drawPressureGauge(p, 950, 240, 78, 0.25 + 0.65 * C.easeOutCubic(prog) + Math.sin(t * 7) * 0.04, pal, boil);

    // Curved scientific dashed arrow connecting gauge to flasks
    p.push();
    p.noFill();
    p.stroke("rgba(246, 234, 196, 0.55)");
    p.strokeWeight(4);
    p.drawingContext.setLineDash([10, 10]);
    p.bezier(950, 326, 960, 376, 1015, 392, 1036, 424);
    p.drawingContext.setLineDash([]);
    p.pop();

    // Classical Ionic pillar on left
    const px = 408;
    const py = 505;
    drawIonicColumn(p, px, py, pal, boil);

    // Horizontal communicating glass pipe linking all 4 flasks
    p.push();
    p.fill("#1CA6C9");
    p.stroke(pal.ink);
    p.strokeWeight(7);
    p.rect(750, 742, 840, 26, 10);
    p.noStroke();
    p.fill("rgba(255,255,255,0.45)");
    p.rect(760, 748, 820, 6, 3);
    p.pop();

    // Character pouring turquoise water DEAD-CENTER into Flask 1!
    C.drawCharacter(p, {
      character: cfg.character || "boing",
      x: px - 6,
      y: py - 144,
      scale: 1.12,
      t,
      mood: cfg.mood || "pour",
      lookX: 0.72,
      lookY: 0.25,
      talkAmp: cfg.talkAmp || 0.5,
      prop: "teapot",
      pal,
    });

    // Rising water levels across all 4 communicating flasks!
    const rise = 0.24 * C.easeOutCubic(prog);
    const flasks = [
      { cx: 762, w: 132, level: 0.36 + rise + 0.08 * Math.sin(t * 3.0) },
      { cx: 1036, w: 224, level: 0.42 + rise + 0.08 * Math.sin(t * 3.0 + 1.1) },
      { cx: 1324, w: 174, level: 0.39 + rise + 0.09 * Math.sin(t * 3.0 + 2.2) },
      { cx: 1584, w: 194, level: 0.45 + rise + 0.07 * Math.sin(t * 3.0 + 3.0) },
    ];
    for (let i = 0; i < flasks.length; i++) {
      drawFlask(p, flasks[i].cx, 784, flasks[i].w, 330, flasks[i].level, t, i, pal, boil, i === 0);
    }

    // Floating micro-bubbles popping out above flasks
    for (let k = 0; k < 4; k++) {
      const bp = (t * 0.9 + k * 0.27) % 1;
      const fx = flasks[k].cx + Math.sin(t * 4 + k * 2) * 18;
      const fy = 430 - bp * 76;
      const alpha = Math.sin(bp * Math.PI);
      p.push();
      p.fill(`rgba(130, 212, 227, ${(alpha * 0.78).toFixed(2)})`);
      p.stroke(`rgba(21, 17, 16, ${(alpha * 0.85).toFixed(2)})`);
      p.strokeWeight(4);
      p.ellipse(fx, fy, 16 + (k % 2) * 8, 16 + (k % 2) * 8);
      p.pop();
    }

    p.pop();
  }

  // =========================================================================
  // SCENE 2: BALANCE (Protractor Needle + Star Confetti Burst + Boulder Bounce!)
  // =========================================================================
  function drawPan(p, x, y, pal, boil, seed) {
    C.drawInkLine(p, x, y, x - 74, y + 126, 5, pal.ink, boil, seed);
    C.drawInkLine(p, x, y, x + 74, y + 126, 5, pal.ink, boil, seed + 1);
    p.push();
    p.fill(pal.cream);
    p.stroke(pal.ink);
    p.strokeWeight(7);
    p.arc(x, y + 126, 178, 56, 0, p.PI, p.CHORD);
    p.pop();
  }

  function drawSceneBalance(p, w, h, t, dur, cfg, pal) {
    const boil = Math.floor(t * 6);
    const prog = C.clamp(t / Math.max(0.5, dur), 0, 1);
    const impactP = C.clamp((prog - 0.42) / 0.32, 0, 1);
    const flip = C.easeOutBack(impactP);
    const beamAng = -0.26 + 0.34 * flip + Math.sin(t * 4.5) * 0.02;

    const fx = w * 0.56;
    const fy = h * 0.70;

    // Subtle wooden drafting desk floor line
    p.push();
    p.stroke("rgba(21, 17, 16, 0.25)");
    p.strokeWeight(4);
    p.drawingContext.setLineDash([16, 12]);
    p.line(100, fy + 64, w - 100, fy + 64);
    p.drawingContext.setLineDash([]);
    p.pop();

    // Vintage brass protractor arc + moving angle needle behind fulcrum!
    p.push();
    p.translate(fx, fy - 160);
    p.noFill();
    p.stroke("rgba(21, 17, 16, 0.35)");
    p.strokeWeight(4.5);
    p.arc(0, 0, 260, 260, p.PI + 0.4, p.TWO_PI - 0.4);
    for (let i = -4; i <= 4; i++) {
      const a = -p.HALF_PI + i * 0.24;
      p.line(Math.cos(a) * 116, Math.sin(a) * 116, Math.cos(a) * 134, Math.sin(a) * 134);
    }
    // Live moving indicator needle
    const nAng = -p.HALF_PI + beamAng * 2.2;
    p.stroke(pal.coral);
    p.strokeWeight(6);
    p.strokeCap(p.ROUND);
    p.line(0, 0, Math.cos(nAng) * 118, Math.sin(nAng) * 118);
    p.pop();

    // Fulcrum triangular stone pedestal with shading
    p.push();
    p.fill(pal.cream);
    p.stroke(pal.ink);
    p.strokeWeight(8);
    p.strokeJoin(p.ROUND);
    p.triangle(fx, fy - 170, fx - 94, fy + 62, fx + 94, fy + 62);
    p.fill(pal.creamShade);
    p.noStroke();
    p.triangle(fx, fy - 158, fx + 12, fy + 58, fx + 86, fy + 58);
    p.noFill();
    p.stroke(pal.ink);
    p.strokeWeight(8);
    p.triangle(fx, fy - 170, fx - 94, fy + 62, fx + 94, fy + 62);
    p.pop();

    // Tilting golden beam
    const halfLen = 355;
    const lx = fx - Math.cos(beamAng) * halfLen;
    const ly = fy - 160 - Math.sin(beamAng) * halfLen;
    const rx = fx + Math.cos(beamAng) * halfLen;
    const ry = fy - 160 + Math.sin(beamAng) * halfLen;

    C.drawInkLine(p, lx, ly, rx, ry, 20, pal.ink, boil, 501);
    C.drawInkLine(p, lx, ly, rx, ry, 9, pal.gold, boil, 502);

    // Left pan (dark heavy boulders bounce up on impact!)
    drawPan(p, lx, ly, pal, boil, 511);
    const bounceLift = impactP > 0 && impactP < 0.65 ? Math.sin((impactP / 0.65) * Math.PI) * 44 : 0;
    C.drawInkBlob(p, lx - 36, ly + 100 - bounceLift * 0.7, 42, 34, { fillColor: "#4A4644", inkColor: pal.ink, strokeW: 6, boil, seed: 515, points: 14 });
    C.drawInkBlob(p, lx + 34, ly + 104 - bounceLift * 0.5, 38, 30, { fillColor: "#6B5F59", inkColor: pal.ink, strokeW: 6, boil, seed: 516, points: 14 });
    C.drawInkBlob(p, lx, ly + 66 - bounceLift * 1.15, 36, 30, { fillColor: pal.coral, inkColor: pal.ink, strokeW: 6, boil, seed: 517, points: 14 });
    if (impactP < 0.25) {
      C.drawWorryKnot(p, lx, ly - 10, 30, t * 4, pal.ink, pal.coral);
    }

    // Right pan (glowing golden core weight drops + shockwave + 10 flying star confetti!)
    drawPan(p, rx, ry, pal, boil, 512);
    if (prog > 0.34) {
      const dropP = C.clamp((prog - 0.34) / 0.11, 0, 1);
      const dropY = (1 - dropP * dropP) * -290;
      const wy = ry + 82 + dropY;
      // Expanding golden impact shockwave rings + confetti stars right when weight lands!
      if (prog > 0.44) {
        const bp = C.clamp((prog - 0.44) / 0.42, 0, 1);
        const ringAlpha = Math.max(0, 1 - bp);
        p.push();
        p.noFill();
        p.stroke(`rgba(255, 240, 124, ${ringAlpha.toFixed(2)})`);
        p.strokeWeight(7 * ringAlpha + 1);
        p.ellipse(rx, ry + 82, 110 + bp * 260, 110 + bp * 260);
        p.pop();

        for (let k = 0; k < 8; k++) {
          const a = -Math.PI * 0.95 + (k / 7) * Math.PI * 0.9;
          const dist = 70 + bp * (180 + (k % 3) * 45);
          const sx = rx + Math.cos(a) * dist;
          const sy = ry + 70 + Math.sin(a) * dist + bp * bp * 95;
          if (ringAlpha > 0.08) {
            C.drawComicSpark(p, sx, sy, 16 * ringAlpha + 4, k % 2 === 0 ? "#FFF07C" : "#FFFFFF", pal.ink);
          }
        }
      }
      C.drawInkBlob(p, rx, wy, 56, 56, {
        fillColor: pal.gold, shadeColor: "#D19D2B", inkColor: pal.ink, strokeW: 7, boil, seed: 519, points: 20,
      });
      C.drawComicSpark(p, rx, wy, 24, "#FFFFFF", pal.ink);
    }

    C.drawInkBlob(p, fx, fy - 160, 24, 24, { fillColor: pal.coral, inkColor: pal.ink, strokeW: 6, boil, seed: 503, points: 14 });

    // Protagonist reacting on left (sweat -> joy flip!)
    C.drawCharacter(p, {
      character: cfg.character || "mochi",
      x: 290,
      y: h * 0.65,
      scale: 1.04,
      t,
      mood: flip > 0.5 ? "joy" : "sweat",
      lookX: 0.8,
      lookY: -0.1,
      talkAmp: cfg.talkAmp || 0.5,
      pal,
    });
  }

  // =========================================================================
  // SCENE 3: GRAVITY (Constellations + Motion Trails + Gravity Waves + Orbits)
  // =========================================================================
  function drawSceneGravity(p, w, h, t, dur, cfg, pal) {
    const boil = Math.floor(t * 6);
    const prog = C.clamp(t / Math.max(0.5, dur), 0, 1);
    const order = cfg.mode === "orbit" ? C.easeOutCubic(C.clamp((prog - 0.24) / 0.34, 0, 1)) : 0;
    const centerY = h * 0.54;
    const rings = [278, 395, 515];
    const yRatio = 0.66;

    // Twinkling vintage background constellation stars
    const rngBg = C.mulberry32(991);
    p.push();
    for (let s = 0; s < 24; s++) {
      const sx = rngBg() * w;
      const sy = 150 + rngBg() * (h - 270);
      const tw = 0.3 + 0.7 * Math.abs(Math.sin(t * 3.5 + s * 1.7));
      p.fill(`rgba(255, 244, 195, ${(tw * 0.55).toFixed(2)})`);
      p.noStroke();
      const sr = 3 + (s % 3) * 2.2;
      p.ellipse(sx, sy, sr, sr);
    }
    p.pop();

    // Expanding concentric golden gravity wave pulses as protagonist takes control!
    if (order > 0.08) {
      for (let wp = 0; wp < 2; wp++) {
        const wave = (t * 0.85 + wp * 0.5) % 1;
        const wa = (1 - wave) * 0.45 * order;
        p.push();
        p.noFill();
        p.stroke(`rgba(240, 195, 75, ${wa.toFixed(2)})`);
        p.strokeWeight(5);
        p.ellipse(w * 0.5, centerY, (180 + wave * 920), (180 + wave * 920) * yRatio);
        p.pop();
      }
    }

    // Concentric golden dashed elliptical orbit tracks
    if (order > 0.05) {
      p.push();
      const ctx = p.drawingContext;
      ctx.save();
      ctx.strokeStyle = `rgba(236, 195, 74, ${(0.82 * order).toFixed(2)})`;
      ctx.lineWidth = 4.2;
      ctx.setLineDash([16, 14]);
      for (const r of rings) {
        const sc = 0.78 + 0.22 * order;
        ctx.beginPath();
        ctx.ellipse(w * 0.5, centerY, r * sc, r * yRatio * sc, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.setLineDash([]);
      ctx.restore();
      p.pop();
    }

    // Helper for sphere position at any time tt (used for smooth motion-trail arcs!)
    function orbPos(i, tt) {
      const ringIdx = i % 3;
      const slotInRing = Math.floor(i / 3);
      const baseAngle = (slotInRing / 6) * Math.PI * 2 + ringIdx * 0.45;
      const ring = rings[ringIdx];
      const spd = (ringIdx % 2 === 0 ? 1 : -1) * (0.58 + (i % 4) * 0.12);

      const cxChaos = w * 0.5 + Math.cos(baseAngle + tt * spd * 1.45) * (240 + (i % 4) * 140) + Math.sin(tt * 2.6 + i) * 58;
      const cyChaos = C.clamp(centerY + Math.sin(baseAngle * 1.3 + tt * spd * 1.65) * (150 + (i % 3) * 85), 210, 880);

      const angOrd = baseAngle + tt * spd * 1.05;
      const cxOrd = w * 0.5 + Math.cos(angOrd) * ring;
      const cyOrd = centerY + Math.sin(angOrd) * (ring * yRatio);

      return [cxChaos + (cxOrd - cxChaos) * order, cyChaos + (cyOrd - cyChaos) * order];
    }

    // Draw motion trails + 18 hand-inked crimson & gold spheres
    for (let i = 0; i < 18; i++) {
      const rad = 25 + (i % 3) * 7;
      // Soft comic motion trail ribbon behind each sphere!
      p.push();
      p.noFill();
      p.stroke(i % 4 === 0 ? "rgba(240, 195, 75, 0.42)" : "rgba(220, 82, 68, 0.36)");
      p.strokeWeight(rad * 0.55);
      p.strokeCap(p.ROUND);
      p.beginShape();
      for (let tr = 4; tr >= 0; tr--) {
        const [tx, ty] = orbPos(i, t - tr * 0.055);
        p.vertex(tx, ty);
      }
      p.endShape();
      p.pop();

      const [bx, by] = orbPos(i, t);
      C.drawInkBlob(p, bx, by, rad, rad * 0.96, {
        fillColor: i % 4 === 0 ? pal.gold : pal.coral,
        shadeColor: i % 4 === 0 ? "#C99A2E" : "#9E2E2B",
        inkColor: pal.ink,
        strokeW: 6,
        boil,
        seed: 200 + i,
        wobble: 1.3,
        points: 18,
      });
    }

    C.drawCharacter(p, {
      character: cfg.character || "boing",
      x: w * 0.5,
      y: centerY + 6,
      scale: 1.15,
      t,
      mood: order > 0.5 ? "aha" : (cfg.mood || "sweat"),
      lookX: Math.sin(t * 3.1) * 0.65,
      lookY: Math.cos(t * 2.5) * 0.35,
      talkAmp: cfg.talkAmp || 0.5,
      prop: order > 0.5 ? "lightbulb" : null,
      pal,
    });
  }

  // =========================================================================
  // SCENE 4: RADAR (Brass Scope + Live Oscilloscope Denoise + Vaporize Blips!)
  // =========================================================================
  function drawSceneRadar(p, w, h, t, dur, cfg, pal) {
    const boil = Math.floor(t * 6);
    const prog = C.clamp(t / Math.max(0.5, dur), 0, 1);
    const rcx = w * 0.55;
    const rcy = h * 0.48;

    // Outer brass vintage radar bezel housing + rivets
    C.drawInkBlob(p, rcx, rcy, 354, 354, {
      fillColor: "#C9A143", shadeColor: "#9A7426", inkColor: pal.ink, strokeW: 8.5, boil, seed: 300, wobble: 1.2, points: 32,
    });
    C.drawInkBlob(p, rcx, rcy, 326, 326, {
      fillColor: "#1B4644", shadeColor: "#123130", inkColor: pal.ink, strokeW: 7.5, boil, seed: 301, wobble: 1.1, points: 32,
    });

    // Concentric rings, degree ticks & crosshairs
    p.push();
    p.noFill();
    p.stroke("rgba(130, 212, 227, 0.45)");
    p.strokeWeight(3.5);
    for (const rr of [95, 185, 275]) p.ellipse(rcx, rcy, rr * 2, rr * 2);
    p.line(rcx - 306, rcy, rcx + 306, rcy);
    p.line(rcx, rcy - 306, rcx, rcy + 306);

    // Snappy sweeping golden radar beam
    const beamAng = (t * 4.4) % (Math.PI * 2);
    const ctx = p.drawingContext;
    ctx.save();
    ctx.translate(rcx, rcy);
    ctx.rotate(beamAng);
    const grad = ctx.createLinearGradient(0, 0, 306, -90);
    grad.addColorStop(0, "rgba(240, 195, 75, 0.56)");
    grad.addColorStop(1, "rgba(240, 195, 75, 0.0)");
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, 308, -0.68, 0);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = pal.gold;
    ctx.lineWidth = 6.5;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(308, 0);
    ctx.stroke();
    ctx.restore();
    p.pop();

    // Clutter blips get swept & vaporized into fading comic × sparks!
    const blips = [
      [-180, -110, 0.25], [160, -140, 0.42], [-140, 165, 0.56], [205, 110, 0.70], [85, -210, 0.82],
    ];
    for (let i = 0; i < blips.length; i++) {
      const [bx, by, clearAt] = blips[i];
      if (prog < clearAt) {
        const pulse = 20 + Math.sin(t * 8 + i) * 5;
        p.push();
        p.fill(pal.coral);
        p.stroke(pal.ink);
        p.strokeWeight(4.5);
        p.ellipse(rcx + bx, rcy + by, pulse, pulse);
        p.pop();
      } else if (prog < clearAt + 0.16) {
        // Vaporize burst × sparks!
        const vp = (prog - clearAt) / 0.16;
        const a = 1 - vp;
        p.push();
        p.stroke(`rgba(255, 240, 124, ${a.toFixed(2)})`);
        p.strokeWeight(5);
        p.strokeCap(p.ROUND);
        const s = 12 + vp * 20;
        p.line(rcx + bx - s, rcy + by - s, rcx + bx + s, rcy + by + s);
        p.line(rcx + bx + s, rcy + by - s, rcx + bx - s, rcy + by + s);
        p.pop();
      }
    }

    // Dynamic target-lock corner brackets tightening onto center golden anchor star!
    const lockR = 96 - 38 * C.easeOutBack(C.clamp((prog - 0.15) / 0.45, 0, 1));
    p.push();
    p.noFill();
    p.stroke("#FFF07C");
    p.strokeWeight(6);
    p.strokeCap(p.ROUND);
    for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
      const cx0 = rcx + sx * lockR;
      const cy0 = rcy + sy * lockR;
      p.line(cx0, cy0, cx0 - sx * 22, cy0);
      p.line(cx0, cy0, cx0, cy0 - sy * 22);
    }
    p.pop();

    // Central pulsing sonar ring + golden core star
    const pingP = (t * 1.4) % 1;
    p.push();
    p.noFill();
    p.stroke(`rgba(255, 240, 124, ${((1 - pingP) * 0.7).toFixed(2)})`);
    p.strokeWeight(4.5);
    p.ellipse(rcx, rcy, 50 + pingP * 170, 50 + pingP * 170);
    p.pop();
    C.drawComicSpark(p, rcx, rcy, 40 + Math.sin(t * 8) * 6, pal.gold, pal.ink);

    // Live vintage side Oscilloscope panel showing noisy clutter -> smooth pure signal!
    const ox = 1525;
    const oy = 320;
    const ow = 320;
    const oh = 220;
    C.drawInkRoundedRect(p, ox, oy, ow, oh, 20, { fillColor: "#263B3D", inkColor: pal.ink, strokeW: 7, shadow: true, boil, seed: 344 });
    p.push();
    p.stroke("rgba(130, 212, 227, 0.22)");
    p.strokeWeight(2);
    p.line(ox + 18, oy + oh * 0.5, ox + ow - 18, oy + oh * 0.5);
    // Live noise-to-signal wave!
    const noiseAmt = C.clamp(1.0 - prog * 1.25, 0, 1);
    p.noFill();
    p.stroke(noiseAmt > 0.3 ? "#FF8A7A" : "#82E8C0");
    p.strokeWeight(5.5);
    p.beginShape();
    for (let i = 0; i <= 40; i++) {
      const u = i / 40;
      const wx = ox + 22 + u * (ow - 44);
      const jitter = (Math.sin(i * 4.7 + t * 22) * 34 + Math.cos(i * 9.3 - t * 18) * 20) * noiseAmt;
      const clean = Math.sin(u * Math.PI * 4 - t * 6.5) * 34 * (1 - noiseAmt * 0.6);
      p.vertex(wx, oy + oh * 0.5 + jitter + clean);
    }
    p.endShape();
    // 2 rotary knobs below oscilloscope
    for (const kx of [ox + 85, ox + ow - 85]) {
      C.drawInkBlob(p, kx, oy + oh + 36, 22, 22, { fillColor: pal.gold, inkColor: pal.ink, strokeW: 5, boil, seed: kx, points: 14 });
    }
    p.pop();

    // Protagonist (default Professor owl!) inspecting radar with brass magnifier
    C.drawCharacter(p, {
      character: cfg.character || "professor",
      x: 385,
      y: h * 0.58,
      scale: 1.14,
      t,
      mood: cfg.mood || "focus",
      lookX: 0.85,
      lookY: -0.15,
      talkAmp: cfg.talkAmp || 0.5,
      prop: "magnifying",
      pal,
    });
  }

  // =========================================================================
  // SCENE 5: MUSEUM (Gallery Spotlights + Parabolic Flying Swept Worry-Knots!)
  // =========================================================================
  function drawSceneMuseum(p, w, h, t, dur, cfg, pal) {
    const boil = Math.floor(t * 6);
    const prog = C.clamp(t / Math.max(0.5, dur), 0, 1);

    // Warm overhead gallery spotlight cones!
    p.push();
    p.noStroke();
    p.fill("rgba(255, 244, 196, 0.11)");
    p.triangle(460, -20, 190, 740, 730, 740);
    p.triangle(1170, -20, 720, 740, 1620, 740);
    p.pop();

    // Tiled museum gallery floor
    p.push();
    const floorY = 740;
    const tileW = 128;
    for (let tx = 0; tx < w + tileW; tx += tileW) {
      const idx = Math.floor(tx / tileW);
      p.fill(idx % 2 === 0 ? "#8B8F6C" : "#A28D6C");
      p.stroke(pal.ink);
      p.strokeWeight(6);
      p.rect(tx - 20, floorY, tileW, h - floorY + 20);
    }
    p.pop();

    // Left golden medallion badge
    const mx = 460;
    const my = 360;
    C.drawInkBlob(p, mx, my, 185, 185, { fillColor: pal.gold, shadeColor: "#CA992B", inkColor: pal.ink, strokeW: 8.5, boil, seed: 601, points: 26 });
    C.drawInkBlob(p, mx, my, 134, 134, { fillColor: "#F5D26A", inkColor: pal.ink, strokeW: 5.5, boil, seed: 602, points: 22 });
    C.drawComicSpark(p, mx, my, 62 + Math.sin(t * 5) * 6, pal.cream, pal.ink);

    // Right nailed stone/parchment plaque
    C.drawInkRoundedRect(p, 760, 150, 820, 440, 24, {
      fillColor: pal.cream, inkColor: pal.ink, strokeW: 8.5, shadow: true, boil, seed: 610,
    });
    for (const [nx, ny] of [[795, 185], [1545, 185], [795, 555], [1545, 555]]) {
      C.drawInkBlob(p, nx, ny, 12, 12, { fillColor: "#5E5A54", inkColor: pal.ink, strokeW: 4.5, boil, seed: nx, points: 10 });
    }

    // Velvet museum stanchions
    for (const sx of [200, 620, 1680]) {
      C.drawInkLine(p, sx, 595, sx, 765, 14, pal.ink, boil, sx);
      C.drawInkLine(p, sx, 595, sx, 765, 6, pal.gold, boil, sx + 1);
      C.drawInkBlob(p, sx, 588, 18, 18, { fillColor: pal.gold, inkColor: pal.ink, strokeW: 5, boil, seed: sx + 2, points: 12 });
    }
    p.push();
    p.noFill();
    p.stroke(pal.ink);
    p.strokeWeight(14);
    p.bezier(200, 610, 340, 685, 480, 685, 620, 610);
    p.stroke("#782230");
    p.strokeWeight(7);
    p.bezier(200, 610, 340, 685, 480, 685, 620, 610);
    p.pop();

    // Animated tangled comic worry-knots getting SWEPT FLYING right off the floor!
    const sweeperX = 1040 + C.easeInOutCubic(prog) * 210 + Math.sin(t * 7.5) * 26;
    for (let k = 0; k < 5; k++) {
      const launchAt = 0.14 + k * 0.14;
      const kp = C.clamp((prog - launchAt) / 0.36, 0, 1);
      const kx = 1280 + k * 34 + kp * (640 + k * 55);
      const ky = 820 - Math.sin(kp * Math.PI) * (220 + (k % 2) * 80) + kp * 40;
      if (kx < w + 80) {
        C.drawWorryKnot(p, kx, ky, 26 + (k % 2) * 8, t * 7 + k * 1.3, pal.ink, k % 2 === 0 ? pal.coral : "#4A4644");
      }
    }

    // Sparkling clean floor stars appearing behind sweeper!
    for (let s = 0; s < 3; s++) {
      if (prog > 0.25 + s * 0.2) {
        const sp = 12 + Math.sin(t * 8 + s * 2) * 4;
        C.drawComicSpark(p, 820 + s * 115, 815 + (s % 2) * 24, sp, "#FFF07C", pal.ink);
      }
    }

    C.drawCharacter(p, {
      character: cfg.character || "spark",
      x: sweeperX,
      y: 724,
      scale: 0.98,
      t,
      mood: cfg.mood || "sweep",
      lookX: 0.45,
      lookY: 0.15,
      talkAmp: cfg.talkAmp || 0.5,
      prop: "broom",
      pal,
    });
  }

  // =========================================================================
  // SCENE 6: AIRFLOW (Parallax Clouds + Paper Planes + Curved Bernoulli Streamlines!)
  // =========================================================================
  function drawCloud(p, x, y, sc, pal) {
    p.push();
    p.translate(x, y);
    p.scale(sc);
    p.fill("rgba(255, 250, 232, 0.72)");
    p.stroke(pal.ink);
    p.strokeWeight(5);
    p.beginShape();
    p.vertex(-66, 18);
    p.bezierVertex(-80, -8, -48, -28, -26, -18);
    p.bezierVertex(-14, -44, 28, -42, 34, -14);
    p.bezierVertex(62, -20, 80, 4, 62, 18);
    p.endShape(p.CLOSE);
    p.pop();
  }

  function drawPaperPlane(p, x, y, sc, pal) {
    p.push();
    p.translate(x, y);
    p.scale(sc);
    p.rotate(-0.08);
    p.fill(pal.cream);
    p.stroke(pal.ink);
    p.strokeWeight(5);
    p.strokeJoin(p.ROUND);
    p.triangle(-42, -16, 48, 0, -32, 20);
    p.fill(pal.creamShade);
    p.triangle(-42, -16, 48, 0, -14, 4);
    p.pop();
  }

  function drawSceneAirflow(p, w, h, t, dur, cfg, pal) {
    const boil = Math.floor(t * 6);
    const wingY = h * 0.59 + Math.sin(t * 4.8) * 14;

    // 1. Parallax scrolling storybook clouds (scroll right -> left for forward flying sensation!)
    for (let c = 0; c < 4; c++) {
      const cx = w + 160 - (((c * 560 + t * (130 + (c % 2) * 55)) % (w + 340)));
      const cy = [240, 340, 770, 860][c];
      drawCloud(p, cx, cy, 0.85 + (c % 2) * 0.25, pal);
    }

    // 2. Curved p5.js Bernoulli aerodynamic streamline ribbons bending OVER the airfoil!
    p.push();
    p.noFill();
    p.drawingContext.setLineDash([28, 18]);
    p.drawingContext.lineDashOffset = -t * 360;
    const streamDefs = [
      { baseY: 310, bump: -110, col: "rgba(255, 250, 232, 0.65)", sw: 6 },
      { baseY: 430, bump: -135, col: "rgba(220, 82, 68, 0.55)", sw: 7 },
      { baseY: 715, bump: 28, col: "rgba(33, 158, 189, 0.55)", sw: 6 },
    ];
    for (const sd of streamDefs) {
      p.stroke(sd.col);
      p.strokeWeight(sd.sw);
      p.beginShape();
      for (let x = -40; x <= w + 40; x += 36) {
        const distC = (x - w * 0.52) / 360;
        const gaussian = Math.exp(-distC * distC * 1.4);
        const sy = sd.baseY + sd.bump * gaussian + Math.sin(x * 0.012 - t * 6) * 5;
        p.vertex(x, sy);
      }
      p.endShape();
    }
    p.drawingContext.setLineDash([]);
    p.pop();

    // 3. Zipping hand-inked comic airflow arrows + tiny escort paper airplanes!
    const lanes = [
      { y: 248, spd: 520, color: pal.accentLight, count: 3, len: 175 },
      { y: 425, spd: 680, color: pal.coral, count: 3, len: 205 },
      { y: 745, spd: 400, color: pal.coral, count: 3, len: 240 },
      { y: 855, spd: 510, color: pal.accentLight, count: 3, len: 185 },
    ];
    for (let li = 0; li < lanes.length; li++) {
      const lane = lanes[li];
      const spacing = (w + 360) / lane.count;
      for (let k = 0; k < lane.count; k++) {
        const ax = ((k * spacing + t * lane.spd) % (w + 360)) - 220;
        C.drawComicArrow(p, ax, lane.y, lane.len, 28, lane.color, pal.ink, boil, 400 + li * 10 + k);
      }
    }

    // Two playful paper airplanes zipping across background
    drawPaperPlane(p, ((t * 420 + 200) % (w + 260)) - 120, 315 + Math.sin(t * 4) * 18, 0.9, pal);
    drawPaperPlane(p, ((t * 360 + 1150) % (w + 260)) - 120, 680 + Math.cos(t * 3.5) * 16, 0.78, pal);

    // 4. Striped green Bernoulli airfoil wing
    p.push();
    p.translate(w * 0.52, wingY);
    p.rotate(-0.05 + Math.sin(t * 4.8) * 0.025);
    const ctx = p.drawingContext;
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(-300, 20);
    ctx.bezierCurveTo(-245, -106, 85, -100, 320, 14);
    ctx.bezierCurveTo(115, 68, -225, 72, -300, 20);
    ctx.closePath();
    ctx.fillStyle = pal.olive;
    ctx.fill();
    ctx.clip();
    ctx.strokeStyle = "#183B1F";
    ctx.lineWidth = 10;
    for (let sx = -360; sx < 380; sx += 34) {
      ctx.beginPath();
      ctx.moveTo(sx, -120);
      ctx.lineTo(sx - 90, 120);
      ctx.stroke();
    }
    ctx.restore();
    ctx.strokeStyle = pal.ink;
    ctx.lineWidth = 9;
    ctx.lineJoin = "round";
    ctx.beginPath();
    ctx.moveTo(-300, 20);
    ctx.bezierCurveTo(-245, -106, 85, -100, 320, 14);
    ctx.bezierCurveTo(115, 68, -225, 72, -300, 20);
    ctx.closePath();
    ctx.stroke();
    p.pop();

    // Sparkling star wake trailing off left of wing
    for (let s = 0; s < 4; s++) {
      const sp = (t * 2.2 + s * 0.25) % 1;
      C.drawComicSpark(p, w * 0.52 - 310 - sp * 190, wingY + 12 + Math.sin(sp * 8 + s) * 26, 16 * (1 - sp * 0.65), "#FFF07C", pal.ink);
    }

    C.drawCharacter(p, {
      character: cfg.character || "boing",
      x: w * 0.50,
      y: wingY - 172,
      scale: 1.06,
      t,
      mood: cfg.mood || "joy",
      lookX: 0.35,
      lookY: -0.2,
      talkAmp: cfg.talkAmp || 0.6,
      pal,
    });
  }

  // =========================================================================
  // SCENE 7: GEARS (5 Synchronized Meshing Clockwork Gears + Unjam Spark!)
  // =========================================================================
  function drawSceneGears(p, w, h, t, dur, cfg, pal) {
    const boil = Math.floor(t * 6);
    const prog = C.clamp(t / Math.max(0.5, dur), 0, 1);
    const isClear = prog >= 0.34;

    // Before unjam: gears rattle frustratedly; after unjam: smooth accelerating synchronized spin!
    const spinBase = isClear
      ? (prog - 0.34) * (prog - 0.34) * 2.2 + (prog - 0.34) * 4.5
      : Math.sin(t * 36) * 0.05;

    // 5 mathematically meshed vintage clockwork gears along right/center!
    const gears = [
      { x: 860, y: 560, r: 148, teeth: 12, dir: 1, col: pal.gold, hole: pal.bg },
      { x: 1110, y: 430, r: 122, teeth: 10, dir: -1, col: pal.accent, hole: pal.bg },
      { x: 1335, y: 580, r: 140, teeth: 12, dir: 1, col: pal.cream, hole: pal.bg },
      { x: 1550, y: 410, r: 105, teeth: 8, dir: -1, col: pal.coral, hole: pal.bg },
      { x: 1090, y: 710, r: 102, teeth: 8, dir: -1, col: pal.olive, hole: pal.bg },
    ];
    for (let i = 0; i < gears.length; i++) {
      const g = gears[i];
      const ang = g.dir * spinBase * (12 / g.teeth) + i * 0.25;
      C.drawVintageGear(p, g.x, g.y, g.r, g.teeth, ang, g.col, g.hole, pal.ink);
    }

    // Jamming tangle knot between Gear 1 & 2 pops flying away on unjam!
    const jamX = 985;
    const jamY = 495;
    if (!isClear) {
      C.drawWorryKnot(p, jamX + Math.sin(t * 42) * 5, jamY + Math.cos(t * 38) * 5, 42, t * 2, pal.ink, pal.coral);
    } else if (prog < 0.62) {
      const jp = (prog - 0.34) / 0.28;
      C.drawWorryKnot(p, jamX + jp * 220, jamY - Math.sin(jp * Math.PI) * 260, 40 * (1 - jp * 0.5), t * 14, pal.ink, pal.coral);
      for (let s = 0; s < 6; s++) {
        const a = (s / 6) * Math.PI * 2 + jp;
        C.drawComicSpark(p, jamX + Math.cos(a) * (40 + jp * 140), jamY + Math.sin(a) * (40 + jp * 140), 18 * (1 - jp), "#FFF07C", pal.ink);
      }
    }

    // Smooth golden energy flow chevrons orbiting gears once clear!
    if (isClear) {
      const aAlpha = C.clamp((prog - 0.36) / 0.16, 0, 1);
      for (let k = 0; k < 3; k++) {
        const ax = 840 + ((t * 280 + k * 240) % 720);
        const ay = 240 + Math.sin(ax * 0.008) * 28;
        p.push();
        p.drawingContext.globalAlpha = aAlpha * 0.85;
        C.drawComicArrow(p, ax, ay, 115, 22, "#FFF07C", pal.ink, boil, 700 + k);
        p.pop();
      }
    }

    // Protagonist (default Spark robot!) on left controlling the machine
    C.drawCharacter(p, {
      character: cfg.character || "spark",
      x: 370,
      y: h * 0.58,
      scale: 1.14,
      t,
      mood: isClear ? "aha" : "sweat",
      lookX: 0.75,
      lookY: -0.1,
      talkAmp: cfg.talkAmp || 0.5,
      prop: isClear ? "lightbulb" : null,
      pal,
    });
  }

  // =========================================================================
  // SCENE 8: DOMINO (8 Ascending Domino Tiles Cascading Chain Reaction!)
  // =========================================================================
  function drawSceneDomino(p, w, h, t, dur, cfg, pal) {
    const boil = Math.floor(t * 6);
    const prog = C.clamp(t / Math.max(0.5, dur), 0, 1);
    const floorY = 820;

    // Ground drafting baseline
    C.drawInkLine(p, 110, floorY, w - 110, floorY, 6, pal.ink, boil, 801);

    // 8 ascending domino tiles from left -> right!
    const tiles = 8;
    for (let i = 0; i < tiles; i++) {
      const tx = 580 + i * 148;
      const th = 145 + i * 28;
      const tw = 44 + i * 3;
      const startFall = 0.16 + i * 0.085;
      const fp = C.clamp((prog - startFall) / 0.14, 0, 1);
      // Last giant golden domino falls further and triggers star fountain!
      const maxAng = i === tiles - 1 ? 1.12 : 0.96;
      const ang = fp * fp * maxAng;

      p.push();
      p.translate(tx, floorY);
      p.rotate(ang);
      const fillC = i === tiles - 1 ? pal.gold : i % 2 === 0 ? pal.cream : pal.accentLight;
      C.drawInkRoundedRect(p, -tw * 0.5, -th, tw, th, 10, {
        fillColor: fillC, inkColor: pal.ink, strokeW: 6.5, shadow: false, boil, seed: 820 + i,
      });
      // Domino divider & dots
      p.stroke(pal.ink);
      p.strokeWeight(4);
      p.line(-tw * 0.34, -th * 0.5, tw * 0.34, -th * 0.5);
      p.fill(i === tiles - 1 ? pal.coral : pal.ink);
      p.noStroke();
      p.ellipse(0, -th * 0.74, 12, 12);
      p.ellipse(0, -th * 0.26, 12, 12);
      p.pop();

      // Impact star burst when giant golden domino lands!
      if (i === tiles - 1 && fp > 0.75) {
        const bp = C.clamp((prog - (startFall + 0.10)) / 0.28, 0, 1);
        for (let k = 0; k < 6; k++) {
          const a = -Math.PI * 0.9 + (k / 5) * Math.PI * 0.8;
          C.drawComicSpark(
            p,
            tx + 120 + Math.cos(a) * (40 + bp * 150),
            floorY - 60 + Math.sin(a) * (40 + bp * 150),
            18 * (1 - bp * 0.6),
            "#FFF07C",
            pal.ink
          );
        }
      }
    }

    C.drawCharacter(p, {
      character: cfg.character || "boing",
      x: 340,
      y: floorY - 128,
      scale: 1.06,
      t,
      mood: prog > 0.6 ? "joy" : "explain",
      lookX: 0.8,
      lookY: -0.05,
      talkAmp: cfg.talkAmp || 0.5,
      pal,
    });
  }

  function renderScene(p, w, h, sceneCfg, localT, sceneDur, paperCacheMap) {
    const palKey = sceneCfg.palette || "vintage_red";
    const pal = C.PALETTES[palKey] || C.PALETTES.vintage_red;
    const bgImg = paperCacheMap[palKey];
    if (bgImg) p.image(bgImg, 0, 0, w, h);
    else p.background(pal.bg);

    const type = sceneCfg.scene || "vessels";
    if (type === "vessels") drawSceneVessels(p, w, h, localT, sceneDur, sceneCfg, pal);
    else if (type === "balance") drawSceneBalance(p, w, h, localT, sceneDur, sceneCfg, pal);
    else if (type === "gravity") drawSceneGravity(p, w, h, localT, sceneDur, sceneCfg, pal);
    else if (type === "radar") drawSceneRadar(p, w, h, localT, sceneDur, sceneCfg, pal);
    else if (type === "museum") drawSceneMuseum(p, w, h, localT, sceneDur, sceneCfg, pal);
    else if (type === "airflow") drawSceneAirflow(p, w, h, localT, sceneDur, sceneCfg, pal);
    else if (type === "gears") drawSceneGears(p, w, h, localT, sceneDur, sceneCfg, pal);
    else if (type === "domino") drawSceneDomino(p, w, h, localT, sceneDur, sceneCfg, pal);
    else drawSceneVessels(p, w, h, localT, sceneDur, sceneCfg, pal);
  }

  global.DoodleScenes = { renderScene };
})(window);
