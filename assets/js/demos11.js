/* ═══════════════════════════════════════════════════
   交互演示 · Agent 上下文经济学
   轮数、前缀、每轮新增、缓存命中率 → 单轮与累计账单
   ═══════════════════════════════════════════════════ */
(function () {
  'use strict';
  var D = window.DEMOS = window.DEMOS || {};
  var U = window.DUTIL;
  var el = U.el, btn = U.btn, logArea = U.logArea;
  var CYAN = '#22d3ee', GREEN = '#34d399', AMBER = '#fbbf24', RED = '#fb7185', PURPLE = '#c084fc';
  var WINDOW_K = 128;   // 上下文窗口的示意值(千 token),不是具体模型规格

  function fix(n, digits) { var s = n.toFixed(digits); return s.indexOf('.') < 0 ? s : s.replace(/\.?0+$/, ''); }
  function num(n) { return n >= 100 ? String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ',') : fix(Math.round(n * 10) / 10, 1); }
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
  function panel(title) { var p = el('div', 'dm-panel'); if (title) p.appendChild(el('div', 'dm-panel-title', title)); return p; }

  D['token-budget'] = {
    title: 'Agent 账单模拟器:轮数、前缀与缓存命中率',
    subtitle: '每轮重发历史,命中缓存的部分约 0.1×,未命中的前缀与本轮新增按 1.25× 写入',
    icon: 'spark',
    mount: function (body) {
      var sN = slider('会话轮数', CYAN, 5, 60, 1, 20, function (v) { return v + ' 轮'; });
      var sP = slider('稳定前缀(千 token)', GREEN, 5, 60, 1, 20, function (v) { return v + 'k'; });
      var sD = slider('每轮新增(千 token)', AMBER, 0.5, 8, 0.5, 2, function (v) { return v + 'k'; });
      var sH = slider('缓存命中率', PURPLE, 0, 100, 5, 95, function (v) { return v + '%'; });
      var sO = slider('每轮输出(千 token)', RED, 0, 3, 0.1, 0.8, function (v) { return fix(v, 1) + 'k'; });
      var all = [sN, sP, sD, sH, sO], log = logArea();
      var counter = U.counters([
        { key: 'turn', label: '单轮平均输入计费' },
        { key: 'total', label: '累计输入计费', cls: 'danger' },
        { key: 'raw', label: '无缓存对照' },
        { key: 'save', label: '输入节省' },
        { key: 'ctx', label: '最终上下文' }
      ]);
      var chart = el('div'), axis = el('div'), table = el('div'), verdict = el('div'), formula = el('div');
      chart.style.cssText = 'display:flex;align-items:flex-end;gap:2px;height:150px;padding:10px 8px 4px;border-radius:10px;background:rgba(4,8,16,.55);border:1px solid rgba(148,163,184,.14)';
      axis.style.cssText = 'display:flex;gap:2px;margin-top:4px;font-size:10px;color:#94a3b8;font-family:var(--font-mono)';
      table.style.marginTop = '10px';
      verdict.style.cssText = 'font-size:12.5px;line-height:1.8;color:#cbd5e1;margin-top:10px';
      formula.style.cssText = 'font-family:var(--font-mono);font-size:12.5px;color:#e2e8f0;text-align:center;padding:10px;border-radius:10px;background:rgba(4,8,16,.6);border:1px solid rgba(148,163,184,.14)';

      function calc() {
        var N = sN.get(), P = sP.get(), d = sD.get(), h = sH.get() / 100, out = sO.get();
        var rows = [], total = 0, rawTotal = 0, maxCtx = 0;
        for (var t = 1; t <= N; t++) {
          var ctx = P + d * (t - 1);                 // 本轮请求前的前缀
          var hit = t === 1 ? 0 : ctx * h;
          var miss = ctx - hit;
          var cost = hit * 0.1 + miss * 1.25 + d * 1.25;   // k token 计费单位(相对单价)
          var raw = ctx + d;
          rows.push({ t: t, ctx: ctx, hit: hit, miss: miss + d, cost: cost, raw: raw });
          total += cost; rawTotal += raw; maxCtx = Math.max(maxCtx, ctx + d);
        }
        return { rows: rows, total: total, raw: rawTotal, maxCtx: maxCtx, N: N, P: P, d: d, h: h, out: out };
      }

      function render(quiet) {
        all.forEach(function (s) { s.paint(); });
        var L = calc(), avg = L.total / L.N, save = L.raw ? 1 - L.total / L.raw : 0;
        counter.set('turn', num(avg) + ' k');
        counter.set('total', num(L.total) + ' k');
        counter.set('raw', num(L.raw) + ' k');
        counter.set('save', Math.round(save * 100) + '%');
        counter.set('ctx', num(L.rows[L.rows.length - 1].ctx + L.d) + ' k');
        counter.querySelector('.dm-counter.danger').classList.toggle('ok', L.total < L.raw * 0.5);

        var max = Math.max.apply(null, L.rows.map(function (r) { return r.cost; }));
        chart.innerHTML = '';
        L.rows.forEach(function (r) {
          var col = el('div', ''), hitBar = el('i', ''), missBar = el('i', '');
          col.style.cssText = 'flex:1;display:flex;flex-direction:column;justify-content:flex-end;height:100%;min-width:2px';
          col.title = '第 ' + r.t + ' 轮:命中 ' + num(r.hit) + 'k,未命中/新增 ' + num(r.miss) + 'k,计费 ' + num(r.cost) + 'k';
          missBar.style.cssText = 'display:block;background:' + AMBER + ';height:' + Math.max(1, r.miss * 1.25 / max * 100) + '%;border-radius:2px 2px 0 0';
          hitBar.style.cssText = 'display:block;background:' + GREEN + ';height:' + Math.max(1, r.hit * 0.1 / max * 100) + '%;border-radius:2px';
          col.appendChild(hitBar); col.appendChild(missBar);
          chart.appendChild(col);
        });
        axis.innerHTML = L.rows.map(function (r) {
          var show = r.t === 1 || r.t === L.N || r.t % 5 === 0;
          return '<span style="flex:1;text-align:center">' + (show ? r.t : '') + '</span>';
        }).join('');

        var picks = [1, 5, 10, 20, L.N].filter(function (t, i, a) { return t <= L.N && a.indexOf(t) === i; }).sort(function (a, b) { return a - b; });
        table.innerHTML = '<table class="ph-table"><thead><tr><th>轮次</th><th>请求前缀</th><th>命中</th><th>未命中+新增</th><th>本轮计费</th><th>无缓存</th></tr></thead><tbody>' +
          picks.map(function (t) {
            var r = L.rows[t - 1];
            return '<tr><td>' + t + '</td><td>' + num(r.ctx) + 'k</td><td style="color:' + GREEN + '">' + num(r.hit) + 'k</td><td style="color:' + AMBER + '">' + num(r.miss) + 'k</td><td>' + num(r.cost) + 'k</td><td style="color:#94a3b8">' + num(r.raw) + 'k</td></tr>';
          }).join('') + '</tbody></table>';

        formula.innerHTML = '第 t 轮计费 ≈ 命中 ' + Math.round(L.h * 100) + '% × 0.1 + 未命中 × 1.25 + 新增 ' + fix(L.d, 1) + 'k × 1.25;输出 ' + fix(L.out, 1) + 'k × 4 单列';
        var firstOver = null;
        for (var i = 0; i < L.rows.length; i++) { if (L.rows[i].ctx + L.d > WINDOW_K * 0.6) { firstOver = L.rows[i].t; break; } }
        var state = L.maxCtx > WINDOW_K ? '超出 128k 的示意窗口' : L.maxCtx > WINDOW_K * 0.7 ? '已接近窗口上限' : '窗口内';
        verdict.innerHTML = '最终上下文 <b>' + num(L.maxCtx) + 'k</b> / 示意窗口 <b>' + WINDOW_K + 'k</b>:<b style="color:' + (L.maxCtx > WINDOW_K * 0.7 ? RED : GREEN) + '">' + state + '</b>。' +
          (firstOver ? '按 60% 阈值,第 <b>' + firstOver + '</b> 轮左右就该收尾或落盘交接。' : '当前参数下不会逼近窗口。') +
          ' 注意:命中率下降时,未命中的前缀也要按 1.25× 重算——缓存不是永远有效。';
        if (!quiet) dlog(log, 'N=' + L.N + ' 轮:累计输入计费 ' + num(L.total) + 'k(无缓存 ' + num(L.raw) + 'k,省 ' + Math.round(save * 100) + '%);最终上下文 ' + num(L.maxCtx) + 'k', save > 0.5 ? 'l-ok' : 'l-hl');
      }
      function dlog(box, msg, cls) { U.log(box, msg, cls); }

      var bar = el('div', 'dm-toolbar');
      [['课本参数', [20, 20, 2, 95, 0.8]], ['整仓通读', [20, 20, 8, 95, 2]], ['无缓存', [20, 20, 2, 0, 0.8]]].forEach(function (p) {
        bar.appendChild(btn('预设 · ' + p[0], function () {
          sN.set(p[1][0]); sP.set(p[1][1]); sD.set(p[1][2]); sH.set(p[1][3]); sO.set(p[1][4]); render();
        }, true));
      });
      all.forEach(function (s) { s.input.addEventListener('input', function () { render(); }); });
      var grid = el('div');
      grid.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:10px 18px';
      all.forEach(function (s) { grid.appendChild(s.wrap); });
      body.appendChild(bar); body.appendChild(grid); body.appendChild(counter);
      body.appendChild(el('div', 'dm-panel-title', '每一轮:命中(绿) vs 未命中与新增(黄),高度按计费'));
      body.appendChild(chart); body.appendChild(axis); body.appendChild(formula);
      var tp = panel('抽样账本'); tp.appendChild(table); tp.appendChild(verdict);
      body.appendChild(tp); body.appendChild(log);
      render(true);
      U.log(log, '倍率是相对输入单价的示意(读 0.1×、写 1.25×、输出 4×),不是厂商报价;窗口 128k 仅用于演示。', 'l-info');
    }
  };
})();
