/**
 * doodle_core.js — Open-Source Vintage Hand-Drawn Cartoon Core & 4-Character Articulated Rig (p5.js)
 * Zero external images, 100% deterministic at any timestamp `t`, MIT open-source ready.
 *
 * Characters (unified API: mood, lookX, lookY, talkAmp, prop, t, scale):
 *   - "boing"     : 阿球（针织帽元气主角 · 通用主讲）
 *   - "professor" : 博士鸮（圆框眼镜猫头鹰学者 · 商业/科普/分析）
 *   - "mochi"     : 团子兔（情绪垂耳萌兔 · 高敏感/情感/治愈/搭子）
 *   - "spark"     : 发条豆（复古天线小机器人 · AI/工具/效率/科技）
 */
(function (global) {
  "use strict";

  const PALETTES = {
    vintage_red: {
      bg: "#A33640",
      bgDark: "#6E1D26",
      grid: "rgba(246, 234, 196, 0.24)",
      ink: "#151110",
      cream: "#EFE8CE",
      creamShade: "#D6CBA8",
      accent: "#1CA6C9",
      accentLight: "#82D4E3",
      gold: "#ECC34A",
      coral: "#D95143",
      olive: "#789260",
      textFill: "#FFF199",
    },
    mustard_gold: {
      bg: "#D3B943",
      bgDark: "#967C1E",
      grid: "rgba(255, 248, 224, 0.28)",
      ink: "#151110",
      cream: "#F4EED7",
      creamShade: "#DBD0B0",
      accent: "#219EBD",
      accentLight: "#89D6E6",
      gold: "#F2A93B",
      coral: "#C83E3B",
      olive: "#3E7B47",
      textFill: "#FFFFFF",
    },
    teal_night: {
      bg: "#216170",
      bgDark: "#123A44",
      grid: "rgba(238, 226, 188, 0.22)",
      ink: "#121415",
      cream: "#EFE7CD",
      creamShade: "#CFC5A5",
      accent: "#53C7D9",
      accentLight: "#A2E4EE",
      gold: "#F0C34B",
      coral: "#DC5244",
      olive: "#77A86A",
      textFill: "#FFF199",
    },
    parchment: {
      bg: "#E6DAC0",
      bgDark: "#B9A782",
      grid: "rgba(85, 65, 42, 0.16)",
      ink: "#191411",
      cream: "#FAF5E4",
      creamShade: "#DFD3B4",
      accent: "#2093B5",
      accentLight: "#8CD3E3",
      gold: "#E4AC38",
      coral: "#C94038",
      olive: "#628E58",
      textFill: "#FFF199",
    },
  };

  function mulberry32(seed) {
    let a = seed >>> 0;
    return function () {
      a |= 0;
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function hashNoise(idx, boil) {
    const x = Math.sin(idx * 127.1 + boil * 311.7) * 43758.5453;
    return (x - Math.floor(x)) * 2 - 1;
  }

  function clamp(v, lo, hi) {
    return Math.max(lo, Math.min(hi, v));
  }

  function easeOutBack(x) {
    const c1 = 1.70158;
    const c3 = c1 + 1;
    const t = clamp(x, 0, 1);
    return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
  }

  function easeOutCubic(x) {
    const t = clamp(x, 0, 1);
    return 1 - Math.pow(1 - t, 3);
  }

  function easeInOutCubic(x) {
    const t = clamp(x, 0, 1);
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  }

  // Build cached offscreen vintage kraft-paper grain + vertical ribs + drafting grid + vignette
  function createPaperCache(p, w, h, paletteKey) {
    const pal = PALETTES[paletteKey] || PALETTES.vintage_red;
    const pg = p.createGraphics(w, h);
    pg.pixelDensity(1);
    pg.background(pal.bg);

    const ctx = pg.drawingContext;
    const rng = mulberry32(paletteKey.split("").reduce((a, c) => a * 31 + c.charCodeAt(0), 17));

    const bgGrad = ctx.createRadialGradient(w * 0.5, h * 0.45, w * 0.12, w * 0.5, h * 0.5, w * 0.72);
    bgGrad.addColorStop(0, "rgba(255,250,230,0.10)");
    bgGrad.addColorStop(0.65, "rgba(0,0,0,0)");
    bgGrad.addColorStop(1, "rgba(18,8,8,0.44)");
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, w, h);

    for (let x = 0; x < w; x += 18) {
      ctx.strokeStyle = x % 36 === 0 ? "rgba(255,248,220,0.045)" : "rgba(20,10,8,0.04)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }

    for (let i = 0; i < 4200; i++) {
      const gx = rng() * w;
      const gy = rng() * h;
      const alpha = rng() * 0.075;
      ctx.fillStyle = rng() > 0.48 ? `rgba(255,248,225,${alpha.toFixed(3)})` : `rgba(22,12,8,${alpha.toFixed(3)})`;
      ctx.fillRect(gx, gy, rng() > 0.8 ? 3 : 2, rng() > 0.8 ? 3 : 2);
    }

    ctx.save();
    ctx.strokeStyle = pal.grid;
    ctx.lineWidth = 2.2;
    ctx.setLineDash([12, 12]);
    const lines = [
      [w * 0.08, -40, w * 0.24, h + 40],
      [w * 0.72, -40, w * 0.56, h + 40],
      [w * 0.40, -40, w * 0.92, h + 40],
      [-40, h * 0.22, w + 40, h * 0.04],
      [-40, h * 0.78, w + 40, h * 0.55],
    ];
    for (const [x1, y1, x2, y2] of lines) {
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
    }
    ctx.setLineDash([]);
    ctx.restore();
    return pg;
  }

  // Hand-inked organic blob with subtle Line Boil & cel-shading crescent
  function drawInkBlob(p, cx, cy, rx, ry, opts) {
    const {
      fillColor = "#EFE8CE",
      shadeColor = null,
      inkColor = "#151110",
      strokeW = 6.5,
      boil = 0,
      seed = 1,
      wobble = 1.6,
      points = 26,
      pear = 0,
    } = opts || {};

    const pts = [];
    for (let i = 0; i < points; i++) {
      const a = (i / points) * Math.PI * 2;
      const n = hashNoise(seed * 37 + i, boil) * wobble;
      const pearScale = 1 + pear * Math.sin(a);
      pts.push([cx + Math.cos(a) * (rx * pearScale + n), cy + Math.sin(a) * (ry + n)]);
    }

    p.push();
    p.noStroke();
    p.fill(fillColor);
    p.beginShape();
    for (const [px, py] of pts) p.vertex(px, py);
    p.endShape(p.CLOSE);

    if (shadeColor) {
      const ctx = p.drawingContext;
      ctx.save();
      ctx.beginPath();
      pts.forEach(([px, py], i) => (i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py)));
      ctx.closePath();
      ctx.clip();
      ctx.fillStyle = shadeColor;
      ctx.beginPath();
      ctx.ellipse(cx + rx * 0.22, cy + ry * 0.22, rx * 1.05, ry * 1.05, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = fillColor;
      ctx.beginPath();
      ctx.ellipse(cx - rx * 0.14, cy - ry * 0.15, rx * 0.96, ry * 0.96, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    p.noFill();
    p.stroke(inkColor);
    p.strokeWeight(strokeW);
    p.strokeJoin(p.ROUND);
    p.beginShape();
    for (const [px, py] of pts) p.vertex(px, py);
    p.endShape(p.CLOSE);
    p.pop();
  }

  function drawInkLine(p, x1, y1, x2, y2, strokeW, inkColor, boil, seed) {
    const steps = 6;
    p.push();
    p.noFill();
    p.stroke(inkColor);
    p.strokeWeight(strokeW);
    p.strokeCap(p.ROUND);
    p.strokeJoin(p.ROUND);
    p.beginShape();
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const env = Math.sin(u * Math.PI);
      const jx = hashNoise(seed * 19 + i * 3, boil) * 1.5 * env;
      const jy = hashNoise(seed * 23 + i * 5, boil) * 1.5 * env;
      p.vertex(x1 + (x2 - x1) * u + jx, y1 + (y2 - y1) * u + jy);
    }
    p.endShape();
    p.pop();
  }

  function drawInkRoundedRect(p, x, y, w, h, r, opts) {
    const {
      fillColor = "#EFE8CE",
      inkColor = "#151110",
      strokeW = 6.5,
      shadow = true,
      boil = 0,
      seed = 7,
    } = opts || {};
    p.push();
    if (shadow) {
      p.noStroke();
      p.fill("rgba(15, 10, 8, 0.30)");
      p.rect(x + 9, y + 11, w, h, r);
    }
    p.fill(fillColor);
    p.stroke(inkColor);
    p.strokeWeight(strokeW);
    p.strokeJoin(p.ROUND);
    const jx = hashNoise(seed * 11, boil) * 0.9;
    const jy = hashNoise(seed * 17, boil) * 0.9;
    p.rect(x + jx, y + jy, w, h, r);
    p.pop();
  }

  function drawSpiralEye(p, cx, cy, maxR, phase, ink) {
    p.push();
    p.noFill();
    p.stroke(ink);
    p.strokeWeight(4.5);
    p.strokeCap(p.ROUND);
    p.beginShape();
    for (let i = 0; i < 28; i++) {
      const u = i / 27;
      const a = phase + u * Math.PI * 4.2;
      const r = u * maxR;
      p.vertex(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
    }
    p.endShape();
    p.pop();
  }

  function drawSweatDrop(p, x, y, sc, fillColor, ink) {
    p.push();
    p.translate(x, y);
    p.scale(sc);
    p.fill(fillColor);
    p.stroke(ink);
    p.strokeWeight(5);
    p.beginShape();
    p.vertex(0, -18);
    p.bezierVertex(14, 0, 14, 16, 0, 16);
    p.bezierVertex(-14, 16, -14, 0, 0, -18);
    p.endShape(p.CLOSE);
    p.noStroke();
    p.fill("rgba(255,255,255,0.72)");
    p.ellipse(-4, 4, 5, 8);
    p.pop();
  }

  function drawComicSpark(p, x, y, r, fillColor, ink) {
    p.push();
    p.translate(x, y);
    p.fill(fillColor);
    p.stroke(ink);
    p.strokeWeight(4);
    p.strokeJoin(p.ROUND);
    p.beginShape();
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const rad = i % 2 === 0 ? r : r * 0.36;
      p.vertex(Math.cos(a) * rad, Math.sin(a) * rad);
    }
    p.endShape(p.CLOSE);
    p.pop();
  }

  function drawComicArrow(p, x, y, len, h, fillColor, ink, boil, seed) {
    const j = hashNoise(seed, boil) * 1.1;
    p.push();
    p.fill(fillColor);
    p.stroke(ink);
    p.strokeWeight(6);
    p.strokeJoin(p.ROUND);
    p.beginShape();
    p.vertex(x, y - h * 0.42 + j);
    p.vertex(x + len - 42, y - h * 0.42);
    p.vertex(x + len - 48, y - h * 0.95);
    p.vertex(x + len, y + j);
    p.vertex(x + len - 48, y + h * 0.95);
    p.vertex(x + len - 42, y + h * 0.42);
    p.vertex(x, y + h * 0.42 - j);
    p.endShape(p.CLOSE);
    p.pop();
  }

  // Hand-drawn vintage clockwork gear (for Gears scene & background detail)
  function drawVintageGear(p, cx, cy, outerR, teeth, rot, fillColor, holeColor, ink) {
    const innerR = outerR * 0.78;
    p.push();
    p.translate(cx, cy);
    p.rotate(rot);
    p.fill(fillColor);
    p.stroke(ink);
    p.strokeWeight(6.5);
    p.strokeJoin(p.ROUND);
    p.beginShape();
    const step = (Math.PI * 2) / teeth;
    for (let i = 0; i < teeth; i++) {
      const a0 = i * step;
      const a1 = a0 + step * 0.22;
      const a2 = a0 + step * 0.32;
      const a3 = a0 + step * 0.68;
      const a4 = a0 + step * 0.78;
      p.vertex(Math.cos(a0) * innerR, Math.sin(a0) * innerR);
      p.vertex(Math.cos(a1) * innerR, Math.sin(a1) * innerR);
      p.vertex(Math.cos(a2) * outerR, Math.sin(a2) * outerR);
      p.vertex(Math.cos(a3) * outerR, Math.sin(a3) * outerR);
      p.vertex(Math.cos(a4) * innerR, Math.sin(a4) * innerR);
    }
    p.endShape(p.CLOSE);
    // Inner structural rim + spokes
    p.noFill();
    p.stroke(ink);
    p.strokeWeight(5);
    p.ellipse(0, 0, innerR * 1.48, innerR * 1.48);
    // Hub cutout
    p.fill(holeColor);
    p.stroke(ink);
    p.strokeWeight(6);
    p.ellipse(0, 0, outerR * 0.46, outerR * 0.46);
    // Rivet bolt dots
    p.fill(ink);
    p.noStroke();
    for (let k = 0; k < 4; k++) {
      const ra = k * Math.PI * 0.5 + 0.4;
      p.ellipse(Math.cos(ra) * outerR * 0.50, Math.sin(ra) * outerR * 0.50, 9, 9);
    }
    p.pop();
  }

  // Hand-drawn comic tangled "worry scribble" knot
  function drawWorryKnot(p, cx, cy, r, rot, ink, strokeColor) {
    p.push();
    p.translate(cx, cy);
    p.rotate(rot);
    p.noFill();
    p.stroke(ink);
    p.strokeWeight(8);
    p.strokeCap(p.ROUND);
    p.beginShape();
    for (let i = 0; i <= 24; i++) {
      const u = i / 24;
      const a = u * Math.PI * 5.2;
      const rr = r * (0.35 + 0.65 * Math.sin(u * Math.PI * 2.3) * Math.cos(u * 4.1));
      p.vertex(Math.cos(a) * rr, Math.sin(a) * rr);
    }
    p.endShape();
    if (strokeColor) {
      p.stroke(strokeColor);
      p.strokeWeight(3.5);
      p.beginShape();
      for (let i = 0; i <= 24; i++) {
        const u = i / 24;
        const a = u * Math.PI * 5.2;
        const rr = r * (0.35 + 0.65 * Math.sin(u * Math.PI * 2.3) * Math.cos(u * 4.1));
        p.vertex(Math.cos(a) * rr, Math.sin(a) * rr);
      }
      p.endShape();
    }
    p.pop();
  }

  // =========================================================================
  // SHARED EXPRESSIVE FACE, MOTION, PROPS & FX HELPERS
  // =========================================================================
  function computeMoodKinematics(mood, t) {
    let bobY = Math.sin(t * 5.6) * 6.5;
    let bodyRot = Math.sin(t * 2.8) * 0.05;
    let sx = 1.0;
    let sy = 1.0;
    let leftArmAng = 0.28 + Math.sin(t * 3.6) * 0.14;
    let rightArmAng = -0.58 + Math.sin(t * 4.8) * 0.18;

    if (mood === "explain") {
      leftArmAng = 0.36 + Math.sin(t * 3.2) * 0.08;
      rightArmAng = -0.68 + Math.sin(t * 5.2) * 0.18;
    } else if (mood === "sweat") {
      bobY = Math.abs(Math.sin(t * 11.0)) * -7;
      bodyRot = Math.sin(t * 16.0) * 0.065;
      sx = 1.05 + Math.sin(t * 11.0) * 0.035;
      sy = 0.95 - Math.sin(t * 11.0) * 0.035;
      leftArmAng = -1.08 + Math.sin(t * 14) * 0.16;
      rightArmAng = -1.08 - Math.sin(t * 14) * 0.16;
    } else if (mood === "dizzy") {
      bobY = Math.sin(t * 4.8) * 8;
      bodyRot = Math.sin(t * 4.2) * 0.14;
      leftArmAng = 0.58 + Math.sin(t * 4.5) * 0.24;
      rightArmAng = 0.42 - Math.cos(t * 4.5) * 0.24;
    } else if (mood === "aha") {
      const hop = Math.abs(Math.sin(t * 7.2));
      bobY = -hop * 20;
      sx = 1.0 - hop * 0.05;
      sy = 1.0 + hop * 0.06;
      bodyRot = Math.sin(t * 7.2) * 0.065;
      leftArmAng = 0.35;
      rightArmAng = -0.92 + Math.sin(t * 6) * 0.10;
    } else if (mood === "joy") {
      const hop = Math.abs(Math.sin(t * 7.2));
      bobY = -hop * 22;
      sx = 1.0 - hop * 0.055;
      sy = 1.0 + hop * 0.065;
      bodyRot = Math.sin(t * 7.2) * 0.07;
      leftArmAng = -1.12 + Math.sin(t * 9) * 0.18;
      rightArmAng = -1.12 - Math.sin(t * 9) * 0.18;
    } else if (mood === "focus") {
      leftArmAng = 0.48;
      rightArmAng = -0.42 + Math.sin(t * 3.0) * 0.07;
    } else if (mood === "pour") {
      bobY = Math.sin(t * 4.2) * 5;
      bodyRot = 0.06 + Math.sin(t * 3.4) * 0.035;
      leftArmAng = 0.42 + Math.sin(t * 4) * 0.12;
      rightArmAng = -0.25 + Math.sin(t * 2.5) * 0.06;
    } else if (mood === "sweep") {
      bobY = Math.abs(Math.sin(t * 8.2)) * -7;
      bodyRot = Math.sin(t * 8.2) * 0.10;
      leftArmAng = 0.32 + Math.sin(t * 6.2) * 0.26;
      rightArmAng = 0.18 + Math.sin(t * 6.2) * 0.26;
    }
    return { bobY, bodyRot, sx, sy, leftArmAng, rightArmAng };
  }

  function drawExpressiveEyes(p, opts) {
    const { eyeY, eyeDx, rx, ry, mood, lookX, lookY, isBlinking, lidColor, ink, boil, t, seedBase = 51 } = opts;
    const gx = clamp(lookX, -1, 1) * (rx * 0.32);
    const gy = clamp(lookY, -1, 1) * (ry * 0.20);

    if (mood === "joy") {
      p.push();
      p.noFill();
      p.stroke(ink);
      p.strokeWeight(7.5);
      p.strokeCap(p.ROUND);
      p.arc(-eyeDx, eyeY + 6, rx * 1.45, ry * 1.0, p.PI + 0.25, p.TWO_PI - 0.25);
      p.arc(eyeDx, eyeY + 6, rx * 1.45, ry * 1.0, p.PI + 0.25, p.TWO_PI - 0.25);
      p.pop();
      return;
    }
    if (isBlinking) {
      p.push();
      p.noFill();
      p.stroke(ink);
      p.strokeWeight(7);
      p.strokeCap(p.ROUND);
      p.arc(-eyeDx, eyeY + 2, rx * 1.5, 16, 0.2, p.PI - 0.2);
      p.arc(eyeDx, eyeY + 2, rx * 1.5, 16, 0.2, p.PI - 0.2);
      p.pop();
      return;
    }

    drawInkBlob(p, -eyeDx, eyeY, rx, ry, { fillColor: "#FFFFFF", inkColor: ink, strokeW: 6.2, boil, seed: seedBase, wobble: 0.8, points: 22 });
    drawInkBlob(p, eyeDx, eyeY, rx, ry, { fillColor: "#FFFFFF", inkColor: ink, strokeW: 6.2, boil, seed: seedBase + 1, wobble: 0.8, points: 22 });

    if (mood === "dizzy") {
      drawSpiralEye(p, -eyeDx, eyeY, rx * 0.54, t * 5.2, ink);
      drawSpiralEye(p, eyeDx, eyeY, rx * 0.54, -t * 5.2, ink);
    } else {
      const pupilR = mood === "sweat" ? rx * 0.27 : mood === "aha" ? rx * 0.44 : rx * 0.39;
      for (const ex of [-eyeDx, eyeDx]) {
        p.fill(ink);
        p.noStroke();
        p.ellipse(ex + gx, eyeY + gy, pupilR * 2, pupilR * 2.18);
        p.fill("#FFFFFF");
        p.ellipse(ex + gx - pupilR * 0.34, eyeY + gy - pupilR * 0.38, pupilR * 0.64, pupilR * 0.64);
        p.ellipse(ex + gx + pupilR * 0.32, eyeY + gy + pupilR * 0.34, pupilR * 0.28, pupilR * 0.28);
      }
    }

    if (mood === "focus") {
      const ctx = p.drawingContext;
      for (const side of [-1, 1]) {
        const ex = side * eyeDx;
        ctx.save();
        ctx.beginPath();
        ctx.ellipse(ex, eyeY, rx, ry, 0, 0, Math.PI * 2);
        ctx.clip();
        p.fill(lidColor);
        p.stroke(ink);
        p.strokeWeight(5.2);
        p.beginShape();
        p.vertex(ex - (rx + 6) * side, eyeY - (ry + 4));
        p.vertex(ex + (rx + 6) * side, eyeY - (ry + 4));
        p.vertex(ex + (rx + 6) * side, eyeY - ry * 0.60);
        p.vertex(ex - (rx + 6) * side, eyeY - ry * 0.30);
        p.endShape(p.CLOSE);
        ctx.restore();
        p.noFill();
        p.stroke(ink);
        p.strokeWeight(6.2);
        p.ellipse(ex, eyeY, rx * 2, ry * 2);
      }
    }
  }

  function drawExpressiveBrows(p, eyeY, eyeDx, mood, ink) {
    p.push();
    p.noFill();
    p.stroke(ink);
    p.strokeWeight(7.0);
    p.strokeCap(p.ROUND);
    if (mood === "sweat" || mood === "dizzy") {
      p.bezier(-eyeDx - 26, eyeY - 32, -eyeDx - 12, eyeY - 38, -eyeDx + 4, eyeY - 46, -eyeDx + 14, eyeY - 46);
      p.bezier(eyeDx + 26, eyeY - 32, eyeDx + 12, eyeY - 38, eyeDx - 4, eyeY - 46, eyeDx - 14, eyeY - 46);
    } else if (mood === "focus" || mood === "sweep") {
      p.bezier(-eyeDx - 24, eyeY - 38, -eyeDx - 4, eyeY - 36, -eyeDx + 10, eyeY - 30, -eyeDx + 18, eyeY - 22);
      p.bezier(eyeDx + 24, eyeY - 38, eyeDx + 4, eyeY - 36, eyeDx - 10, eyeY - 30, eyeDx - 18, eyeY - 22);
    } else if (mood === "aha" || mood === "joy") {
      p.arc(-eyeDx - 2, eyeY - 43, 36, 18, p.PI + 0.3, p.TWO_PI - 0.3);
      p.arc(eyeDx + 2, eyeY - 43, 36, 18, p.PI + 0.3, p.TWO_PI - 0.3);
    } else {
      p.arc(-eyeDx - 2, eyeY - 41, 32, 14, p.PI + 0.4, p.TWO_PI - 0.4);
      p.arc(eyeDx + 2, eyeY - 41, 32, 14, p.PI + 0.4, p.TWO_PI - 0.4);
    }
    p.pop();
  }

  function drawExpressiveMouth(p, yBase, mood, talkAmp, t, ink, bunnyTooth) {
    const mOpen = clamp(talkAmp, 0, 1);
    p.push();
    p.stroke(ink);
    p.strokeWeight(5.8);
    p.strokeCap(p.ROUND);
    p.strokeJoin(p.ROUND);
    if (mood === "sweat") {
      p.noFill();
      p.beginShape();
      for (let i = -3; i <= 3; i++) {
        p.vertex(i * 8.5, yBase + 9 + (i % 2 === 0 ? -4 : 4) + Math.sin(t * 18 + i) * 1.4);
      }
      p.endShape();
    } else if (mood === "dizzy") {
      p.fill("#8F262C");
      p.ellipse(0, yBase + 11, 22, 18 + mOpen * 10);
    } else if (mood === "focus") {
      p.noFill();
      p.bezier(-20, yBase + 9, -6, yBase + 5, 10, yBase + 5, 22, yBase + 7);
    } else if (mood === "joy" || mood === "aha" || mood === "pour" || mOpen > 0.25) {
      const mh = 17 + mOpen * 17 + (mood === "joy" ? 7 : 0);
      p.fill("#8C222A");
      p.beginShape();
      p.vertex(-26, yBase);
      p.bezierVertex(-13, yBase + 3, 13, yBase + 3, 26, yBase);
      p.bezierVertex(22, yBase + mh, -22, yBase + mh, -26, yBase);
      p.endShape(p.CLOSE);
      p.noStroke();
      p.fill("#EB7B72");
      p.arc(0, yBase + mh * 0.88, 26, mh * 0.54, p.PI, p.TWO_PI);
      if (bunnyTooth) {
        p.fill("#FFFFFF");
        p.stroke(ink);
        p.strokeWeight(3.2);
        p.rect(-7, yBase + 2, 14, 10, 3);
      }
      p.noFill();
      p.stroke(ink);
      p.strokeWeight(5.4);
      p.beginShape();
      p.vertex(-26, yBase);
      p.bezierVertex(-13, yBase + 3, 13, yBase + 3, 26, yBase);
      p.bezierVertex(22, yBase + mh, -22, yBase + mh, -26, yBase);
      p.endShape(p.CLOSE);
    } else {
      p.noFill();
      p.arc(0, yBase, 38, 20, 0.25, p.PI - 0.25);
    }
    p.pop();
  }

  function drawCheekBlush(p, xOff, yPos, color) {
    p.push();
    p.noStroke();
    p.fill(color || "rgba(235, 108, 94, 0.46)");
    p.ellipse(-xOff, yPos, 32, 19);
    p.ellipse(xOff, yPos, 32, 19);
    p.stroke("rgba(186, 62, 54, 0.45)");
    p.strokeWeight(2.4);
    p.strokeCap(p.ROUND);
    for (const bx of [-xOff, xOff]) {
      p.line(bx - 6, yPos + 4, bx - 2, yPos - 4);
      p.line(bx + 2, yPos + 4, bx + 6, yPos - 4);
    }
    p.pop();
  }

  function drawEmotionFX(p, mood, t, pal, ink, dizzyY) {
    if (mood === "sweat") {
      const dropPhase = (t * 2.2) % 1;
      drawSweatDrop(p, 84, -76 + dropPhase * 24, 1.0 - dropPhase * 0.25, pal.accentLight, ink);
      const dropPhase2 = (t * 2.2 + 0.5) % 1;
      drawSweatDrop(p, -88, -68 + dropPhase2 * 22, 0.80 - dropPhase2 * 0.22, pal.accentLight, ink);
      p.push();
      p.noFill();
      p.stroke(ink);
      p.strokeWeight(4);
      p.strokeCap(p.ROUND);
      p.arc(-132, -26, 26, 46, p.PI * 0.65, p.PI * 1.35);
      p.arc(132, -26, 26, 46, -p.PI * 0.35, p.PI * 0.35);
      p.pop();
    } else if (mood === "aha" || mood === "joy") {
      const sparkCoords = [
        [-122, -76],
        [-94, -138],
        [94, -138],
      ];
      sparkCoords.forEach(([sx0, sy0], k) => {
        const pulse = 13 + Math.sin(t * 7 + k * 1.6) * 3.5;
        drawComicSpark(p, sx0, sy0, pulse, pal.gold, ink);
      });
    } else if (mood === "dizzy") {
      const dy = dizzyY || -184;
      p.push();
      p.noFill();
      p.stroke("rgba(21, 17, 16, 0.35)");
      p.strokeWeight(3);
      p.drawingContext.setLineDash([8, 8]);
      p.ellipse(0, dy, 156, 28);
      p.drawingContext.setLineDash([]);
      p.pop();
      for (let k = 0; k < 3; k++) {
        const a = t * 4.5 + (k * Math.PI * 2) / 3;
        drawComicSpark(p, Math.cos(a) * 78, dy + Math.sin(a) * 14, 14.5, pal.gold, ink);
      }
    }
  }

  function attachProp(p, prop, handPos, t, pal, boil) {
    if (prop === "teapot") drawTeapotProp(p, handPos.x + 42, handPos.y + 4, t, pal, boil);
    else if (prop === "lightbulb") drawLightbulbProp(p, handPos.x + 12, handPos.y - 68, t, pal, boil);
    else if (prop === "magnifying") drawMagnifierProp(p, handPos.x + 16, handPos.y - 26, t, pal, boil);
    else if (prop === "broom") drawBroomProp(p, handPos.x - 10, handPos.y + 12, t, pal, boil);
  }

  // ----- Shared Limb & Prop Primitives -----
  function drawEarTuft(p, x, y, side, fillColor, ink, boil, seed) {
    p.push();
    p.translate(x, y);
    p.scale(side, 1);
    p.fill(fillColor);
    p.stroke(ink);
    p.strokeWeight(6.5);
    p.strokeJoin(p.ROUND);
    const j = hashNoise(seed, boil) * 1.1;
    p.beginShape();
    p.vertex(-6, -14);
    p.bezierVertex(24 + j, -20, 26 + j, 16, -4, 15);
    p.endShape(p.CLOSE);
    p.noFill();
    p.stroke(ink);
    p.strokeWeight(3.8);
    p.strokeCap(p.ROUND);
    p.arc(2, 0, 14, 14, -0.9, 1.0);
    p.pop();
  }

  function drawPomPom(p, cx, cy, r, fillColor, ink, boil, seed) {
    p.push();
    p.fill(fillColor);
    p.stroke(ink);
    p.strokeWeight(6);
    p.strokeJoin(p.ROUND);
    const lobes = 10;
    p.beginShape();
    for (let i = 0; i < lobes * 2; i++) {
      const a = (i / (lobes * 2)) * Math.PI * 2;
      const rad = i % 2 === 0 ? r * 1.08 : r * 0.84;
      const n = hashNoise(seed * 13 + i, boil) * 1.1;
      p.vertex(cx + Math.cos(a) * (rad + n), cy + Math.sin(a) * (rad + n));
    }
    p.endShape(p.CLOSE);
    p.pop();
  }

  function drawFoot(p, hx, hy, angle, side, bootColor, ink, boil, seed) {
    p.push();
    p.translate(hx, hy);
    p.rotate(angle);
    p.noFill();
    p.stroke(ink);
    p.strokeWeight(14);
    p.strokeCap(p.ROUND);
    p.bezier(0, 0, side * 1, 10, side * 5, 18, side * 7, 25);
    p.fill(bootColor);
    p.stroke(ink);
    p.strokeWeight(6.5);
    p.strokeJoin(p.ROUND);
    const j = hashNoise(seed, boil) * 0.9;
    p.beginShape();
    p.vertex(-15 * side, 20);
    p.vertex(16 * side, 18);
    p.bezierVertex(40 * side + j, 19, 46 * side + j, 39, 28 * side, 43);
    p.vertex(-18 * side, 43);
    p.bezierVertex(-26 * side, 40, -24 * side, 24, -15 * side, 20);
    p.endShape(p.CLOSE);
    p.stroke(ink);
    p.strokeWeight(5.5);
    p.line(-17 * side, 38, 32 * side, 38);
    p.noFill();
    p.stroke("rgba(255, 255, 255, 0.72)");
    p.strokeWeight(4.2);
    p.strokeCap(p.ROUND);
    p.bezier(14 * side, 24, 24 * side, 24, 30 * side, 27, 32 * side, 31);
    p.pop();
  }

  function drawArm(p, sx, sy, angle, side, bodyColor, shadeColor, ink, boil, seed) {
    const len = 54;
    p.push();
    p.translate(sx, sy);
    p.scale(side, 1);
    p.rotate(angle);
    p.fill(bodyColor);
    p.stroke(ink);
    p.strokeWeight(6.5);
    p.strokeJoin(p.ROUND);
    const j = hashNoise(seed, boil) * 1.0;
    p.beginShape();
    p.vertex(-8, -12);
    p.bezierVertex(18, -13, 34, -12, 44 + j, -16);
    p.bezierVertex(52 + j, -23, 62 + j, -16, 56 + j, -7);
    p.bezierVertex(70 + j, -6, 72 + j, 14, 52 + j, 16);
    p.bezierVertex(34, 15, 16, 15, -8, 12);
    p.endShape(p.CLOSE);
    p.noStroke();
    p.fill(shadeColor);
    p.beginShape();
    p.vertex(-2, 6);
    p.bezierVertex(20, 8, 40, 10, 52 + j, 10);
    p.bezierVertex(46, 14, 20, 14, -2, 10);
    p.endShape(p.CLOSE);
    p.pop();
    return { x: sx + Math.cos(angle) * (len + 6) * side, y: sy + Math.sin(angle) * (len + 6) };
  }

  function drawTeapotProp(p, x, y, t, pal, boil) {
    const tilt = 0.26 + Math.sin(t * 2.5) * 0.04;
    p.push();
    p.translate(x, y);
    const spX = 64 * Math.cos(tilt) - (-10) * Math.sin(tilt);
    const spY = 64 * Math.sin(tilt) + (-10) * Math.cos(tilt);
    p.fill("#28A5C8");
    p.stroke(pal.ink);
    p.strokeWeight(5);
    p.strokeJoin(p.ROUND);
    p.beginShape();
    p.vertex(spX + 2, spY - 4);
    p.bezierVertex(spX + 58, spY + 6, spX + 76, spY + 86, spX + 78 + Math.sin(t * 7) * 3, spY + 255);
    p.vertex(spX + 54 + Math.sin(t * 7) * 3, spY + 255);
    p.bezierVertex(spX + 52, spY + 92, spX + 38, spY + 18, spX - 4, spY + 8);
    p.endShape(p.CLOSE);
    p.noFill();
    p.stroke("rgba(255, 255, 255, 0.72)");
    p.strokeWeight(4);
    p.strokeCap(p.ROUND);
    p.bezier(spX + 4, spY + 4, spX + 46, spY + 28, spX + 64, spY + 100, spX + 66 + Math.sin(t * 7) * 2, spY + 195);

    p.rotate(tilt);
    p.noFill();
    p.stroke(pal.ink);
    p.strokeWeight(8);
    p.arc(-44, -2, 38, 46, p.HALF_PI, p.PI + p.HALF_PI);
    p.fill("#1E829C");
    p.stroke(pal.ink);
    p.strokeWeight(6);
    p.strokeJoin(p.ROUND);
    p.beginShape();
    p.vertex(36, -6);
    p.vertex(68, -18);
    p.vertex(70, -2);
    p.vertex(38, 16);
    p.endShape(p.CLOSE);
    drawInkBlob(p, 0, 4, 48, 42, { fillColor: "#2596B5", shadeColor: "#186E87", inkColor: pal.ink, strokeW: 6.5, boil, seed: 88, wobble: 1.0, points: 22 });
    p.noFill();
    p.stroke("rgba(255, 255, 255, 0.72)");
    p.strokeWeight(5);
    p.strokeCap(p.ROUND);
    p.arc(-8, -4, 52, 42, p.PI + 0.35, p.PI + 1.25);
    p.fill("#F0C34B");
    p.stroke(pal.ink);
    p.strokeWeight(5);
    p.ellipse(0, -30, 46, 14);
    p.ellipse(0, -40, 18, 15);
    p.pop();
  }

  function drawLightbulbProp(p, x, y, t, pal, boil) {
    const pulse = 1 + Math.sin(t * 8) * 0.07;
    p.push();
    p.translate(x, y);
    p.scale(pulse);
    p.noStroke();
    p.fill("rgba(255, 240, 130, 0.28)");
    p.ellipse(0, -10, 118, 118);
    p.stroke("#FFE97D");
    p.strokeWeight(6);
    p.strokeCap(p.ROUND);
    for (let i = 0; i < 7; i++) {
      const a = -p.PI * 1.15 + (i / 6) * p.PI * 1.3;
      p.line(Math.cos(a) * 38, Math.sin(a) * 38 - 10, Math.cos(a) * 56, Math.sin(a) * 56 - 10);
    }
    drawInkBlob(p, 0, -10, 27, 30, { fillColor: "#FFF29C", shadeColor: "#F2C94C", inkColor: pal.ink, strokeW: 6, boil, seed: 91, wobble: 0.9, points: 20 });
    p.noFill();
    p.stroke("#C96F1A");
    p.strokeWeight(3.5);
    p.beginShape();
    p.vertex(-6, 12);
    p.vertex(-7, -4);
    p.vertex(-2, -10);
    p.vertex(3, -3);
    p.vertex(7, -10);
    p.vertex(6, 12);
    p.endShape();
    p.fill("#C4BDB0");
    p.stroke(pal.ink);
    p.strokeWeight(5.5);
    p.rect(-13, 17, 26, 15, 5);
    p.strokeWeight(3.2);
    p.line(-11, 24, 11, 24);
    p.pop();
  }

  function drawMagnifierProp(p, x, y, t, pal, boil) {
    p.push();
    p.translate(x, y);
    p.rotate(0.26 + Math.sin(t * 3.5) * 0.10);
    p.fill("#9C5D36");
    p.stroke(pal.ink);
    p.strokeWeight(6);
    p.rect(-7, 24, 14, 42, 6);
    p.fill("#E8B842");
    p.stroke(pal.ink);
    p.strokeWeight(6.5);
    p.ellipse(0, 0, 68, 68);
    p.fill("rgba(130, 218, 236, 0.72)");
    p.stroke(pal.ink);
    p.strokeWeight(5);
    p.ellipse(0, 0, 50, 50);
    p.noFill();
    p.stroke("#FFFFFF");
    p.strokeWeight(4.5);
    p.strokeCap(p.ROUND);
    p.arc(0, 0, 34, 34, -2.4, -1.35);
    p.strokeWeight(3.5);
    p.point(10, 10);
    p.pop();
  }

  function drawBroomProp(p, x, y, t, pal, boil) {
    const sw = Math.sin(t * 8.0) * 0.28;
    p.push();
    p.translate(x + 8, y + 6);
    p.rotate(-0.22 + sw);
    p.fill("#A6673A");
    p.stroke(pal.ink);
    p.strokeWeight(5.5);
    p.strokeJoin(p.ROUND);
    p.push();
    p.rotate(-0.42);
    p.rect(-6, -48, 12, 118, 6);
    p.fill("#C94038");
    p.rect(-12, 62, 24, 14, 4);
    p.fill(pal.gold);
    p.beginShape();
    p.vertex(-12, 74);
    p.vertex(12, 74);
    p.vertex(28, 118);
    p.vertex(-28, 118);
    p.endShape(p.CLOSE);
    p.strokeWeight(3.8);
    p.line(-10, 88, -14, 116);
    p.line(0, 86, 0, 116);
    p.line(10, 88, 14, 116);
    p.pop();
    const dustA = 0.45 + 0.35 * Math.sin(t * 8.0);
    p.noStroke();
    p.fill(`rgba(246, 238, 214, ${dustA.toFixed(2)})`);
    p.ellipse(72 + Math.sin(t * 8.0) * 14, 102, 24, 16);
    p.ellipse(92 + Math.sin(t * 8.0) * 18, 92, 16, 12);
    p.pop();
  }

  // =========================================================================
  // CHARACTER 1: 「阿球 / Boing」 — Knit Beanie Round Hero
  // =========================================================================
  function drawBoingCharacter(p, opts) {
    const {
      x = 0, y = 0, scale = 1.0, t = 0, mood = "explain",
      lookX = 0.25, lookY = 0.0, talkAmp = 0.45,
      bodyColor = "#F3EBD0", shadeColor = "#D7C9A2",
      hatColor = "#C94038", hatStripe = "#F0C34B", bootColor = "#1F8BA8",
      prop = null, pal = PALETTES.vintage_red,
    } = opts || {};

    const boil = Math.floor(t * 6);
    const ink = pal.ink || "#151110";
    const k = computeMoodKinematics(mood, t);
    const isBlinking = (t + 0.9) % 3.4 > 3.24 && mood !== "dizzy" && mood !== "joy";

    p.push();
    p.translate(x, y);
    p.scale(scale);

    const shadowScale = clamp(1.0 + k.bobY * 0.012, 0.72, 1.12);
    p.noStroke();
    p.fill("rgba(15, 10, 8, 0.24)");
    p.ellipse(0, 134, 178 * shadowScale, 26 * shadowScale);

    p.translate(0, k.bobY);
    p.rotate(k.bodyRot);
    p.scale(k.sx, k.sy);

    const walkA = mood === "joy" ? Math.sin(t * 8) * 0.22 : mood === "sweat" ? Math.sin(t * 14) * 0.12 : Math.sin(t * 3.2) * 0.05;
    const legSpread = mood === "focus" ? 50 : mood === "sweat" ? 36 : 44;
    drawFoot(p, -legSpread, 88, -0.14 + walkA, -1, bootColor, ink, boil, 11);
    drawFoot(p, legSpread, 88, 0.14 - walkA, 1, bootColor, ink, boil, 12);

    drawArm(p, -96, 12, k.leftArmAng, -1, bodyColor, shadeColor, ink, boil, 21);
    drawEarTuft(p, -103, -12, -1, bodyColor, ink, boil, 31);
    drawEarTuft(p, 103, -12, 1, bodyColor, ink, boil, 32);

    drawInkBlob(p, 0, 2, 106, 98, {
      fillColor: bodyColor, shadeColor, inkColor: ink, strokeW: 7.5, boil, seed: 3, wobble: 1.5, points: 30, pear: 0.06,
    });

    // Cross-hatch shading ticks + belly gleam
    p.push();
    p.stroke("rgba(21, 17, 16, 0.22)");
    p.strokeWeight(3);
    p.strokeCap(p.ROUND);
    for (let h = 0; h < 5; h++) {
      const a = 0.42 + h * 0.21;
      p.line(Math.cos(a) * 83, 2 + Math.sin(a) * 83 * 0.92, Math.cos(a) * 95, 2 + Math.sin(a) * 95 * 0.92);
    }
    p.noFill();
    p.stroke("rgba(255, 255, 250, 0.55)");
    p.strokeWeight(7);
    p.arc(-28, -28, 120, 104, p.PI + 0.35, p.PI + 1.15);
    p.pop();

    // Striped knit beanie + spring pom-pom
    const hatLag = Math.sin(t * 4.6 - 0.5) * 0.08 - k.bodyRot * 0.45;
    p.push();
    p.translate(-10, -86);
    p.rotate(-0.20 + hatLag);
    drawPomPom(p, -6, -54, 24, "#F8F2DF", ink, boil, 41);
    p.fill(hatColor);
    p.stroke(ink);
    p.strokeWeight(6.5);
    p.strokeJoin(p.ROUND);
    p.beginShape();
    p.vertex(-52, 8);
    p.bezierVertex(-48, -48, 42, -48, 52, 8);
    p.endShape(p.CLOSE);
    p.fill(hatStripe);
    p.stroke(ink);
    p.strokeWeight(5);
    p.beginShape();
    p.vertex(-47, -9);
    p.bezierVertex(-14, -18, 14, -18, 47, -9);
    p.vertex(50, 4);
    p.bezierVertex(14, -4, -14, -4, -50, 4);
    p.endShape(p.CLOSE);
    p.fill(hatColor);
    p.stroke(ink);
    p.strokeWeight(6.5);
    p.rect(-58, 0, 116, 22, 11);
    p.stroke("rgba(21, 17, 16, 0.45)");
    p.strokeWeight(3.2);
    for (let rx = -40; rx <= 40; rx += 16) p.line(rx, 5, rx - 2, 17);
    p.pop();

    drawCheekBlush(p, 58, 22);
    drawExpressiveEyes(p, { eyeY: -14, eyeDx: 26, rx: 30, ry: 34, mood, lookX, lookY, isBlinking, lidColor: bodyColor, ink, boil, t });
    drawExpressiveBrows(p, -14, 26, mood, ink);

    // Glossy orange button nose
    p.push();
    p.fill("#EB9244");
    p.stroke(ink);
    p.strokeWeight(5);
    p.ellipse(0, 11, 21, 14.5);
    p.noStroke();
    p.fill("rgba(255, 250, 232, 0.8)");
    p.ellipse(-3.5, 8.5, 6, 3.6);
    p.pop();

    drawExpressiveMouth(p, 31, mood, talkAmp, t, ink, false);
    // Always keep right arm steady at pouring height whenever holding a teapot (even if mood is sweat/explain!)
    const rightAngFinal = prop === "teapot" ? -0.25 + Math.sin(t * 2.5) * 0.05 : k.rightArmAng;
    const handPos = drawArm(p, 96, 12, rightAngFinal, 1, bodyColor, shadeColor, ink, boil, 22);
    attachProp(p, prop, handPos, t, pal, boil);
    drawEmotionFX(p, mood, t, pal, ink, -184);
    p.pop();
  }

  // =========================================================================
  // CHARACTER 2: 「博士鸮 / Professor」 — Bespectacled Vintage Owl Scholar
  // =========================================================================
  function drawOwlWingArm(p, sx, sy, angle, side, bodyColor, shadeColor, ink, boil, seed) {
    const len = 56;
    p.push();
    p.translate(sx, sy);
    p.scale(side, 1);
    p.rotate(angle);
    p.fill(bodyColor);
    p.stroke(ink);
    p.strokeWeight(6.5);
    p.strokeJoin(p.ROUND);
    const j = hashNoise(seed, boil) * 1.0;
    // Feathered curved wing silhouette with 3 scalloped tips
    p.beginShape();
    p.vertex(-8, -14);
    p.bezierVertex(24, -18, 48, -14, 62 + j, -6);
    p.bezierVertex(70 + j, 0, 62 + j, 8, 52 + j, 8);
    p.bezierVertex(62 + j, 12, 54 + j, 20, 42 + j, 16);
    p.bezierVertex(46 + j, 24, 34 + j, 24, 22, 18);
    p.bezierVertex(8, 16, 0, 14, -8, 12);
    p.endShape(p.CLOSE);
    p.noStroke();
    p.fill(shadeColor);
    p.arc(24, 6, 52, 14, 0, p.PI);
    p.pop();
    return { x: sx + Math.cos(angle) * (len + 6) * side, y: sy + Math.sin(angle) * (len + 6) };
  }

  function drawOwlFoot(p, hx, hy, angle, side, ink) {
    p.push();
    p.translate(hx, hy);
    p.rotate(angle);
    p.stroke(ink);
    p.strokeWeight(12);
    p.strokeCap(p.ROUND);
    p.line(0, 0, side * 4, 22);
    p.fill("#E89238");
    p.stroke(ink);
    p.strokeWeight(5.8);
    p.strokeJoin(p.ROUND);
    // 3 plump cartoon bird toes
    for (const [tx, ty, tw] of [[-16 * side, 34, 16], [4 * side, 36, 18], [22 * side, 34, 16]]) {
      p.ellipse(tx, ty, tw, 15);
    }
    p.pop();
  }

  function drawProfessorCharacter(p, opts) {
    const {
      x = 0, y = 0, scale = 1.0, t = 0, mood = "explain",
      lookX = 0.25, lookY = 0.0, talkAmp = 0.45,
      prop = null, pal = PALETTES.vintage_red,
    } = opts || {};

    const bodyColor = "#537C8E";
    const shadeColor = "#3B5B6B";
    const bellyColor = "#F3EBD0";
    const boil = Math.floor(t * 6);
    const ink = pal.ink || "#151110";
    const k = computeMoodKinematics(mood, t);
    const isBlinking = (t + 1.4) % 3.8 > 3.64 && mood !== "dizzy" && mood !== "joy";

    p.push();
    p.translate(x, y);
    p.scale(scale);

    const shadowScale = clamp(1.0 + k.bobY * 0.012, 0.72, 1.12);
    p.noStroke();
    p.fill("rgba(15, 10, 8, 0.24)");
    p.ellipse(0, 134, 174 * shadowScale, 26 * shadowScale);

    p.translate(0, k.bobY);
    p.rotate(k.bodyRot);
    p.scale(k.sx, k.sy);

    const walkA = mood === "joy" ? Math.sin(t * 8) * 0.20 : Math.sin(t * 3.0) * 0.04;
    drawOwlFoot(p, -40, 88, -0.10 + walkA, -1, ink);
    drawOwlFoot(p, 40, 88, 0.10 - walkA, 1, ink);

    drawOwlWingArm(p, -96, 10, k.leftArmAng, -1, bodyColor, shadeColor, ink, boil, 211);

    // Expressive tufted owl ear-horns (perk on aha/focus, droop on sweat!)
    const hornTilt = mood === "sweat" || mood === "dizzy" ? 0.32 : mood === "aha" || mood === "joy" ? -0.16 : 0;
    for (const side of [-1, 1]) {
      p.push();
      p.translate(side * 66, -74);
      p.rotate(side * (0.34 + hornTilt + Math.sin(t * 4.2) * 0.04));
      p.fill(bodyColor);
      p.stroke(ink);
      p.strokeWeight(6.5);
      p.strokeJoin(p.ROUND);
      p.beginShape();
      p.vertex(-18 * side, 16);
      p.bezierVertex(-8 * side, -28, 12 * side, -38, 16 * side, -42);
      p.bezierVertex(24 * side, -16, 20 * side, 6, 12 * side, 22);
      p.endShape(p.CLOSE);
      p.pop();
    }

    // Plump slate-teal feathered body
    drawInkBlob(p, 0, 2, 104, 100, {
      fillColor: bodyColor, shadeColor, inkColor: ink, strokeW: 7.5, boil, seed: 203, wobble: 1.4, points: 30, pear: 0.08,
    });

    // Soft cream belly patch + cute scallop feather marks
    p.push();
    p.fill(bellyColor);
    p.stroke(ink);
    p.strokeWeight(5);
    p.ellipse(0, 50, 120, 82);
    p.noFill();
    p.stroke("rgba(59, 91, 107, 0.55)");
    p.strokeWeight(3.6);
    p.strokeCap(p.ROUND);
    for (const [fx, fy] of [[-26, 62], [0, 66], [26, 62], [-14, 78], [14, 78]]) {
      p.arc(fx, fy, 16, 12, 0.2, p.PI - 0.2);
    }
    p.pop();

    // Cute mini crimson scholar bow-tie cleanly tucked below beak!
    p.push();
    p.translate(0, 52);
    p.fill("#C94038");
    p.stroke(ink);
    p.strokeWeight(4.8);
    p.strokeJoin(p.ROUND);
    p.triangle(-2, 0, -24, -11, -24, 11);
    p.triangle(2, 0, 24, -11, 24, 11);
    p.fill("#F0C34B");
    p.ellipse(0, 0, 13, 13);
    p.pop();

    // Warm golden owl eye-mask rings + expressive eyes
    const eyeY = -16;
    drawExpressiveEyes(p, { eyeY, eyeDx: 30, rx: 28, ry: 31, mood, lookX, lookY, isBlinking, lidColor: bodyColor, ink, boil, t, seedBase: 251 });

    // Iconic round vintage golden wire spectacles!
    p.push();
    p.noFill();
    p.stroke(ink);
    p.strokeWeight(9.5);
    p.ellipse(-30, eyeY, 68, 68);
    p.ellipse(30, eyeY, 68, 68);
    p.line(-2, eyeY - 2, 2, eyeY - 2);
    p.stroke("#F0C34B");
    p.strokeWeight(4.5);
    p.ellipse(-30, eyeY, 68, 68);
    p.ellipse(30, eyeY, 68, 68);
    p.line(-3, eyeY - 2, 3, eyeY - 2);
    // Subtle crisp glass sheen slashes
    p.stroke("rgba(255,255,255,0.65)");
    p.strokeWeight(3.5);
    p.line(-46, eyeY - 14, -36, eyeY - 24);
    p.line(14, eyeY - 14, 24, eyeY - 24);
    p.pop();

    drawExpressiveBrows(p, eyeY - 4, 30, mood, ink);

    // Lip-synced golden diamond owl beak!
    const mOpen = clamp(talkAmp, 0, 1);
    const beakDrop = mood === "joy" || mood === "aha" ? 10 + mOpen * 12 : mood === "focus" ? 1 : mOpen * 14;
    p.push();
    p.stroke(ink);
    p.strokeWeight(5.2);
    p.strokeJoin(p.ROUND);
    if (beakDrop > 3) {
      p.fill("#8C222A");
      p.ellipse(0, 16 + beakDrop * 0.45, 22, 12 + beakDrop);
      p.fill("#D67A22");
      p.triangle(-13, 16, 13, 16, 0, 26 + beakDrop * 0.85);
    }
    p.fill("#F2A03D");
    p.beginShape();
    p.vertex(0, 2);
    p.vertex(17, 15);
    p.vertex(0, 25);
    p.vertex(-17, 15);
    p.endShape(p.CLOSE);
    p.pop();

    const rightAngFinal = prop === "teapot" ? -0.25 + Math.sin(t * 2.5) * 0.05 : k.rightArmAng;
    const handPos = drawOwlWingArm(p, 96, 10, rightAngFinal, 1, bodyColor, shadeColor, ink, boil, 212);
    attachProp(p, prop, handPos, t, pal, boil);
    drawEmotionFX(p, mood, t, pal, ink, -162);
    p.pop();
  }

  // =========================================================================
  // CHARACTER 3: 「团子兔 / Mochi」 — Expressive Floppy-Eared Peach Bunny
  // =========================================================================
  function drawBunnyEar(p, x, y, baseRot, bend, side, bodyColor, ink, boil, seed) {
    p.push();
    p.translate(x, y);
    p.scale(side, 1);
    p.rotate(baseRot);
    p.fill(bodyColor);
    p.stroke(ink);
    p.strokeWeight(6.5);
    p.strokeJoin(p.ROUND);
    const j = hashNoise(seed, boil) * 1.1;
    p.beginShape();
    p.vertex(-16, 6);
    p.bezierVertex(-26, -42, -16 + bend, -98 + j, 6 + bend * 1.15, -104 + j);
    p.bezierVertex(28 + bend * 1.15, -96 + j, 28 + bend * 0.4, -36, 16, 6);
    p.endShape(p.CLOSE);
    // Warm sakura-pink inner ear
    p.fill("#F3A6AA");
    p.noStroke();
    p.beginShape();
    p.vertex(-6, -6);
    p.bezierVertex(-12, -38, -6 + bend * 0.8, -76, 4 + bend * 0.9, -80);
    p.bezierVertex(14 + bend * 0.85, -74, 14 + bend * 0.3, -34, 6, -6);
    p.endShape(p.CLOSE);
    p.pop();
  }

  function drawMochiCharacter(p, opts) {
    const {
      x = 0, y = 0, scale = 1.0, t = 0, mood = "explain",
      lookX = 0.25, lookY = 0.0, talkAmp = 0.45,
      prop = null, pal = PALETTES.vintage_red,
    } = opts || {};

    const bodyColor = "#FCEAD9";
    const shadeColor = "#E6C7AE";
    const boil = Math.floor(t * 6);
    const ink = pal.ink || "#151110";
    const k = computeMoodKinematics(mood, t);
    const isBlinking = (t + 2.1) % 3.2 > 3.04 && mood !== "dizzy" && mood !== "joy";

    p.push();
    p.translate(x, y);
    p.scale(scale);

    const shadowScale = clamp(1.0 + k.bobY * 0.012, 0.72, 1.12);
    p.noStroke();
    p.fill("rgba(15, 10, 8, 0.24)");
    p.ellipse(0, 134, 176 * shadowScale, 26 * shadowScale);

    p.translate(0, k.bobY);
    p.rotate(k.bodyRot);
    p.scale(k.sx, k.sy);

    // Mood-choreographed long floppy bunny ears (positive rot flops OUTWARD & DOWNWARD symmetrically!)
    const earWig = Math.sin(t * 5.2 - 0.4) * 0.07;
    let lRot = 0.08 + earWig;
    let rRot = 0.46 - earWig; // iconic cute asymmetric flop outward!
    let lBend = 6;
    let rBend = 32;
    if (mood === "sweat" || mood === "dizzy") {
      lRot = 1.32 + Math.sin(t * 14) * 0.08;
      rRot = 1.26 - Math.sin(t * 14) * 0.08; // both long ears flopped outward-down in adorable worry!
      lBend = 26;
      rBend = 24;
    } else if (mood === "aha" || mood === "joy") {
      lRot = 0.04 + earWig;
      rRot = 0.04 - earWig; // BOTH ears shoot straight UP!
      lBend = 4;
      rBend = 4;
    } else if (mood === "focus") {
      lRot = 0.04;
      rRot = 0.28;
      lBend = 4;
      rBend = 18;
    }
    drawBunnyEar(p, -44, -84, lRot, lBend, -1, bodyColor, ink, boil, 301);
    drawBunnyEar(p, 44, -84, rRot, rBend, 1, bodyColor, ink, boil, 302);

    const walkA = mood === "joy" ? Math.sin(t * 8) * 0.22 : Math.sin(t * 3.2) * 0.05;
    drawFoot(p, -42, 88, -0.14 + walkA, -1, "#D9594C", ink, boil, 311);
    drawFoot(p, 42, 88, 0.14 - walkA, 1, "#D9594C", ink, boil, 312);

    drawArm(p, -96, 12, k.leftArmAng, -1, bodyColor, shadeColor, ink, boil, 321);

    // Fluffy peach-cream plump body
    drawInkBlob(p, 0, 2, 105, 97, {
      fillColor: bodyColor, shadeColor, inkColor: ink, strokeW: 7.5, boil, seed: 303, wobble: 1.5, points: 30, pear: 0.09,
    });

    // Cute soft mint-teal knotted neckerchief fluttering on lower-left edge!
    p.push();
    p.fill("#2FA39A");
    p.stroke(ink);
    p.strokeWeight(5.2);
    p.strokeJoin(p.ROUND);
    const tailWag = Math.sin(t * 5.0) * 5;
    p.beginShape();
    p.vertex(-68, 66);
    p.bezierVertex(-88, 86 + tailWag, -96, 102 + tailWag, -76, 106 + tailWag);
    p.bezierVertex(-62, 98, -56, 86, -50, 74);
    p.endShape(p.CLOSE);
    p.beginShape();
    p.vertex(-70, 62);
    p.bezierVertex(-26, 84, 26, 84, 70, 62);
    p.bezierVertex(62, 78, 22, 94, 0, 94);
    p.bezierVertex(-22, 94, -62, 78, -70, 62);
    p.endShape(p.CLOSE);
    p.pop();

    drawCheekBlush(p, 58, 20, "rgba(244, 120, 128, 0.50)");
    drawExpressiveEyes(p, { eyeY: -15, eyeDx: 26, rx: 30, ry: 34, mood, lookX, lookY, isBlinking, lidColor: bodyColor, ink, boil, t, seedBase: 351 });
    drawExpressiveBrows(p, -15, 26, mood, ink);

    // Cute pink heart-button bunny nose
    p.push();
    p.fill("#ED7482");
    p.stroke(ink);
    p.strokeWeight(4.8);
    p.strokeJoin(p.ROUND);
    p.beginShape();
    p.vertex(-11, 6);
    p.bezierVertex(-12, 1, 12, 1, 11, 6);
    p.vertex(0, 16);
    p.endShape(p.CLOSE);
    p.pop();

    drawExpressiveMouth(p, 28, mood, talkAmp, t, ink, true);
    const rightAngFinal = prop === "teapot" ? -0.25 + Math.sin(t * 2.5) * 0.05 : k.rightArmAng;
    const handPos = drawArm(p, 96, 12, rightAngFinal, 1, bodyColor, shadeColor, ink, boil, 322);
    attachProp(p, prop, handPos, t, pal, boil);
    drawEmotionFX(p, mood, t, pal, ink, -196);
    p.pop();
  }

  // =========================================================================
  // CHARACTER 4: 「发条豆 / Spark」 — Vintage Retro-CRT Antenna Robot
  // =========================================================================
  function drawRobotArm(p, sx, sy, angle, side, ink, boil, seed) {
    const len = 56;
    p.push();
    p.translate(sx, sy);
    p.scale(side, 1);
    p.rotate(angle);
    // Segmented accordion vintage robot arm
    p.fill("#669E90");
    p.stroke(ink);
    p.strokeWeight(6);
    p.rect(-6, -10, 46, 20, 9);
    p.strokeWeight(3.6);
    p.line(8, -9, 8, 9);
    p.line(20, -9, 20, 9);
    p.line(32, -9, 32, 9);
    // Warm golden brass rounded mitten-claw!
    p.fill("#E8B842");
    p.stroke(ink);
    p.strokeWeight(6);
    p.strokeJoin(p.ROUND);
    p.beginShape();
    p.vertex(38, -14);
    p.bezierVertex(56, -22, 70, -10, 62, -2);
    p.bezierVertex(50, -3, 50, 7, 62, 6);
    p.bezierVertex(70, 14, 54, 24, 38, 14);
    p.endShape(p.CLOSE);
    p.pop();
    return { x: sx + Math.cos(angle) * (len + 6) * side, y: sy + Math.sin(angle) * (len + 6) };
  }

  function drawSparkCharacter(p, opts) {
    const {
      x = 0, y = 0, scale = 1.0, t = 0, mood = "explain",
      lookX = 0.25, lookY = 0.0, talkAmp = 0.45,
      prop = null, pal = PALETTES.vintage_red,
    } = opts || {};

    const bodyColor = "#7EC4B2";
    const shadeColor = "#5B9E8E";
    const screenColor = "#FAF3DA";
    const boil = Math.floor(t * 6);
    const ink = pal.ink || "#151110";
    const k = computeMoodKinematics(mood, t);
    const isBlinking = (t + 0.4) % 3.6 > 3.45 && mood !== "dizzy" && mood !== "joy";

    p.push();
    p.translate(x, y);
    p.scale(scale);

    const shadowScale = clamp(1.0 + k.bobY * 0.012, 0.72, 1.12);
    p.noStroke();
    p.fill("rgba(15, 10, 8, 0.24)");
    p.ellipse(0, 134, 180 * shadowScale, 26 * shadowScale);

    p.translate(0, k.bobY);
    p.rotate(k.bodyRot);
    p.scale(k.sx, k.sy);

    const walkA = mood === "joy" ? Math.sin(t * 8) * 0.20 : Math.sin(t * 3.2) * 0.05;
    drawFoot(p, -44, 88, -0.12 + walkA, -1, "#E0983A", ink, boil, 411);
    drawFoot(p, 44, 88, 0.12 - walkA, 1, "#E0983A", ink, boil, 412);

    drawRobotArm(p, -96, 12, k.leftArmAng, -1, ink, boil, 421);

    // Side brass ear-bolts / rotary knobs
    for (const side of [-1, 1]) {
      p.push();
      p.fill("#E8B842");
      p.stroke(ink);
      p.strokeWeight(6);
      p.rect(side === -1 ? -116 : 96, -22, 20, 38, 8);
      p.pop();
    }

    // Bouncy coiled spring antenna + glowing top bulb!
    const antSway = Math.sin(t * 6.5 - 0.5) * 14 - k.bodyRot * 80;
    const bulbLit = mood === "aha" || mood === "joy";
    p.push();
    p.fill("#E8B842");
    p.stroke(ink);
    p.strokeWeight(5.5);
    p.arc(0, -88, 52, 26, p.PI, p.TWO_PI, p.CHORD);
    p.noFill();
    p.stroke(ink);
    p.strokeWeight(7.5);
    p.strokeCap(p.ROUND);
    p.bezier(0, -98, -14, -112, 16 + antSway * 0.5, -126, antSway, -146);
    if (bulbLit) {
      p.noStroke();
      p.fill("rgba(255, 240, 120, 0.40)");
      p.ellipse(antSway, -158, 66, 66);
    }
    p.fill(bulbLit ? "#FFF07C" : "#D95143");
    p.stroke(ink);
    p.strokeWeight(6);
    p.ellipse(antSway, -158, 32, 32);
    p.noStroke();
    p.fill("rgba(255,255,255,0.75)");
    p.ellipse(antSway - 6, -163, 8, 6);
    p.pop();

    // Chunky vintage retro-TV rounded capsule chassis
    p.push();
    p.fill(bodyColor);
    p.stroke(ink);
    p.strokeWeight(7.5);
    p.strokeJoin(p.ROUND);
    p.rect(-102, -90, 204, 184, 58);
    // Subtle lower chassis shade band
    const ctx = p.drawingContext;
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(-98, -86, 196, 176, 54);
    ctx.clip();
    p.noStroke();
    p.fill(shadeColor);
    p.rect(-106, 66, 212, 34);
    ctx.restore();
    // Re-stroke chassis cleanly
    p.noFill();
    p.stroke(ink);
    p.strokeWeight(7.5);
    p.rect(-102, -90, 204, 184, 58);

    // 4 tiny corner brass rivets
    p.fill("#E8B842");
    p.stroke(ink);
    p.strokeWeight(3.2);
    for (const [rx, ry] of [[-78, -68], [78, -68], [-78, 72], [78, 72]]) {
      p.ellipse(rx, ry, 11, 11);
    }

    // Warm cream retro CRT face screen!
    p.fill(screenColor);
    p.stroke(ink);
    p.strokeWeight(6.5);
    p.rect(-78, -64, 156, 122, 32);
    p.pop();

    drawCheekBlush(p, 48, 16, "rgba(235, 108, 94, 0.36)");
    drawExpressiveEyes(p, { eyeY: -16, eyeDx: 24, rx: 25, ry: 28, mood, lookX, lookY, isBlinking, lidColor: screenColor, ink, boil, t, seedBase: 451 });
    drawExpressiveBrows(p, -16, 24, mood, ink);
    drawExpressiveMouth(p, 20, mood, talkAmp, t, ink, false);

    // Cute glowing chest power bar on lower chassis
    p.push();
    p.fill("#151110");
    p.noStroke();
    p.rect(-36, 68, 72, 13, 6);
    const barW = 24 + clamp(talkAmp, 0.1, 1) * 40;
    p.fill(mood === "sweat" ? "#DC5244" : "#F0C34B");
    p.rect(-32, 71, barW, 7, 4);
    p.pop();

    const rightAngFinal = prop === "teapot" ? -0.25 + Math.sin(t * 2.5) * 0.05 : k.rightArmAng;
    const handPos = drawRobotArm(p, 96, 12, rightAngFinal, 1, ink, boil, 422);
    attachProp(p, prop, handPos, t, pal, boil);
    drawEmotionFX(p, mood, t, pal, ink, -196);
    p.pop();
  }

  // Unified Character Dispatcher — any LLM just writes character: "boing" | "professor" | "mochi" | "spark"
  function drawCharacter(p, opts) {
    const ch = ((opts && opts.character) || "boing").toLowerCase();
    if (ch === "professor" || ch === "owl") return drawProfessorCharacter(p, opts);
    if (ch === "mochi" || ch === "bunny") return drawMochiCharacter(p, opts);
    if (ch === "spark" || ch === "robot") return drawSparkCharacter(p, opts);
    return drawBoingCharacter(p, opts);
  }

  global.DoodleCore = {
    PALETTES,
    mulberry32,
    hashNoise,
    clamp,
    easeOutBack,
    easeOutCubic,
    easeInOutCubic,
    createPaperCache,
    drawInkBlob,
    drawInkLine,
    drawInkRoundedRect,
    drawSpiralEye,
    drawSweatDrop,
    drawComicSpark,
    drawComicArrow,
    drawVintageGear,
    drawWorryKnot,
    drawCharacter,
    drawBoingCharacter,
    drawProfessorCharacter,
    drawMochiCharacter,
    drawSparkCharacter,
  };
})(window);
