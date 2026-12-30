'use strict';
// 无需第三方依赖，验证全部场景的氛围特效在昼夜、实时、拍照定格、指针交互与安静模式下的稳定性。
// 用法：node workshop/check-atmosphere.cjs
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.resolve(__dirname, '..');
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8');
const ensure = (cond, msg) => {
  if (!cond) throw new Error(msg);
};

function makeCtx() {
  let ops = 0;
  let saveDepth = 0;
  let maxDepth = 0;
  const noop = () => {
    ops++;
  };
  const grad = () => ({ addColorStop() {} });
  return {
    fillStyle: '',
    strokeStyle: '',
    lineWidth: 1,
    globalAlpha: 1,
    imageSmoothingEnabled: true,
    fillRect: noop,
    beginPath: noop,
    closePath: noop,
    moveTo: noop,
    lineTo: noop,
    arc: noop,
    ellipse: noop,
    fill: noop,
    stroke: noop,
    clip: noop,
    save() {
      saveDepth++;
      if (saveDepth > maxDepth) maxDepth = saveDepth;
    },
    restore() {
      saveDepth--;
      ensure(saveDepth >= 0, 'Canvas restore 多于 save');
    },
    createLinearGradient: grad,
    createRadialGradient: grad,
    get ops() {
      return ops;
    },
    get saveDepth() {
      return saveDepth;
    },
    resetOps() {
      ops = 0;
    },
  };
}

function main() {
  const Echo = {
    state: { scene: 'garden', phase: 'dusk', quiet: false, garden: 3, beam: true, radio: true },
    has: () => true,
    tidepath: { unlocked: () => true, wind: () => 'nw' },
  };
  const context = vm.createContext({
    window: { Echo },
    Echo,
    Math,
    Date,
    console,
  });
  context.globalThis = context;
  vm.runInContext(read('island/scripts/atmosphere.js'), context, { filename: 'island/scripts/atmosphere.js' });
  const A = Echo.atmosphere;
  ensure(A && Array.isArray(A.scenes) && A.scenes.length === 9, '应覆盖全部 9 个场景');

  const ctx = makeCtx();
  // 1. 各场景 × 2 时段 × (live + still) 渲染与 save/restore 平衡性验证
  for (const scene of A.scenes) {
    for (const isDay of [false, true]) {
      for (const live of [true, false]) {
        ctx.resetOps();
        Echo.state.scene = scene;
        Echo.state.phase = isDay ? 'sun' : 'dusk';
        A.draw(ctx, scene, 12.4, { day: isDay, state: Echo.state, live });
        ensure(ctx.ops > 0, `场景 ${scene} (${isDay ? 'sun' : 'dusk'}, live=${live}) 未产生绘制操作`);
        ensure(ctx.saveDepth === 0, `场景 ${scene} save/restore 未平衡: ${ctx.saveDepth}`);
      }
    }
  }

  // 2. 指针交互、粒子衰减与上限保护
  Echo.state.phase = 'dusk';
  Echo.state.quiet = false;
  Echo.state.scene = 'cove';
  A.draw(ctx, 'cove', 2.0, { day: false, state: Echo.state, live: true });
  for (let i = 0; i < 60; i++) {
    A.triggerPointer('cove', 600 + i * 5, 700, 'click');
  }
  const peak = A.stats();
  ensure(peak.ripples > 0 && peak.ripples <= 28, '水波纹未生成或超出上限: ' + peak.ripples);
  ensure(peak.sparks > 0 && peak.sparks <= 70, '荧光星点未生成或超出上限: ' + peak.sparks);
  // 推进时间，验证自然衰减清理
  A.draw(ctx, 'cove', 10.0, { day: false, state: Echo.state, live: true });
  const after = A.stats();
  ensure(after.ripples === 0 && after.sparks === 0, '过期交互粒子未清理: ' + JSON.stringify(after));

  // 花丛与壁炉交互测试
  Echo.state.scene = 'port';
  A.draw(ctx, 'port', 2.7, { day: false, state: Echo.state, live: true });
  ensure(A.triggerPointer('port', 90, 500, 'click') && A.stats().ripples > 0, '渡口没有波纹');
  ensure(A.triggerPointer('port', 780, 460, 'click') && A.stats().sparks > 0, '面包铺没有面粉');
  Echo.state.scene = 'garden';
  A.draw(ctx, 'garden', 3.0, { day: true, state: Echo.state, live: true });
  ensure(A.triggerPointer('garden', 420, 620, 'click') > 0, '前院花瓣交互未触发');
  ensure(A.stats().petals > 0, '前院未产生交互花瓣');
  Echo.state.scene = 'home';
  A.draw(ctx, 'home', 3.0, { day: false, state: Echo.state, live: true });
  ensure(A.triggerPointer('home', 1320, 560, 'click') > 0, '壁炉火星交互未触发');
  ensure(A.stats().embers > 0, '壁炉未产生跃动火星');

  // 3. 安静模式不产生交互粒子且零报错
  A.reset();
  Echo.state.quiet = true;
  Echo.state.scene = 'reef';
  ensure(A.triggerPointer('reef', 1100, 720, 'click') === 0, '安静模式不应产生交互粒子');
  A.draw(ctx, 'reef', 5.0, { day: false, state: Echo.state, live: true });
  ensure(ctx.saveDepth === 0, '安静模式下 save/restore 不平衡');
  ensure(A.stats().ripples === 0 && A.stats().sparks === 0, '安静模式粒子池应保持为空');

  console.log('PASS: 9 scenes × dusk/sun × live/still rendering, save/restore balance, pointer particles & decay caps, and quiet mode');
}

main();
