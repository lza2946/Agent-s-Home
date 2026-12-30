// 回声屿全场景有机氛围与指针交互特效引擎（100% 离线 Canvas 2D，兼容安静模式与拍照定格）。
(() => {
  'use strict';
  const E = window.Echo;
  if (!E) return;

  const W = 1672;
  const H = 941;
  const TAU = Math.PI * 2;
  const { sin, cos, round, max, min, abs, floor, hypot } = Math;

  const MAX_RIPPLES = 28;
  const MAX_SPARKS = 70;
  const MAX_PETALS = 48;
  const MAX_EMBERS = 36;
  const SCENES = ['garden', 'home', 'attic', 'glass', 'cove', 'tower', 'sky', 'reef', 'port'];

  // 确定性哈希与平滑 1D 噪声，让动效告别单一正弦机械循环
  const hash = (n) => {
    const x = sin(n * 127.1 + 311.7) * 43758.5453123;
    return x - floor(x);
  };
  const lerp = (a, b, u) => a + (b - a) * u;
  const noise = (x) => {
    const i = floor(x);
    const f = x - i;
    const u = f * f * (3 - 2 * f);
    return lerp(hash(i), hash(i + 1), u);
  };
  const fbm = (x) => noise(x) * 0.58 + noise(x * 2.13 + 11.7) * 0.28 + noise(x * 4.31 + 29.3) * 0.14;

  // 实时交互粒子池（仅 live: true 且非安静模式下写入与推进）
  let ripples = [];
  let sparks = [];
  let burstPetals = [];
  let burstEmbers = [];
  let lastMoveTime = 0;
  let lastMoveX = -999;
  let lastMoveY = -999;
  let lastDrawT = 0;
  let lastScene = '';

  function reset() {
    ripples = [];
    sparks = [];
    burstPetals = [];
    burstEmbers = [];
    lastMoveX = -999;
    lastMoveY = -999;
    lastMoveTime = 0;
  }

  function pushLimited(arr, item, limit) {
    arr.push(item);
    if (arr.length > limit) arr.splice(0, arr.length - limit);
  }

  // 基础像素绘制工具
  function px(ctx, x, y, w, h, color, alpha = 1) {
    if (alpha <= 0.005) return;
    ctx.globalAlpha = min(1, alpha);
    ctx.fillStyle = color;
    ctx.fillRect(round(x), round(y), max(1, round(w)), max(1, round(h)));
  }

  function star4(ctx, x, y, r, color, alpha = 1) {
    if (alpha <= 0.01 || r < 0.8) return;
    const rr = round(r);
    ctx.globalAlpha = min(1, alpha);
    ctx.fillStyle = color;
    ctx.fillRect(round(x - rr), round(y - 1), rr * 2 + 1, 2);
    ctx.fillRect(round(x - 1), round(y - rr), 2, rr * 2 + 1);
    if (rr >= 4) ctx.fillRect(round(x - 1.5), round(y - 1.5), 3, 3);
  }

  // 丁达尔光束（柔和倾斜阳光/月光柱）
  function sunRay(ctx, x1, y1, x2, y2, w1, w2, color, alpha) {
    if (alpha <= 0.004) return;
    ctx.save();
    const g = ctx.createLinearGradient(x1, y1, x2, y2);
    g.addColorStop(0, color);
    g.addColorStop(0.6, color);
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.globalAlpha = min(1, alpha);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(x1 - w1 * 0.5, y1);
    ctx.lineTo(x1 + w1 * 0.5, y1);
    ctx.lineTo(x2 + w2 * 0.5, y2);
    ctx.lineTo(x2 - w2 * 0.5, y2);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // 柔和发光圆斑
  function softOrb(ctx, x, y, r, color, alpha) {
    if (alpha <= 0.004 || r < 1) return;
    ctx.save();
    ctx.globalAlpha = min(1, alpha);
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, color);
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, TAU);
    ctx.fill();
    ctx.restore();
  }

  // 像素蝴蝶（扑扇带停歇与连拍节奏）
  function butterfly(ctx, x, y, t, phase, colA, colB) {
    const cycle = (t * 0.85 + phase) % 3.2;
    const flap = cycle < 2.2 ? abs(sin(t * 9.5 + phase * 3)) : 0.25 + 0.15 * sin(t * 2.2 + phase);
    const wingW = 2 + flap * 5;
    const wingH = 3 + flap * 3;
    const xx = round(x);
    const yy = round(y);
    ctx.save();
    ctx.globalAlpha = 0.92;
    ctx.fillStyle = '#1b2033';
    ctx.fillRect(xx - 1, yy - 2, 2, 5);
    ctx.fillStyle = colA;
    ctx.fillRect(round(xx - wingW - 1), round(yy - wingH * 0.7), max(2, round(wingW)), max(2, round(wingH)));
    ctx.fillRect(round(xx + 1), round(yy - wingH * 0.7), max(2, round(wingW)), max(2, round(wingH)));
    ctx.fillStyle = colB;
    ctx.fillRect(round(xx - wingW * 0.7 - 1), round(yy + 1), max(1, round(wingW * 0.65)), max(1, round(wingH * 0.5)));
    ctx.fillRect(round(xx + 1), round(yy + 1), max(1, round(wingW * 0.65)), max(1, round(wingH * 0.5)));
    ctx.restore();
  }

  // 多角度偶发细流星（非固定同一角度）
  function strayMeteor(ctx, t, seedBase, xMin, xMax, yMin, yMax, period) {
    const slot = floor(t / period);
    const local = t - slot * period;
    const trigger = 0.6 + hash(slot * 7.3 + seedBase) * (period - 2.6);
    const dur = 0.95 + hash(slot * 3.1 + seedBase) * 0.55;
    if (local < trigger || local > trigger + dur) return;
    const p = (local - trigger) / dur;
    const sx = lerp(xMin, xMax, hash(slot * 11.7 + seedBase));
    const sy = lerp(yMin, yMax, hash(slot * 5.9 + seedBase));
    const ang = 0.34 + hash(slot * 19.3 + seedBase) * 0.32;
    const dir = hash(slot * 23.1 + seedBase) > 0.35 ? -1 : 1;
    const len = 140 + hash(slot * 13.7 + seedBase) * 140;
    const hx = sx + cos(ang) * p * len * dir;
    const hy = sy + sin(ang) * p * len;
    const alpha = sin(p * Math.PI);
    ctx.save();
    for (let k = 0; k < 18; k++) {
      const u = k / 18;
      px(
        ctx,
        hx - cos(ang) * u * 72 * dir,
        hy - sin(ang) * u * 72,
        4 - u * 2,
        2,
        k < 3 ? '#fffde0' : '#a8e6ff',
        alpha * (1 - u) ** 1.6 * 0.88
      );
    }
    star4(ctx, hx, hy, 3.5, '#fffde0', alpha);
    ctx.restore();
  }

  // 透视海面波纹与拍岸泡沫带
  function shoreWaveLine(ctx, t, x0, y0, x1, y1, seedOff, color, alphaBase) {
    const cycle = (t * 0.31 + seedOff * 0.37) % 1;
    const surge = sin(cycle * Math.PI);
    const fade = (1 - cycle) ** 0.7;
    if (fade < 0.04) return;
    const dx = x1 - x0;
    const dy = y1 - y0;
    const steps = 30;
    ctx.save();
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const wav = (noise(u * 6.5 + seedOff * 3 + t * 0.25) - 0.5) * 14;
      const push = -surge * 22 + wav;
      const xx = x0 + dx * u;
      const yy = y0 + dy * u + push;
      const a = alphaBase * fade * (0.45 + 0.55 * sin(u * Math.PI));
      px(ctx, xx, yy, 14 + (i % 3) * 6, 3, color, a);
      if (i % 4 === 0 && surge > 0.35) px(ctx, xx + 4, yy + 4, 8, 2, '#c8f8ff', a * 0.7);
    }
    ctx.restore();
  }

  // ===== 交互粒子触发 =====
  function addRipple(x, y, color = '#c7f8ff', bio = false) {
    pushLimited(
      ripples,
      { x, y, born: lastDrawT || 0, life: bio ? 1.5 : 1.15, rx: 6, ry: 2.5, color, bio },
      MAX_RIPPLES
    );
  }
  function addSpark(x, y, vx, vy, color, r = 3, life = 1.0) {
    pushLimited(sparks, { x, y, vx, vy, color, r, born: lastDrawT || 0, life }, MAX_SPARKS);
  }

  function triggerPointer(scene, x, y, kind = 'move') {
    const s = E.state;
    if (!s || s.quiet) return 0;
    if (scene !== lastScene) {
      reset();
      lastScene = scene;
    }
    const isClick = kind === 'click';
    const isNight = s.phase !== 'sun' || scene === 'sky';
    let spawned = 0;

    if (scene === 'garden') {
      if (x > 910 && y > 470 && y < 740) {
        addRipple(x, y, '#dffbff', false);
        spawned++;
      } else {
        const count = isClick ? 7 : 2;
        for (let i = 0; i < count; i++) {
          pushLimited(
            burstPetals,
            {
              x: x + (Math.random() - 0.5) * 26,
              y: y + (Math.random() - 0.5) * 18,
              vx: 22 + Math.random() * 48,
              vy: -36 - Math.random() * 34,
              color: i % 2 ? '#ff9bc2' : '#ffd6e6',
              born: lastDrawT,
              life: 1.8 + Math.random() * 0.9,
              phase: Math.random() * TAU,
            },
            MAX_PETALS
          );
          spawned++;
        }
        if (isNight && isClick) {
          for (let i = 0; i < 4; i++) {
            addSpark(x, y, (Math.random() - 0.5) * 70, -25 - Math.random() * 45, '#fff59b', 4, 1.4);
            spawned++;
          }
        }
      }
    } else if (scene === 'home') {
      const nearFire = x > 1190 && x < 1450 && y > 470 && y < 690;
      const count = isClick ? 8 : 2;
      for (let i = 0; i < count; i++) {
        if (nearFire) {
          pushLimited(
            burstEmbers,
            {
              x: x + (Math.random() - 0.5) * 22,
              y,
              vx: (Math.random() - 0.5) * 34,
              vy: -50 - Math.random() * 55,
              color: i % 2 ? '#ffae42' : '#fff0a6',
              born: lastDrawT,
              life: 1.2 + Math.random() * 0.7,
            },
            MAX_EMBERS
          );
        } else {
          addSpark(x, y, (Math.random() - 0.5) * 36, -16 - Math.random() * 24, '#ffe9b6', 2.8, 1.2);
        }
        spawned++;
      }
    } else if (scene === 'attic') {
      const count = isClick ? 7 : 2;
      for (let i = 0; i < count; i++) {
        addSpark(
          x + (Math.random() - 0.5) * 14,
          y + (Math.random() - 0.5) * 14,
          (Math.random() - 0.5) * 44,
          (Math.random() - 0.5) * 44 - 12,
          i % 2 ? '#9eeeff' : '#fff6c4',
          isClick ? 4.5 : 3,
          1.25
        );
        spawned++;
      }
    } else if (scene === 'glass') {
      const count = isClick ? 8 : 2;
      for (let i = 0; i < count; i++) {
        pushLimited(
          burstPetals,
          {
            x: x + (Math.random() - 0.5) * 20,
            y: y + (Math.random() - 0.5) * 16,
            vx: 14 + Math.random() * 34,
            vy: -28 - Math.random() * 24,
            color: i % 3 === 0 ? '#ffd8ec' : i % 3 === 1 ? '#b8ffe3' : '#fff0b3',
            born: lastDrawT,
            life: 1.6 + Math.random() * 0.8,
            phase: Math.random() * TAU,
          },
          MAX_PETALS
        );
        spawned++;
      }
    } else if (scene === 'port') {
      if (x < 500 && y > 420 && y < 625) {
        addRipple(x, y, '#c3faff');
        spawned++;
      } else if (y > 290 && y < 700) {
        const color = x < 950 ? '#fff2ce' : x < 1440 ? '#ffbf45' : '#f7fcff';
        for (let i = 0; i < (isClick ? 8 : 2); i++) {
          addSpark(x, y, (Math.random() - 0.5) * 68, -34 - Math.random() * 34, color, 2.6, 1);
          spawned++;
        }
      }
    } else if (scene === 'cove') {
      if (y > 410) {
        addRipple(x, y, isNight ? '#58fff4' : '#e8ffff', isNight);
        spawned++;
        if (isNight) {
          const cnt = isClick ? 9 : 3;
          for (let i = 0; i < cnt; i++) {
            addSpark(
              x + (Math.random() - 0.5) * 24,
              y + (Math.random() - 0.5) * 12,
              (Math.random() - 0.5) * 42,
              -12 - Math.random() * 30,
              i % 2 ? '#4dfef2' : '#c6ffff',
              3.5,
              1.15
            );
            spawned++;
          }
        }
      }
    } else if (scene === 'tower') {
      const nearLens = hypot(x - 836, y - 325) < 220;
      const cnt = isClick ? 8 : 2;
      for (let i = 0; i < cnt; i++) {
        const ang = Math.random() * TAU;
        const spd = nearLens ? 40 + Math.random() * 55 : 22 + Math.random() * 26;
        addSpark(x, y, cos(ang) * spd, sin(ang) * spd, i % 2 ? '#ffe58c' : '#82e4ca', nearLens ? 4.2 : 3, 1.1);
        spawned++;
      }
      if (nearLens && isClick) {
        addRipple(836, 325, '#ffe58c', true);
        spawned++;
      }
    } else if (scene === 'sky') {
      const cnt = isClick ? 8 : 3;
      for (let i = 0; i < cnt; i++) {
        addSpark(
          x + (Math.random() - 0.5) * 18,
          y + (Math.random() - 0.5) * 18,
          -18 - Math.random() * 36,
          (Math.random() - 0.5) * 26,
          i % 2 ? '#8cf8ff' : '#e0b8ff',
          isClick ? 4.8 : 3.2,
          1.3
        );
        spawned++;
      }
    } else if (scene === 'reef') {
      if (y > 430) {
        addRipple(x, y, isNight ? '#6ef7e4' : '#e9ffff', isNight);
        spawned++;
      }
      const nearVane = hypot(x - 1298, y - 365) < 120;
      if (nearVane || isClick) {
        const cnt = isClick ? 6 : 2;
        for (let i = 0; i < cnt; i++) {
          addSpark(
            x + (Math.random() - 0.5) * 18,
            y + (Math.random() - 0.5) * 14,
            (Math.random() - 0.5) * 40,
            -18 - Math.random() * 30,
            nearVane ? '#ffd666' : '#82e4ca',
            3.6,
            1.1
          );
          spawned++;
        }
      }
    }
    return spawned;
  }

  // 绘制并清理交互粒子层
  function drawInteractive(ctx, t) {
    for (let i = ripples.length - 1; i >= 0; i--) {
      const r = ripples[i];
      const age = t - r.born;
      if (age < 0 || age > r.life) {
        ripples.splice(i, 1);
        continue;
      }
      const p = age / r.life;
      const alpha = (1 - p) ** 1.3 * (r.bio ? 0.85 : 0.65);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = r.color;
      ctx.lineWidth = r.bio ? 2.5 : 2;
      ctx.beginPath();
      ctx.ellipse(r.x, r.y, r.rx + p * (r.bio ? 64 : 46), r.ry + p * (r.bio ? 20 : 14), 0, 0, TAU);
      ctx.stroke();
      ctx.restore();
    }

    for (let i = sparks.length - 1; i >= 0; i--) {
      const sp = sparks[i];
      const age = t - sp.born;
      if (age < 0 || age > sp.life) {
        sparks.splice(i, 1);
        continue;
      }
      const p = age / sp.life;
      const a = (1 - p) ** 1.25;
      star4(ctx, sp.x + sp.vx * age, sp.y + sp.vy * age + age * age * 12, sp.r * (0.7 + (1 - p) * 0.6), sp.color, a);
    }

    for (let i = burstPetals.length - 1; i >= 0; i--) {
      const pt = burstPetals[i];
      const age = t - pt.born;
      if (age < 0 || age > pt.life) {
        burstPetals.splice(i, 1);
        continue;
      }
      const p = age / pt.life;
      const pxPos = pt.x + pt.vx * age + sin(age * 4 + pt.phase) * 16;
      const pyPos = pt.y + pt.vy * age + age * age * 46;
      px(ctx, pxPos, pyPos, 5, 3, pt.color, (1 - p) * 0.92);
    }

    for (let i = burstEmbers.length - 1; i >= 0; i--) {
      const em = burstEmbers[i];
      const age = t - em.born;
      if (age < 0 || age > em.life) {
        burstEmbers.splice(i, 1);
        continue;
      }
      const p = age / em.life;
      const ex = em.x + em.vx * age + sin(age * 7 + i) * 10;
      const ey = em.y + em.vy * age;
      px(ctx, ex, ey, 3.5, 3.5, em.color, (1 - p) * 0.95);
    }
  }

  // ===== 八大场景专属有机氛围 =====
  function drawGarden(ctx, t, isDay, state) {
    if (isDay) {
      sunRay(ctx, 180, 0, 520, 860, 140, 260, 'rgba(255,244,196,0.22)', 0.45 + 0.08 * fbm(t * 0.35));
      sunRay(ctx, 410, 0, 760, 840, 110, 210, 'rgba(255,244,196,0.18)', 0.4 + 0.07 * fbm(t * 0.28 + 3));
      sunRay(ctx, 980, 0, 1280, 720, 150, 290, 'rgba(235,250,255,0.16)', 0.38 + 0.06 * fbm(t * 0.31 + 7));
      // 远海缓缓航行的小白帆船
      const bx = 945 + ((t * 5.2) % 460);
      const by = 528 + sin(t * 0.9) * 1.5;
      if (bx < 1390) {
        px(ctx, bx - 7, by + 2, 16, 3, '#f7f1de', 0.85);
        px(ctx, bx - 1, by - 9, 2, 11, '#fffde8', 0.9);
        px(ctx, bx + 1, by - 7, 5, 7, '#fff7dc', 0.88);
        px(ctx, bx - 5, by + 6, 12, 2, '#dff8ff', 0.45);
      }
      // 绣球与花墙间巡游的像素蝴蝶
      for (let i = 0; i < 2; i++) {
        const bx2 = 340 + i * 210 + (fbm(t * 0.22 + i * 9) - 0.5) * 180;
        const by2 = 640 - i * 95 + (fbm(t * 0.29 + i * 17) - 0.5) * 120;
        butterfly(ctx, bx2, by2, t, i * 1.7, i ? '#ffe685' : '#9eefff', i ? '#ffaa6b' : '#ffffff');
      }
    } else {
      strayMeteor(ctx, t, 1.3, 980, 1580, 18, 130, 11);
      // 烟囱偶发小火星
      for (let i = 0; i < 4; i++) {
        const life = (t * 0.42 + i * 0.25) % 1;
        const ex = 506 + (noise(i * 4 + t * 0.8) - 0.5) * 28 + life * 34;
        const ey = 128 - life * 108;
        px(ctx, ex, ey, 3, 3, i % 2 ? '#ffd26a' : '#ff8c42', sin(life * Math.PI) * 0.82);
      }
      // 有机聚散的萤火虫群
      for (let i = 0; i < 14; i++) {
        const fx = 160 + hash(i * 3.7) * 920 + (fbm(t * 0.19 + i * 5.1) - 0.5) * 140;
        const fy = 560 + hash(i * 7.1) * 270 + (fbm(t * 0.23 + i * 8.3) - 0.5) * 90;
        const glowAmt = max(0, sin(t * (0.7 + hash(i) * 0.9) + i * 2.1)) ** 2.6;
        if (glowAmt < 0.06) continue;
        softOrb(ctx, fx, fy, 14 + glowAmt * 10, '#ffd84d', glowAmt * 0.42);
        px(ctx, fx - 1, fy - 1, 3, 3, '#fffeb5', glowAmt);
      }
    }
    // 九重葛花瓣随风打旋飘落
    for (let i = 0; i < 12; i++) {
      const life = (t * (0.09 + hash(i * 2.3) * 0.05) + hash(i * 9.7)) % 1;
      const fx = 360 + hash(i * 5.1) * 260 + life * (240 + fbm(t * 0.3 + i) * 90) + sin(t * 2.1 + i * 1.4) * 18;
      const fy = 330 + life * 500 + cos(t * 1.7 + i) * 8;
      const a = sin(life * Math.PI) * 0.88;
      px(ctx, fx, fy, i % 3 ? 5 : 4, i % 2 ? 3 : 4, i % 3 === 0 ? '#ffd0e4' : '#ff7fb2', a);
    }
  }

  function drawHome(ctx, t, isDay) {
    if (isDay) {
      sunRay(ctx, 730, 175, 480, 860, 130, 290, 'rgba(255,244,200,0.2)', 0.48 + 0.06 * fbm(t * 0.3));
      sunRay(ctx, 900, 175, 790, 880, 145, 320, 'rgba(255,244,200,0.18)', 0.44 + 0.07 * fbm(t * 0.25 + 4));
      sunRay(ctx, 1040, 195, 1110, 830, 115, 250, 'rgba(255,244,200,0.14)', 0.38 + 0.06 * fbm(t * 0.32 + 8));
      // 仅在阳光光束区域显现的浮尘
      for (let i = 0; i < 20; i++) {
        const dx = 610 + hash(i * 6.3) * 440 + (fbm(t * 0.16 + i * 3.1) - 0.5) * 80;
        const dy = 240 + hash(i * 4.7) * 520 + (fbm(t * 0.14 + i * 7.9) - 0.5) * 70;
        const a = 0.2 + 0.55 * max(0, sin(t * 0.8 + i * 1.9)) ** 2;
        px(ctx, dx, dy, i % 4 === 0 ? 3 : 2, 2, '#fff9d6', a);
      }
    }
    // 壁炉跃动火星余烬
    for (let i = 0; i < 11; i++) {
      const life = (t * (0.48 + hash(i * 1.7) * 0.35) + hash(i * 6.1)) % 1;
      const ex = 1286 + hash(i * 4.3) * 76 + sin(life * 9 + i * 2.1) * 14;
      const ey = 602 - life * 118;
      const a = sin(life * Math.PI) * 0.92;
      px(ctx, ex, ey, i % 3 === 0 ? 4 : 3, 3, i % 2 ? '#ffae38' : '#fff2a0', a);
    }
    // 红地毯上的暖橙火光呼吸投影
    const flicker = 0.12 + 0.08 * fbm(t * 4.2);
    softOrb(ctx, 1215, 705, 220, '#ff8e36', flicker);
    // 蓝色马克杯 S 形轻灵热气
    for (let i = 0; i < 7; i++) {
      const life = (t * 0.36 + i * 0.14) % 1;
      const sx = 594 + sin(life * 6 + t * 1.3 + i) * 9 + life * 14;
      const sy = 548 - life * 68;
      px(ctx, sx, sy, 4 + life * 6, 3, '#f7f1e6', sin(life * Math.PI) * 0.28);
    }
    // 小电脑周边偶发的薄荷绿微光尘
    for (let i = 0; i < 4; i++) {
      const life = (t * 0.32 + i * 0.25) % 1;
      const mx = 420 + (hash(i * 5.7 + floor(t * 0.32)) - 0.5) * 95;
      const my = 515 - life * 58;
      star4(ctx, mx, my, 2.5, '#86ffd9', sin(life * Math.PI) * 0.65);
    }
  }

  function drawAttic(ctx, t, isDay, state) {
    // 严格裁剪在圆形阁楼窗内
    ctx.save();
    ctx.beginPath();
    ctx.arc(836, 366, 272, 0, TAU);
    ctx.clip();
    if (isDay) {
      sunRay(ctx, 970, 90, 620, 660, 120, 220, 'rgba(255,248,214,0.22)', 0.45 + 0.08 * fbm(t * 0.3));
      sunRay(ctx, 840, 80, 560, 620, 85, 165, 'rgba(220,248,255,0.16)', 0.35 + 0.06 * fbm(t * 0.24 + 5));
    } else {
      // 银河流动星云微尘
      for (let i = 0; i < 24; i++) {
        const u = (hash(i * 3.1) + t * 0.008) % 1;
        const gx = 610 + u * 450;
        const gy = 390 - u * 270 + (hash(i * 8.9) - 0.5) * 70;
        const a = 0.22 + 0.55 * max(0, sin(t * (0.9 + hash(i) * 0.8) + i * 1.6)) ** 2;
        star4(ctx, gx, gy, i % 5 === 0 ? 4 : 2, i % 3 === 0 ? '#e3a6ff' : '#9eeeff', a);
      }
      strayMeteor(ctx, t, 4.7, 680, 1060, 130, 260, 9.5);
    }
    ctx.restore();

    // 室内斜梁星灯错落呼吸暖光
    const lamps = [
      [182, 178],
      [275, 222],
      [428, 170],
      [1130, 132],
      [1238, 176],
      [1318, 226],
    ];
    lamps.forEach(([lx, ly], i) => {
      const a = 0.14 + 0.1 * (0.5 + 0.5 * fbm(t * 1.1 + i * 2.7));
      softOrb(ctx, lx, ly, 42, '#ffd35a', a);
    });

    // 若打开了收音机，向外扩散柔和青绿无线电波弧环
    if (state?.radio || E.has?.('radio')) {
      ctx.save();
      for (let i = 0; i < 3; i++) {
        const p = (t * 0.58 + i * 0.33) % 1;
        ctx.globalAlpha = (1 - p) ** 1.4 * 0.42;
        ctx.strokeStyle = '#8ef9c8';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(1432, 462, 18 + p * 78, -Math.PI * 0.78, -Math.PI * 0.22);
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  function drawGlass(ctx, t, isDay, state) {
    if (isDay) {
      sunRay(ctx, 290, 0, 560, 820, 110, 220, 'rgba(235,255,220,0.2)', 0.45 + 0.08 * fbm(t * 0.3));
      sunRay(ctx, 640, 0, 910, 860, 140, 260, 'rgba(255,248,200,0.18)', 0.42 + 0.07 * fbm(t * 0.27 + 2));
      sunRay(ctx, 1080, 0, 1340, 810, 120, 230, 'rgba(215,250,255,0.16)', 0.38 + 0.06 * fbm(t * 0.23 + 6));
    }
    // 蝴蝶在花丛与陶盆间飞舞
    const bfCount = isDay ? 3 : 1;
    for (let i = 0; i < bfCount; i++) {
      const bx = 440 + i * 290 + (fbm(t * 0.24 + i * 7.3) - 0.5) * 190;
      const by = 480 + (fbm(t * 0.31 + i * 11.7) - 0.5) * 190;
      butterfly(ctx, bx, by, t, i * 2.1, i === 1 ? '#ffd86b' : '#b2f2ff', i === 2 ? '#ffa6cb' : '#fffde0');
    }
    // 玻璃肋与吊篮叶尖凝结坠落露珠 + 小水花
    const drops = [
      [486, 138, 610],
      [918, 225, 765],
      [1156, 305, 810],
    ];
    drops.forEach(([dx, y0, y1], i) => {
      const cycle = (t * 0.28 + i * 0.37) % 1;
      if (cycle < 0.35) {
        const grow = cycle / 0.35;
        px(ctx, dx, y0, 3, 2 + grow * 4, '#d9fcff', 0.85);
      } else if (cycle < 0.84) {
        const fall = (cycle - 0.35) / 0.49;
        const dy = y0 + fall * fall * (y1 - y0);
        px(ctx, dx, dy, 3, 7, '#d9fcff', 0.9);
      } else {
        const sp = (cycle - 0.84) / 0.16;
        const a = (1 - sp) * 0.85;
        px(ctx, dx - 6 - sp * 10, y1 - sin(sp * Math.PI) * 8, 3, 3, '#c9f8ff', a);
        px(ctx, dx + 5 + sp * 10, y1 - sin(sp * Math.PI) * 8, 3, 3, '#c9f8ff', a);
      }
    });
    // 左侧三串黄铜风铃光泽涟漪
    const chimeWave = max(0, sin(t * 0.72 + fbm(t * 0.4))) ** 2;
    if (chimeWave > 0.25) {
      star4(ctx, 206, 295, 4 + chimeWave * 4, '#ffe59c', chimeWave * 0.8);
      star4(ctx, 272, 325, 3 + chimeWave * 3.5, '#ffe59c', chimeWave * 0.72);
      star4(ctx, 326, 342, 4 + chimeWave * 3.5, '#fff3bf', chimeWave * 0.76);
    }
    // 风铃花盛开时飘向门口的柔和花粉
    if (state?.garden === 3) {
      for (let i = 0; i < 12; i++) {
        const life = (t * 0.16 + i * 0.083) % 1;
        const fx = 680 + life * 740 + sin(t * 1.4 + i) * 18;
        const fy = 450 - sin(life * Math.PI) * 65 + (hash(i * 4.9) - 0.5) * 90;
        px(ctx, fx, fy, 4, 4, i % 2 ? '#fff4b0' : '#ffcae0', sin(life * Math.PI) * 0.8);
      }
    }
  }

  function drawCove(ctx, t, isDay) {
    // 多层次错拍拍岸泡沫浪线
    shoreWaveLine(ctx, t, 560, 560, 1520, 742, 0.0, '#effdff', isDay ? 0.58 : 0.46);
    shoreWaveLine(ctx, t, 640, 520, 1610, 690, 0.48, '#bdf9ff', isDay ? 0.44 : 0.52);
    shoreWaveLine(ctx, t, 760, 480, 1660, 635, 0.92, '#7ef5ee', isDay ? 0.28 : 0.42);

    if (isDay) {
      // 碧蓝浅海日光焦散光斑
      for (let i = 0; i < 20; i++) {
        const cx = 640 + hash(i * 3.3) * 920 + sin(t * 0.8 + i) * 18;
        const cy = 440 + hash(i * 7.7) * 280 + cos(t * 0.7 + i * 1.4) * 6;
        const a = max(0, sin(t * 1.2 + i * 2.3)) ** 2 * 0.34;
        px(ctx, cx, cy, 18 + (i % 3) * 8, 3, '#d7ffff', a);
      }
    } else {
      // 潮池青蓝荧光浮游生物漩涡
      for (let i = 0; i < 16; i++) {
        const ang = t * (0.45 + (i % 3) * 0.12) + (i * TAU) / 16;
        const rad = 26 + (i % 4) * 24;
        const pxPos = 540 + cos(ang) * rad;
        const pyPos = 740 + sin(ang) * rad * 0.42;
        const a = 0.28 + 0.62 * max(0, sin(t * 1.5 + i));
        px(ctx, pxPos, pyPos, i % 3 === 0 ? 4 : 3, 3, i % 2 ? '#4dfef2' : '#c9fffb', a);
      }
      // 栈桥小船提灯水中摇曳碎金倒影
      for (let i = 0; i < 7; i++) {
        const ry = 532 + i * 9;
        const rx = 1208 + sin(t * 2.8 + i * 1.3) * (5 + i * 1.5);
        px(ctx, rx - 8 + i * 0.6, ry, 16 - i * 1.1, 3, '#ffda78', 0.48 - i * 0.055);
      }
      strayMeteor(ctx, t, 8.2, 620, 1480, 15, 110, 12);
    }
    // 远海偶现银鱼跃出闪烁
    const fishSlot = floor(t / 7.5);
    const fl = t - fishSlot * 7.5;
    if (fl > 2.2 && fl < 2.95) {
      const p = (fl - 2.2) / 0.75;
      const fx = 840 + hash(fishSlot * 5.3) * 320 + p * 34;
      const fy = 472 - sin(p * Math.PI) * 24;
      px(ctx, fx, fy, 6, 3, '#e8ffff', sin(p * Math.PI) * 0.9);
      star4(ctx, fx + 2, fy + 2, 4, '#b8ffff', sin(p * Math.PI) * 0.7);
    }
  }

  function drawTower(ctx, t, isDay, state) {
    const cx = 836;
    const cy = 325;
    // 菲涅尔透镜平滑旋转扫光扇面
    const sweep = sin(t * 0.65);
    const beamX = cx + sweep * 680;
    ctx.save();
    const g = ctx.createLinearGradient(cx, cy, beamX, cy + 40);
    g.addColorStop(0, isDay ? 'rgba(255,244,185,0.22)' : 'rgba(255,240,160,0.34)');
    g.addColorStop(0.55, isDay ? 'rgba(255,244,185,0.08)' : 'rgba(255,230,145,0.14)');
    g.addColorStop(1, 'rgba(255,244,185,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(cx, cy - 28);
    ctx.lineTo(beamX, cy - 170);
    ctx.lineTo(beamX, cy + 210);
    ctx.lineTo(cx, cy + 28);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // 铁框铆钉与黄铜护栏顺序高光
    const rails = [195, 420, 625, 1045, 1255, 1480];
    rails.forEach((rx) => {
      const dist = abs(beamX - rx);
      if (dist < 170) {
        const hit = (1 - dist / 170) ** 2;
        star4(ctx, rx, 275, 5 + hit * 5, '#fff3b8', hit * 0.85);
        star4(ctx, rx, 560, 4 + hit * 4, '#ffd978', hit * 0.65);
      }
    });

    // 装好折光镜片时交错的青金色棱镜折光带
    if (E.tidepath?.unlocked?.()) {
      const pX = cx - sweep * 620;
      ctx.save();
      const pg = ctx.createLinearGradient(cx, cy + 24, pX, cy + 160);
      pg.addColorStop(0, isDay ? 'rgba(130,228,202,0.18)' : 'rgba(130,228,202,0.3)');
      pg.addColorStop(1, 'rgba(130,228,202,0)');
      ctx.fillStyle = pg;
      ctx.beginPath();
      ctx.moveTo(cx, cy + 12);
      ctx.lineTo(pX, cy + 40);
      ctx.lineTo(pX, cy + 260);
      ctx.lineTo(cx, cy + 46);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    // 点亮回声灯时螺旋升腾的星辉粒子
    if (state?.beam) {
      for (let i = 0; i < 14; i++) {
        const life = (t * 0.25 + i * 0.071) % 1;
        const ang = life * TAU * 1.8 + i * 0.9;
        const rad = 110 + sin(life * Math.PI) * 75;
        const sx = cx + cos(ang) * rad;
        const sy = 520 - life * 390;
        star4(ctx, sx, sy, 3.5 + sin(life * Math.PI) * 3, i % 2 ? '#ffe994' : '#82e4ca', sin(life * Math.PI) * 0.85);
      }
    }

    // 控制台仪表呼吸灯
    softOrb(ctx, 1345, 638, 22, '#92ffd6', 0.2 + 0.18 * (0.5 + 0.5 * sin(t * 2.1)));
    softOrb(ctx, 1412, 622, 18, '#ffd666', 0.2 + 0.16 * (0.5 + 0.5 * sin(t * 1.7 + 1.2)));
  }

  function drawSky(ctx, t) {
    // 顶部 3 层缓慢起伏的像素流动极光缎带
    const ribbons = [
      { y: 54, h: 42, col: '#5fffe0', speed: 0.28, amp: 24, phase: 0, alpha: 0.11 },
      { y: 92, h: 36, col: '#7fd4ff', speed: 0.21, amp: 20, phase: 2.3, alpha: 0.09 },
      { y: 74, h: 34, col: '#b894ff', speed: 0.17, amp: 18, phase: 4.5, alpha: 0.08 },
    ];
    for (const rb of ribbons) {
      for (let x = 220; x < 1640; x += 28) {
        const wy = rb.y + sin(x * 0.0045 + t * rb.speed + rb.phase) * rb.amp + (noise(x * 0.01 + t * 0.18) - 0.5) * 16;
        const edgeFade = sin(((x - 220) / 1420) * Math.PI);
        const shimmer = 0.65 + 0.35 * sin(x * 0.015 - t * 0.6 + rb.phase);
        px(ctx, x, wy, 22, rb.h * shimmer, rb.col, rb.alpha * edgeFade * shimmer);
      }
    }

    // 顺着星鲸阿洄身躯与巨尾缓缓流淌的青白星尘尾流
    for (let i = 0; i < 18; i++) {
      const u = (t * 0.14 + i * 0.056) % 1;
      const wx = 1520 - u * 620;
      const wy = 210 + u * 165 + sin(u * 5.2 + t * 0.9) * 34;
      const a = sin(u * Math.PI) * 0.72;
      star4(ctx, wx, wy, 2.5 + (i % 3) * 1.4, i % 2 ? '#8dfeff' : '#fff8d4', a);
    }

    // 偶发从栈桥滑翔飞向远方云海的像素纸飞机
    const pSlot = floor(t / 13);
    const pl = t - pSlot * 13;
    if (pl > 1.2 && pl < 5.6) {
      const p = (pl - 1.2) / 4.4;
      const fx = 570 + p * 680;
      const fy = 445 - sin(p * Math.PI) * 135 - p * 40;
      const a = sin(p * Math.PI);
      for (let k = 1; k <= 7; k++) {
        const uu = max(0, p - k * 0.025);
        px(
          ctx,
          570 + uu * 680,
          445 - sin(uu * Math.PI) * 135 - uu * 40 + 2,
          5,
          2,
          '#d9f4ff',
          a * (1 - k / 8) * 0.45
        );
      }
      ctx.save();
      ctx.globalAlpha = a * 0.95;
      ctx.fillStyle = '#fff9eb';
      ctx.beginPath();
      ctx.moveTo(fx + 14, fy - 2);
      ctx.lineTo(fx - 10, fy - 9);
      ctx.lineTo(fx - 6, fy + 2);
      ctx.lineTo(fx - 12, fy + 8);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    strayMeteor(ctx, t, 12.6, 520, 1580, 10, 180, 8.5);
  }

  function drawReef(ctx, t, isDay) {
    const windId = E.tidepath?.wind?.() || 'se';
    const wDir = windId === 'nw' ? 1 : windId === 'calm' ? 0 : -1;

    // 随风向变化的薄海雾微粒带
    for (let i = 0; i < 18; i++) {
      const base = hash(i * 4.7);
      const x =
        wDir === 0
          ? 120 + base * 1420 + sin(t * 0.25 + i) * 16
          : ((base * W + t * (wDir * (14 + (i % 4) * 7))) % W + W) % W;
      const y = 390 + hash(i * 9.1) * 320 + sin(t * 0.4 + i) * 8;
      px(ctx, x, y, 28 + (i % 3) * 18, 4, '#d9faff', isDay ? 0.14 : 0.1);
    }

    // 退潮石板与浅潮池边缘的轻推浪沫
    shoreWaveLine(ctx, t, 280, 560, 720, 690, 0.2, '#e8ffff', isDay ? 0.48 : 0.36);
    shoreWaveLine(ctx, t, 980, 735, 1490, 800, 0.72, isDay ? '#e8ffff' : '#6ef7e4', isDay ? 0.45 : 0.42);

    if (isDay) {
      // 清晨斜照海面的日光柱与焦散光斑
      sunRay(ctx, 1320, 0, 920, 690, 130, 290, 'rgba(255,244,196,0.2)', 0.42 + 0.08 * fbm(t * 0.3));
      for (let i = 0; i < 14; i++) {
        const cx = 1020 + hash(i * 5.1) * 420 + sin(t * 0.85 + i) * 14;
        const cy = 670 + hash(i * 8.3) * 145;
        px(ctx, cx, cy, 12 + (i % 3) * 6, 3, '#e2ffff', max(0, sin(t * 1.3 + i)) ** 2 * 0.4);
      }
    } else {
      // 右下潮池柔和青蓝荧光涟漪
      const p = (t * 0.42) % 1;
      ctx.save();
      ctx.globalAlpha = (1 - p) * 0.38;
      ctx.strokeStyle = '#6ef7e4';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(1170, 752, 22 + p * 68, 9 + p * 22, 0, 0, TAU);
      ctx.stroke();
      ctx.restore();
      strayMeteor(ctx, t, 6.4, 340, 1280, 12, 130, 10.5);
    }

    // 远方灯塔青金折光扫亮前景逗号石刻时的共振光环
    const sweep = max(0, cos(t * 0.65 - 0.8)) ** 3;
    if (sweep > 0.22) {
      const ringP = min(1, (sweep - 0.22) / 0.78);
      ctx.save();
      ctx.globalAlpha = (1 - ringP * 0.7) * (isDay ? 0.35 : 0.72);
      ctx.strokeStyle = '#82e4ca';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.ellipse(468, 704, 24 + ringP * 58, 13 + ringP * 30, -0.08, 0, TAU);
      ctx.stroke();
      ctx.restore();
    }
  }

  function drawPort(ctx, t, isDay) {
    if (!isDay) {
      const pulse = max(0, cos(t * 0.7)) ** 5;
      softOrb(ctx, 106, 325, 25 + pulse * 53, '#ffdd97', 0.35 + pulse * 0.4);
      for (let i = 0; i < 12; i++) {
        px(ctx, 99 + 13 * sin(t * 2.2 + i * 2), 447 + i * 9, 9, 2, '#ffc67b', 0.28 + 0.23 * sin(t + i));
      }
    }
    for (let i = 0; i < 9; i++) {
      const phase = (t * 0.36 + hash(i + 7)) % 1;
      const x = 863 + 16 * sin(i * 7 + phase * 4);
      px(ctx, x, 523 - 60 * phase, 3, 4, '#ffdb7c', 1 - phase);
    }
  }
  function draw(ctx, scene, t, opts = {}) {
    if (!ctx || !SCENES.includes(scene)) return;
    const isDay = !!opts.day;
    const state = opts.state || E.state || {};
    const live = opts.live !== false;
    const quiet = !!state.quiet;

    if (live && scene !== lastScene) {
      reset();
      lastScene = scene;
    }
    if (live) lastDrawT = t;

    ctx.save();
    ctx.imageSmoothingEnabled = false;
    try {
      if (scene === 'garden') drawGarden(ctx, t, isDay, state);
      else if (scene === 'home') drawHome(ctx, t, isDay, state);
      else if (scene === 'attic') drawAttic(ctx, t, isDay, state);
      else if (scene === 'glass') drawGlass(ctx, t, isDay, state);
      else if (scene === 'cove') drawCove(ctx, t, isDay, state);
      else if (scene === 'port') drawPort(ctx, t, isDay);
      else if (scene === 'tower') drawTower(ctx, t, isDay, state);
      else if (scene === 'sky') drawSky(ctx, t, isDay, state);
      else if (scene === 'reef') drawReef(ctx, t, isDay, state);

      if (live && !quiet) drawInteractive(ctx, t);
    } finally {
      ctx.restore();
    }
  }

  // 绑定非侵入指针交互（passive: true，绝不拦截按钮点击或移动端拖拽）
  function attachPointer() {
    if (typeof document === 'undefined' || !document.getElementById) return;
    const stage = document.getElementById('stage');
    const world = document.getElementById('world');
    if (!stage || !world || !stage.addEventListener) return;

    const toWorld = (ev) => {
      const rect = world.getBoundingClientRect?.();
      if (!rect || !rect.width || !rect.height) return null;
      const x = ((ev.clientX - rect.left) / rect.width) * W;
      const y = ((ev.clientY - rect.top) / rect.height) * H;
      if (x < 0 || x > W || y < 0 || y > H) return null;
      return [x, y];
    };

    stage.addEventListener(
      'pointermove',
      (ev) => {
        if (E.state?.quiet) return;
        const now = Date.now();
        if (now - lastMoveTime < 45) return;
        const pt = toWorld(ev);
        if (!pt) return;
        if (hypot(pt[0] - lastMoveX, pt[1] - lastMoveY) < 10) return;
        lastMoveTime = now;
        lastMoveX = pt[0];
        lastMoveY = pt[1];
        triggerPointer(E.state?.scene, pt[0], pt[1], 'move');
      },
      { passive: true }
    );

    stage.addEventListener(
      'pointerdown',
      (ev) => {
        if (E.state?.quiet) return;
        const pt = toWorld(ev);
        if (!pt) return;
        triggerPointer(E.state?.scene, pt[0], pt[1], 'click');
      },
      { passive: true }
    );
  }

  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', attachPointer, { once: true });
    else attachPointer();
  }

  E.atmosphere = {
    draw,
    triggerPointer,
    reset,
    scenes: SCENES.slice(),
    stats: () => ({
      ripples: ripples.length,
      sparks: sparks.length,
      petals: burstPetals.length,
      embers: burstEmbers.length,
    }),
  };
})();
