/* ═══════════════════════════════════════════════════
   交互演示 · 天文学篇
   宇宙尺度漫游 / 航行时间计算器 / 哈勃定律拟合 / 地球之年 /
   宜居带温度 / 德雷克方程计算器
   ═══════════════════════════════════════════════════ */
(function () {
  'use strict';
  var D = window.DEMOS = window.DEMOS || {};
  var U = window.DUTIL;
  var el = U.el, btn = U.btn, logArea = U.logArea;
  var CYAN = '#22d3ee', GREEN = '#34d399', AMBER = '#fbbf24', RED = '#fb7185', PURPLE = '#c084fc', SUB = '#9fb0c8';
  var C = 299792.458, AU = 1.495978707e8, LY = 9.4607e12, YEAR = 365.25 * 86400;
  var INPUT_STYLE = 'background:#111d2a;color:#e2e8f0;border:1px solid #334155;border-radius:8px;padding:7px 10px;max-width:100%';

  function dlog(box, msg, cls) { U.log(box, msg, cls); }
  function pad(n, width) { return String(n).length >= width ? String(n) : new Array(width - String(n).length + 1).join('0') + String(n); }
  function fix(n, digits) { var s = n.toFixed(digits); return s.indexOf('.') < 0 ? s : s.replace(/\.?0+$/, ''); }
  function thousand(n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  function yearsText(years) {
    if (years < 1) return fix(years * 365.25, 1) + ' 天';
    if (years < 1e4) return fix(years, 1) + ' 年';
    if (years < 1e8) return fix(years / 1e4, years < 1e6 ? 2 : 1) + ' 万年';
    if (years < 1e12) return fix(years / 1e8, 2) + ' 亿年';
    return fix(years / 1e12, 2) + ' 万亿年';
  }
  function agoText(y) { return y >= 1e8 ? fix(y / 1e8, y / 1e8 < 10 ? 1 : 0) + ' 亿年' : y >= 1e4 ? fix(y / 1e4, y / 1e4 < 10 ? 2 : y / 1e4 < 100 ? 1 : 0) + ' 万年' : thousand(y) + ' 年'; }
  function slider(label, color, min, max, step, value, show) {
    var wrap = el('label', ''), head = el('div'), input = el('input');
    head.style.cssText = 'font-size:12px;color:' + color + ';font-weight:700;margin-bottom:4px';
    input.type = 'range'; input.min = String(min); input.max = String(max); input.step = String(step); input.value = String(value);
    input.style.cssText = 'width:100%;accent-color:' + color;
    wrap.appendChild(head); wrap.appendChild(input);
    return {
      wrap: wrap, input: input,
      get: function () { return +input.value; },
      set: function (v) { input.value = String(v); },
      paint: function () { head.textContent = label + ' ' + show(+input.value); }
    };
  }
  function gridOf(items, min) {
    var g = el('div');
    g.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fit,minmax(' + min + 'px,1fr));gap:12px 18px';
    items.forEach(function (i) { g.appendChild(i); });
    return g;
  }
  function panel(title) { var p = el('div', 'dm-panel'); if (title) p.appendChild(el('div', 'dm-panel-title', title)); return p; }
  function chip(text, color, active) {
    var c = el('span', '', text);
    c.style.cssText = 'display:inline-block;padding:3px 10px;border-radius:99px;font-family:var(--font-mono);font-size:11.5px;font-weight:700;border:1px solid ' + color +
      ';color:' + (active ? '#0b1020' : color) + ';background:' + (active ? color : 'rgba(13,20,40,.92)');
    return c;
  }

  /* ═══════════ 1. 宇宙尺度漫游 ═══════════ */
  D['cosmic-scale'] = {
    title: '宇宙尺度漫游:同一把尺子,从地球量到视界',
    subtitle: '拖动滑块或点“下一站”,看距离每增加几个数量级,参照物怎样彻底更换',
    icon: 'orbit',
    mount: function (body) {
      var setTimeout = window.HUB_DEMO_SYSTEM.scheduler(body), clearTimeout = window.clearTimeout;
      var STOPS = [
        { name: '地球', emoji: '🌍', km: 12742, desc: '直径约 1.27 万公里。人类全部的历史,都发生在这颗岩石行星的表面。' },
        { name: '地月距离', emoji: '🌕', km: 384400, desc: '光走 1.28 秒,阿波罗飞船飞了 3 天。这是人类亲自到过的最远处。' },
        { name: '日地距离', emoji: '☀️', km: AU, desc: '1 天文单位(AU)。阳光到地球要 8 分 19 秒,所以你看到的永远是 8 分钟前的太阳。' },
        { name: '海王星轨道', emoji: '🪐', km: 30 * AU, desc: '行星区的尽头,阳光单程 4 小时 10 分。旅行者 2 号飞了 12 年才到。' },
        { name: '旅行者 1 号', emoji: '🛰️', km: 173 * AU, desc: '人类制造物到达的最远处:2026 年 11 月 18 日,它离地球正好 1 光日,信号要走将近 24 小时。' },
        { name: '奥尔特云外缘', emoji: '☁️', km: 100000 * AU, desc: '太阳引力最后的势力范围。旅行者 1 号还要飞约 2.8 万年才能穿出去。' },
        { name: '比邻星', emoji: '✨', km: 4.246 * LY, desc: '除太阳外最近的恒星。以旅行者 1 号的速度要 7.5 万年,比人类文明史长得多。' },
        { name: '银河系直径', emoji: '🌌', km: 87400 * LY, desc: '几千亿颗恒星组成的棒旋星系。太阳在距中心约 2.6 万光年的猎户臂上,绕一圈要 2.2 亿年。' },
        { name: '可观测宇宙直径', emoji: '🌌', km: 9.3e10 * LY, desc: '光来得及到达我们的全部范围。它不是宇宙的全部,只是“我们看得见的部分”。' }
      ];
      function fmtKm(km) {
        if (km < 1e4) return km + ' 公里';
        if (km < 1e8) return fix(km / 1e4, 1) + ' 万公里';
        var au = km / AU;
        if (au < 2000) return fix(au, 1) + ' AU';
        var ly = km / LY;
        if (ly >= 1e8) return fix(ly / 1e8, ly / 1e8 < 10 ? 1 : 0) + ' 亿光年';
        if (ly >= 1e4) return fix(ly / 1e4, ly / 1e4 < 10 ? 2 : 0) + ' 万光年';
        return fix(ly, 2) + ' 光年';
      }
      function lightTime(km) {
        var s = km / C;
        if (s < 60) return fix(s, 2) + ' 秒';
        if (s < 3600) return fix(s / 60, 2) + ' 分钟';
        if (s < 86400) return fix(s / 3600, 2) + ' 小时';
        var years = s / YEAR;
        if (years < 1) return fix(s / 86400, 1) + ' 天';
        return yearsText(years);
      }
      var idx = 0, timer = 0, last = STOPS.length - 1;
      var card = panel(), view = el('div'), range = el('input'), ticks = el('div'), log = logArea(), autoBtn = null;
      range.type = 'range'; range.min = '0'; range.max = String(last); range.step = '1'; range.value = '0';
      range.style.cssText = 'width:100%;accent-color:#818cf8;cursor:pointer;margin:6px 0 2px';
      ticks.style.cssText = 'display:flex;justify-content:space-between;gap:4px;flex-wrap:wrap;font-size:11px;color:#64748b;font-family:var(--font-mono)';
      STOPS.forEach(function (s) { ticks.appendChild(el('span', '', s.emoji + ' ' + s.name)); });
      function stopAuto() { if (timer) { clearTimeout(timer); timer = 0; } if (autoBtn) autoBtn.textContent = '▶ 自动漫游'; }
      function render() {
        var s = STOPS[idx];
        var light = idx === last ? '光走了 138 亿年才到;发出它的星系如今已在 465 亿光年外' : '光行时 ' + lightTime(s.km);
        view.innerHTML = '<div style="display:flex;gap:16px;align-items:flex-start">' +
          '<div style="font-size:38px;line-height:1">' + s.emoji + '</div>' +
          '<div style="flex:1;min-width:0"><div style="font-size:17px;font-weight:800;color:#e8eef7">' + s.name + '</div>' +
          '<div style="font-size:12px;color:#7dd3fc;font-family:var(--font-mono);margin:4px 0 8px">约 ' + fmtKm(s.km) + ' · 10^' + fix(Math.log(s.km) / Math.LN10, 1) + ' 公里</div>' +
          '<div style="font-size:13px;line-height:1.85;color:#9fb0c8">' + light + '</div>' +
          '<p style="font-size:13px;line-height:1.85;color:#9fb0c8;margin:6px 0 0">' + s.desc + '</p></div></div>';
        range.value = String(idx);
        return light;
      }
      function go(next) { idx = Math.max(0, Math.min(last, next)); var light = render(); dlog(log, '跳到 <b>' + STOPS[idx].name + '</b>(' + light + ')', 'l-info'); }
      range.addEventListener('input', function () { stopAuto(); go(+range.value); });
      var bar = el('div', 'dm-toolbar');
      bar.appendChild(btn('← 上一站', function () { stopAuto(); go(idx - 1); }, true));
      bar.appendChild(btn('下一站 →', function () { stopAuto(); go(idx + 1); }));
      autoBtn = btn('▶ 自动漫游', function () {
        if (timer) { stopAuto(); return; }
        autoBtn.textContent = '⏸ 暂停';
        var step = function () {
          if (idx >= last) { stopAuto(); return; }
          go(idx + 1);
          timer = setTimeout(step, 1700);
        };
        step();
      });
      bar.appendChild(autoBtn);
      bar.appendChild(btn('回到地球', function () { stopAuto(); go(0); }, true));
      body.appendChild(bar); card.appendChild(view); card.appendChild(range); card.appendChild(ticks);
      body.appendChild(card); body.appendChild(log);
      render();
      dlog(log, '相邻两站的距离往往差几百上千倍,所以这里用“10 的几次方公里”来标尺:指数每加 1,距离乘以 10。', 'l-hl');
    }
  };

  /* ═══════════ 2. 航行时间计算器 ═══════════ */
  D['voyage-calc'] = {
    title: '航行时间计算器:目的地 × 速度 = ?',
    subtitle: '从月球到仙女座星系,换几种速度,看时间怎样跨过天、年、万年、亿年',
    icon: 'play',
    mount: function (body) {
      var DESTS = [
        { name: '月球', km: 384400, note: '阿波罗飞船用了约 3 天' },
        { name: '火星(最近时)', km: 0.52 * AU, note: '探测器沿转移轨道飞 6~9 个月' },
        { name: '木星', km: 5.2 * AU, note: '伽利略号用了 6 年' },
        { name: '冥王星(平均)', km: 39.5 * AU, note: '新视野号用了 9 年半' },
        { name: '奥尔特云外缘', km: 100000 * AU, note: '约 1.6 光年,太阳引力的边界' },
        { name: '比邻星', km: 4.246 * LY, note: '离太阳最近的恒星' },
        { name: 'TRAPPIST-1', km: 40.7 * LY, note: '有 7 颗类地行星的红矮星' },
        { name: '银河系中心', km: 26000 * LY, note: '人马座 A* 黑洞所在' },
        { name: '仙女座星系', km: 2.5e6 * LY, note: '本星系群里最大的星系' }
      ];
      var SPEEDS = [
        { name: '民航客机 0.25 km/s', v: 0.25 }, { name: '旅行者 1 号 17 km/s', v: 17 }, { name: '帕克探测器 192 km/s', v: 192 },
        { name: '核聚变设想 0.01c', v: 0.01 * C }, { name: '激光光帆设想 0.1c', v: 0.1 * C }, { name: '激光光帆设想 0.2c', v: 0.2 * C }
      ];
      var dest = DESTS[5], speed = SPEEDS[1], log = logArea();
      function human(seconds) {
        if (seconds < 3600) return fix(seconds / 60, 1) + ' 分钟';
        var days = seconds / 86400;
        if (days < 1) return fix(days * 24, 1) + ' 小时';
        if (days < 365.25) return fix(days, 1) + ' 天';
        return yearsText(days / 365.25);
      }
      function verdict(years) {
        if (years < 0.02) return '一两周可达,现役火箭就能做到';
        if (years < 2) return '现有技术可达(无人探测器)';
        if (years < 80) return '一代人之内,但载人仍极难';
        if (years < 1e4) return '远超个人寿命,无人任务也要几百年';
        return '以文明尺度计,目前没有可行方案';
      }
      function makeSelect(options, current, onChange) {
        var sel = el('select', 'voyage-select');
        options.forEach(function (o) { var op = document.createElement('option'); op.value = o.name; op.textContent = o.name; sel.appendChild(op); });
        sel.value = current;
        sel.addEventListener('change', function () { onChange(options.filter(function (o) { return o.name === sel.value; })[0]); });
        return sel;
      }
      var controls = el('div', 'voyage-controls');
      var dField = el('label', 'voyage-field');
      dField.appendChild(el('span', 'voyage-label', '目的地'));
      dField.appendChild(makeSelect(DESTS, dest.name, function (o) { dest = o; render(); }));
      var sField = el('label', 'voyage-field');
      sField.appendChild(el('span', 'voyage-label', '速度(相对太阳或地球)'));
      sField.appendChild(makeSelect(SPEEDS, speed.name, function (o) { speed = o; render(); }));
      controls.appendChild(dField); controls.appendChild(sField);
      var result = el('div', 'voyage-result');
      function render() {
        var sec = dest.km / speed.v, years = sec / YEAR;
        result.innerHTML = '<div class="voyage-result-label">预计航行时间(匀速直线,不含加速减速)</div>' +
          '<div class="voyage-big">' + human(sec) + '</div>' +
          '<div class="voyage-verdict">' + verdict(years) + '</div>' +
          '<div class="voyage-meta">' + dest.note + ' · 光走完这段只要 ' + human(dest.km / C) + '</div>';
        dlog(log, dest.name + ' @ ' + speed.name + ' → <b>' + human(sec) + '</b>', 'l-hl');
      }
      body.appendChild(controls); body.appendChild(result); body.appendChild(log);
      render();
      dlog(log, '把速度换成“民航客机”,再去一次月球:你会发现人类平时的移动速度,放在天文尺度上几乎等于静止。', 'l-info');
    }
  };

  /* ═══════════ 3. 哈勃定律拟合 ═══════════ */
  D['hubble-fit'] = {
    title: '哈勃定律:拖动 H0,让直线穿过 8 颗超新星',
    subtitle: '横轴是距离(百万秒差距),纵轴是退行速度(km/s);直线斜率就是哈勃常数',
    icon: 'target',
    mount: function (body) {
      var DATA = [[50, 3400], [120, 8600], [210, 14800], [300, 21400], [450, 31800], [600, 42700], [800, 56500], [1000, 71200]];
      var BEST = 71.06, SX = 3530, SY = 254000, W = 660, H = 300, x0 = 64, y0 = 264, xMax = 1100, yMax = 80000;
      var log = logArea();
      var sH = slider('哈勃常数 H0', GREEN, 50, 90, 0.01, 60, function (v) { return fix(v, 2) + ' km/s/Mpc'; });
      function intercept(h0) { return (SY - h0 * SX) / DATA.length; }   // 与正文的最小二乘法同一模型:v = 截距 + H0 × d
      function px(d) { return x0 + d / xMax * (W - 30 - x0); }
      function py(v) { return y0 - v / yMax * (y0 - 20); }
      var plot = el('div'), facts = el('div');
      facts.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:10px;margin-top:12px';
      function render() {
        sH.paint();
        var h0 = sH.get(), good = Math.abs(h0 - BEST) < 1.6, a = intercept(h0);
        var html = '<svg viewBox="0 0 ' + W + ' ' + H + '" width="100%" style="display:block;font-family:var(--font-mono)">';
        html += '<rect x="0" y="0" width="' + W + '" height="' + H + '" rx="10" fill="rgba(4,8,16,.6)"/>';
        for (var v = 0; v <= yMax; v += 20000) {
          html += '<line x1="' + x0 + '" y1="' + py(v) + '" x2="' + (W - 30) + '" y2="' + py(v) + '" stroke="#263749"/>' +
            '<text x="' + (x0 - 8) + '" y="' + (py(v) + 4) + '" text-anchor="end" font-size="10.5" fill="#64748b">' + thousand(v) + '</text>';
        }
        [0, 250, 500, 750, 1000].forEach(function (d) {
          html += '<line x1="' + px(d) + '" y1="' + y0 + '" x2="' + px(d) + '" y2="' + (y0 + 5) + '" stroke="#475569"/>' +
            '<text x="' + px(d) + '" y="' + (y0 + 20) + '" text-anchor="middle" font-size="10.5" fill="#64748b">' + d + '</text>';
        });
        html += '<line x1="' + x0 + '" y1="' + y0 + '" x2="' + (W - 30) + '" y2="' + y0 + '" stroke="#475569"/>' +
          '<line x1="' + x0 + '" y1="20" x2="' + x0 + '" y2="' + y0 + '" stroke="#475569"/>';
        var topD = Math.min(xMax, (yMax - a) / h0), botD = Math.max(0, -a / h0);
        html += '<line x1="' + px(botD) + '" y1="' + py(a + h0 * botD) + '" x2="' + px(topD) + '" y2="' + py(a + h0 * topD) + '" stroke="' + (good ? GREEN : AMBER) + '" stroke-width="2.2"/>';
        var sumSq = 0;
        DATA.forEach(function (p) {
          var residual = p[1] - (a + h0 * p[0]);
          sumSq += residual * residual;
          html += '<line x1="' + px(p[0]) + '" y1="' + py(p[1]) + '" x2="' + px(p[0]) + '" y2="' + py(a + h0 * p[0]) + '" stroke="rgba(251,113,133,.5)" stroke-dasharray="3,3"/>' +
            '<circle cx="' + px(p[0]) + '" cy="' + py(p[1]) + '" r="5" fill="#e8eef7"/>';
        });
        html += '<text x="' + (W - 30) + '" y="14" text-anchor="end" font-size="10.5" fill="#94a3b8">距离 Mpc(百万秒差距)</text>' +
          '<text x="' + (x0 + 8) + '" y="14" font-size="10.5" fill="#94a3b8">退行速度 km/s</text></svg>';
        plot.innerHTML = html;
        var rms = Math.sqrt(sumSq / DATA.length);
        facts.replaceChildren();
        [['残差均方根', thousand(rms) + ' km/s', rms < 800 ? GREEN : rms < 1600 ? AMBER : RED], ['哈勃时间 1/H0', fix(3.0857e19 / h0 / YEAR / 1e8, 1) + ' 亿年', '#e2e8f0'],
         ['直线飞出图框的距离', fix(Math.max(0, topD), 0) + ' Mpc', '#e2e8f0']]
          .forEach(function (f) {
            var box = el('div', 'dm-counter', '<div class="n" style="font-size:17px;color:' + f[2] + '">' + f[1] + '</div><div class="l">' + f[0] + '</div>');
            facts.appendChild(box);
          });
        return rms;
      }
      sH.input.addEventListener('input', render);
      var bar = el('div', 'dm-toolbar');
      bar.appendChild(btn('跳到最佳拟合', function () { sH.set(BEST); var rms = render(); dlog(log, 'H0 = ' + fix(BEST, 2) + ' 时残差均方根最小,约 ' + thousand(rms) + ' km/s;哈勃时间约 ' + fix(3.0857e19 / BEST / YEAR / 1e8, 1) + ' 亿年,和正文里的最小二乘拟合是同一个结果', 'l-ok'); }));
      bar.appendChild(btn('哈勃张力:67.4', function () { sH.set(67.4); var rms = render(); dlog(log, '普朗克卫星结合宇宙学模型给出 H0 ≈ 67.4:残差变大,和这组超新星数据并不吻合', 'l-hl'); }, true));
      bar.appendChild(btn('哈勃张力:73.0', function () { sH.set(73.0); render(); dlog(log, 'SH0ES 团队用造父变星和超新星一级级校准,给出 H0 ≈ 73.0,和这组数据很接近', 'l-info'); }, true));
      body.appendChild(sH.wrap); body.appendChild(plot); body.appendChild(facts); body.appendChild(bar); body.appendChild(log);
      render();
      dlog(log, '虚线是每个点的残差(实测速度减去直线预测)。拖动滑块,让所有虚线加起来最短。', 'l-info');
    }
  };

  /* ═══════════ 4. 地球之年 ═══════════ */
  D['earth-calendar'] = {
    title: '地球之年:把 46 亿年压缩成 365 天',
    subtitle: '拖动日期,看生命史上的大事分别落在哪一天;再放大最后的 12 月 31 日',
    icon: 'clock',
    mount: function (body) {
      var EARTH = 4.54, DAYS = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
      var EVENTS = [
        ['月球诞生', 4.50], ['最早的生命证据', 3.48], ['大氧化事件', 2.40], ['真核生物', 1.80], ['多细胞生物', 1.20],
        ['寒武纪大爆发', 0.538], ['植物登陆', 0.470], ['恐龙灭绝', 0.066], ['人属出现', 0.0028], ['智人', 0.0003],
        ['农业', 0.000012], ['文字', 0.0000052]
      ];
      var LASTDAY = [['人属出现', 2.8e6], ['智人', 3.0e5], ['农业', 1.2e4], ['文字', 5200], ['工业革命', 266]];
      var PER_SECOND = EARTH * 1e9 / (365 * 86400);
      function dayOf(ago) { return (EARTH - ago) / EARTH * 365; }
      function dateOf(day) {
        var d = Math.min(365, day), m = 1;
        while (d > DAYS[m - 1] && m < 12) { d -= DAYS[m - 1]; m++; }
        return m + ' 月 ' + Math.max(1, Math.min(DAYS[m - 1], Math.floor(d))) + ' 日';
      }
      var log = logArea(), day = 85;
      var bar = el('div'), cursor = el('div'), card = panel(), facts = el('div'), ticks = el('div');
      bar.style.cssText = 'position:relative;height:46px;border-radius:10px;background:rgba(4,8,16,.6);border:1px solid rgba(148,163,184,.14);overflow:hidden';
      ticks.style.cssText = 'display:flex;justify-content:space-between;font-size:10.5px;color:#64748b;font-family:var(--font-mono);margin:4px 2px 0';
      var sDay = slider('地球之年', GREEN, 0, 365, 1, day, function (v) { return v >= 365 ? '12 月 31 日(年末)' : dateOf(v); });
      var sHour = slider('12 月 31 日这一天的时刻', AMBER, 0, 24, 0.25, 18, function (v) { return pad(Math.floor(v), 2) + ':' + pad(Math.round(v % 1 * 60) % 60, 2); });
      sHour.wrap.style.display = 'none';
      for (var m = 1; m <= 12; m++) ticks.appendChild(el('span', '', m + '月'));
      var W = 660, H = 74;
      function renderYear() {
        sDay.paint();
        var passed = EVENTS.filter(function (e) { return dayOf(e[1]) <= day + 1e-9; });
        var next = EVENTS.filter(function (e) { return dayOf(e[1]) > day + 1e-9; })[0];
        var html = '<svg viewBox="0 0 ' + W + ' ' + H + '" width="100%" style="display:block;font-family:var(--font-mono)">';
        EVENTS.forEach(function (e, i) {
          var x = 20 + dayOf(e[1]) / 365 * 620, done = dayOf(e[1]) <= day + 1e-9, up = i % 2 === 0;
          html += '<line x1="' + x + '" y1="' + (up ? 18 : 46) + '" x2="' + x + '" y2="32" stroke="' + (done ? '#34d399' : '#475569') + '"/>' +
            '<circle cx="' + x + '" cy="32" r="3.4" fill="' + (done ? '#34d399' : '#64748b') + '"/>';
        });
        var cx = 20 + day / 365 * 620;
        html += '<line x1="20" y1="32" x2="640" y2="32" stroke="#475569"/>' +
          '<path d="M' + cx + ' 8 L' + (cx - 6) + ' 0 L' + (cx + 6) + ' 0 Z" fill="#fde68a"/>' +
          '<line x1="' + cx + '" y1="8" x2="' + cx + '" y2="60" stroke="#fde68a" stroke-width="1.6" stroke-dasharray="4,3"/></svg>';
        bar.innerHTML = html;
        var ago = (1 - day / 365) * EARTH;
        var list = passed.slice(-4).map(function (e) { return '<span style="color:#6ee7b7">✓ ' + e[0] + '</span>'; }).join(' · ') || '<span style="color:#64748b">(这一年才开始)</span>';
        card.innerHTML = '<div style="font-size:22px;font-weight:800;color:#e8eef7">' + (day >= 365 ? '12 月 31 日 24:00' : dateOf(day)) +
          ' <span style="font-size:13px;font-weight:400;color:#9fb0c8">距今约 ' + agoText(ago * 1e9) + '</span></div>' +
          '<div style="font-size:13px;line-height:1.9;color:#9fb0c8;margin:6px 0">此时已经发生:' + list + '</div>' +
          '<div style="font-size:13px;line-height:1.9;color:#fde68a">' + (next ? '下一个大事件:' + next[0] + ',还要等 ' + (dayOf(next[1]) - day < 1 ? fix((dayOf(next[1]) - day) * 24, 1) + ' 小时' : fix(dayOf(next[1]) - day, 1) + ' 天') : '这一年到此结束:人类文明只占了最后的 83 秒') + '</div>';
      }
      function renderLastDay() {
        sDay.paint(); sHour.paint();
        var hour = sHour.get(), passed = LASTDAY.filter(function (e) { return 86400 - e[1] / PER_SECOND <= hour * 3600; });
        var rows = LASTDAY.map(function (e) {
          var left = 86400 - e[1] / PER_SECOND, clock = pad(Math.floor(left / 3600), 2) + ':' + pad(Math.floor(left % 3600 / 60), 2) + ':' + pad(Math.floor(left % 60), 2);
          var done = left <= hour * 3600;
          return '<div style="display:flex;justify-content:space-between;gap:12px;padding:5px 10px;border-radius:8px;font-size:12.5px;' + (done ? 'background:rgba(52,211,153,.1);color:#6ee7b7' : 'color:#64748b') + '">' +
            '<span>' + e[0] + '(距今 ' + agoText(e[1]) + ')</span><span style="font-family:var(--font-mono)">' + clock + '</span></div>';
        }).join('');
        card.innerHTML = '<div style="font-size:22px;font-weight:800;color:#e8eef7">12 月 31 日 ' + pad(Math.floor(hour), 2) + ':' + pad(Math.round(hour % 1 * 60) % 60, 2) +
          ' <span style="font-size:13px;font-weight:400;color:#9fb0c8">这一年里 1 秒 ≈ ' + Math.round(PER_SECOND) + ' 年</span></div>' +
          '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:6px 16px;margin-top:8px">' + rows + '</div>' +
          '<div style="font-size:12.5px;color:#fde68a;margin-top:8px">绿色表示此刻已经发生;' + (passed.length ? '刚刚过去的是 ' + passed[passed.length - 1][0] : '人属还要再等 ' + fix(18 - hour, 1) + ' 小时才出现') + '</div>';
      }
      function render() {
        day = sDay.get();
        var last = day >= 365;
        sHour.wrap.style.display = last ? '' : 'none';
        if (last) renderLastDay(); else renderYear();
      }
      sDay.input.addEventListener('input', render);
      sHour.input.addEventListener('input', renderLastDay);
      var controls = el('div', 'dm-toolbar');
      EVENTS.forEach(function (e) {
        controls.appendChild(btn(e[0], function () {
          var d = dayOf(e[1]);
          sDay.set(d >= 364.999 ? 365 : Math.round(d));
          render();
          dlog(log, e[0] + '落在地球之年的 <b>' + (d >= 364.999 ? '12 月 31 日' : dateOf(Math.round(d))) + '</b>', 'l-info');
        }, true));
      });
      body.appendChild(sDay.wrap); body.appendChild(sHour.wrap); body.appendChild(bar); body.appendChild(ticks);
      body.appendChild(card); body.appendChild(controls); body.appendChild(log);
      render();
      dlog(log, '提示:把日期拖到最右端,再拖动“12 月 31 日”的时刻,看人属、智人、农业、文字和工业革命分别出现在这一天的几点几分。', 'l-hl');
    }
  };

  /* ═══════════ 5. 宜居带温度 ═══════════ */
  D['habitable-zone'] = {
    title: '宜居带:离恒星多远,水才能保持液态?',
    subtitle: '选择恒星,拖动行星的距离,看平衡温度怎样穿过宜居带',
    icon: 'target',
    mount: function (body) {
      var RS = 696000.0, ALBEDO = 0.3, GREENHOUSE = 33;
      var STARS = [
        { name: '太阳', t: 5772, r: 1.0, mass: 1.0, min: 0.2, max: 3, planets: [['金星', 0.723], ['地球', 1.0], ['火星', 1.524]] },
        { name: '比邻星', t: 3040, r: 0.154, mass: 0.122, min: 0.005, max: 0.3, planets: [['比邻星 b', 0.049]] },
        { name: 'TRAPPIST-1', t: 2566, r: 0.119, mass: 0.0898, min: 0.005, max: 0.3, planets: [['d', 0.022], ['e', 0.029], ['f', 0.0385]] }
      ];
      var star = STARS[0], log = logArea();
      function tEq(s, au) { return s.t * Math.sqrt(s.r * RS / (2 * au * AU)) * (1 - ALBEDO) ** 0.25; }
      function zone(s) { return [(s.t / 340) ** 2 * s.r * RS / (2 * AU) / (1 - ALBEDO) ** 0.5, (s.t / 240) ** 2 * s.r * RS / (2 * AU) / (1 - ALBEDO) ** 0.5]; }
      var sDist = slider('行星到恒星的距离', GREEN, 0, 300, 1, 150, function (v) { return fix(distOf(v), 4) + ' AU'; });
      function distOf(v) { return Math.pow(10, Math.log(star.min) / Math.LN10 + v / 300 * (Math.log(star.max) / Math.LN10 - Math.log(star.min) / Math.LN10)); }
      function posOf(au) { return Math.round((Math.log(au) / Math.LN10 - Math.log(star.min) / Math.LN10) / (Math.log(star.max) / Math.LN10 - Math.log(star.min) / Math.LN10) * 300); }
      function selectStar(s) { var au = distOf(sDist.get()); star = s; sDist.set(posOf(Math.max(s.min, Math.min(s.max, au)))); render(); }
      var sel = el('select');
      sel.style.cssText = INPUT_STYLE;
      STARS.forEach(function (s) { var op = document.createElement('option'); op.value = s.name; op.textContent = s.name + '(表面约 ' + s.t + ' K,质量约为太阳的 ' + fix(s.mass, 3) + ' 倍)'; sel.appendChild(op); });
      sel.addEventListener('change', function () { selectStar(STARS.filter(function (s) { return s.name === sel.value; })[0]); dlog(log, '切换到 ' + sel.value + ':它又小又暗,宜居带被压缩到离恒星很近的地方', 'l-info'); });
      var plot = el('div'), card = panel(), counters = U.counters([
        { key: 'period', label: '公转周期' }, { key: 'eq', label: '平衡温度' }, { key: 'surface', label: '估计地表温度', cls: 'danger' }, { key: 'flux', label: '接收光照(地球 = 1)' }
      ]);
      function render() {
        sDist.paint();
        var au = distOf(sDist.get()), t = tEq(star, au), surface = t + GREENHOUSE, z = zone(star), flux = Math.pow(t / tEq(STARS[0], 1), 4);   // 光照 ∝ 平衡温度的四次方
        var state = surface < 273 ? ['冰封:水只能以冰的形式存在', CYAN] : surface <= 373 ? ['液态水可以在地表存在', GREEN] : ['沸腾:水无法在地表保持液态', RED];
        var period = 365.25 * Math.sqrt(au * au * au / star.mass);
        var W = 660, H = 150, x0 = 70, x1 = 630;
        function px(a) { return x0 + (Math.log(a) / Math.LN10 - Math.log(star.min) / Math.LN10) / (Math.log(star.max) / Math.LN10 - Math.log(star.min) / Math.LN10) * (x1 - x0); }
        var sr = Math.max(6, Math.min(26, 10 * Math.sqrt(star.r)));
        var html = '<svg viewBox="0 0 ' + W + ' ' + H + '" width="100%" style="display:block;font-family:var(--font-mono)">' +
          '<rect x="' + px(z[0]) + '" y="34" width="' + Math.max(2, px(z[1]) - px(z[0])) + '" height="82" fill="rgba(52,211,153,.22)" stroke="#34d399" stroke-dasharray="5,4"/>' +
          '<text x="' + (px(z[0]) + px(z[1])) / 2 + '" y="26" text-anchor="middle" font-size="11" fill="#6ee7b7">宜居带 ' + fix(z[0], 3) + '~' + fix(z[1], 3) + ' AU</text>' +
          '<circle cx="' + sr + '" cy="75" r="' + sr + '" fill="#fbbf24"/>' +
          '<line x1="' + (sr * 2 + 8) + '" y1="112" x2="' + x1 + '" y2="112" stroke="#475569"/>';
        star.planets.forEach(function (p) { html += '<line x1="' + px(p[1]) + '" y1="106" x2="' + px(p[1]) + '" y2="118" stroke="#94a3b8"/><text x="' + px(p[1]) + '" y="134" text-anchor="middle" font-size="10.5" fill="#94a3b8">' + p[0] + '</text>'; });
        html += '<circle cx="' + px(au) + '" cy="75" r="9" fill="#0b1020" stroke="#e8eef7" stroke-width="1.8"/><circle cx="' + px(au) + '" cy="75" r="3.6" fill="' + state[1] + '"/></svg>';
        plot.innerHTML = html;
        counters.set('period', period < 100 ? fix(period, 1) + ' 天' : fix(period / 365.25, 1) + ' 年');
        counters.set('eq', fix(t, 0) + ' K'); counters.set('surface', fix(surface, 0) + ' K(+' + GREENHOUSE + ' 温室)');
        counters.set('flux', fix(flux, 3));
        card.innerHTML = '<div style="font-size:16px;font-weight:800;color:' + state[1] + '">' + state[0] + '</div>' +
          '<div style="font-size:12.5px;line-height:1.9;color:#9fb0c8;margin-top:6px">平衡温度 = 恒星温度 × √(恒星半径 ÷ 2 × 距离) × (1 − 反照率)的四次方根;地表温度在平衡温度上按地球校准加 ' + GREENHOUSE +
          ' K。这是粗略估算:金星在宜居带内侧却有 460°C 的表面,火星在宜居带内却几乎无大气。</div>';
      }
      sDist.input.addEventListener('input', render);
      var bar = el('div', 'dm-toolbar');
      bar.appendChild(sel);
      STARS.forEach(function (s) { s.planets.forEach(function (p) { bar.appendChild(btn(s.name + ' ' + p[0], function () { sel.value = s.name; selectStar(s); sDist.set(posOf(p[1])); render(); dlog(log, s.name + ' ' + p[0] + ':距离 ' + fix(p[1], 4) + ' AU,平衡温度约 ' + fix(tEq(s, p[1]), 0) + ' K,估计地表约 ' + fix(tEq(s, p[1]) + GREENHOUSE, 0) + ' K', 'l-info'); }, true)); }); });
      body.appendChild(bar); body.appendChild(sDist.wrap); body.appendChild(plot); body.appendChild(counters); body.appendChild(card); body.appendChild(log);
      render();
      dlog(log, '红矮星的宜居带只有日地距离的百分之几,那里的行星几天就公转一圈,而且很可能一面永远朝着恒星。', 'l-hl');
    }
  };

  /* ═══════════ 6. 德雷克方程计算器 ═══════════ */
  D['drake-calc'] = {
    title: '德雷克方程:七个因子,七个滑块',
    subtitle: 'N = R* × fp × ne × fl × fi × fc × L;拖动任何一个因子,看答案跨过多少个数量级',
    icon: 'search',
    mount: function (body) {
      var VOLUME = Math.PI * 50000 * 50000 * 1000;
      var log = logArea();
      var sR = slider('R* 每年新形成的恒星数', CYAN, 0.5, 5, 0.1, 2, function (v) { return fix(v, 1) + ' 颗'; });
      var sFp = slider('fp 拥有行星的恒星比例', GREEN, 0.1, 1, 0.05, 1, function (v) { return fix(v * 100, 0) + '%'; });
      var sNe = slider('ne 每个系统里的宜居行星数', AMBER, 0.01, 1, 0.01, 0.2, function (v) { return fix(v, 2) + ' 颗'; });
      function logSlider(label, color, value) { return slider(label, color, 0, 40, 1, value, function (v) { return fix(Math.pow(10, -4 + v / 10), 4); }); }
      var sFl = logSlider('fl 宜居行星上出现生命的比例', PURPLE, 30);
      var sFi = logSlider('fi 生命演化出智慧的比例', '#f472b6', 27);
      var sFc = logSlider('fc 智慧文明发展出通信的比例', RED, 33);
      var sL = slider('L 文明保持通信的年数', '#a3e635', 0, 50, 1, 20, function (v) { var y = Math.pow(10, 1 + v / 10); return y >= 1e4 ? fix(y / 1e4, 1) + ' 万年' : thousand(y) + ' 年'; });
      var all = [sR, sFp, sNe, sFl, sFi, sFc, sL];
      var result = el('div'), scale = el('div');
      function sci(n) {
        if (n === 0) return '0';
        var e = Math.floor(Math.log(Math.abs(n)) / Math.LN10), mant = n / Math.pow(10, e);
        return fix(mant, 1) + ' × 10^' + e;
      }
      function render(quiet) {
        var values = [sR.get(), sFp.get(), sNe.get(), Math.pow(10, -4 + sFl.get() / 10), Math.pow(10, -4 + sFi.get() / 10), Math.pow(10, -4 + sFc.get() / 10), Math.pow(10, 1 + sL.get() / 10)];
        all.forEach(function (s) { s.paint(); });
        var n = 1;
        values.forEach(function (v) { n *= v; });
        var text = n >= 100 ? thousand(n) : n >= 1 ? fix(n, 1) : sci(n);
        var meaning, spacing = 0;
        if (n >= 1) { spacing = Math.pow(VOLUME / n, 1 / 3); meaning = '平均每隔约 ' + thousand(spacing) + ' 光年才有一个文明,信号一来一回要 ' + yearsText(2 * spacing); }
        else { meaning = '平均 ' + (1 / n >= 100 ? thousand(1 / n) : fix(1 / n, 1)) + ' 个像银河系这样的星系才有一个文明'; }
        var color = n >= 100 ? GREEN : n >= 1 ? AMBER : RED;
        result.innerHTML = '<div style="display:flex;align-items:baseline;gap:14px;flex-wrap:wrap"><div style="font-size:13px;color:#9fb0c8">银河系里此刻能与我们通信的文明数 N ≈</div>' +
          '<div style="font-size:30px;font-weight:800;color:' + color + ';font-family:var(--font-mono)">' + text + '</div></div>' +
          '<div style="font-size:13px;color:#e2e8f0;margin-top:4px">' + meaning + '</div>';
        var lo = -9, hi = 6, pos = Math.max(0, Math.min(100, (Math.log(Math.max(n, 1e-9)) / Math.LN10 - lo) / (hi - lo) * 100));
        var marks = [['≈ 0:只有我们', RED], ['1 个', AMBER], ['几千个', GREEN]];
        scale.innerHTML = '<div style="position:relative;height:26px;border-radius:8px;background:linear-gradient(90deg,rgba(251,113,133,.3),rgba(251,191,36,.25),rgba(52,211,153,.3));margin-top:10px">' +
          '<div style="position:absolute;top:-4px;left:' + pos + '%;width:3px;height:34px;background:#fff;border-radius:2px;box-shadow:0 0 10px #fff"></div></div>' +
          '<div style="display:flex;justify-content:space-between;height:16px;font-size:10.5px;font-family:var(--font-mono)">' +
          marks.map(function (m2) { return '<span style="white-space:nowrap;color:' + m2[1] + '">' + m2[0] + '</span>'; }).join('') + '</div>';
        if (!quiet) dlog(log, 'N ≈ ' + text + ':' + meaning, n >= 1 ? 'l-hl' : 'l-info');
      }
      all.forEach(function (s) { s.input.addEventListener('input', function () { render(); }); });
      function preset(values, name) {
        sR.set(values[0]); sFp.set(values[1]); sNe.set(values[2]); sFl.set(values[3]); sFi.set(values[4]); sFc.set(values[5]); sL.set(values[6]);
        render(true);
        dlog(log, '预设「' + name + '」:后四个因子的取值决定一切,前三个因子怎么调都改变不了结论的方向', values[3] >= 30 ? 'l-ok' : 'l-err');
      }
      var bar = el('div', 'dm-toolbar');
      bar.appendChild(btn('预设:悲观', function () { preset([1.5, 0.9, 0.1, 10, 10, 20, 10], '悲观'); }, true));
      bar.appendChild(btn('预设:居中', function () { preset([2, 1, 0.2, 30, 27, 33, 20], '居中'); }, true));
      bar.appendChild(btn('预设:乐观', function () { preset([3, 1, 0.4, 40, 37, 37, 30], '乐观'); }, true));
      body.appendChild(bar); body.appendChild(result); body.appendChild(scale);
      body.appendChild(gridOf(all.map(function (s) { return s.wrap; }), 200));
      body.appendChild(log);
      render(true);
    }
  };
})();
