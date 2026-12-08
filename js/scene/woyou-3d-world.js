(function (global) {
  'use strict';

  var TWO_PI = Math.PI * 2;

  function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function smoothstep(e0, e1, x) {
    if (Math.abs(e1 - e0) < 1e-6) return x >= e1 ? 1.0 : 0.0;
    var t = clamp((x - e0) / (e1 - e0), 0.0, 1.0);
    return t * t * (3.0 - 2.0 * t);
  }

  function hash2(ix, iz) {
    var n = Math.sin(ix * 127.1 + iz * 311.7) * 43758.5453123;
    return n - Math.floor(n);
  }

  function noise2(x, z) {
    var ix = Math.floor(x), iz = Math.floor(z);
    var fx = x - ix, fz = z - iz;
    var ux = fx * fx * (3.0 - 2.0 * fx);
    var uz = fz * fz * (3.0 - 2.0 * fz);
    return lerp(
      lerp(hash2(ix, iz), hash2(ix + 1, iz), ux),
      lerp(hash2(ix, iz + 1), hash2(ix + 1, iz + 1), ux),
      uz
    );
  }

  function fbm2(x, z, octaves) {
    var val = 0.0, amp = 0.5, freq = 1.0;
    for (var i = 0; i < (octaves || 4); i++) {
      val += amp * noise2(x * freq, z * freq);
      freq *= 2.03;
      amp *= 0.5;
    }
    return val;
  }

  function cloudLobe(x, z) {
    var n1 = noise2(x * 0.08 + 1.3, z * 0.08 - 0.7);
    var n2 = noise2(x * 0.18 - 2.4, z * 0.18 + 1.9);
    var b1 = 1.0 - Math.abs(n1 * 2.0 - 1.0);
    var b2 = 1.0 - Math.abs(n2 * 2.0 - 1.0);
    return b1 * b1 * 0.72 + b2 * 0.28;
  }

  function gaussPeak(x, z, cx, cz, rx, rz, h) {
    var dx = (x - cx) / rx, dz = (z - cz) / rz;
    var d2 = dx * dx + dz * dz;
    if (d2 > 14.0) return 0.0;
    return h * Math.exp(-d2);
  }

  function segDistSq(px, pz, ax, az, bx, bz) {
    var vx = bx - ax, vz = bz - az;
    var wx = px - ax, wz = pz - az;
    var len2 = vx * vx + vz * vz;
    var t = len2 > 1e-6 ? clamp((wx * vx + wz * vz) / len2, 0.0, 1.0) : 0.0;
    var cx = ax + vx * t, cz = az + vz * t;
    var dx = px - cx, dz = pz - cz;
    return dx * dx + dz * dz;
  }

  function makeRng(seed) {
    var s = seed >>> 0;
    return function () {
      s = (Math.imul(1664525, s) + 1013904223) >>> 0;
      return s / 4294967296;
    };
  }

  function applySRGB(THREE, tex) {
    if (!tex) return tex;
    if ('colorSpace' in tex && THREE.SRGBColorSpace) tex.colorSpace = THREE.SRGBColorSpace;
    else if ('encoding' in tex && THREE.sRGBEncoding) tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  // =========================================================================
  // 1. Pure Northern Song Chinese Ink-Brush Textures (100% 国画毛笔勾皴点染)
  // =========================================================================
  function createSoftInkWashCanvas() {
    var c = document.createElement('canvas');
    c.width = 512; c.height = 512;
    var ctx = c.getContext('2d');
    if (!ctx) return c;
    var rng = makeRng(107205);
    ctx.fillStyle = '#c1b184';
    ctx.fillRect(0, 0, 512, 512);
    ctx.lineCap = 'round';
    var i, x, y, r, ox, oy;
    // Layered wet Song silk ink-and-ochre washes
    for (i = 0; i < 200; i++) {
      x = rng() * 512; y = rng() * 512; r = 24 + rng() * 64;
      var dark = rng() > 0.44;
      var col = dark ? 'rgba(46, 40, 29, ' + (0.05 + rng() * 0.09).toFixed(3) + ')'
                     : 'rgba(224, 212, 174, ' + (0.05 + rng() * 0.08).toFixed(3) + ')';
      for (ox = -512; ox <= 512; ox += 512) {
        for (oy = -512; oy <= 512; oy += 512) {
          if (x + ox + r < 0 || x + ox - r > 512 || y + oy + r < 0 || y + oy - r > 512) continue;
          var g = ctx.createRadialGradient(x + ox, y + oy, r * 0.1, x + ox, y + oy, r);
          g.addColorStop(0, col);
          g.addColorStop(1, 'rgba(184, 169, 128, 0)');
          ctx.fillStyle = g;
          ctx.beginPath(); ctx.arc(x + ox, y + oy, r, 0, TWO_PI); ctx.fill();
        }
      }
    }
    // Dry-brush Juanyun-cun sweeping brush hair strokes (卷云干擦笔触)
    for (i = 0; i < 280; i++) {
      x = rng() * 512; y = rng() * 512;
      var len = 28 + rng() * 64, ang = -0.55 + (rng() - 0.5) * 0.9;
      ctx.strokeStyle = 'rgba(34, 30, 22, ' + (0.10 + rng() * 0.18).toFixed(3) + ')';
      ctx.lineWidth = 1.0 + rng() * 2.2;
      for (ox = -512; ox <= 512; ox += 512) {
        ctx.beginPath();
        ctx.moveTo(x + ox, y);
        ctx.quadraticCurveTo(x + ox + Math.cos(ang - 0.35) * len * 0.55, y + Math.sin(ang - 0.35) * len * 0.55, x + ox + Math.cos(ang) * len, y + Math.sin(ang) * len);
        ctx.stroke();
      }
    }
    // Crisp Song black-ink moss dots (焦墨点苔)
    for (i = 0; i < 640; i++) {
      x = rng() * 512; y = rng() * 512;
      ctx.fillStyle = (rng() > 0.25)
        ? 'rgba(24, 21, 16, ' + (0.22 + rng() * 0.32).toFixed(2) + ')'
        : 'rgba(62, 68, 42, ' + (0.18 + rng() * 0.24).toFixed(2) + ')';
      ctx.beginPath();
      ctx.ellipse(x, y, 1.5 + rng() * 3.4, 1.0 + rng() * 2.0, rng() * Math.PI, 0, TWO_PI);
      ctx.fill();
    }
    return c;
  }

  // Calligraphic Guo Xi Crab-Claw Bare Early-Spring Tree (中锋顿挫蟹爪寒林 · 微萌嫩芽)
  function createCrabClawTreeCanvas(seed) {
    var c = document.createElement('canvas');
    c.width = 512; c.height = 512;
    var ctx = c.getContext('2d');
    if (!ctx) return c;
    var rng = makeRng(seed || 10721);
    ctx.clearRect(0, 0, 512, 512);
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';

    function drawBranch(x0, y0, angle, len, width, depth) {
      if (depth <= 0 || len < 7) return;
      var midA = angle + (rng() - 0.5) * 0.42;
      var mx = x0 + Math.cos(midA) * len * 0.52;
      var my = y0 + Math.sin(midA) * len * 0.52;
      var x1 = x0 + Math.cos(angle) * len;
      var y1 = y0 + Math.sin(angle) * len;

      // Double-outlined Song tree bark (双勾树干 + 淡赭石染心) on thick limbs!
      if (width > 5.2) {
        ctx.strokeStyle = '#1b1813';
        ctx.lineWidth = width;
        ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo(mx, my, x1, y1); ctx.stroke();
        ctx.strokeStyle = '#9c8a62';
        ctx.lineWidth = width * 0.46;
        ctx.beginPath(); ctx.moveTo(x0 - width * 0.08, y0); ctx.quadraticCurveTo(mx - width * 0.08, my, x1 - width * 0.06, y1); ctx.stroke();
      } else {
        ctx.strokeStyle = depth >= 2 ? '#201c16' : '#2a251d';
        ctx.lineWidth = width;
        ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo(mx, my, x1, y1); ctx.stroke();
      }

      if (depth <= 2) {
        for (var cl = 0; cl < 2; cl++) {
          var clawA = angle + (cl === 0 ? -0.72 : 0.76) + (rng() - 0.5) * 0.28;
          var clawLen = len * (0.50 + rng() * 0.28);
          var cx1 = x1 + Math.cos(clawA) * clawLen;
          var cy1 = y1 + Math.sin(clawA) * clawLen + clawLen * 0.25;
          ctx.strokeStyle = '#241f18';
          ctx.lineWidth = Math.max(1.2, width * 0.52);
          ctx.beginPath(); ctx.moveTo(x1, y1); ctx.quadraticCurveTo((x1 + cx1) * 0.5, (y1 + cy1) * 0.5 - 4, cx1, cy1); ctx.stroke();
          if (rng() > 0.56) {
            ctx.fillStyle = 'rgba(116, 124, 68, 0.78)';
            ctx.beginPath(); ctx.ellipse(cx1, cy1, 3.0, 1.5, clawA, 0, TWO_PI); ctx.fill();
          }
        }
      }

      var children = depth >= 4 ? 3 : 2;
      for (var ch = 0; ch < children; ch++) {
        var spread = (ch - (children - 1) * 0.5) * (0.60 + rng() * 0.36);
        var startT = 0.66 + rng() * 0.34;
        drawBranch(
          lerp(x0, x1, startT), lerp(y0, y1, startT),
          angle + spread + (rng() - 0.5) * 0.22,
          len * (0.64 + rng() * 0.16), Math.max(1.25, width * 0.60), depth - 1
        );
      }
    }

    // Crisp Song moss dots at root base (树根焦墨点苔)
    for (var m = 0; m < 18; m++) {
      ctx.fillStyle = 'rgba(26, 22, 16, 0.82)';
      ctx.beginPath(); ctx.ellipse(256 + (rng() - 0.5) * 58, 490 + (rng() - 0.5) * 12, 4.2, 2.2, (rng() - 0.5) * 0.6, 0, TWO_PI); ctx.fill();
    }
    drawBranch(256, 492, -Math.PI * 0.5 + (rng() - 0.5) * 0.22, 116, 16.5, 5);
    return c;
  }

  // Authentic Northern Song Pepper-Dot & Jiezi-Dot Ink Shrubs (胡椒点/介字点水墨灌丛 — ZERO blurry circles!)
  function createPepperDotShrubCanvas(seed) {
    var c = document.createElement('canvas');
    c.width = 256; c.height = 256;
    var ctx = c.getContext('2d');
    if (!ctx) return c;
    var rng = makeRng(seed || 40721);
    ctx.clearRect(0, 0, 256, 256);
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';

    for (var b = 0; b < 11; b++) {
      var bx = 64 + rng() * 128, by = 242;
      var ang = -Math.PI * 0.5 + (rng() - 0.5) * 1.35;
      var len = 62 + rng() * 92;
      var mx = bx + Math.cos(ang + (rng() - 0.5) * 0.5) * len * 0.55;
      var my = by + Math.sin(ang) * len * 0.55;
      var ex = bx + Math.cos(ang) * len, ey = by + Math.sin(ang) * len;

      ctx.strokeStyle = '#211d16'; ctx.lineWidth = 3.2 + rng() * 2.2;
      ctx.beginPath(); ctx.moveTo(bx, by); ctx.quadraticCurveTo(mx, my, ex, ey); ctx.stroke();

      // Secondary crooked twigs
      for (var tw = 0; tw < 3; tw++) {
        var tt = 0.4 + rng() * 0.55;
        var tx0 = lerp(bx, ex, tt), ty0 = lerp(by, ey, tt);
        var ta = ang + (tw % 2 === 0 ? -0.7 : 0.7) + (rng() - 0.5) * 0.3;
        var tl = 22 + rng() * 34;
        var tx1 = tx0 + Math.cos(ta) * tl, ty1 = ty0 + Math.sin(ta) * tl;
        ctx.lineWidth = 1.6 + rng() * 1.0;
        ctx.beginPath(); ctx.moveTo(tx0, ty0); ctx.lineTo(tx1, ty1); ctx.stroke();

        // Crisp Song pepper-dots & 3-stroke Jiezi leaf clusters (胡椒点 + 介字点笔触!)
        for (var d = 0; d < 14; d++) {
          var dx = lerp(tx0, tx1, rng()) + (rng() - 0.5) * 28;
          var dy = lerp(ty0, ty1, rng()) + (rng() - 0.5) * 24;
          ctx.fillStyle = (rng() > 0.32) ? 'rgba(24, 23, 17, 0.90)' : 'rgba(66, 72, 43, 0.85)';
          ctx.beginPath();
          ctx.ellipse(dx, dy, 3.4 + rng() * 3.8, 1.7 + rng() * 1.8, (rng() - 0.5) * 1.8, 0, TWO_PI);
          ctx.fill();
        }
      }
    }
    return c;
  }

  // Calligraphic Orchid/Bamboo-Stroke Shoreline Reeds (兰叶描水墨枯苇)
  function createOrchidStrokeReedCanvas() {
    var c = document.createElement('canvas');
    c.width = 256; c.height = 256;
    var ctx = c.getContext('2d');
    if (!ctx) return c;
    var rng = makeRng(30721);
    ctx.clearRect(0, 0, 256, 256);
    ctx.lineCap = 'round';
    for (var i = 0; i < 38; i++) {
      var sx = 42 + rng() * 172, sy = 246;
      var h = 84 + rng() * 138, sway = (rng() - 0.5) * 82;
      ctx.strokeStyle = (rng() > 0.28)
        ? 'rgba(38, 33, 23, ' + (0.76 + rng() * 0.20).toFixed(2) + ')'
        : 'rgba(84, 88, 52, ' + (0.72 + rng() * 0.22).toFixed(2) + ')';
      ctx.lineWidth = 1.6 + rng() * 2.2;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.quadraticCurveTo(sx + sway * 0.42, sy - h * 0.56, sx + sway, sy - h);
      ctx.stroke();
      if (rng() > 0.65) {
        // Calligraphic dry-brush reed plume strokes (飞白芦穗)
        ctx.strokeStyle = 'rgba(156, 142, 104, 0.82)'; ctx.lineWidth = 1.4;
        for (var p = -2; p <= 2; p++) {
          ctx.beginPath();
          ctx.moveTo(sx + sway, sy - h);
          ctx.lineTo(sx + sway + sway * 0.12 + p * 3.5, sy - h - 14 - Math.abs(p) * 2);
          ctx.stroke();
        }
      }
    }
    return c;
  }

  // Hand-Painted Song Ink-Brush Wooden Plankway Deck & Crooked Branch Railings (matching obj_wood_bridge!)
  function createInkPlankDeckCanvas() {
    var c = document.createElement('canvas');
    c.width = 256; c.height = 512;
    var ctx = c.getContext('2d');
    if (!ctx) return c;
    var rng = makeRng(90721);
    ctx.clearRect(0, 0, 256, 512);
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';

    // Longitudinal Song timber side stringers
    ctx.fillStyle = '#8b734b';
    ctx.fillRect(18, 0, 220, 512);
    ctx.strokeStyle = '#1e1912'; ctx.lineWidth = 4.5;
    ctx.beginPath(); ctx.moveTo(18, 0); ctx.lineTo(18, 512); ctx.moveTo(238, 0); ctx.lineTo(238, 512); ctx.stroke();

    // 16 hand-drawn wooden cross-planks with ink outlines & dry-brush wood grain!
    var planks = 16, ph = 512 / planks;
    for (var i = 0; i < planks; i++) {
      var y0 = i * ph + 2, y1 = (i + 1) * ph - 2;
      var g = ctx.createLinearGradient(16, y0, 240, y1);
      g.addColorStop(0, i % 2 === 0 ? '#a88f62' : '#9c8356');
      g.addColorStop(0.5, '#ba9f6f');
      g.addColorStop(1, '#8c744c');
      ctx.fillStyle = g;
      ctx.strokeStyle = '#1d1812';
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.rect(12 + (rng() - 0.5) * 3, y0, 232 + (rng() - 0.5) * 4, y1 - y0);
      ctx.fill(); ctx.stroke();

      // Dry-brush wood grain lines
      ctx.strokeStyle = 'rgba(42, 34, 22, 0.45)'; ctx.lineWidth = 1.2;
      for (var w = 0; w < 3; w++) {
        var wy = lerp(y0 + 5, y1 - 5, (w + 0.5) / 3);
        ctx.beginPath();
        ctx.moveTo(22, wy);
        ctx.quadraticCurveTo(128, wy + (rng() - 0.5) * 4, 234, wy);
        ctx.stroke();
      }
    }
    return c;
  }

  function createInkRailingCanvas() {
    var c = document.createElement('canvas');
    c.width = 512; c.height = 192;
    var ctx = c.getContext('2d');
    if (!ctx) return c;
    var rng = makeRng(91721);
    ctx.clearRect(0, 0, 512, 192);
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';

    function strokeTimber(x0, y0, x1, y1, w) {
      var mx = (x0 + x1) * 0.5 + (rng() - 0.5) * 6;
      var my = (y0 + y1) * 0.5 + (rng() - 0.5) * 5;
      ctx.strokeStyle = '#1d1812'; ctx.lineWidth = w + 3.6;
      ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo(mx, my, x1, y1); ctx.stroke();
      ctx.strokeStyle = '#9e8458'; ctx.lineWidth = w;
      ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo(mx, my, x1, y1); ctx.stroke();
    }

    // Crooked rustic wooden handrail bars & upright posts (matching obj_wood_bridge!)
    for (var p = 0; p <= 4; p++) {
      var px = 12 + p * 122;
      strokeTimber(px, 186, px + (rng() - 0.5) * 6, 26, 7.5);
      if (p < 4) {
        strokeTimber(px, 42, px + 122, 42, 6.2);
        strokeTimber(px, 106, px + 122, 106, 5.5);
      }
    }
    return c;
  }

  // =========================================================================
  // 2. Authentic Song Gongbi-Ink Figures (matching obj_wood_bridge & obj_fishing_boat!)
  // =========================================================================
  function paintSongGarment(ctx, pts, topCol, botCol, folds) {
    var minY = 999, maxY = -999;
    for (var i = 0; i < pts.length; i++) {
      if (pts[i][1] < minY) minY = pts[i][1];
      if (pts[i][1] > maxY) maxY = pts[i][1];
    }
    var g = ctx.createLinearGradient(0, minY, 0, maxY);
    g.addColorStop(0, topCol); g.addColorStop(1, botCol);
    ctx.fillStyle = g;
    ctx.strokeStyle = 'rgba(28, 23, 17, 0.92)';
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (var j = 1; j < pts.length; j++) ctx.lineTo(pts[j][0], pts[j][1]);
    ctx.closePath();
    ctx.fill(); ctx.stroke();
    if (folds) {
      ctx.strokeStyle = 'rgba(36, 30, 21, 0.55)'; ctx.lineWidth = 1.3;
      for (var f = 0; f < folds.length; f++) {
        var fl = folds[f];
        ctx.beginPath(); ctx.moveTo(fl[0], fl[1]); ctx.quadraticCurveTo(fl[2], fl[3], fl[4], fl[5]); ctx.stroke();
      }
    }
  }

  function paintBambooHat(ctx, cx, cy, rx, h) {
    var hg = ctx.createLinearGradient(cx - rx, cy - h, cx + rx, cy + 4);
    hg.addColorStop(0, '#cfc094'); hg.addColorStop(0.55, '#b29e70'); hg.addColorStop(1, '#84724e');
    ctx.fillStyle = hg; ctx.strokeStyle = '#241e15'; ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(cx - rx, cy + 2);
    ctx.quadraticCurveTo(cx - rx * 0.28, cy - h * 0.95, cx, cy - h);
    ctx.quadraticCurveTo(cx + rx * 0.28, cy - h * 0.95, cx + rx, cy + 2);
    ctx.quadraticCurveTo(cx, cy + 7, cx - rx, cy + 2);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = 'rgba(42, 34, 22, 0.40)'; ctx.lineWidth = 1.0;
    for (var s = -2; s <= 2; s++) {
      ctx.beginPath(); ctx.moveTo(cx, cy - h + 2); ctx.lineTo(cx + s * (rx * 0.34), cy + 3); ctx.stroke();
    }
  }

  function paintGroundShadow(ctx, cx, cy, rx) {
    var g = ctx.createRadialGradient(cx, cy, 2, cx, cy, rx);
    g.addColorStop(0, 'rgba(38, 32, 22, 0.36)');
    g.addColorStop(1, 'rgba(38, 32, 22, 0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.ellipse(cx, cy, rx, rx * 0.22, 0, 0, TWO_PI); ctx.fill();
  }

  function createReturningFamilyCanvas() {
    var c = document.createElement('canvas');
    c.width = 512; c.height = 240;
    var ctx = c.getContext('2d');
    if (!ctx) return c;
    ctx.clearRect(0, 0, 512, 240);
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';

    // 1. Little trotting village dog ahead (小狗)
    paintGroundShadow(ctx, 424, 214, 28);
    paintSongGarment(ctx, [[402, 192], [408, 181], [430, 179], [439, 188], [434, 198], [412, 199]], '#a69068', '#7d6947', [[412, 186, 420, 191, 430, 189]]);
    ctx.strokeStyle = '#282016'; ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(409, 197); ctx.lineTo(403, 212); ctx.moveTo(416, 197); ctx.lineTo(418, 213);
    ctx.moveTo(428, 196); ctx.lineTo(426, 212); ctx.moveTo(434, 194); ctx.lineTo(442, 210);
    ctx.stroke();
    ctx.fillStyle = '#96805a'; ctx.strokeStyle = '#221c14'; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.ellipse(441, 178, 9, 6.5, 0.15, 0, TWO_PI); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(435, 173); ctx.lineTo(431, 165); ctx.lineTo(439, 171); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(402, 186); ctx.quadraticCurveTo(391, 172, 400, 164); ctx.stroke();

    // 2. Pole-carrying returning man (挑担男子)
    paintGroundShadow(ctx, 294, 215, 52);
    paintSongGarment(ctx, [[280, 168], [293, 168], [286, 208], [271, 209]], '#736950', '#504836', null);
    paintSongGarment(ctx, [[294, 168], [308, 168], [318, 208], [303, 209]], '#6b6149', '#4a4332', null);
    paintSongGarment(ctx, [[281, 118], [306, 119], [316, 174], [272, 175]], '#b5a882', '#897d5d', [
      [292, 122, 289, 146, 281, 172], [298, 124, 304, 148, 309, 171], [278, 149, 294, 153, 310, 149]
    ]);
    paintSongGarment(ctx, [[298, 124], [315, 115], [322, 124], [304, 134]], '#aba07b', '#837758', null);
    ctx.fillStyle = '#d3c298'; ctx.strokeStyle = '#221c14'; ctx.lineWidth = 1.7;
    ctx.beginPath(); ctx.arc(294, 108, 7.6, 0, TWO_PI); ctx.fill(); ctx.stroke();
    paintBambooHat(ctx, 294, 103, 26, 17);
    ctx.strokeStyle = '#2d2418'; ctx.lineWidth = 3.2;
    ctx.beginPath(); ctx.moveTo(222, 126); ctx.quadraticCurveTo(294, 110, 366, 127); ctx.stroke();
    var bxList = [228, 360];
    for (var bi = 0; bi < 2; bi++) {
      var bx = bxList[bi];
      ctx.strokeStyle = 'rgba(36, 29, 20, 0.78)'; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.moveTo(bx, 126); ctx.lineTo(bx - 13, 166); ctx.moveTo(bx, 126); ctx.lineTo(bx + 13, 166); ctx.stroke();
      paintSongGarment(ctx, [[bx - 17, 165], [bx + 17, 165], [bx + 12, 191], [bx - 12, 191]], '#c2ae7e', '#917f58', [
        [bx - 15, 173, bx, 176, bx + 15, 173], [bx - 13, 182, bx, 185, bx + 13, 182]
      ]);
    }

    // 3. Mother cradling infant & leading toddler (抱孩牵孩妇人)
    paintGroundShadow(ctx, 114, 215, 62);
    paintSongGarment(ctx, [[122, 146], [150, 146], [158, 212], [112, 212]], '#bda97e', '#917e58', [
      [130, 150, 127, 180, 122, 209], [140, 150, 142, 180, 145, 209]
    ]);
    paintSongGarment(ctx, [[124, 117], [148, 119], [152, 152], [119, 152]], '#968c72', '#756c55', [[136, 122, 134, 136, 132, 150]]);
    paintSongGarment(ctx, [[124, 124], [104, 145], [109, 153], [128, 138]], '#988e73', '#776e57', null);
    ctx.fillStyle = '#d3c298'; ctx.strokeStyle = '#221c14'; ctx.lineWidth = 1.7;
    ctx.beginPath(); ctx.arc(136, 107, 7.6, 0, TWO_PI); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#221d16'; ctx.beginPath(); ctx.arc(131, 102, 5.8, 0, TWO_PI); ctx.fill();
    paintSongGarment(ctx, [[137, 128], [157, 134], [153, 149], [133, 142]], '#ad7156', '#82513b', [[140, 134, 146, 139, 152, 143]]);
    ctx.fillStyle = '#dacba4'; ctx.strokeStyle = '#221c14'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.arc(154, 130, 4.9, 0, TWO_PI); ctx.fill(); ctx.stroke();

    paintSongGarment(ctx, [[75, 192], [83, 192], [79, 211], [70, 211]], '#7a7056', '#564e3b', null);
    paintSongGarment(ctx, [[83, 192], [91, 192], [96, 211], [86, 211]], '#736a51', '#514937', null);
    paintSongGarment(ctx, [[72, 156], [94, 156], [98, 196], [68, 196]], '#cec098', '#a59772', [[82, 160, 82, 178, 81, 194]]);
    paintSongGarment(ctx, [[91, 160], [106, 147], [109, 154], [94, 169]], '#c8ba92', '#9e906b', null);
    ctx.fillStyle = '#d3c298'; ctx.strokeStyle = '#221c14'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.arc(83, 147, 6.4, 0, TWO_PI); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#221d16'; ctx.beginPath(); ctx.arc(79, 142, 3.2, 0, TWO_PI); ctx.arc(87, 143, 3.0, 0, TWO_PI); ctx.fill();
    return c;
  }

  function createFishermenNetCanvas() {
    var c = document.createElement('canvas');
    c.width = 512; c.height = 240;
    var ctx = c.getContext('2d');
    if (!ctx) return c;
    ctx.clearRect(0, 0, 512, 240);
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';

    paintGroundShadow(ctx, 108, 215, 42);
    paintGroundShadow(ctx, 232, 215, 42);
    paintGroundShadow(ctx, 368, 215, 92);

    // Hand-drawn ink-outlined Song bamboo drying rack & knotted net!
    function bambooPole(x0, y0, x1, y1, w) {
      ctx.strokeStyle = '#1e1912'; ctx.lineWidth = w + 3.2;
      ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
      ctx.strokeStyle = '#9e8659'; ctx.lineWidth = w;
      ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
    }
    bambooPole(274, 216, 286, 62, 4.2);
    bambooPole(460, 214, 448, 66, 4.2);
    bambooPole(268, 72, 466, 76, 3.8);
    bambooPole(278, 178, 256, 215, 2.6);
    bambooPole(454, 180, 476, 214, 2.6);

    ctx.fillStyle = 'rgba(54, 47, 34, 0.22)';
    ctx.beginPath();
    ctx.moveTo(288, 74); ctx.lineTo(444, 76);
    ctx.quadraticCurveTo(436, 162, 398, 194);
    ctx.quadraticCurveTo(358, 176, 310, 196);
    ctx.quadraticCurveTo(288, 154, 288, 74);
    ctx.fill();
    ctx.strokeStyle = 'rgba(32, 27, 19, 0.68)'; ctx.lineWidth = 1.3;
    for (var nx = 294; nx <= 438; nx += 12) {
      ctx.beginPath(); ctx.moveTo(nx, 75); ctx.quadraticCurveTo(nx - 5, 136, nx - 2, 190); ctx.stroke();
    }
    for (var ny = 88; ny <= 182; ny += 14) {
      ctx.beginPath(); ctx.moveTo(290, ny); ctx.quadraticCurveTo(366, ny + 11, 440, ny - 2); ctx.stroke();
    }

    paintSongGarment(ctx, [[96, 172], [108, 172], [100, 211], [86, 211]], '#706750', '#4f4837', null);
    paintSongGarment(ctx, [[108, 172], [120, 172], [130, 211], [115, 211]], '#6a614b', '#4a4333', null);
    paintSongGarment(ctx, [[92, 116], [120, 118], [126, 178], [86, 178]], '#c8ba93', '#9d8f6a', [[104, 120, 102, 148, 97, 175], [90, 152, 108, 155, 124, 152]]);
    paintSongGarment(ctx, [[86, 124], [72, 142], [79, 150], [95, 136]], '#bfb189', '#948662', null);
    ctx.fillStyle = '#d3c298'; ctx.strokeStyle = '#221c14'; ctx.lineWidth = 1.7;
    ctx.beginPath(); ctx.arc(106, 107, 7.6, 0, TWO_PI); ctx.fill(); ctx.stroke();
    paintBambooHat(ctx, 106, 102, 26, 17);
    ctx.strokeStyle = '#2d2418'; ctx.lineWidth = 3.0;
    ctx.beginPath(); ctx.moveTo(56, 162); ctx.lineTo(152, 72); ctx.stroke();

    paintSongGarment(ctx, [[218, 172], [231, 172], [225, 212], [212, 212]], '#5d6051', '#414438', null);
    paintSongGarment(ctx, [[231, 172], [244, 172], [250, 212], [237, 212]], '#585b4c', '#3d4034', null);
    paintSongGarment(ctx, [[214, 118], [244, 120], [249, 178], [210, 178]], '#8c8f78', '#686b57', [[228, 122, 230, 148, 232, 176], [213, 150, 230, 154, 247, 150]]);
    paintSongGarment(ctx, [[241, 125], [284, 123], [284, 133], [241, 138]], '#8a8d76', '#676a56', null);
    paintSongGarment(ctx, [[239, 137], [282, 142], [281, 150], [238, 147]], '#7f826c', '#5e614e', null);
    ctx.fillStyle = '#d3c298'; ctx.strokeStyle = '#221c14'; ctx.lineWidth = 1.7;
    ctx.beginPath(); ctx.arc(232, 109, 7.6, 0, TWO_PI); ctx.fill(); ctx.stroke();
    paintBambooHat(ctx, 232, 104, 26, 17);
    return c;
  }

  function createTravelerCanvas(isWoodcutter) {
    var c = document.createElement('canvas');
    c.width = 160; c.height = 220;
    var ctx = c.getContext('2d');
    if (!ctx) return c;
    ctx.clearRect(0, 0, 160, 220);
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    paintGroundShadow(ctx, 82, 204, 30);
    paintSongGarment(ctx, [[70, 156], [82, 156], [74, 201], [62, 201]], '#6a604a', '#4a4333', null);
    paintSongGarment(ctx, [[82, 156], [94, 156], [102, 200], [90, 201]], '#635944', '#453e2f', null);
    if (isWoodcutter) {
      paintSongGarment(ctx, [[40, 114], [66, 98], [82, 114], [54, 134]], '#8c744e', '#5d4b31', [[44, 118, 60, 110, 76, 104], [48, 125, 64, 116, 80, 110]]);
    }
    paintSongGarment(ctx, [[67, 98], [96, 100], [102, 162], [62, 162]], isWoodcutter ? '#a9956b' : '#cabd96', isWoodcutter ? '#7e6e4c' : '#9e916c', [[81, 104, 80, 132, 78, 159]]);
    paintSongGarment(ctx, [[90, 108], [107, 124], [101, 132], [86, 118]], isWoodcutter ? '#a28e65' : '#c2b58e', isWoodcutter ? '#796948' : '#958864', null);
    ctx.fillStyle = '#d3c298'; ctx.strokeStyle = '#221c14'; ctx.lineWidth = 1.7;
    ctx.beginPath(); ctx.arc(82, 88, 8.0, 0, TWO_PI); ctx.fill(); ctx.stroke();
    paintBambooHat(ctx, 82, 83, 25, 17);
    ctx.strokeStyle = '#2d2418'; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.moveTo(98, 114); ctx.lineTo(116, 202); ctx.stroke();
    return c;
  }

  function createSoftMistPlumeCanvas() {
    var c = document.createElement('canvas');
    c.width = 256; c.height = 160;
    var ctx = c.getContext('2d');
    if (!ctx) return c;
    ctx.clearRect(0, 0, 256, 160);
    var blobs = [[128, 86, 86, 0.54], [84, 92, 58, 0.40], [174, 88, 60, 0.40], [112, 68, 50, 0.32], [150, 72, 48, 0.28]];
    for (var i = 0; i < blobs.length; i++) {
      var b = blobs[i];
      var g = ctx.createRadialGradient(b[0], b[1], b[2] * 0.08, b[0], b[1], b[2]);
      g.addColorStop(0, 'rgba(244, 238, 220, ' + b[3] + ')');
      g.addColorStop(0.55, 'rgba(232, 224, 200, ' + (b[3] * 0.48).toFixed(3) + ')');
      g.addColorStop(1, 'rgba(222, 214, 188, 0)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(b[0], b[1], b[2], 0, TWO_PI); ctx.fill();
    }
    return c;
  }

  // =========================================================================
  // 3. Verified Zero-Occlusion 3D Early Spring Topography (240x240)
  // =========================================================================
  function riverMainCenterX(z) {
    var bendLeft = smoothstep(30.0, -38.0, z) * -36.0;
    return -0.5 + bendLeft + Math.sin(z * 0.065) * 2.2;
  }

  function sampleTerrainHeight(x, z) {
    var nCoarse = fbm2(x * 0.026 + 4.1, z * 0.026 - 2.7, 4);
    var nCloud = cloudLobe(x, z);
    var nFine = fbm2(x * 0.13 - 5.2, z * 0.13 + 3.4, 3);

    var h = 1.4 + (nCoarse - 0.36) * 4.0 + (nFine - 0.5) * 1.0;

    h += gaussPeak(x, z, 0.0, -48.5, 18.5, 14.5, 38.0);
    h += gaussPeak(x, z, -4.5, -46.5, 11.5, 9.5, 13.0);
    h += gaussPeak(x, z, 8.0, -51.5, 11.5, 10.0, 16.5);
    h += gaussPeak(x, z, -22.5, -49.5, 14.0, 11.5, 22.0);
    h += gaussPeak(x, z, 17.5, -48.5, 12.5, 11.0, 21.0);
    // Gentle ascending saddle bridging mid-ridge into the 1072 Main Summit without blocking its misty waist!
    h += gaussPeak(x, z, -4.5, -28.5, 13.0, 11.0, 14.5);
    h += gaussPeak(x, z,  8.8, -27.5, 11.0, 10.0, 15.0);
    h += gaussPeak(x, z, -22.5, -25.0, 12.8, 11.2, 14.5);

    h += gaussPeak(x, z, 40.5, -23.5, 12.0, 14.0, 29.0);
    h += gaussPeak(x, z, 34.5, -39.0, 13.5, 12.5, 33.0);
    h += gaussPeak(x, z, 22.5, -26.5, 8.8, 7.4, 17.0);
    h += gaussPeak(x, z, 19.6, -16.8, 5.0, 4.0, 7.8);
    h += gaussPeak(x, z, 17.8, -10.6, 4.4, 3.4, 5.0);

    h += gaussPeak(x, z, -24.5, 27.0, 9.8, 8.6, 5.0);
    h += gaussPeak(x, z, -36.5, 8.5, 12.0, 11.2, 9.8);
    h += gaussPeak(x, z, -46.0, -14.0, 16.0, 16.0, 17.2);
    h += gaussPeak(x, z, -52.0, -40.0, 20.5, 18.0, 23.5);
    h += gaussPeak(x, z, 26.5, 22.0, 10.6, 10.0, 8.6);

    var rad = Math.hypot(x, z);
    var boxEdge = Math.max(Math.abs(x), Math.abs(z));
    var perimTaper = 1.0 - smoothstep(98.0, 119.0, boxEdge);
    var outerRim = smoothstep(56.0, 98.0, rad) * (13.5 + 14.5 * nCoarse) * perimTaper;
    var southDip = smoothstep(36.0, 82.0, z) * smoothstep(30.0, 8.0, Math.abs(x));
    h += outerRim * (1.0 - 0.72 * southDip);
    h += smoothstep(-54.0, -96.0, z) * (14.5 + 15.5 * nCloud) * perimTaper;

    h += (nCloud - 0.44) * 3.2 * smoothstep(2.5, 14.0, h);

    var dCreek1 = Math.sqrt(segDistSq(x, z, 3.0, 26.0, 10.5, 14.0));
    var dCreek2 = Math.sqrt(segDistSq(x, z, 10.5, 14.0, 16.0, -4.5));
    var dCreek = Math.min(dCreek1, dCreek2);
    h = lerp(h, -1.30, 1.0 - smoothstep(3.2, 7.6, dCreek));

    var dPool = Math.hypot(x - 16.0, z - (-4.8));
    h = lerp(h, -1.35, 1.0 - smoothstep(3.0, 6.4, dPool));

    var dApron = Math.hypot((x - 17.5) / 7.2, (z - (-11.5)) / 6.2);
    var apronMask = 1.0 - smoothstep(0.45, 1.25, dApron);
    if (h > 8.0) h = lerp(h, 6.8, apronMask * 0.62);

    var dTier3 = Math.hypot((x - 21.4) / 3.8, (z - (-23.8)) / 3.4);
    h = lerp(h, 22.8, (1.0 - smoothstep(0.35, 1.15, dTier3)) * 0.78);
    var dTier2 = Math.hypot((x - 19.5) / 3.6, (z - (-16.5)) / 3.0);
    h = lerp(h, 14.8, (1.0 - smoothstep(0.35, 1.15, dTier2)) * 0.85);
    var dTier1 = Math.hypot((x - 17.8) / 3.2, (z - (-10.5)) / 2.6);
    h = lerp(h, 7.0, (1.0 - smoothstep(0.35, 1.15, dTier1)) * 0.88);

    var dMon = Math.hypot((x - 25.5) / 6.2, (z - (-18.5)) / 5.2);
    h = lerp(h, 14.2, 1.0 - smoothstep(0.55, 1.25, dMon));

    var rCx = riverMainCenterX(z);
    var rHalfW = lerp(10.8, 8.8, smoothstep(42.0, -32.0, z));
    var rDist = Math.abs(x - rCx) / rHalfW;
    var inMainRiver = (1.0 - smoothstep(0.54, 1.48, rDist)) * smoothstep(-80.0, -54.0, z);
    h = lerp(h, -1.65, inMainRiver);

    h += gaussPeak(x, z, -1.6, 12.4, 6.2, 6.4, 6.4);
    h += gaussPeak(x, z, -4.2,  0.2, 8.0, 7.8, 10.2);
    h += gaussPeak(x, z, -6.4, -13.2, 9.6, 9.2, 13.8);

    var dLeftDock = Math.hypot((x - (-12.5)) / 6.0, (z - 31.8) / 5.6);
    h = lerp(h, 0.52, 1.0 - smoothstep(0.52, 1.30, dLeftDock));
    var dRightDock = Math.hypot((x - 12.5) / 6.0, (z - 31.6) / 5.6);
    h = lerp(h, 0.54, 1.0 - smoothstep(0.52, 1.30, dRightDock));
    var dHamlet = Math.hypot((x - (-23.5)) / 5.8, (z - 4.5) / 5.2);
    h = lerp(h, 1.35, 1.0 - smoothstep(0.52, 1.28, dHamlet));

    return h;
  }

  function getColorspaceChunk(THREE) {
    if (THREE && THREE.ShaderChunk) {
      if (THREE.ShaderChunk.colorspace_fragment) return '#include <colorspace_fragment>';
      if (THREE.ShaderChunk.encodings_fragment) return '#include <encodings_fragment>';
    }
    return 'gl_FragColor.rgb = pow(max(gl_FragColor.rgb, vec3(0.0)), vec3(1.0 / 2.2));';
  }

  // =========================================================================
  // 4. Northern Song Ink-on-Silk Shaders (墨分五色 + 勾皴点染, ZERO CG Plastic!)
  // =========================================================================
  function createInkTerrainMaterial(THREE, washTex, silkTex, authenticTex) {
    var csChunk = getColorspaceChunk(THREE);
    return new THREE.ShaderMaterial({
      transparent: false, depthWrite: true, side: THREE.FrontSide,
      uniforms: {
        uWashMap: { value: washTex },
        uSilkMap: { value: silkTex },
        uAuthMap: { value: authenticTex },
        uTime: { value: 0.0 },
        uFogColor: { value: new THREE.Color('#cfc5a0') },
        uMistColor: { value: new THREE.Color('#e6dec5') }
      },
      vertexShader: [
        'attribute float aCrevice;',
        'varying vec3 vWorldPos;',
        'varying vec3 vNormalW;',
        'varying float vCrevice;',
        'void main() {',
        '  vCrevice = aCrevice;',
        '  vec4 wp = modelMatrix * vec4(position, 1.0);',
        '  vWorldPos = wp.xyz;',
        '  vNormalW = normalize(mat3(modelMatrix) * normal);',
        '  gl_Position = projectionMatrix * viewMatrix * wp;',
        '}'
      ].join('\n'),
      fragmentShader: [
        'uniform sampler2D uWashMap;',
        'uniform sampler2D uSilkMap;',
        'uniform sampler2D uAuthMap;',
        'uniform float uTime;',
        'uniform vec3 uFogColor;',
        'uniform vec3 uMistColor;',
        'varying vec3 vWorldPos;',
        'varying vec3 vNormalW;',
        'varying float vCrevice;',
        'float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }',
        'float vnoise(vec2 p) {',
        '  vec2 i = floor(p); vec2 f = fract(p);',
        '  f = f * f * (3.0 - 2.0 * f);',
        '  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);',
        '}',
        'vec2 mirrorUv(vec2 uv) {',
        '  vec2 m = abs(fract(uv * 0.5) * 2.0 - 1.0);',
        '  return vec2(0.32 + m.x * 0.28, 0.30 + m.y * 0.26);',
        '}',
        'vec3 sampleGuoXiTriplanar(sampler2D authTex, vec3 p, vec3 n, float scale) {',
        '  vec3 w = pow(abs(n), vec3(3.0)); w /= max(w.x + w.y + w.z, 0.0001);',
        '  vec2 warp = vec2(vnoise(p.xz * 0.055 + p.y * 0.03), vnoise(p.zy * 0.055 - p.x * 0.03)) * 0.65;',
        '  vec3 cx = texture2D(authTex, mirrorUv(p.zy * scale + warp)).rgb;',
        '  vec3 cy = texture2D(authTex, mirrorUv(p.xz * scale + warp.yx)).rgb;',
        '  vec3 cz = texture2D(authTex, mirrorUv(p.xy * scale + warp)).rgb;',
        '  return cx * w.x + cy * w.y + cz * w.z;',
        '}',
        'void main() {',
        '  vec3 N = normalize(vNormalW);',
        '  vec3 V = normalize(cameraPosition - vWorldPos);',
        '  vec3 L = normalize(vec3(-0.42, 0.74, 0.52));',
        '  float ndl = clamp(dot(N, L), 0.0, 1.0);',
        '  float slope = 1.0 - clamp(N.y, 0.0, 1.0);',
        '  float ndv = clamp(abs(dot(N, V)), 0.0, 1.0);',
        '  // Crisp multi-scale Guo Xi 1072 ink-brush rockwork + silk wash!',
        '  vec3 guoxiMacro = pow(max(sampleGuoXiTriplanar(uAuthMap, vWorldPos, N, 0.036), vec3(0.0001)), vec3(1.0 / 2.2));',
        '  vec3 guoxiDetail = pow(max(sampleGuoXiTriplanar(uAuthMap, vWorldPos + vec3(11.3, 4.7, -8.1), N, 0.078), vec3(0.0001)), vec3(1.0 / 2.2));',
        '  vec3 guoxiRock = clamp((guoxiMacro * 0.62 + guoxiDetail * 0.38 - 0.42) * 1.36 + 0.48, 0.12, 1.05);',
        '  vec3 washCol = pow(max(texture2D(uWashMap, fract(vWorldPos.xz * 0.044 + vWorldPos.y * 0.018)).rgb, vec3(0.0001)), vec3(1.0 / 2.2));',
        '  float silkGrain = dot(pow(max(texture2D(uSilkMap, fract(vWorldPos.xz * 0.04)).rgb, vec3(0.0001)), vec3(1.0 / 2.2)), vec3(0.333));',
        '  // Calligraphic Juanyun-cun ink strokes, mineral ochre-olive washes & black moss dots (勾皴点染)',
        '  float c1 = vnoise(vec2(vWorldPos.x * 0.18 + vWorldPos.z * 0.12, vWorldPos.y * 0.24));',
        '  float c2 = vnoise(vec2(vWorldPos.x * 0.38 - vWorldPos.z * 0.28, vWorldPos.y * 0.46) + c1 * 1.9);',
        '  float c3 = vnoise(vec2(vWorldPos.x * 0.72 + vWorldPos.z * 0.54, vWorldPos.y * 0.82) - c2 * 1.4);',
        '  float cunStroke = smoothstep(0.50, 0.80, abs(c2 - 0.5) * 2.0) * smoothstep(0.10, 0.46, slope);',
        '  float cunFine = smoothstep(0.58, 0.86, abs(c3 - 0.5) * 2.0) * smoothstep(0.16, 0.56, slope);',
        '  float mossDots = smoothstep(0.71, 0.86, vnoise(vWorldPos.xz * 1.12 + c1 * 1.6)) * smoothstep(0.08, 0.48, slope);',
        '  vec3 baseRock = mix(washCol, guoxiRock, smoothstep(0.04, 0.42, slope) * 0.72 + 0.24);',
        '  // Warm Song ochre sunlit rock facets + olive-moss shaded folds matching obj_fg_boulder!',
        '  baseRock = mix(baseRock, vec3(0.67, 0.56, 0.37), smoothstep(0.45, 0.85, ndl) * smoothstep(0.14, 0.52, slope) * 0.32);',
        '  baseRock = mix(baseRock, vec3(0.32, 0.35, 0.22), clamp(vCrevice * 0.65 + (1.0 - ndl) * slope * 0.35, 0.0, 0.42));',
        '  baseRock = mix(baseRock, vec3(0.15, 0.13, 0.10), clamp(cunStroke * 0.58 + cunFine * 0.28 + mossDots * 0.56, 0.0, 0.82));',
        '  // Soft-stepped Chinese ink wash shading (水墨分染, avoids CG plastic gradients!)',
        '  float rawShade = 0.52 + ndl * 0.52 - vCrevice * 0.44 - slope * 0.12;',
        '  float inkWash = mix(rawShade, floor(rawShade * 5.0 + 0.5) / 5.0, 0.38);',
        '  vec3 col = clamp(baseRock * clamp(inkWash, 0.24, 1.12) * (0.94 + (silkGrain - 0.5) * 0.14), 0.0, 1.0);',
        '  // Thawed riverbank ochre wash & organic per-pixel ink-wash shoreline (erases polygonal water-mesh teeth!)',
        '  float shoreRip = (vnoise(vWorldPos.xz * 0.72) - 0.5) * 0.30;',
        '  float yShore = vWorldPos.y + shoreRip;',
        '  float bankZone = smoothstep(4.2, 0.25, yShore) * smoothstep(-0.35, 0.30, yShore) * (1.0 - slope * 0.7);',
        '  col = mix(col, vec3(0.56, 0.50, 0.35), bankZone * 0.34);',
        '  float dampBand = smoothstep(0.62, 0.14, yShore) * smoothstep(-0.10, 0.18, yShore);',
        '  col *= mix(1.0, 0.78, dampBand);',
        '  float waterMelt = smoothstep(0.10, -0.20, yShore);',
        '  col = mix(col, vec3(0.75, 0.70, 0.54), waterMelt * 0.92);',
        '  // Residual melted winter snow frost on high crevices (冬雪初融)',
        '  float snowZone = smoothstep(23.0, 38.0, vWorldPos.y) * smoothstep(0.45, 0.85, N.y) * smoothstep(0.42, 0.74, vnoise(vWorldPos.xz * 0.16 + vWorldPos.y * 0.12));',
        '  col = mix(col, vec3(0.91, 0.88, 0.79), snowZone * 0.38);',
        '  // Crisp Chinese brush-ink contour lines along ridges (中锋勾勒墨线, without black-hole grazing patches)',
        '  float rimInk = pow(1.0 - ndv, 3.6) * smoothstep(0.14, 0.54, slope) * smoothstep(0.8, 4.2, vWorldPos.y);',
        '  col = mix(col, vec3(0.20, 0.18, 0.13), clamp(rimInk * 0.52, 0.0, 0.42));',
        '  // Steaming early-spring mid-mountain cloud belt',
        '  float mN = vnoise(vWorldPos.xz * 0.042 + vec2(uTime * 0.032, -uTime * 0.018));',
        '  float waistBand = exp(-pow((vWorldPos.y - (18.5 + mN * 3.5)) / 6.2, 2.0));',
        '  float waistMask = waistBand * smoothstep(8.0, -22.0, vWorldPos.z) * (0.22 + 0.42 * mN);',
        '  float dist = length(cameraPosition - vWorldPos);',
        '  float edgeBox = max(abs(vWorldPos.x), abs(vWorldPos.z));',
        '  float rimMelt = smoothstep(88.0, 114.0, edgeBox);',
        '  vec3 linCol = pow(max(col, vec3(0.0)), vec3(2.2));',
        '  linCol = mix(linCol, uMistColor, clamp(waistMask, 0.0, 0.52));',
        '  linCol = mix(linCol, uFogColor, clamp(max((dist - 34.0) / 106.0 * 0.88, rimMelt), 0.0, 1.0));',
        '  gl_FragColor = vec4(linCol, 1.0);',
        '  ' + csChunk,
        '}'
      ].join('\n')
    });
  }

  // Universal Instanced/Single Song Ink-Brush Prop Shader (supports obj_* + alpha OR RGBA canvas, ZERO spin!)
  function createCutoutPropMaterial(THREE, rgbTex, alphaTex, fogUniform, opts) {
    opts = opts || {};
    var csChunk = getColorspaceChunk(THREE);
    return new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: opts.depthWrite !== false,
      side: THREE.DoubleSide,
      uniforms: {
        uMap: { value: rgbTex },
        uAlphaMap: { value: alphaTex || rgbTex },
        uHasSeparateAlpha: { value: alphaTex ? 1.0 : 0.0 },
        uFlipX: { value: opts.flipX ? 1.0 : 0.0 },
        uSkirtBlend: { value: opts.skirtBlend ? 1.0 : 0.0 },
        uBright: { value: typeof opts.bright === 'number' ? opts.bright : 1.0 },
        uOpacity: { value: typeof opts.opacity === 'number' ? opts.opacity : 1.0 },
        uTime: { value: 0.0 },
        uSwayAmp: { value: typeof opts.swayAmp === 'number' ? opts.swayAmp : 0.0 },
        uFogColor: fogUniform || { value: new THREE.Color('#cfc5a0') },
        uMistColor: { value: new THREE.Color('#e6dec5') }
      },
      vertexShader: [
        'uniform float uTime;',
        'uniform float uSwayAmp;',
        'varying vec2 vUv;',
        'varying vec3 vWorldPos;',
        'void main() {',
        '  vUv = uv;',
        '  vec3 pos = position;',
        '  #ifdef USE_INSTANCING',
        '    vec3 orig = vec3(instanceMatrix[3][0], instanceMatrix[3][1], instanceMatrix[3][2]);',
        '    float ph = orig.x * 0.37 + orig.z * 0.29;',
        '    pos.x += sin(uTime * 1.15 + ph) * uSwayAmp * uv.y * uv.y;',
        '    vec4 wp = modelMatrix * instanceMatrix * vec4(pos, 1.0);',
        '  #else',
        '    pos.x += sin(uTime * 1.15) * uSwayAmp * uv.y * uv.y;',
        '    vec4 wp = modelMatrix * vec4(pos, 1.0);',
        '  #endif',
        '  vWorldPos = wp.xyz;',
        '  gl_Position = projectionMatrix * viewMatrix * wp;',
        '}'
      ].join('\n'),
      fragmentShader: [
        'uniform sampler2D uMap;',
        'uniform sampler2D uAlphaMap;',
        'uniform float uHasSeparateAlpha;',
        'uniform float uFlipX;',
        'uniform float uSkirtBlend;',
        'uniform float uBright;',
        'uniform float uOpacity;',
        'uniform float uTime;',
        'uniform vec3 uFogColor;',
        'uniform vec3 uMistColor;',
        'varying vec2 vUv;',
        'varying vec3 vWorldPos;',
        'float hashP(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }',
        'float vnoiseP(vec2 p) {',
        '  vec2 i = floor(p); vec2 f = fract(p); f = f * f * (3.0 - 2.0 * f);',
        '  return mix(mix(hashP(i), hashP(i + vec2(1.0, 0.0)), f.x), mix(hashP(i + vec2(0.0, 1.0)), hashP(i + vec2(1.0, 1.0)), f.x), f.y);',
        '}',
        'void main() {',
        '  vec2 uv = vec2(uFlipX > 0.5 ? (1.0 - vUv.x) : vUv.x, vUv.y);',
        '  vec4 c = texture2D(uMap, uv);',
        '  // Pure organic brush-silhouette alpha + optional wet-ink mountain-foot skirt blend (ZERO terrain-slice lines!)',
        '  float rawA = uHasSeparateAlpha > 0.5 ? texture2D(uAlphaMap, uv).r : c.a;',
        '  if (rawA < 0.22) discard;',
        '  float nSk = vnoiseP(vWorldPos.xz * 0.24 + vec2(vUv.x * 5.0, vUv.y * 3.5));',
        '  float skirt = uSkirtBlend > 0.5 ? smoothstep(0.04, 0.30 + nSk * 0.12, vUv.y) : 1.0;',
        '  float a = rawA * skirt * uOpacity;',
        '  if (a < 0.03) discard;',
        '  vec3 srgb = clamp(pow(max(c.rgb, vec3(0.0001)), vec3(1.0 / 2.2)) * uBright, 0.0, 1.0);',
        '  if (uSkirtBlend > 0.5) {',
        '    srgb = mix(vec3(0.68, 0.62, 0.45), srgb, smoothstep(0.02, 0.34, vUv.y));',
        '  }',
        '  vec3 linCol = pow(srgb, vec3(2.2));',
        '  // Synchronize mid-mountain cloud-waist wash with 3D terrain so props & ground fuse seamlessly!',
        '  float mN = vnoiseP(vWorldPos.xz * 0.042 + vec2(uTime * 0.032, -uTime * 0.018));',
        '  float waistBand = exp(-pow((vWorldPos.y - (18.5 + mN * 3.5)) / 6.2, 2.0));',
        '  float waistMask = waistBand * smoothstep(8.0, -22.0, vWorldPos.z) * (0.18 + 0.34 * mN);',
        '  linCol = mix(linCol, uMistColor, clamp(waistMask, 0.0, 0.44));',
        '  float dist = length(cameraPosition - vWorldPos);',
        '  linCol = mix(linCol, uFogColor, clamp((dist - 32.0) / 108.0, 0.0, 0.84));',
        '  gl_FragColor = vec4(linCol, a);',
        '  ' + csChunk,
        '}'
      ].join('\n')
    });
  }

  // True 3D Displaced Relief Shader for Guo Xi's Authentic 1072 Main Summit (obj_main_summit + depth!)
  function createSummitReliefMaterial(THREE, rgbTex, alphaTex, depthTex, fogUniform) {
    var csChunk = getColorspaceChunk(THREE);
    return new THREE.ShaderMaterial({
      transparent: true, depthWrite: true, side: THREE.DoubleSide,
      uniforms: {
        uMap: { value: rgbTex },
        uAlphaMap: { value: alphaTex },
        uDepthMap: { value: depthTex },
        uReliefScale: { value: 9.2 },
        uFogColor: fogUniform || { value: new THREE.Color('#cfc5a0') }
      },
      vertexShader: [
        'uniform sampler2D uDepthMap;',
        'uniform float uReliefScale;',
        'varying vec2 vUv;',
        'varying vec3 vWorldPos;',
        'void main() {',
        '  vUv = uv;',
        '  float d = texture2D(uDepthMap, uv).r;',
        '  float edgeFade = smoothstep(0.0, 0.12, uv.x) * smoothstep(1.0, 0.88, uv.x) * smoothstep(0.0, 0.10, uv.y);',
        '  vec3 pos = position + vec3(0.0, 0.0, (d - 0.35) * uReliefScale * edgeFade);',
        '  vec4 wp = modelMatrix * vec4(pos, 1.0);',
        '  vWorldPos = wp.xyz;',
        '  gl_Position = projectionMatrix * viewMatrix * wp;',
        '}'
      ].join('\n'),
      fragmentShader: [
        'uniform sampler2D uMap;',
        'uniform sampler2D uAlphaMap;',
        'uniform vec3 uFogColor;',
        'varying vec2 vUv;',
        'varying vec3 vWorldPos;',
        'float hashS(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }',
        'float vnoiseS(vec2 p) {',
        '  vec2 i = floor(p); vec2 f = fract(p); f = f * f * (3.0 - 2.0 * f);',
        '  return mix(mix(hashS(i), hashS(i + vec2(1.0, 0.0)), f.x), mix(hashS(i + vec2(0.0, 1.0)), hashS(i + vec2(1.0, 1.0)), f.x), f.y);',
        '}',
        'void main() {',
        '  vec4 c = texture2D(uMap, vUv);',
        '  float rawA = texture2D(uAlphaMap, vUv).r;',
        '  if (rawA < 0.24) discard;',
        '  float nW = vnoiseS(vWorldPos.xz * 0.16 + vUv * 5.5);',
        '  float waistFade = smoothstep(0.02, 0.22 + nW * 0.08, vUv.y);',
        '  float a = rawA * waistFade;',
        '  if (a < 0.03) discard;',
        '  float dist = length(cameraPosition - vWorldPos);',
        '  vec3 mistBase = pow(vec3(0.84, 0.79, 0.66), vec3(2.2));',
        '  vec3 baseLin = mix(mistBase, c.rgb, smoothstep(0.04, 0.28, vUv.y));',
        '  vec3 linCol = mix(baseLin, uFogColor, clamp((dist - 36.0) / 124.0, 0.0, 0.68));',
        '  gl_FragColor = vec4(linCol, a);',
        '  ' + csChunk,
        '}'
      ].join('\n')
    });
  }

  function createInkWaterMaterial(THREE, silkTex) {
    var csChunk = getColorspaceChunk(THREE);
    return new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, side: THREE.FrontSide,
      uniforms: { uSilkMap: { value: silkTex }, uTime: { value: 0.0 }, uFogColor: { value: new THREE.Color('#cfc5a0') } },
      vertexShader: 'varying vec3 vWorldPos; void main(){ vec4 wp = modelMatrix * vec4(position, 1.0); vWorldPos = wp.xyz; gl_Position = projectionMatrix * viewMatrix * wp; }',
      fragmentShader: [
        'uniform sampler2D uSilkMap;',
        'uniform float uTime;',
        'uniform vec3 uFogColor;',
        'varying vec3 vWorldPos;',
        'float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }',
        'float vnoise(vec2 p) {',
        '  vec2 i = floor(p); vec2 f = fract(p);',
        '  f = f * f * (3.0 - 2.0 * f);',
        '  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);',
        '}',
        'void main() {',
        '  vec2 flow = vWorldPos.xz * vec2(0.18, 0.40) + vec2(0.0, -uTime * 0.26);',
        '  float n1 = vnoise(flow);',
        '  float n2 = vnoise(flow * 2.2 + vec2(n1 * 1.7, -uTime * 0.20));',
        '  float rip = smoothstep(0.58, 0.86, n1 * 0.55 + n2 * 0.45);',
        '  float inkLine = smoothstep(0.84, 0.94, sin(vWorldPos.z * 2.2 - uTime * 1.2 + n1 * 4.5));',
        '  float silk = dot(pow(max(texture2D(uSilkMap, fract(vWorldPos.xz * 0.03)).rgb, vec3(0.0001)), vec3(1.0 / 2.2)), vec3(0.333));',
        '  vec3 col = mix(vec3(0.73, 0.68, 0.52), vec3(0.84, 0.79, 0.63), rip * 0.50);',
        '  col = mix(col, vec3(0.46, 0.42, 0.31), inkLine * 0.22);',
        '  col *= (0.94 + (silk - 0.5) * 0.12);',
        '  float dist = length(cameraPosition - vWorldPos);',
        '  vec3 linCol = pow(max(col, vec3(0.0)), vec3(2.2));',
        '  linCol = mix(linCol, uFogColor, clamp((dist - 28.0) / 96.0, 0.0, 0.85));',
        '  gl_FragColor = vec4(linCol, 0.90);',
        '  ' + csChunk,
        '}'
      ].join('\n')
    });
  }

  function createWaterfallRibbonMaterial(THREE, fogUniform) {
    var csChunk = getColorspaceChunk(THREE);
    return new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, side: THREE.DoubleSide,
      uniforms: { uTime: { value: 0.0 }, uFogColor: fogUniform || { value: new THREE.Color('#cfc5a0') } },
      vertexShader: 'varying vec2 vUv; varying vec3 vWorldPos; void main(){ vUv = uv; vec4 wp = modelMatrix * vec4(position, 1.0); vWorldPos = wp.xyz; gl_Position = projectionMatrix * viewMatrix * wp; }',
      fragmentShader: [
        'uniform float uTime;',
        'uniform vec3 uFogColor;',
        'varying vec2 vUv;',
        'varying vec3 vWorldPos;',
        'void main() {',
        '  float edgeX = smoothstep(0.0, 0.26, vUv.x) * smoothstep(1.0, 0.74, vUv.x);',
        '  float edgeY = smoothstep(0.0, 0.14, vUv.y) * smoothstep(1.0, 0.86, vUv.y);',
        '  float w1 = 0.5 + 0.5 * sin(vUv.x * 34.0 + sin(vUv.y * 6.0 + uTime * 3.4) * 1.1);',
        '  float w2 = 0.5 + 0.5 * sin(vUv.x * 62.0 - vUv.y * 8.0 + uTime * 4.6);',
        '  float drop = 0.5 + 0.5 * sin(vUv.y * 20.0 + uTime * 5.2 + vUv.x * 10.0);',
        '  float threads = clamp(w1 * 0.52 + w2 * 0.28 + drop * 0.20, 0.0, 1.0);',
        '  vec3 col = mix(vec3(0.76, 0.72, 0.59), vec3(0.95, 0.93, 0.85), smoothstep(0.28, 0.88, threads));',
        '  vec3 linCol = pow(max(col, vec3(0.0)), vec3(2.2));',
        '  float dist = length(cameraPosition - vWorldPos);',
        '  linCol = mix(linCol, uFogColor, clamp((dist - 30.0) / 104.0, 0.0, 0.60));',
        '  float a = clamp(edgeX * edgeY * (0.48 + 0.44 * threads), 0.0, 0.88);',
        '  if (a < 0.01) discard;',
        '  gl_FragColor = vec4(linCol, a);',
        '  ' + csChunk,
        '}'
      ].join('\n')
    });
  }

  function createSkyDomeMaterial(THREE) {
    var csChunk = getColorspaceChunk(THREE);
    return new THREE.ShaderMaterial({
      side: THREE.BackSide, depthWrite: false,
      uniforms: {
        uHorizonCol: { value: new THREE.Color('#cfc5a0') },
        uMidSkyCol: { value: new THREE.Color('#c2b488') },
        uZenithCol: { value: new THREE.Color('#9c8e60') }
      },
      vertexShader: 'varying vec3 vDir; void main(){ vDir = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: [
        'uniform vec3 uHorizonCol;',
        'uniform vec3 uMidSkyCol;',
        'uniform vec3 uZenithCol;',
        'varying vec3 vDir;',
        'void main() {',
        '  float h = clamp(vDir.y, -0.1, 1.0);',
        '  vec3 col = mix(uHorizonCol, uMidSkyCol, smoothstep(0.0, 0.28, h));',
        '  col = mix(col, uZenithCol, smoothstep(0.24, 0.78, h));',
        '  gl_FragColor = vec4(col, 1.0);',
        '  ' + csChunk,
        '}'
      ].join('\n')
    });
  }

  // =========================================================================
  // 5. Curved 3D Relief Shell & Multi-Wing Volumetric Geometry Builders
  // =========================================================================
  // Bends an ink-brush cutout into a genuine 3D convex sculptural shell (ZERO flat cardboard, ZERO spin!)
  function createCurvedReliefShellGeom(THREE, w, h, bulgeZ, segX, segY) {
    var sx = segX || 5, sy = segY || 4;
    var g = new THREE.PlaneGeometry(w, h, sx, sy);
    g.translate(0, h * 0.5, 0);
    var p = g.attributes.position;
    for (var i = 0; i < p.count; i++) {
      var x = p.getX(i), y = p.getY(i);
      var nx = clamp(x / Math.max(w * 0.5, 1e-4), -1.0, 1.0);
      var ny = clamp(y / Math.max(h, 1e-4), 0.0, 1.0);
      // Convex rock/cliff/hull relief: curves forward in center, wraps back around sides!
      var zOff = Math.cos(nx * Math.PI * 0.5) * Math.sin(ny * Math.PI * 0.85 + 0.15) * bulgeZ;
      p.setZ(i, zOff);
    }
    p.needsUpdate = true;
    g.computeVertexNormals();
    return g;
  }

  // 2-Wing 3D Intersecting Curved Canopy for obj_twin_pines (reads volumetric from ALL angles!)
  function createTwoWingPineGeom(THREE, w, h) {
    var angles = [0.0, 0.92];
    var pos = [], uvs = [], idx = [];
    for (var i = 0; i < 2; i++) {
      var a = angles[i];
      var dx = Math.cos(a) * (w * 0.5), dz = Math.sin(a) * (w * 0.5);
      var nx = -Math.sin(a) * (w * 0.14), nz = Math.cos(a) * (w * 0.14);
      var base = i * 6;
      // 2x1 curved quad (center spine bulges forward in 3D!)
      pos.push(
        -dx, 0, -dz,   0, 0, 0,   dx, 0, dz,
        -dx, h, -dz,   nx, h, nz, dx, h, dz
      );
      uvs.push(0, 0,  0.5, 0,  1, 0,   0, 1,  0.5, 1,  1, 1);
      idx.push(
        base, base + 1, base + 3,   base + 1, base + 4, base + 3,
        base + 1, base + 2, base + 4,   base + 2, base + 5, base + 4
      );
    }
    var g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    g.setIndex(idx);
    g.computeVertexNormals();
    return g;
  }

  function createThreePlaneStarGeom(THREE, w, h) {
    var angles = [0.0, Math.PI / 3.0, (2.0 * Math.PI) / 3.0];
    var pos = [], uvs = [], idx = [];
    for (var i = 0; i < 3; i++) {
      var a = angles[i];
      var dx = Math.cos(a) * (w * 0.5), dz = Math.sin(a) * (w * 0.5);
      var base = i * 4;
      pos.push(-dx, 0, -dz,   dx, 0, dz,   -dx, h, -dz,   dx, h, dz);
      uvs.push(0, 0,   1, 0,   0, 1,   1, 1);
      idx.push(base, base + 1, base + 2,   base + 1, base + 3, base + 2);
    }
    var g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    g.setIndex(idx);
    g.computeVertexNormals();
    return g;
  }

  function createBirdGeom(THREE) {
    var g = new THREE.BufferGeometry();
    var verts = new Float32Array([
      -1.0, 0.14, 0.0,  -0.18, 0.0, 0.20,   0.0, 0.0, -0.14,
       0.0, 0.0, -0.14,  0.18, 0.0, 0.20,   1.0, 0.14, 0.0
    ]);
    g.setAttribute('position', new THREE.BufferAttribute(verts, 3));
    g.computeVertexNormals();
    return g;
  }

  // =========================================================================
  // 6. Woyou3DWorld — 100% Chinese Ink Brushwork × Dense True-3D World (ZERO Spin!)
  // =========================================================================
  function Woyou3DWorld(THREE, scene, texProvider) {
    this.THREE = THREE;
    this.scene = scene;
    this.texProvider = texProvider || {};
    this.root = new THREE.Group();
    this.root.name = 'woyou_3d_aerial_world';
    this.root.visible = false;
    this.scene.add(this.root);

    this._disposables = { geom: [], mat: [], tex: [] };
    this._fogUniform = { value: new THREE.Color('#cfc5a0') };
    this._swayMats = [];
    this._bobBoats = [];
    this._wfPlumes = [];
    this._cloudMeshes = [];
    this._smokeWisps = [];
    this._birds = [];

    this._washTex = this._trackTex(new THREE.CanvasTexture(createSoftInkWashCanvas()));
    this._washTex.wrapS = THREE.RepeatWrapping;
    this._washTex.wrapT = THREE.RepeatWrapping;
    applySRGB(THREE, this._washTex);

    this._mistPlumeTex = this._trackTex(new THREE.CanvasTexture(createSoftMistPlumeCanvas()));
    applySRGB(THREE, this._mistPlumeTex);

    this._silkTex = this.texProvider.fallbackSilk || this._washTex;
    this._authTex = this.texProvider.fallbackSilk || this._washTex;
    this._summitDepthTex = this.texProvider.fallbackWhite || this._washTex;
    this._cloudTex = this._mistPlumeTex;
    this._waterfallMat = this._trackMat(createWaterfallRibbonMaterial(THREE, this._fogUniform));

    this._buildSkyDome();
    this._buildTerrainAndWater();
    this._buildSummitAndMountainRanges();
    this._buildBrushworkCliffAndBoulderClusters();
    this._buildThreeTierWaterfallGorge();
    this._buildInkPlankRoadAndBridges();
    this._buildSongTempleAndHamlet();
    this._buildShorelineBoatsAndFigures();
    this._buildDenseBrushworkForests();
    this._buildCloudBeltAndBirds();
  }

  Woyou3DWorld.prototype._trackGeom = function (g) { this._disposables.geom.push(g); return g; };
  Woyou3DWorld.prototype._trackMat = function (m) { this._disposables.mat.push(m); return m; };
  Woyou3DWorld.prototype._trackTex = function (t) { this._disposables.tex.push(t); return t; };

  // Mount a single 3D curved relief shell painted with an authentic museum cutout (ZERO camera spin!)
  Woyou3DWorld.prototype._mountMuseumShell = function (assetName, x, y, z, w, h, bulgeZ, rotY, opts) {
    var THREE = this.THREE;
    opts = opts || {};
    var pair = this.texProvider.getPropPair ? this.texProvider.getPropPair(assetName) : null;
    var rgb = pair ? pair.rgb : this._silkTex;
    var alp = pair ? pair.alpha : (this.texProvider.fallbackWhite || null);
    var mat = this._trackMat(createCutoutPropMaterial(THREE, rgb, alp, this._fogUniform, opts));
    if (pair) {
      pair.callbacksRgb.push(function (t) { mat.uniforms.uMap.value = t; });
      pair.callbacksAlpha.push(function (t) { mat.uniforms.uAlphaMap.value = t; });
    }
    if (opts.swayAmp) this._swayMats.push(mat);
    var geom = this._trackGeom(createCurvedReliefShellGeom(THREE, w, h, bulgeZ, opts.segX || 5, opts.segY || 4));
    var mesh = new THREE.Mesh(geom, mat);
    mesh.position.set(x, y, z);
    mesh.rotation.y = rotY || 0.0;
    if (opts.tiltX) mesh.rotation.x = opts.tiltX;
    mesh.renderOrder = opts.renderOrder || 6;
    this.root.add(mesh);
    if (opts.bob) {
      mesh.userData = { baseY: y, phase: opts.bobPhase || 0.0, amp: opts.bobAmp || 0.045 };
      this._bobBoats.push(mesh);
    }
    return mesh;
  };

  // Mount N instanced 3D curved relief shells sharing one museum ink cutout (1 draw call, ZERO spin!)
  Woyou3DWorld.prototype._mountInstancedMuseumShells = function (assetName, w, h, bulgeZ, list, opts) {
    var THREE = this.THREE;
    if (!list.length) return null;
    opts = opts || {};
    var pair = this.texProvider.getPropPair ? this.texProvider.getPropPair(assetName) : null;
    var rgb = pair ? pair.rgb : this._silkTex;
    var alp = pair ? pair.alpha : (this.texProvider.fallbackWhite || null);
    var mat = this._trackMat(createCutoutPropMaterial(THREE, rgb, alp, this._fogUniform, opts));
    if (pair) {
      pair.callbacksRgb.push(function (t) { mat.uniforms.uMap.value = t; });
      pair.callbacksAlpha.push(function (t) { mat.uniforms.uAlphaMap.value = t; });
    }
    if (opts.swayAmp) this._swayMats.push(mat);
    var geom = opts.customGeom || this._trackGeom(createCurvedReliefShellGeom(THREE, w, h, bulgeZ, 4, 3));
    var mesh = new THREE.InstancedMesh(geom, mat, list.length);
    var dummy = new THREE.Object3D();
    for (var i = 0; i < list.length; i++) {
      var it = list[i];
      dummy.position.set(it.x, it.y, it.z);
      dummy.rotation.set(it.rx || 0, it.ry || 0, it.rz || 0);
      dummy.scale.set(it.sx || 1, it.sy || 1, it.sz || it.sx || 1);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
    mesh.frustumCulled = false;
    mesh.renderOrder = opts.renderOrder || 5;
    this.root.add(mesh);
    return mesh;
  };

  // Build a single merged BufferGeometry of terrain-conforming 3D curved mountain peak shells
  // Every vertex stays proud of sampleTerrainHeight(wx, wz) while its misty skirt blends seamlessly — ZERO diagonal slice lines!
  Woyou3DWorld.prototype._mountConformedMountainBatch = function (assetName, baseW, baseH, bulgeZ, list, opts) {
    var THREE = this.THREE;
    if (!list.length) return null;
    opts = opts || {};
    var pair = this.texProvider.getPropPair ? this.texProvider.getPropPair(assetName) : null;
    var rgb = pair ? pair.rgb : this._silkTex;
    var alp = pair ? pair.alpha : (this.texProvider.fallbackWhite || null);
    var matOpts = {
      flipX: Boolean(opts.flipX),
      bright: opts.bright,
      opacity: opts.opacity,
      skirtBlend: true,
      depthWrite: opts.depthWrite !== false
    };
    var mat = this._trackMat(createCutoutPropMaterial(THREE, rgb, alp, this._fogUniform, matOpts));
    if (pair) {
      pair.callbacksRgb.push(function (t) { mat.uniforms.uMap.value = t; });
      pair.callbacksAlpha.push(function (t) { mat.uniforms.uAlphaMap.value = t; });
    }

    var segX = 10, segY = 5;
    var pos = [], uvs = [], idx = [];
    var vOffset = 0;

    for (var k = 0; k < list.length; k++) {
      var it = list[k];
      var w = baseW * (it.sx || 1.0);
      var h = baseH * (it.sy || 1.0);
      var ry = it.ry || 0.0;
      var cosR = Math.cos(ry), sinR = Math.sin(ry);
      var gCenter = sampleTerrainHeight(it.x, it.z);

      var colBaseY = [];
      for (var ix = 0; ix <= segX; ix++) {
        var u0 = ix / segX;
        var lx0 = (u0 - 0.5) * w;
        var nx0 = (u0 - 0.5) * 2.0;
        var lz0 = Math.cos(nx0 * Math.PI * 0.5) * Math.sin(0.15) * bulgeZ;
        var bx = it.x + lx0 * cosR + lz0 * sinR;
        var bz = it.z - lx0 * sinR + lz0 * cosR;
        // Follow terrain slope gently (55% column ground + 45% center ground) so peaks keep regal proportions!
        colBaseY.push(lerp(gCenter, sampleTerrainHeight(bx, bz), 0.55) - 0.65);
      }

      for (var iy = 0; iy <= segY; iy++) {
        var v = iy / segY;
        for (var jx = 0; jx <= segX; jx++) {
          var u = jx / segX;
          var lx = (u - 0.5) * w;
          var nx = (u - 0.5) * 2.0;
          var lz = Math.cos(nx * Math.PI * 0.5) * Math.sin(v * Math.PI * 0.85 + 0.15) * bulgeZ;
          var wx = it.x + lx * cosR + lz * sinR;
          var wz = it.z - lx * sinR + lz * cosR;
          var localG = sampleTerrainHeight(wx, wz);
          // Stay slightly proud of local 3D terrain so terrain NEVER cuts a diagonal z-buffer line across the peak face!
          var wy = Math.max(colBaseY[jx] + v * h, localG + 0.28 + v * (h * 0.36));
          pos.push(wx, wy, wz);
          uvs.push(u, v);
        }
      }

      var stride = segX + 1;
      for (var r = 0; r < segY; r++) {
        for (var c = 0; c < segX; c++) {
          var a = vOffset + r * stride + c;
          var b = a + 1;
          var d = a + stride;
          var e = d + 1;
          idx.push(a, b, d, b, e, d);
        }
      }
      vOffset += (segX + 1) * (segY + 1);
    }

    var geom = this._trackGeom(new THREE.BufferGeometry());
    geom.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geom.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geom.setIndex(idx);
    geom.computeVertexNormals();

    var mesh = new THREE.Mesh(geom, mat);
    mesh.frustumCulled = false;
    mesh.renderOrder = opts.renderOrder || 4;
    this.root.add(mesh);
    return mesh;
  };

  Woyou3DWorld.prototype._buildSkyDome = function () {
    var THREE = this.THREE;
    var mesh = new THREE.Mesh(
      this._trackGeom(new THREE.SphereGeometry(168, 20, 10)),
      this._trackMat(createSkyDomeMaterial(THREE))
    );
    mesh.renderOrder = -10;
    this.root.add(mesh);
  };

  Woyou3DWorld.prototype._buildTerrainAndWater = function () {
    var THREE = this.THREE;
    var seg = 96;
    var geom = this._trackGeom(new THREE.PlaneGeometry(240, 240, seg, seg));
    geom.rotateX(-Math.PI * 0.5);
    var pos = geom.attributes.position;
    var count = pos.count;
    var crevices = new Float32Array(count);

    for (var i = 0; i < count; i++) pos.setY(i, sampleTerrainHeight(pos.getX(i), pos.getZ(i)));
    pos.needsUpdate = true;

    var stride = seg + 1;
    for (var iz = 0; iz <= seg; iz++) {
      for (var ix = 0; ix <= seg; ix++) {
        var idx = iz * stride + ix;
        var hc = pos.getY(idx);
        var avg = (
          pos.getY(iz * stride + Math.max(0, ix - 1)) +
          pos.getY(iz * stride + Math.min(seg, ix + 1)) +
          pos.getY(Math.max(0, iz - 1) * stride + ix) +
          pos.getY(Math.min(seg, iz + 1) * stride + ix)
        ) * 0.25;
        crevices[idx] = clamp((avg - hc) * 0.65, 0.0, 1.0);
      }
    }
    geom.setAttribute('aCrevice', new THREE.BufferAttribute(crevices, 1));
    geom.computeVertexNormals();

    this._terrainMat = this._trackMat(createInkTerrainMaterial(THREE, this._washTex, this._silkTex, this._authTex));
    this._terrainMesh = new THREE.Mesh(geom, this._terrainMat);
    this._terrainMesh.renderOrder = 1;
    this.root.add(this._terrainMesh);

    var waterGeom = this._trackGeom(new THREE.PlaneGeometry(240, 240, 14, 14));
    waterGeom.rotateX(-Math.PI * 0.5);
    this._waterMat = this._trackMat(createInkWaterMaterial(THREE, this._silkTex));
    this._waterMesh = new THREE.Mesh(waterGeom, this._waterMat);
    this._waterMesh.position.y = -0.18;
    this._waterMesh.renderOrder = 3;
    this.root.add(this._waterMesh);
  };

  // =========================================================================
  // 7. Displaced 3D 1072 Main Summit + 360° Layered Ink Mountain Ranges
  // =========================================================================
  Woyou3DWorld.prototype._buildSummitAndMountainRanges = function () {
    var THREE = this.THREE;
    var self = this;

    // 1. Authentic 1072 Guo Xi Main Summit extruded into 3D relief (44x38 grid, +9.2 depth!)
    var sumPair = this.texProvider.getPropPair ? this.texProvider.getPropPair('obj_main_summit') : null;
    this._summitMat = this._trackMat(createSummitReliefMaterial(
      THREE,
      sumPair ? sumPair.rgb : this._silkTex,
      sumPair ? sumPair.alpha : (this.texProvider.fallbackWhite || this._washTex),
      this._summitDepthTex,
      this._fogUniform
    ));
    if (sumPair) {
      sumPair.callbacksRgb.push(function (t) { self._summitMat.uniforms.uMap.value = t; });
      sumPair.callbacksAlpha.push(function (t) { self._summitMat.uniforms.uAlphaMap.value = t; });
    }
    var sumGeom = this._trackGeom(new THREE.PlaneGeometry(50.0, 58.0, 44, 38));
    sumGeom.translate(0, 29.0, 0);
    // Gently curve flanks of the 1072 Main Summit while keeping every vertex proud of front 3D terrain slopes!
    var sPos = sumGeom.attributes.position;
    var sumOriginX = -0.5, sumOriginY = 14.2, sumOriginZ = -40.8;
    for (var si = 0; si < sPos.count; si++) {
      var sxL = sPos.getX(si), syL = sPos.getY(si);
      var snx = sxL / 25.0;
      var szL = -snx * snx * 3.4;
      var worldGround = sampleTerrainHeight(sumOriginX + sxL, sumOriginZ + szL);
      if (sumOriginY + syL < worldGround + 0.65) {
        sPos.setY(si, worldGround + 0.65 - sumOriginY);
      }
      sPos.setZ(si, szL);
    }
    sPos.needsUpdate = true;
    sumGeom.computeVertexNormals();
    var sumMesh = new THREE.Mesh(sumGeom, this._summitMat);
    sumMesh.position.set(sumOriginX, sumOriginY, sumOriginZ);
    sumMesh.renderOrder = 4;
    this.root.add(sumMesh);

    // 2. Terrain-Conforming 3D Curved Ink Mountain Ranges (100% uncut obj_layered_peaks — ZERO diagonal slice lines!)
    var midPeaksA = [
      // Central dragon-ridge mid-mountain crest (sits cleanly below 1072 Main Summit's misty waist!)
      { x:  -5.2, z: -15.5, sx: 0.88, sy: 0.82, ry:  0.08 },
      // Left valley outer & rear mountain walls (set outboard of x=-23..-27 so thatched cottages stay 100% visible!)
      { x: -36.5, z:   6.5, sx: 1.16, sy: 1.12, ry:  0.66 },
      { x: -36.5, z:  -9.5, sx: 1.28, sy: 1.24, ry:  0.50 },
      { x: -25.5, z: -36.5, sx: 1.38, sy: 1.36, ry:  0.24 },
      // Right monastery & gorge cliff backdrop
      { x:  33.0, z: -20.5, sx: 1.26, sy: 1.32, ry: -0.48 },
      { x:   8.5, z: -34.5, sx: 1.22, sy: 1.18, ry: -0.08 }
    ];
    var midPeaksB = [
      // Central-left & left valley deep mountain walls (behind thatched cottages!)
      { x:  -7.2, z: -25.0, sx: 0.98, sy: 0.92, ry: -0.14 },
      { x: -24.5, z: -22.5, sx: 1.24, sy: 1.20, ry:  0.32 },
      { x: -42.5, z: -21.5, sx: 1.36, sy: 1.30, ry:  0.54 },
      // Right outer gorge rim, waterfall flank & monastery rear peaks (kept at proper mountain distance!)
      { x:  39.5, z:   8.5, sx: 1.24, sy: 1.18, ry: -0.66 },
      { x:  41.5, z:  -7.5, sx: 1.32, sy: 1.28, ry: -0.56 },
      { x:  26.5, z: -28.5, sx: 1.36, sy: 1.38, ry: -0.34 },
      { x:  41.5, z: -20.5, sx: 1.38, sy: 1.36, ry: -0.54 }
    ];

    // Far 360° Atmospheric Horizon Ranges (rendered first in renderOrder 3, then midPeaks in renderOrder 4!)
    var farPeaksA = [
      { x: -33.0, z: -55.0, sx: 1.85, sy: 1.72, ry:  0.18 },
      { x:   0.0, z: -64.0, sx: 2.12, sy: 1.94, ry:  0.00 },
      { x: -54.0, z: -35.0, sx: 1.85, sy: 1.68, ry:  0.54 }
    ];
    var farPeaksB = [
      { x:  33.0, z: -55.0, sx: 1.85, sy: 1.72, ry: -0.18 },
      { x:  54.0, z: -34.0, sx: 1.82, sy: 1.66, ry: -0.58 },
      { x: -48.0, z:  -4.0, sx: 1.64, sy: 1.50, ry:  0.82 },
      { x: -45.0, z: -46.0, sx: 1.78, sy: 1.64, ry:  0.34 }
    ];
    this._mountConformedMountainBatch('obj_layered_peaks', 26.0, 15.8, 2.8, farPeaksA, {
      bright: 0.88, depthWrite: false, renderOrder: 3
    });
    this._mountConformedMountainBatch('obj_layered_peaks', 26.0, 15.8, 2.8, farPeaksB, {
      flipX: true, bright: 0.88, depthWrite: false, renderOrder: 3
    });
    this._mountConformedMountainBatch('obj_layered_peaks', 26.0, 15.8, 2.4, midPeaksA, {
      bright: 0.96, renderOrder: 4
    });
    this._mountConformedMountainBatch('obj_layered_peaks', 26.0, 15.8, 2.4, midPeaksB, {
      flipX: true, bright: 0.95, renderOrder: 4
    });
  };

  // =========================================================================
  // 8. 68 Ground-Hugging 3D Relief Guo Xi Boulders (4-Corner Grounded — ZERO Floating Overhangs!)
  // =========================================================================
  Woyou3DWorld.prototype._buildBrushworkCliffAndBoulderClusters = function () {
    var rng = makeRng(61721);
    var bouldersA = [], bouldersB = [];

    // Sample left, center, right & front ground height so NO corner of any boulder EVER overhangs a steep slope!
    function addGroundedBoulder(x, z, sx, sy, ry, flip, extraSink) {
      var hw = 2.9 * sx;
      var dx = Math.cos(ry) * hw, dz = -Math.sin(ry) * hw;
      var tc = sampleTerrainHeight(x, z);
      var tl = sampleTerrainHeight(x - dx, z - dz);
      var tr = sampleTerrainHeight(x + dx, z + dz);
      var tf = sampleTerrainHeight(x + Math.sin(ry) * 1.4, z + Math.cos(ry) * 1.4);
      var minH = Math.min(tc, tl, tr, tf);
      // Reject extreme cliff drops where left vs right side differs by > 3.6 units (prevents shelf overhang!)
      if (Math.max(tc, tl, tr) - minH > 3.8 && tc > 3.5) return false;
      var y = tc < 0.8 ? Math.max(-0.55, minH - 0.55) : (minH - (extraSink || 0.85) * sy);
      var item = { x: x, y: y, z: z, sx: sx, sy: sy, ry: ry };
      if (flip) bouldersB.push(item);
      else bouldersA.push(item);
      return true;
    }

    var fixedAnchors = [
      // 1. Praised Foreground Shorelines, Promontory & Both Wooden Bridge Rock Abutments!
      [ -0.8,  17.5, 1.12, 1.10,  0.02, false, 0.65],
      [  2.0,  15.5, 0.94, 0.92, -0.28, true,  0.65],
      [ -3.0,  15.3, 0.96, 0.94,  0.26, false, 0.65],
      [-17.8,  34.8, 0.94, 0.94,  0.25, false, 0.65],
      [-19.8,  26.5, 1.04, 1.02,  0.34, true,  0.72],
      [-24.0,  28.2, 1.18, 1.15,  0.38, false, 0.85],
      [-22.8,  20.5, 1.10, 1.08,  0.40, true,  0.85],
      [ 17.4,  34.2, 0.92, 0.92, -0.28, true,  0.65],
      [ 18.2,  24.5, 1.04, 1.02, -0.35, false, 0.72],
      [ 24.4,  26.8, 1.18, 1.15, -0.42, true,  0.85],
      [ 24.2,  18.8, 1.12, 1.10, -0.46, false, 0.85],
      // Right wooden bridge (x=8.6, z=17.8) left & right rock abutments
      [  4.3,  18.7, 0.76, 0.72,  0.18, false, 0.45],
      [ 12.7,  16.5, 0.86, 0.82, -0.26, true,  0.60],
      // Left valley wooden bridge (x=-16.0, z=10.2) left & right rock abutments
      [-20.3,  11.4, 0.84, 0.80,  0.32, false, 0.58],
      [-11.7,   8.9, 0.80, 0.76, -0.24, true,  0.55],

      // 2. Central Dragon-Ridge Lower & Mid Foothills (compact & natural, leaving 1072 Main Summit open!)
      [ -1.6,  11.2, 1.04, 1.02,  0.04, false, 0.85],
      [ -3.4,   5.4, 1.08, 1.05,  0.12, true,  0.90],
      [  0.4,   4.8, 0.95, 0.92, -0.36, false, 0.88],
      [ -4.2,   0.4, 1.12, 1.08,  0.06, false, 0.95],
      [ -5.8,  -6.2, 1.14, 1.10, -0.06, true,  0.98],

      // 3. Left Valley Hamlet Terraces & River Bend Bluffs
      [-23.2,   6.4, 0.88, 0.86,  0.38, false, 0.75],
      [-27.6,   4.2, 1.02, 0.98,  0.44, true,  0.85],
      [-18.5,  -2.5, 0.88, 0.86,  0.42, false, 0.75],
      [-27.8,  -8.5, 1.12, 1.08,  0.44, true,  0.90],
      [-13.2,  -5.5, 0.92, 0.88, -0.34, true,  0.80],

      // 4. Waterfall Plunge Pool & Monastery Terrace Rock Foundation (flat plateau at y≈14.2!)
      [ 13.4,  -4.2, 0.94, 0.90,  0.18, false, 0.72],
      [ 18.8,  -4.6, 0.90, 0.86, -0.36, true,  0.72],
      [ 14.8, -10.0, 0.88, 0.84,  0.16, true,  0.82],
      [ 23.2, -15.6, 1.06, 1.02, -0.40, true,  0.92],
      [ 26.4, -15.2, 1.10, 1.06, -0.44, false, 0.92],
      [ 29.4, -16.8, 1.08, 1.04, -0.48, true,  0.95]
    ];

    for (var i = 0; i < fixedAnchors.length; i++) {
      var a = fixedAnchors[i];
      // Force-mount fixed anchors with 4-corner grounded Y
      var hwF = 2.6 * a[2];
      var dxF = Math.cos(a[4]) * hwF, dzF = -Math.sin(a[4]) * hwF;
      var minHF = Math.min(
        sampleTerrainHeight(a[0], a[1]),
        sampleTerrainHeight(a[0] - dxF, a[1] - dzF),
        sampleTerrainHeight(a[0] + dxF, a[1] + dzF)
      );
      var yF = minHF < 0.6 ? Math.max(-0.55, minHF - 0.45) : (minHF - a[6] * a[3]);
      var itF = { x: a[0], y: yF, z: a[1], sx: a[2], sy: a[3], ry: a[4] };
      if (a[5]) bouldersB.push(itF);
      else bouldersA.push(itF);
    }

    // 5. Scatter 38 gentle foothill & bank outcrops (strictly y = 0.8 .. 11.5, zero steep cliff overhangs!)
    for (var s = 0; s < 220 && (bouldersA.length + bouldersB.length) < 68; s++) {
      var bx = lerp(-38.0, 34.0, rng()), bz = lerp(-22.0, 33.0, rng());
      var by = sampleTerrainHeight(bx, bz);
      if (by < 0.85 || by > 11.5) continue;
      if (Math.hypot(bx - (-12.2), bz - 31.8) < 5.0 || Math.hypot(bx - 12.2, bz - 31.6) < 5.0) continue;
      if (Math.hypot(bx - 17.5, bz - (-13.5)) < 4.5 || Math.hypot(bx - (-23.5), bz - 4.5) < 4.5) continue;
      var sc = lerp(0.62, 1.02, rng());
      addGroundedBoulder(
        bx, bz,
        sc, sc * (0.90 + rng() * 0.20),
        clamp(-bx * 0.018 + (rng() - 0.5) * 0.45, -0.75, 0.75),
        (s % 2 === 1),
        0.85
      );
    }

    this._mountInstancedMuseumShells('obj_fg_boulder', 7.6, 4.6, 1.42, bouldersA, { renderOrder: 6 });
    this._mountInstancedMuseumShells('obj_fg_boulder', 7.6, 4.6, 1.42, bouldersB, { flipX: true, renderOrder: 6 });
  };

  // =========================================================================
  // 9. Three-Tier Waterfall Gorge (obj_waterfall_cliff × 3 + Silk Water Ribbons!)
  // =========================================================================
  Woyou3DWorld.prototype._addCascadeRibbon = function (pts, widthTop, widthBot) {
    var THREE = this.THREE;
    var curve = new THREE.CatmullRomCurve3(pts);
    var segsY = 14, segsX = 6;
    var geom = this._trackGeom(new THREE.BufferGeometry());
    var verts = [], uvs = [], indices = [];

    for (var iy = 0; iy <= segsY; iy++) {
      var v = iy / segsY;
      var p = curve.getPoint(v);
      var tan = curve.getTangent(v).normalize();
      var side = new THREE.Vector3().crossVectors(tan, new THREE.Vector3(-0.62, 0.22, 0.75));
      if (side.lengthSq() < 1e-4) side.set(1, 0, 0);
      side.normalize();
      var halfW = lerp(widthTop, widthBot, v) * 0.5;
      for (var ix = 0; ix <= segsX; ix++) {
        var u = ix / segsX;
        var off = (u - 0.5) * 2.0 * halfW;
        var wx = p.x + side.x * off, wz = p.z + side.z * off;
        var wy = Math.max(p.y + side.y * off, sampleTerrainHeight(wx, wz) + 0.78);
        verts.push(wx, wy, wz);
        uvs.push(u, 1.0 - v);
      }
    }
    var row = segsX + 1;
    for (var r = 0; r < segsY; r++) {
      for (var c = 0; c < segsX; c++) {
        var a = r * row + c, b = a + 1, d = (r + 1) * row + c, e = d + 1;
        indices.push(a, d, b, b, d, e);
      }
    }
    geom.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
    geom.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geom.setIndex(indices);
    geom.computeVertexNormals();
    var mesh = new THREE.Mesh(geom, this._waterfallMat);
    mesh.renderOrder = 8;
    this.root.add(mesh);
    return mesh;
  };

  Woyou3DWorld.prototype._buildThreeTierWaterfallGorge = function () {
    var THREE = this.THREE;
    // 3 Stepped 3D Curved Northern Song Waterfall Cliffs (obj_waterfall_cliff — deeply socketed into 3D gorge wall!)
    this._mountMuseumShell('obj_waterfall_cliff', 18.2, 12.4, -23.6, 12.2, 15.4, 2.3, -0.28, { tiltX: -0.06, renderOrder: 5 });
    this._mountMuseumShell('obj_waterfall_cliff', 16.8,  5.0, -15.6, 11.4, 14.2, 2.2, -0.26, { flipX: true, tiltX: -0.06, renderOrder: 5 });
    this._mountMuseumShell('obj_waterfall_cliff', 16.0, -1.6,  -9.5, 10.8, 13.4, 2.1, -0.30, { tiltX: -0.05, renderOrder: 5 });

    function wfPt(x, z, yTarget) {
      return new THREE.Vector3(x, Math.max(yTarget, sampleTerrainHeight(x, z) + 0.95), z);
    }
    // Slender shimmering water-thread highlights tucked cleanly inside the painted rock waterfall chutes!
    this._addCascadeRibbon([
      wfPt(18.5, -23.0, 21.8), wfPt(18.2, -21.0, 19.2), wfPt(17.9, -18.8, 16.6), wfPt(17.6, -17.0, 14.6)
    ], 0.55, 0.85);
    this._addCascadeRibbon([
      wfPt(17.0, -15.4, 13.4), wfPt(16.7, -13.6, 10.8), wfPt(16.4, -12.0, 8.4), wfPt(16.1, -10.5, 6.6)
    ], 0.65, 0.95);
    this._addCascadeRibbon([
      wfPt(16.3, -9.2, 6.2), wfPt(16.0, -7.8, 3.9), wfPt(15.7, -6.3, 1.7), new THREE.Vector3(15.5, -0.08, -4.8)
    ], 0.80, 1.35);

    // Volumetric non-billboarding waterfall spray puffs
    var plumeSpecs = [
      { x: 18.5, z: -15.9, yMin: 14.6, w: 5.2, h: 3.6, phase: 0.0 },
      { x: 16.7, z: -10.0, yMin: 6.9,  w: 5.8, h: 4.0, phase: 2.1 },
      { x: 15.6, z:  -4.6, yMin: 0.9,  w: 6.8, h: 4.6, phase: 4.2 }
    ];
    for (var i = 0; i < plumeSpecs.length; i++) {
      var ps = plumeSpecs[i];
      var py = Math.max(ps.yMin, sampleTerrainHeight(ps.x, ps.z) + 0.8);
      var mat = this._trackMat(new THREE.MeshBasicMaterial({
        map: this._mistPlumeTex, color: new THREE.Color('#f4eedc'),
        transparent: true, opacity: 0.56, depthWrite: false, side: THREE.DoubleSide
      }));
      var grp = new THREE.Group();
      grp.position.set(ps.x, py, ps.z);
      var mH = new THREE.Mesh(this._trackGeom(new THREE.PlaneGeometry(ps.w, ps.h)), mat);
      mH.rotation.x = -Math.PI * 0.42;
      var mV = new THREE.Mesh(this._trackGeom(new THREE.PlaneGeometry(ps.w * 0.86, ps.h * 0.72)), mat);
      mV.rotation.y = -0.38;
      mH.renderOrder = 10; mV.renderOrder = 10;
      grp.add(mH, mV);
      grp.userData = { baseY: py, phase: ps.phase, mat: mat };
      this.root.add(grp);
      this._wfPlumes.push(grp);
    }
  };

  Woyou3DWorld.prototype._addFixedVignette = function (tex, x, y, z, w, h, yaw, flipX) {
    var THREE = this.THREE;
    var mat = this._trackMat(createCutoutPropMaterial(THREE, tex, null, this._fogUniform, { flipX: flipX }));
    var geom = this._trackGeom(new THREE.PlaneGeometry(w, h, 1, 1));
    geom.translate(0, h * 0.5, 0);
    var mesh = new THREE.Mesh(geom, mat);
    mesh.position.set(x, y, z);
    mesh.rotation.y = yaw || 0.0;
    mesh.renderOrder = 7;
    this.root.add(mesh);
    return mesh;
  };

  // =========================================================================
  // 10. Ink-Brush S-Curved Cliff Plank Road + Authentic obj_wood_bridge Bridges
  // =========================================================================
  Woyou3DWorld.prototype._buildInkPlankRoadAndBridges = function () {
    var THREE = this.THREE;

    // 1. Hand-painted ink-brush cliffside wooden plank road (铁线描木构栈道!)
    var deckTex = this._trackTex(new THREE.CanvasTexture(createInkPlankDeckCanvas()));
    deckTex.wrapS = THREE.ClampToEdgeWrapping;
    deckTex.wrapT = THREE.RepeatWrapping;
    applySRGB(THREE, deckTex);

    var railTex = this._trackTex(new THREE.CanvasTexture(createInkRailingCanvas()));
    railTex.wrapS = THREE.RepeatWrapping;
    railTex.wrapT = THREE.ClampToEdgeWrapping;
    applySRGB(THREE, railTex);

    var deckMat = this._trackMat(createCutoutPropMaterial(THREE, deckTex, null, this._fogUniform, { noFeather: true }));
    var railMat = this._trackMat(createCutoutPropMaterial(THREE, railTex, null, this._fogUniform, { noFeather: true }));

    var rawPts = [
      [14.2,  7.4,  1.2],
      [16.8,  2.2,  2.2],
      [19.2, -3.0,  4.0],
      [21.4, -7.8,  7.0],
      [22.0, -12.4, 10.2],
      [23.2, -15.4, 12.2],
      [24.4, -17.0, 13.8]
    ];
    var ctrl = [];
    for (var i = 0; i < rawPts.length; i++) {
      var rp = rawPts[i];
      ctrl.push(new THREE.Vector3(rp[0], Math.max(rp[2], sampleTerrainHeight(rp[0], rp[1]) + 0.55), rp[1]));
    }
    var curve = new THREE.CatmullRomCurve3(ctrl);
    var segs = 32, halfW = 0.58;
    var dPos = [], dUv = [], dIdx = [];
    var rPos = [], rUv = [], rIdx = [];

    for (var s = 0; s <= segs; s++) {
      var u = s / segs;
      var p = curve.getPoint(u);
      var tan = curve.getTangent(u);
      var yaw = Math.atan2(tan.x, tan.z);
      var sx = -Math.cos(yaw) * halfW, sz = Math.sin(yaw) * halfW;

      dPos.push(p.x + sx, p.y, p.z + sz,   p.x - sx, p.y, p.z - sz);
      dUv.push(0, u * 7.0,   1, u * 7.0);

      // Outer valley-side crooked ink wooden railing ribbon + downward support posts!
      rPos.push(p.x + sx * 0.92, p.y - 0.15, p.z + sz * 0.92,   p.x + sx * 0.92, p.y + 0.92, p.z + sz * 0.92);
      rUv.push(u * 6.5, 0,   u * 6.5, 1);

      if (s < segs) {
        var b = s * 2;
        dIdx.push(b, b + 2, b + 1,   b + 1, b + 2, b + 3);
        rIdx.push(b, b + 1, b + 2,   b + 1, b + 3, b + 2);
      }
    }
    var dGeom = this._trackGeom(new THREE.BufferGeometry());
    dGeom.setAttribute('position', new THREE.Float32BufferAttribute(dPos, 3));
    dGeom.setAttribute('uv', new THREE.Float32BufferAttribute(dUv, 2));
    dGeom.setIndex(dIdx); dGeom.computeVertexNormals();
    var deckMesh = new THREE.Mesh(dGeom, deckMat);
    deckMesh.renderOrder = 6;
    this.root.add(deckMesh);

    var rGeom = this._trackGeom(new THREE.BufferGeometry());
    rGeom.setAttribute('position', new THREE.Float32BufferAttribute(rPos, 3));
    rGeom.setAttribute('uv', new THREE.Float32BufferAttribute(rUv, 2));
    rGeom.setIndex(rIdx); rGeom.computeVertexNormals();
    var railMesh = new THREE.Mesh(rGeom, railMat);
    railMesh.renderOrder = 6;
    this.root.add(railMesh);

    this._woodcutterTex = this._trackTex(new THREE.CanvasTexture(createTravelerCanvas(true)));
    applySRGB(THREE, this._woodcutterTex);
    this._travelerTex = this._trackTex(new THREE.CanvasTexture(createTravelerCanvas(false)));
    applySRGB(THREE, this._travelerTex);

    var pC1 = curve.getPoint(0.42);
    this._addFixedVignette(this._woodcutterTex, pC1.x, pC1.y + 0.04, pC1.z, 1.32, 1.80, -0.45, false);
    var pC2 = curve.getPoint(0.78);
    this._addFixedVignette(this._travelerTex, pC2.x, pC2.y + 0.04, pC2.z, 1.28, 1.74, -0.42, true);

    // 2. Two Authentic Song Ink-Brush Arched Wooden Bridges (obj_wood_bridge — 3D curved relief!)
    this._mountMuseumShell('obj_wood_bridge',  8.6, -0.45, 17.8, 9.2, 5.4, 0.95,  0.26, { renderOrder: 6 });
    this._mountMuseumShell('obj_wood_bridge', -16.0, -0.35, 10.2, 9.6, 5.6, 0.95, -0.28, { flipX: true, renderOrder: 6 });
  };

  // =========================================================================
  // 11. Multi-Layered 3D Song Jiehua Temple (obj_monastery) & Cottage Hamlet (obj_cottages)
  // =========================================================================
  Woyou3DWorld.prototype._buildSongTempleAndHamlet = function () {
    var THREE = this.THREE;
    // 1. Sheltered Song Mountain Pavilions (山崖藏楼阁 — 2 staggered 3D relief halls cleanly proud of waterfall!)
    var my = sampleTerrainHeight(25.5, -18.5);
    this._mountMuseumShell('obj_monastery', 25.4, my - 0.95, -17.4, 14.8, 10.9, 1.45, -0.40, { renderOrder: 7 });
    this._mountMuseumShell('obj_monastery', 28.8, my + 1.65, -21.2, 11.4,  8.4, 1.15, -0.32, {
      flipX: true, bright: 0.90, renderOrder: 6
    });

    // 2. Left Valley Thatched Cottages Village (左谷茅舍村落 — 2 staggered 3D relief courtyards + chimney smoke!)
    var hy = sampleTerrainHeight(-23.5, 4.5);
    this._mountMuseumShell('obj_cottages', -23.0, hy - 0.35, 4.8, 9.0, 6.2, 1.15, 0.36, { renderOrder: 6 });
    this._mountMuseumShell('obj_cottages', -27.2, hy + 0.35, 1.8, 7.2, 5.0, 0.95, 0.24, {
      flipX: true, bright: 0.92, renderOrder: 6
    });

    for (var sm = 0; sm < 3; sm++) {
      var smMat = this._trackMat(new THREE.MeshBasicMaterial({
        map: this._mistPlumeTex, color: new THREE.Color('#eee6cf'),
        transparent: true, opacity: 0.30 - sm * 0.06, depthWrite: false, side: THREE.DoubleSide
      }));
      var smMesh = new THREE.Mesh(this._trackGeom(new THREE.PlaneGeometry(2.0 + sm * 0.9, 1.5 + sm * 0.7)), smMat);
      smMesh.position.set(-22.8 + sm * 0.4, hy + 4.2 + sm * 1.4, 4.6);
      smMesh.rotation.y = 0.36;
      smMesh.renderOrder = 9;
      smMesh.userData = { baseX: -22.8 + sm * 0.4, baseY: hy + 4.2 + sm * 1.4, phase: sm * 2.1 };
      this.root.add(smMesh);
      this._smokeWisps.push(smMesh);
    }
  };

  // =========================================================================
  // 12. 3D Curved Ink-Brush Sampan Boats (obj_fishing_boat) & Shoreline Figures
  // =========================================================================
  Woyou3DWorld.prototype._buildShorelineBoatsAndFigures = function () {
    var THREE = this.THREE;
    this._familyTex = this._trackTex(new THREE.CanvasTexture(createReturningFamilyCanvas()));
    applySRGB(THREE, this._familyTex);
    this._fisherTex = this._trackTex(new THREE.CanvasTexture(createFishermenNetCanvas()));
    applySRGB(THREE, this._fisherTex);

    // Left Shore: Docked 3D-curved Song boat + Returning Family (挑担男子、抱孩牵孩妇人与小狗归家)
    this._mountMuseumShell('obj_fishing_boat', -6.0, -0.32, 30.8, 5.8, 3.55, 0.65, 0.20, {
      bob: true, bobPhase: 0.4, bobAmp: 0.045, renderOrder: 7
    });
    var leftBankY = Math.max(0.28, sampleTerrainHeight(-12.2, 31.8) - 0.08);
    this._addFixedVignette(this._familyTex, -12.2, leftBankY, 31.8, 5.0, 2.34, 0.20, false);

    // Right Shore: Landing 3D-curved Song boat + Fishermen & Drying Net (渔人登岸、整理渔网)
    this._mountMuseumShell('obj_fishing_boat', 5.8, -0.32, 30.6, 5.5, 3.35, 0.65, -0.22, {
      flipX: true, bob: true, bobPhase: 2.3, bobAmp: 0.045, renderOrder: 7
    });
    var rightBankY = Math.max(0.28, sampleTerrainHeight(12.2, 31.6) - 0.08);
    this._addFixedVignette(this._fisherTex, 12.2, rightBankY, 31.6, 5.0, 2.34, -0.20, false);

    // Distant 3D-curved Song boat gliding in the Left Valley River (Step 1 depth!)
    this._mountMuseumShell('obj_fishing_boat', -20.2, -0.28, -4.5, 4.6, 2.82, 0.50, 0.42, {
      bob: true, bobPhase: 4.1, bobAmp: 0.04, renderOrder: 6
    });
  };

  // =========================================================================
  // 13. 710+ Dense Pure-Brushwork Forests (obj_twin_pines + Crab-Claw + Pepper-Dot Shrubs)
  //     100% Fixed 3D Multi-Wing / Star Volumes — ZERO Airbrush Blobs, ZERO Spin!
  // =========================================================================
  Woyou3DWorld.prototype._mountInstancedCanvasStar = function (tex, w, h, spots, swayAmp) {
    var THREE = this.THREE;
    if (!spots.length) return null;
    var geom = this._trackGeom(createThreePlaneStarGeom(THREE, w, h));
    var mat = this._trackMat(createCutoutPropMaterial(THREE, tex, null, this._fogUniform, { swayAmp: swayAmp }));
    if (swayAmp) this._swayMats.push(mat);
    var mesh = new THREE.InstancedMesh(geom, mat, spots.length);
    var dummy = new THREE.Object3D();
    for (var i = 0; i < spots.length; i++) {
      var sp = spots[i];
      dummy.position.set(sp.x, sp.y, sp.z);
      dummy.rotation.set(sp.rx || 0, sp.ry || 0, sp.rz || 0);
      dummy.scale.set(sp.sx, sp.sy, sp.sx);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
    mesh.frustumCulled = false;
    mesh.renderOrder = 6;
    this.root.add(mesh);
    return mesh;
  };

  Woyou3DWorld.prototype._buildDenseBrushworkForests = function () {
    var THREE = this.THREE;
    var rng = makeRng(82721);

    // 1. Hero Landmark Ancient Pines (obj_twin_pines — multi-wing 3D depth!)
    var p1y = sampleTerrainHeight(-1.6, 12.2);
    this._mountMuseumShell('obj_twin_pines', -1.6, p1y - 0.55, 12.2, 8.6, 10.75, 1.25,  0.08, { swayAmp: 0.025, renderOrder: 7 });
    this._mountMuseumShell('obj_twin_pines', -1.6, p1y - 0.55, 12.2, 7.8,  9.75, 1.05,  1.05, { flipX: true, swayAmp: 0.025, renderOrder: 7 });
    var p2y = sampleTerrainHeight(0.8, 10.6);
    this._mountMuseumShell('obj_twin_pines',  0.8, p2y - 0.50, 10.6, 6.2,  7.75, 0.95, -0.35, { flipX: true, swayAmp: 0.025, renderOrder: 7 });

    // Temple & Left Hamlet flanking ancient sentry pines
    this._mountMuseumShell('obj_twin_pines', 16.4, sampleTerrainHeight(16.4, -21.2) - 0.8, -21.2, 6.0, 7.5, 0.9,  0.22, { swayAmp: 0.02, renderOrder: 7 });
    this._mountMuseumShell('obj_twin_pines', 31.8, sampleTerrainHeight(31.8, -19.5) - 0.8, -19.5, 6.8, 8.5, 1.0, -0.45, { flipX: true, swayAmp: 0.02, renderOrder: 7 });
    this._mountMuseumShell('obj_twin_pines', -27.8, sampleTerrainHeight(-27.8, 6.8) - 0.6,   6.8, 7.0, 8.75, 1.0, 0.38, { flipX: true, swayAmp: 0.02, renderOrder: 7 });

    function isClear(x, z, minH, maxH) {
      var y = sampleTerrainHeight(x, z);
      if (y < minH || y > maxH) return false;
      if (Math.hypot(x - 25.5, z - (-18.5)) < 7.2) return false;
      if (Math.hypot(x - (-23.5), z - 4.5) < 5.6) return false;
      if (Math.hypot(x - (-12.2), z - 31.8) < 4.6) return false;
      if (Math.hypot(x - 12.2, z - 31.6) < 4.8) return false;
      if (Math.hypot(x - 18.2, z - (-14.5)) < 4.5) return false;
      if (Math.hypot(x - 16.4, z - (-7.5)) < 3.8) return false;
      if (Math.hypot(x - 20.5, z - (-9.5)) < 2.8) return false;
      return true;
    }

    // 2. 140 Instanced 2-Wing 3D Ancient Song Pines (obj_twin_pines carpeting ridges & cliffs without blocking 1072 Main Summit!)
    var pineList = [];
    var pineGroves = [
      [  0.0, -47.5, 14, 12.0, 0.42, 0.68], [-19.0, -38.5, 12, 10.0, 0.48, 0.76],
      [ 15.5, -44.5, 12, 10.0, 0.48, 0.76], [ -2.2,   5.8,  8,  5.5, 0.48, 0.72],
      [ -4.5,  -2.0,  8,  6.5, 0.46, 0.70], [ -6.5, -13.5, 10,  7.5, 0.48, 0.74],
      [ 34.5, -22.5, 16, 10.5, 0.60, 0.94], [ 28.5, -28.5, 12,  9.5, 0.56, 0.88],
      [  9.5, -17.5, 10,  7.5, 0.50, 0.80], [ 27.5,  -7.5, 12,  8.0, 0.56, 0.88],
      [ 26.5,   8.5, 12,  9.0, 0.54, 0.86], [-35.0,   7.0, 14, 10.5, 0.58, 0.92],
      [-42.0, -14.0, 14, 11.5, 0.60, 0.96], [-24.5, -22.5, 12,  9.5, 0.54, 0.86],
      [-25.5,  24.5, 12,  8.5, 0.52, 0.84]
    ];
    for (var pg = 0; pg < pineGroves.length; pg++) {
      var g = pineGroves[pg];
      for (var pi = 0; pi < g[2]; pi++) {
        var ang = rng() * TWO_PI, rad = Math.sqrt(rng()) * g[3];
        var px = g[0] + Math.cos(ang) * rad, pz = g[1] + Math.sin(ang) * rad;
        if (!isClear(px, pz, 1.2, 58.0)) continue;
        var sc = lerp(g[4], g[5], rng());
        pineList.push({
          x: px, y: sampleTerrainHeight(px, pz) - 0.85, z: pz,
          sx: sc, sy: sc * (0.92 + rng() * 0.16), sz: sc,
          ry: clamp(-px * 0.015 + (rng() - 0.5) * 0.65, -0.85, 0.85)
        });
      }
    }
    var wingPineGeom = this._trackGeom(createTwoWingPineGeom(THREE, 6.8, 8.5));
    this._mountInstancedMuseumShells('obj_twin_pines', 6.8, 8.5, 0.0, pineList, {
      customGeom: wingPineGeom, swayAmp: 0.025, renderOrder: 6
    });

    // 3. 255 Calligraphic Bare Crab-Claw Winter Trees (郭熙蟹爪寒林 · 微萌嫩芽)
    var crabA = [], crabB = [];
    var crabGroves = [
      [-19.0,  28.0, 18,  8.5, 2.8, 5.2], [ 19.5,  26.5, 18,  8.5, 2.8, 5.2],
      [-13.5,  22.0, 12,  6.5, 2.5, 4.4], [ 14.8,  18.5, 12,  6.5, 2.5, 4.4],
      [ -2.2,   7.5, 12,  5.5, 2.5, 4.2], [ -4.5,   0.5, 12,  6.2, 2.5, 4.2],
      [ -6.2,  -9.5, 12,  6.8, 2.6, 4.4], [-28.5,  11.5, 20,  9.5, 3.0, 5.4],
      [-31.5,  -4.5, 22, 11.0, 3.2, 5.6], [-11.8,   4.5, 14,  6.5, 2.8, 4.6],
      [-12.5,  -8.5, 16,  7.5, 2.8, 4.8], [-24.5, -19.5, 18, 10.5, 3.0, 5.4],
      [ 24.5,  14.5, 16,  8.0, 2.8, 5.0], [ 26.5,  -2.5, 18,  8.0, 2.8, 5.0],
      [  9.5, -10.5, 14,  7.0, 2.6, 4.6], [ 11.0, -21.5, 12,  7.0, 2.6, 4.6],
      [ 31.5, -13.5, 18,  7.5, 2.8, 5.0], [ 34.0, -20.0, 16,  7.0, 2.8, 5.0]
    ];
    for (var cg = 0; cg < crabGroves.length; cg++) {
      var cgr = crabGroves[cg];
      for (var ci = 0; ci < cgr[2]; ci++) {
        var cAng = rng() * TWO_PI, cRad = Math.sqrt(rng()) * cgr[3];
        var cx = cgr[0] + Math.cos(cAng) * cRad, cz = cgr[1] + Math.sin(cAng) * cRad;
        if (!isClear(cx, cz, 0.35, 26.0)) continue;
        var csy = lerp(cgr[4], cgr[5], rng());
        var cIt = { x: cx, y: sampleTerrainHeight(cx, cz) - 0.52, z: cz, sx: csy * 0.95, sy: csy, ry: rng() * TWO_PI };
        if (ci % 2 === 0) crabA.push(cIt); else crabB.push(cIt);
      }
    }

    // 4. 210 Pepper-Dot & Jiezi-Dot Ink Shrubs (strictly rooted in lower/mid foothills y=0.45..11.5 — ZERO floating dots on high misty slopes!)
    var shrubs = [];
    for (var sb = 0; sb < 480 && shrubs.length < 210; sb++) {
      var sx = lerp(-40.0, 34.0, rng()), sz = lerp(-22.0, 35.0, rng());
      if (!isClear(sx, sz, 0.45, 11.5)) continue;
      var ss = lerp(1.40, 2.75, rng());
      shrubs.push({ x: sx, y: sampleTerrainHeight(sx, sz) - 0.48, z: sz, sx: ss * 1.15, sy: ss * 0.92, ry: rng() * TWO_PI });
    }

    var reeds = [];
    for (var r = 0; r < 260 && reeds.length < 140; r++) {
      var rz = lerp(38.0, -28.0, rng());
      var rCx = riverMainCenterX(rz);
      var side = rng() > 0.5 ? 1 : -1;
      var rx = rng() > 0.24 ? (rCx + side * lerp(8.5, 13.8, rng())) : lerp(6.0, 18.5, rng());
      var ry = sampleTerrainHeight(rx, rz);
      if (ry < -0.25 || ry > 1.35) continue;
      if (Math.hypot(rx - (-12.2), rz - 31.8) < 3.2 || Math.hypot(rx - 12.2, rz - 31.6) < 3.2) continue;
      var rs = lerp(1.15, 2.35, rng());
      reeds.push({ x: rx, y: Math.max(-0.18, ry - 0.12), z: rz, sx: rs, sy: rs, ry: rng() * TWO_PI });
    }

    var crabTexA = this._trackTex(new THREE.CanvasTexture(createCrabClawTreeCanvas(10721))); applySRGB(THREE, crabTexA);
    var crabTexB = this._trackTex(new THREE.CanvasTexture(createCrabClawTreeCanvas(10891))); applySRGB(THREE, crabTexB);
    var shrubTex = this._trackTex(new THREE.CanvasTexture(createPepperDotShrubCanvas(40721))); applySRGB(THREE, shrubTex);
    var reedTex  = this._trackTex(new THREE.CanvasTexture(createOrchidStrokeReedCanvas()));   applySRGB(THREE, reedTex);

    this._mountInstancedCanvasStar(crabTexA, 1.00, 1.22, crabA,  0.030);
    this._mountInstancedCanvasStar(crabTexB, 1.00, 1.22, crabB,  0.030);
    this._mountInstancedCanvasStar(shrubTex, 1.15, 0.92, shrubs, 0.020);
    this._mountInstancedCanvasStar(reedTex,  1.00, 1.00, reeds,  0.060);
  };

  // =========================================================================
  // 14. Volumetric Non-Billboarding Valley Mist Belt (山腰云烟) & Circling Birds
  // =========================================================================
  Woyou3DWorld.prototype._buildCloudBeltAndBirds = function () {
    var THREE = this.THREE;
    var cloudSpecs = [
      { x: -16.0, y: 17.5, z: -29.0, w: 36, h: 16.0, op: 0.34, speed: 0.45, phase: 0.2, tiltX: -1.05 },
      { x:  -2.0, y: 19.5, z: -34.0, w: 42, h: 18.0, op: 0.38, speed: -0.38, phase: 1.4, tiltX: -0.95 },
      { x:  13.5, y: 18.0, z: -30.5, w: 36, h: 15.0, op: 0.34, speed: 0.42, phase: 2.7, tiltX: -1.08 },
      { x:  26.0, y: 21.0, z: -27.5, w: 34, h: 14.5, op: 0.30, speed: -0.36, phase: 3.9, tiltX: -1.00 },
      { x: -26.0, y: 14.5, z: -24.0, w: 34, h: 14.0, op: 0.32, speed: 0.35, phase: 5.1, tiltX: -1.12 },
      { x: -24.0, y:  5.8, z: -12.0, w: 30, h: 13.0, op: 0.28, speed: 0.32, phase: 0.8, tiltX: -1.25 },
      { x: -34.0, y:  8.5, z: -28.0, w: 40, h: 16.0, op: 0.34, speed: -0.30, phase: 2.1, tiltX: -1.18 },
      { x:  12.5, y:  7.8, z:  -4.0, w: 22, h: 10.5, op: 0.22, speed: 0.28, phase: 4.3, tiltX: -1.22 },
      { x:   0.0, y: 24.0, z: -42.0, w: 48, h: 18.0, op: 0.32, speed: 0.34, phase: 3.3, tiltX: -0.90 },
      { x: -12.0, y: 12.0, z: -18.5, w: 26, h: 12.0, op: 0.26, speed: 0.30, phase: 4.9, tiltX: -1.16 },
      { x:  -5.5, y: 16.5, z: -25.5, w: 32, h: 13.5, op: 0.30, speed: -0.26, phase: 1.9, tiltX: -1.04 },
      { x:   8.5, y: 15.2, z: -22.5, w: 28, h: 12.5, op: 0.28, speed: 0.25, phase: 3.6, tiltX: -1.08 }
    ];
    for (var i = 0; i < cloudSpecs.length; i++) {
      var cs = cloudSpecs[i];
      var mat = this._trackMat(new THREE.MeshBasicMaterial({
        map: this._cloudTex, color: new THREE.Color('#eee6cc'),
        transparent: true, opacity: cs.op, depthWrite: false, side: THREE.DoubleSide
      }));
      var mesh = new THREE.Mesh(this._trackGeom(new THREE.PlaneGeometry(cs.w, cs.h)), mat);
      mesh.position.set(cs.x, cs.y, cs.z);
      mesh.rotation.set(cs.tiltX, (i % 3 - 1) * 0.28, 0);
      mesh.renderOrder = 11;
      mesh.userData = { baseX: cs.x, baseY: cs.y, baseZ: cs.z, speed: cs.speed, phase: cs.phase };
      this.root.add(mesh);
      this._cloudMeshes.push(mesh);
    }

    var birdGeom = this._trackGeom(createBirdGeom(THREE));
    var birdMat = this._trackMat(new THREE.MeshBasicMaterial({
      color: new THREE.Color('#27221b'), transparent: true, opacity: 0.74, depthWrite: false, side: THREE.DoubleSide
    }));
    var birdSpecs = [
      { cx: -1.5, cy: 36.0, cz: -38.0, rx: 11.0, rz: 7.0, speed: 0.22, phase: 0.0, scale: 0.55 },
      { cx:  2.0, cy: 38.0, cz: -40.0, rx: 12.5, rz: 8.0, speed: 0.19, phase: 1.4, scale: 0.48 },
      { cx: -4.0, cy: 34.5, cz: -36.0, rx:  9.5, rz: 6.5, speed: 0.24, phase: 2.8, scale: 0.44 },
      { cx: 16.0, cy: 23.0, cz: -14.0, rx:  7.5, rz: 5.0, speed: 0.26, phase: 4.1, scale: 0.36 },
      { cx: -18.0, cy: 11.5, cz:  2.0, rx:  9.0, rz: 6.5, speed: 0.25, phase: 1.9, scale: 0.34 },
      { cx: -21.0, cy: 13.0, cz: -4.0, rx: 10.5, rz: 7.2, speed: 0.21, phase: 3.5, scale: 0.32 }
    ];
    for (var b = 0; b < birdSpecs.length; b++) {
      var bs = birdSpecs[b];
      var bm = new THREE.Mesh(birdGeom, birdMat);
      bm.scale.setScalar(bs.scale);
      bm.renderOrder = 12;
      bm.userData = bs;
      this.root.add(bm);
      this._birds.push(bm);
    }
  };

  Woyou3DWorld.prototype.setSilkTexture = function (tex) {
    if (!tex) return;
    this._silkTex = tex;
    if (this._terrainMat && this._terrainMat.uniforms) this._terrainMat.uniforms.uSilkMap.value = tex;
    if (this._waterMat && this._waterMat.uniforms) this._waterMat.uniforms.uSilkMap.value = tex;
  };

  Woyou3DWorld.prototype.setAuthenticTexture = function (tex) {
    if (!tex) return;
    this._authTex = tex;
    if (this._terrainMat && this._terrainMat.uniforms) this._terrainMat.uniforms.uAuthMap.value = tex;
  };

  Woyou3DWorld.prototype.setSummitDepthTexture = function (tex) {
    if (!tex) return;
    this._summitDepthTex = tex;
    if (this._summitMat && this._summitMat.uniforms) this._summitMat.uniforms.uDepthMap.value = tex;
  };

  Woyou3DWorld.prototype.setCloudTexture = function (tex) {
    if (!tex) return;
    this._cloudTex = tex;
    for (var i = 0; i < this._cloudMeshes.length; i++) {
      this._cloudMeshes[i].material.map = tex;
      this._cloudMeshes[i].material.needsUpdate = true;
    }
  };

  Woyou3DWorld.prototype.setVisible = function (visible) {
    this.root.visible = Boolean(visible);
  };

  Woyou3DWorld.prototype.getTerrainHeight = function (x, z) {
    return sampleTerrainHeight(x, z);
  };

  Woyou3DWorld.prototype.update = function (elapsed) {
    if (!this.root.visible) return;
    if (this._terrainMat && this._terrainMat.uniforms) this._terrainMat.uniforms.uTime.value = elapsed;
    if (this._waterMat && this._waterMat.uniforms) this._waterMat.uniforms.uTime.value = elapsed;
    if (this._waterfallMat && this._waterfallMat.uniforms) this._waterfallMat.uniforms.uTime.value = elapsed;
    for (var f = 0; f < this._swayMats.length; f++) {
      this._swayMats[f].uniforms.uTime.value = elapsed;
    }

    for (var b = 0; b < this._bobBoats.length; b++) {
      var bt = this._bobBoats[b];
      bt.position.y = bt.userData.baseY + Math.sin(elapsed * 1.4 + bt.userData.phase) * bt.userData.amp;
      bt.rotation.z = Math.sin(elapsed * 1.1 + bt.userData.phase) * 0.02;
    }

    for (var p = 0; p < this._wfPlumes.length; p++) {
      var pl = this._wfPlumes[p];
      var pulse = Math.sin(elapsed * 1.7 + pl.userData.phase);
      pl.position.y = pl.userData.baseY + pulse * 0.22;
      pl.scale.setScalar(1.0 + pulse * 0.08);
      if (pl.userData.mat) pl.userData.mat.opacity = 0.48 + 0.14 * (0.5 + 0.5 * pulse);
    }

    for (var s = 0; s < this._smokeWisps.length; s++) {
      var sm = this._smokeWisps[s];
      sm.position.y = sm.userData.baseY + Math.sin(elapsed * 0.65 + sm.userData.phase) * 0.35;
      sm.position.x = sm.userData.baseX + Math.cos(elapsed * 0.45 + sm.userData.phase) * 0.35;
    }

    for (var c = 0; c < this._cloudMeshes.length; c++) {
      var cm = this._cloudMeshes[c];
      var cu = cm.userData;
      cm.position.x = cu.baseX + Math.sin(elapsed * 0.08 * cu.speed + cu.phase) * 3.8;
      cm.position.y = cu.baseY + Math.cos(elapsed * 0.11 + cu.phase) * 0.50;
    }

    for (var k = 0; k < this._birds.length; k++) {
      var bd = this._birds[k];
      var bu = bd.userData;
      var ang = elapsed * bu.speed + bu.phase;
      bd.position.set(bu.cx + Math.cos(ang) * bu.rx, bu.cy + Math.sin(ang * 2.0) * 0.65, bu.cz + Math.sin(ang) * bu.rz);
      bd.rotation.y = -ang;
      bd.rotation.z = Math.sin(elapsed * 5.8 + bu.phase) * 0.18;
    }
  };

  Woyou3DWorld.prototype.dispose = function () {
    if (this.root && this.root.parent) this.root.parent.remove(this.root);
    for (var i = 0; i < this._disposables.geom.length; i++) this._disposables.geom[i].dispose();
    for (var j = 0; j < this._disposables.mat.length; j++) this._disposables.mat[j].dispose();
    for (var k = 0; k < this._disposables.tex.length; k++) this._disposables.tex[k].dispose();
    this._disposables = { geom: [], mat: [], tex: [] };
  };

  global.Woyou3DWorld = Woyou3DWorld;
})(window);
