/* ═══════════════════════════════════════════════════
   交互演示 · 系统设计与场景实战
   容量估算 / 布隆过滤器 / 秒杀漏斗 / 红包拆分 / Feed 推拉 /
   支付回调幂等 / 倒排索引
   ═══════════════════════════════════════════════════ */
(function () {
  'use strict';
  var D = window.DEMOS = window.DEMOS || {};
  var U = window.DUTIL;
  var el = U.el, btn = U.btn, logArea = U.logArea;
  var CYAN = '#22d3ee', GREEN = '#34d399', AMBER = '#fbbf24', RED = '#fb7185', PURPLE = '#c084fc', SUB = '#9fb0c8';
  var INPUT_STYLE = 'background:#111d2a;color:#e2e8f0;border:1px solid #334155;border-radius:8px;padding:7px 10px;max-width:100%';

  function dlog(box, msg, cls) { U.log(box, msg, cls); }
  function fix(n, digits) { var s = n.toFixed(digits); return s.indexOf('.') < 0 ? s : s.replace(/\.?0+$/, ''); }
  function big(n) {
    if (n >= 1e8) return fix(n / 1e8, n >= 1e9 ? 0 : 2) + ' 亿';
    if (n >= 1e4) return fix(n / 1e4, n >= 1e6 ? 0 : 1) + ' 万';
    return String(Math.round(n));
  }
  function thousand(n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  function size(n) { return n >= 1000 ? fix(n / 1000, 2) + ' TB' : fix(n, n >= 100 ? 0 : 1) + ' GB'; }
  function speed(n) { return n >= 1000 ? fix(n / 1000, 2) + ' Gbps' : fix(n, n >= 100 ? 0 : 1) + ' Mbps'; }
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
  function select(options, value) {
    var s = el('select');
    s.style.cssText = INPUT_STYLE;
    options.forEach(function (o) { var opt = document.createElement('option'); opt.value = String(o[0]); opt.textContent = o[1]; s.appendChild(o); });
    s.value = String(value);
    return s;
  }
  function gridOf(items, min) {
    var g = el('div');
    g.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fit,minmax(' + min + 'px,1fr));gap:12px 18px';
    items.forEach(function (i) { g.appendChild(i); });
    return g;
  }
  function panel(title) { var p = el('div', 'dm-panel'); if (title) p.appendChild(el('div', 'dm-panel-title', title)); return p; }
  function note(text, color) { var d = el('div', '', text); d.style.cssText = 'font-size:13px;line-height:1.9;color:' + (color || SUB); return d; }
  function chip(text, color, active, onClick) {
    var c = el('span', '', text);
    c.style.cssText = 'display:inline-block;padding:3px 10px;border-radius:99px;font-family:var(--font-mono);font-size:11.5px;font-weight:700;border:1px solid ' + color +
      ';color:' + (active ? '#0b1020' : color) + ';background:' + (active ? color : 'rgba(13,20,40,.92)') + (onClick ? ';cursor:pointer' : '');
    if (onClick) c.addEventListener('click', onClick);
    return c;
  }
  function switcher(text, on) {
    var s = el('span', 'dm-switch' + (on ? ' on' : ''), '<span class="track"><span class="knob"></span></span><span>' + text + '</span>');
    s.toggle = function () { s.classList.toggle('on'); return s.classList.contains('on'); };
    s.on = function () { return s.classList.contains('on'); };
    s.addEventListener('click', s.toggle);
    return s;
  }
  function barRow(label, value, max, color) {
    var row = el('div');
    row.style.cssText = 'display:grid;grid-template-columns:minmax(150px,230px) 1fr auto;gap:12px;align-items:center;margin:10px 0';
    var name = el('div', '', label);
    name.style.cssText = 'font-size:12.5px;color:#cbd5e1;line-height:1.5';
    var track = el('div');
    track.style.cssText = 'height:24px;border-radius:8px;background:rgba(148,163,184,.06);overflow:hidden';
    var bar = el('div');
    bar.style.cssText = 'height:100%;width:' + (max ? Math.max(1, value / max * 100) : 0) + '%;background:linear-gradient(90deg,' + color + ',rgba(34,211,238,.25));border-radius:8px;transition:width .5s';
    var num = el('div', '', thousand(value));
    num.style.cssText = 'font-family:var(--font-mono);font-size:13px;font-weight:700;color:' + color + ';min-width:150px;text-align:right';
    track.appendChild(bar);
    row.appendChild(name); row.appendChild(track); row.appendChild(num);
    return row;
  }

  /* ═══════════ 1. 容量估算 ═══════════ */
  D['capacity-est'] = {
    title: '容量估算:从日活一路算到服务器台数',
    subtitle: '拖动五个滑块,沿着 日请求 → 平均 QPS → 峰值 QPS → 写入 → 存储与带宽 走一遍;预设给出三种典型业务',
    icon: 'users',
    mount: function (body) {
      var DAU = [1e6, 5e6, 1e7, 3e7, 5e7, 1e8, 3e8, 5e8, 1e9];
      var flow = el('div', 'dm-flow'), facts = el('div'), log = logArea();
      facts.style.cssText = 'margin:14px 0 4px';
      var sDau = slider('日活用户', CYAN, 0, DAU.length - 1, 1, 3, function (v) { return big(DAU[v]); });
      var sPer = slider('人均请求 / 天', GREEN, 1, 200, 1, 60, function (v) { return v + ' 次'; });
      var sPeak = slider('峰值倍数', AMBER, 1, 10, 0.5, 4, function (v) { return v + ' 倍'; });
      var sWrite = slider('写请求占比', PURPLE, 0, 100, 1, 2, function (v) { return v + '%'; });
      var sKb = slider('每条数据', RED, 0.1, 20, 0.1, 3, function (v) { return v + ' KB'; });
      var all = [sDau, sPer, sPeak, sWrite, sKb];
      var counters = U.counters([
        { key: 'daily', label: '日请求' }, { key: 'avg', label: '平均 QPS' }, { key: 'peak', label: '峰值 QPS', cls: 'danger' },
        { key: 'write', label: '峰值写 QPS' }, { key: 'store', label: '年新增数据' }, { key: 'bw', label: '峰值带宽' },
        { key: 'srv', label: '服务器台数', cls: 'ok' }
      ]);
      var last = null;
      function calc() {
        var dau = DAU[sDau.get()], per = sPer.get(), peak = sPeak.get(), write = sWrite.get() / 100, kb = sKb.get();
        var daily = dau * per, avg = daily / 86400, top = avg * peak, bytes = kb * 1000;
        var rows = daily * write, storeGb = rows * bytes * 365 / 1e9, mbps = top * bytes * 8 / 1e6;
        var servers = Math.max(2, Math.ceil(top / 2000));
        last = { daily: daily, avg: avg, top: top, storeGb: storeGb, servers: servers };
        all.forEach(function (s) { s.paint(); });
        flow.replaceChildren(
          el('div', 'dm-node', big(dau) + ' 日活'), el('span', 'dm-arrow', '×'), el('div', 'dm-node', per + ' 次 / 人'),
          el('span', 'dm-arrow', '='), el('div', 'dm-node done', big(daily) + ' 日请求'), el('span', 'dm-arrow', '÷ 86400'),
          el('div', 'dm-node', big(avg) + ' 平均 QPS'), el('span', 'dm-arrow', '× ' + peak),
          el('div', 'dm-node active', big(top) + ' 峰值 QPS')
        );
        counters.set('daily', big(daily)); counters.set('avg', big(avg)); counters.set('peak', big(top));
        counters.set('write', big(top * write)); counters.set('store', size(storeGb)); counters.set('bw', speed(mbps)); counters.set('srv', servers + ' 台');
        facts.replaceChildren(
          note('① 日请求 = 日活 × 人均请求 = ' + big(dau) + ';平均 QPS = 日请求 ÷ 86400 ≈ ' + big(avg) + '(心算:日请求去掉 5 个零)。'),
          note('② 峰值 QPS = 平均 × ' + peak + ' ≈ ' + big(top) + '。均值决定日常开销,峰值决定要准备多少机器。', '#fde68a'),
          note('③ 峰值写 QPS ≈ ' + big(top * write) + ';每天新增 ' + big(rows) + ' 行,一年 ' + size(storeGb) + '(每行 ' + kb + ' KB);实际再乘 2~3 倍,给索引、副本和日志留余量。'),
          note('④ 峰值带宽 = 峰值 QPS × 每次传输的数据 × 8 位 ≈ ' + speed(mbps) + '(假设每次请求传输的数据和每条记录差不多大,粗估)。', '#c4b5fd'),
          note('⑤ 按单机 2000 QPS 估算需要 ' + servers + ' 台(至少 2 台保证高可用)。秒杀这类 1 秒内涌入的流量不能用“日均 × 倍数”,要按瞬时并发单独估。', '#86efac')
        );
      }
      function preset(dau, per, peak, write, kb, name) {
        sDau.set(dau); sPer.set(per); sPeak.set(peak); sWrite.set(write); sKb.set(kb); calc();
        dlog(log, '预设「' + name + '」:日请求 ' + big(last.daily) + ',平均 ' + big(last.avg) + ' QPS,峰值 ' + big(last.top) + ' QPS,年新增 ' + size(last.storeGb) + ',约 ' + last.servers + ' 台服务器', 'l-info');
      }
      all.forEach(function (s) { s.input.addEventListener('input', calc); });
      var bar = el('div', 'dm-toolbar');
      bar.appendChild(btn('预设:内容社区', function () { preset(3, 60, 4, 2, 3, '内容社区'); }, true));
      bar.appendChild(btn('预设:外卖下单', function () { preset(2, 8, 5, 15, 2, '外卖下单'); }, true));
      bar.appendChild(btn('预设:短链跳转', function () { preset(3, 1, 4, 5, 0.5, '短链跳转'); }, true));
      var card = panel();
      card.appendChild(flow); card.appendChild(facts);
      body.appendChild(bar); body.appendChild(gridOf(all.map(function (s) { return s.wrap; }), 150));
      body.appendChild(counters); body.appendChild(card); body.appendChild(log);
      calc();
      dlog(log, '拖动任意滑块,上面的流程图和五条推导会同步变化;也可以先点一个预设,再改峰值倍数看机器数量的变化。', 'l-info');
    }
  };

  /* ═══════════ 2. 布隆过滤器 ═══════════ */
  D['bloom-filter'] = {
    title: '布隆过滤器:说“不存在”一定对,说“存在”可能错',
    subtitle: '加入短码时点亮 3 个位;查询时只要有一位是 0 就一定不存在,全是 1 则可能存在',
    icon: 'search',
    mount: function (body) {
      var M = 64, SEEDS = [7, 131, 6581], ALPHA = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';
      var bits = [], added = [], last = null, log = logArea(), verdict = el('div');
      var input = el('input');
      input.type = 'text'; input.placeholder = '输入一个短码,例如 9nSp'; input.maxLength = 16;
      input.style.cssText = INPUT_STYLE + ';width:190px';
      verdict.style.cssText = 'min-height:64px;margin-top:12px;font-size:13px;line-height:1.9;color:#e2e8f0;padding:10px 14px;border-radius:10px;background:rgba(4,8,16,.6);border:1px solid rgba(148,163,184,.14)';
      var counters = U.counters([{ key: 'n', label: '已加入' }, { key: 'm', label: '位数 m' }, { key: 'k', label: '哈希函数 k' }, { key: 'p', label: '理论误判率', cls: 'danger' }]);
      var grid = el('div');
      grid.style.cssText = 'display:grid;grid-template-columns:repeat(16,1fr);gap:5px;max-width:520px';
      function reset() { for (var i = 0; i < M; i++) bits[i] = 0; added = []; last = null; }
      reset();
      // FNV-1a 加一次雪崩混合;种子先乘黄金比例常数,保证三个哈希函数的低位互不相关
      function hash(s, seed) {
        var h = Math.imul(seed, 0x9E3779B1) >>> 0;
        for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
        h ^= h >>> 15; h = Math.imul(h, 2246822519) >>> 0; h ^= h >>> 13; h = Math.imul(h, 3266489917) >>> 0; h ^= h >>> 16;
        return h >>> 0;
      }
      function positions(code) {
        var out = [];
        SEEDS.forEach(function (seed) { var p = hash(code, seed) % M; if (out.indexOf(p) < 0) out.push(p); });
        return out;
      }
      function mayContain(code) { return positions(code).every(function (p) { return bits[p]; }); }
      function theory() { var n = added.length; return n ? Math.pow(1 - Math.exp(-SEEDS.length * n / M), SEEDS.length) : 0; }
      function randomCode() { var s = ''; for (var i = 0; i < 5; i++) s += ALPHA.charAt(Math.floor(Math.random() * ALPHA.length)); return s; }
      function render() {
        grid.replaceChildren();
        var hit = last ? last.pos : [], zero = last && last.zero ? last.zero : [];
        for (var i = 0; i < M; i++) {
          var bg = bits[i] ? 'rgba(34,211,238,.28)' : 'rgba(148,163,184,.06)';
          var border = bits[i] ? 'rgba(34,211,238,.55)' : 'rgba(148,163,184,.18)';
          var color = bits[i] ? '#a5f3fc' : '#475569';
          if (hit.indexOf(i) >= 0) {
            if (last.type === 'add') { bg = 'rgba(52,211,153,.4)'; border = '#34d399'; color = '#ecfdf5'; }
            else if (zero.indexOf(i) >= 0) { bg = 'rgba(251,113,133,.4)'; border = '#fb7185'; color = '#fff1f2'; }
            else { bg = 'rgba(251,191,36,.4)'; border = '#fbbf24'; color = '#fffbeb'; }
          }
          var cell = el('div', '', String(i));
          cell.style.cssText = 'height:30px;border-radius:6px;display:flex;align-items:center;justify-content:center;font-family:var(--font-mono);font-size:10.5px;background:' + bg + ';border:1px solid ' + border + ';color:' + color;
          grid.appendChild(cell);
        }
        verdict.innerHTML = last ? last.msg : '还没有操作:先「随机加入 5 个」,再输入一个没加入过的短码点「查询」。';
        counters.set('n', added.length); counters.set('m', M); counters.set('k', SEEDS.length);
        counters.set('p', added.length ? (theory() * 100).toFixed(2) + '%' : '0%');
      }
      function add(code) {
        var pos = positions(code);
        pos.forEach(function (p) { bits[p] = 1; });
        if (added.indexOf(code) < 0) added.push(code);
        last = { type: 'add', pos: pos, msg: '加入 <b style="color:#e2e8f0">' + code + '</b>:三个哈希函数算出下标 ' + pos.join('、') + ',把这些位都置 1。' };
        render();
      }
      function query(code) {
        var pos = positions(code), zero = pos.filter(function (p) { return !bits[p]; }), known = added.indexOf(code) >= 0, msg;
        if (zero.length) {
          msg = '查询 <b style="color:#e2e8f0">' + code + '</b>:下标 ' + zero.join('、') + ' 是 0 → <b style="color:#34d399">一定不存在</b>。直接拒绝,既不查缓存也不查数据库。';
        } else if (known) {
          msg = '查询 <b style="color:#e2e8f0">' + code + '</b>:下标 ' + pos.join('、') + ' 全是 1 → 可能存在;它确实加入过,去查缓存或数据库。';
        } else {
          msg = '查询 <b style="color:#e2e8f0">' + code + '</b>:下标 ' + pos.join('、') + ' 全是 1 → 可能存在,但它从没加入过,这是<b style="color:#fbbf24">误判</b>。代价只是多查一次数据库,不会漏掉真实数据。';
        }
        last = { type: 'query', pos: pos, zero: zero, msg: msg };
        dlog(log, '查询 ' + code + ':' + (zero.length ? '有 0 位 → 一定不存在' : '全是 1 → ' + (known ? '确实存在' : '误判(从未加入)')), zero.length ? 'l-ok' : (known ? 'l-info' : 'l-hl'));
        render();
      }
      function testFalsePositive() {
        var total = 200, wrong = 0, example = '';
        for (var i = 0; i < total; i++) {
          var code;
          do { code = randomCode(); } while (added.indexOf(code) >= 0);
          if (mayContain(code)) { wrong++; if (!example) example = code; }
        }
        dlog(log, '拿 ' + total + ' 个从没加入过的短码去查询:<b>' + wrong + '</b> 个被判成“可能存在”,实测 ' + (wrong / total * 100).toFixed(1) + '%;当前已加入 ' + added.length + ' 个,理论误判率 ' + (theory() * 100).toFixed(2) + '%(样本有限,实测会在理论值附近波动)', wrong ? 'l-hl' : 'l-ok');
        if (example) query(example); else render();
      }
      function readInput(what) {
        var code = input.value.trim();
        if (!code) { dlog(log, '先在输入框里填一个短码', 'l-err'); return; }
        if (what === 'add') add(code); else query(code);
        input.value = '';
      }
      input.addEventListener('keydown', function (e) { if (e.key === 'Enter') readInput('query'); });
      var bar = el('div', 'dm-toolbar');
      bar.appendChild(input);
      bar.appendChild(btn('加入', function () { readInput('add'); }));
      bar.appendChild(btn('查询', function () { readInput('query'); }));
      bar.appendChild(btn('随机加入 5 个', function () {
        var made = [];
        for (var i = 0; i < 5; i++) { var code; do { code = randomCode(); } while (added.indexOf(code) >= 0); add(code); made.push(code); }
        dlog(log, '随机加入:' + made.join('、') + '(现在共 ' + added.length + ' 个,理论误判率 ' + (theory() * 100).toFixed(2) + '%)', 'l-info');
      }));
      bar.appendChild(btn('测试 200 个不存在的短码', testFalsePositive));
      bar.appendChild(btn('清空', function () { reset(); log.innerHTML = ''; render(); dlog(log, '位数组已清零', 'l-info'); }, true));
      var card = panel('位数组(每格一位,数字是下标;绿 = 刚加入,黄 = 查询命中的 1,红 = 查询遇到的 0)');
      card.appendChild(grid); card.appendChild(verdict);
      body.appendChild(bar); body.appendChild(counters); body.appendChild(card); body.appendChild(log);
      render();
      dlog(log, '加入的短码越多,被点亮的位越多,误判率越高;课程程序里 2 的 17 次方位、加入 1 万个短码时约 0.9%。', 'l-info');
    }
  };

  /* ═══════════ 3. 秒杀漏斗 ═══════════ */
  D['seckill-flow'] = {
    title: '秒杀漏斗模拟:每一层挡掉多少请求',
    subtitle: '调节开抢请求量、限流阈值、库存和落库速度,逐秒看请求怎样被分层过滤,数据库最终只写入库存那么多条订单',
    icon: 'zap',
    mount: function (body) {
      var setTimeout = window.HUB_DEMO_SYSTEM.scheduler(body);
      var SHARE = [0.6, 0.25, 0.1, 0.05];
      var sN = slider('开抢请求量', RED, 100000, 5000000, 100000, 1000000, big);
      var sLimit = slider('接入层限流阈值', AMBER, 10000, 500000, 10000, 100000, function (v) { return big(v) + ' / 秒'; });
      var sStock = slider('库存', GREEN, 100, 50000, 100, 10000, thousand);
      var sDb = slider('数据库每秒可写入', PURPLE, 1000, 50000, 1000, 5000, thousand);
      var sliders = [sN, sLimit, sStock, sDb];
      var guard = switcher('前端按钮防重(挡掉 20% 重复点击)', true);
      var LAYERS = [['请求到达', RED], ['页面层', '#fb923c'], ['接入层限流', AMBER], ['Redis 判重 + 库存', GREEN], ['消息队列 → 数据库', CYAN]];
      var rows = el('div'), log = logArea(), timer = 0;
      var counters = U.counters([{ key: 'sold', label: '已售出 / 库存', cls: 'ok' }, { key: 'orders', label: '已落库订单' }, { key: 'dbPeak', label: '数据库峰值写入 / 秒' }, { key: 'over', label: '超卖', cls: 'danger' }]);
      function fresh() {
        return { t: 0, entered: [0, 0, 0, 0, 0], dup: 0, limit: 0, repeat: 0, soldOut: 0, sold: 0, queued: 0, written: 0, dbPeak: 0, running: false };
      }
      var st = fresh();
      function detail(i) {
        var e = st.entered;
        var pageSoldOut = e[1] - e[2] - st.dup;          // 页面层挡掉的“已售罄”请求
        if (i === 0) return '累计到达 ' + thousand(e[0]) + ' 个请求';
        if (i === 1) return '放行 ' + thousand(e[2]) + ' · 售罄后挡掉 ' + thousand(pageSoldOut) + (guard.on() ? ' · 重复点击挡掉 ' + thousand(st.dup) : '');
        if (i === 2) return '放行 ' + thousand(e[3]) + ' · 限流挡掉 ' + thousand(st.limit);
        if (i === 3) return '预扣成功 ' + thousand(e[4]) + ' · 判重挡掉 ' + thousand(st.repeat) + ' · 已售罄挡掉 ' + thousand(st.soldOut - pageSoldOut);
        return '排队中 ' + thousand(st.queued - st.written) + ' · 已写入 ' + thousand(st.written);
      }
      function render() {
        rows.replaceChildren();
        var total = sN.get();
        LAYERS.forEach(function (layer, i) {
          var row = el('div');
          row.style.cssText = 'display:grid;grid-template-columns:150px 1fr;gap:12px;align-items:start;margin:8px 0';
          var lab = el('div', '', layer[0]);
          lab.style.cssText = 'font-size:12px;color:' + layer[1] + ';font-weight:700;padding-top:5px';
          var track = el('div');
          track.style.cssText = 'height:24px;border-radius:8px;background:rgba(148,163,184,.06);overflow:hidden';
          var bar = el('div');
          bar.style.cssText = 'height:100%;width:' + (total ? Math.min(100, st.entered[i] / total * 100) + '%' : '0%') + ';background:linear-gradient(90deg,' + layer[1] + ',rgba(34,211,238,.25));border-radius:8px;transition:width .45s';
          var text = el('div', '', detail(i));
          text.style.cssText = 'font-size:12px;color:#9fb0c8;font-family:var(--font-mono);margin-top:4px';
          track.appendChild(bar);
          var wrap = el('div'); wrap.appendChild(track); wrap.appendChild(text);
          row.appendChild(lab); row.appendChild(wrap);
          rows.appendChild(row);
        });
        counters.set('sold', thousand(st.sold) + ' / ' + thousand(sStock.get()));
        counters.set('orders', thousand(st.written));
        counters.set('dbPeak', thousand(st.dbPeak));
        counters.set('over', Math.max(0, st.sold - sStock.get()));
      }
      function tick() {
        timer = 0;
        var N = sN.get(), limit = sLimit.get(), stock = sStock.get(), db = sDb.get();
        if (st.t < 4) {
          var arrive = Math.round(N * SHARE[st.t]);
          st.t++;
          st.entered[0] += arrive; st.entered[1] += arrive;
          var pass = arrive;
          if (st.sold >= stock) { st.soldOut += pass; pass = 0; }
          if (guard.on()) { var d = Math.round(pass * 0.2); st.dup += d; pass -= d; }
          var afterPage = pass;
          st.entered[2] += pass;
          var allow = Math.min(pass, limit), afterLimit = allow;
          st.limit += pass - allow;
          st.entered[3] += allow;
          var repeat = Math.round(allow * 0.1);
          st.repeat += repeat; allow -= repeat;
          var take = Math.min(allow, stock - st.sold);
          st.soldOut += allow - take; st.sold += take;
          st.queued += take; st.entered[4] += take;
          dlog(log, '第 ' + st.t + ' 秒:到达 <b>' + thousand(arrive) + '</b>;页面层后 ' + thousand(afterPage) +
            ';限流后 ' + thousand(afterLimit) + ';判重后 ' + thousand(allow) + ';预扣成功 <b>' + thousand(take) + '</b>' +
            (st.sold >= stock ? '(库存清零,之后的请求在页面层就被挡住)' : ''), take ? 'l-hl' : '');
        } else if (st.written < st.queued) {
          st.t++;
          dlog(log, '第 ' + st.t + ' 秒:开抢结束,消费者继续按每秒 ' + thousand(db) + ' 条把队列写完', 'l-info');
        } else {
          st.running = false;
          dlog(log, '结束:共到达 ' + thousand(st.entered[0]) + ' 个请求,卖出 <b>' + thousand(st.sold) + '</b> 件,落库 ' + thousand(st.written) +
            ' 张订单,超卖 ' + Math.max(0, st.sold - stock) + ';数据库每秒最多写 ' + thousand(st.dbPeak) + ' 条,而不是第 1 秒涌来的 ' + thousand(Math.round(N * SHARE[0])) + ' 条', 'l-ok');
          render();
          return;
        }
        if (st.queued > st.written) {
          var w = Math.min(st.queued - st.written, db);
          st.written += w; st.dbPeak = Math.max(st.dbPeak, w);
        }
        render();
        timer = setTimeout(tick, 650);
      }
      function stop() { if (timer) { clearTimeout(timer); timer = 0; } st = fresh(); }
      function start() {
        if (st.running) return;
        stop();
        st.running = true; log.innerHTML = '';
        dlog(log, '参数:' + big(sN.get()) + ' 个请求(60% 在第 1 秒到达),限流 ' + big(sLimit.get()) + ' / 秒,库存 ' + thousand(sStock.get()) + ',数据库每秒可写 ' + thousand(sDb.get()), 'l-info');
        render();
        timer = setTimeout(tick, 500);
      }
      sliders.forEach(function (s) {
        s.paint();
        s.input.addEventListener('input', function () { stop(); s.paint(); render(); });
      });
      guard.addEventListener('click', render);
      var bar = el('div', 'dm-toolbar');
      bar.appendChild(btn('开始开抢', start));
      bar.appendChild(guard);
      var card = panel('漏斗(条宽 = 进入该层的累计请求数)');
      card.appendChild(rows);
      body.appendChild(bar); body.appendChild(gridOf(sliders.map(function (s) { return s.wrap; }), 170));
      body.appendChild(counters); body.appendChild(card); body.appendChild(log);
      render();
      dlog(log, '点「开始开抢」:逐秒观察每一层放行和挡掉的数量。拖动滑块会重新开始。', 'l-info');
    }
  };

  /* ═══════════ 4. 红包拆分 ═══════════ */
  D['red-packet'] = {
    title: '红包拆分:二倍均值法与线段切割法',
    subtitle: '输入总金额和个数,两种算法各发一次,比较每一份的分布和手气最佳;再各发 1000 次看平均值',
    icon: 'flame',
    mount: function (body) {
      var total = el('input'), log = logArea();
      var sCount = slider('个数', AMBER, 2, 30, 1, 10, function (v) { return v + ' 份'; });
      sCount.wrap.style.cssText = 'min-width:200px;flex:1;max-width:320px';
      total.type = 'number'; total.min = '0.02'; total.max = '100000'; total.step = '0.01'; total.value = '100.00';
      total.style.cssText = INPUT_STYLE + ';width:120px';
      var left = panel('二倍均值法:每份在 1 分到“剩余均值 × 2 − 1 分”之间随机'), right = panel('线段切割法:在总金额上随机切 N − 1 刀');
      var leftBars = el('div', 'dm-bars'), rightBars = el('div', 'dm-bars'), leftInfo = el('div'), rightInfo = el('div'), stats = el('div');
      leftInfo.style.cssText = rightInfo.style.cssText = 'font-size:12.5px;line-height:1.9;color:#9fb0c8;margin-top:10px';
      left.appendChild(leftBars); left.appendChild(leftInfo); right.appendChild(rightBars); right.appendChild(rightInfo);
      var pair = el('div');
      pair.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:14px';
      pair.appendChild(left); pair.appendChild(right);
      function doubleAverage(totalFen, count) {
        var parts = [], remain = totalFen;
        for (var leftCount = count; leftCount > 1; leftCount--) {
          var upper = Math.floor(remain / leftCount) * 2 - 1;
          var amount = 1 + Math.floor(Math.random() * upper);
          parts.push(amount); remain -= amount;
        }
        parts.push(remain);
        return parts;
      }
      function segmentCut(totalFen, count) {
        var cuts = {}, have = 0;
        while (have < count - 1) {
          var c = 1 + Math.floor(Math.random() * (totalFen - 1));
          if (!cuts[c]) { cuts[c] = 1; have++; }
        }
        var arr = Object.keys(cuts).map(Number).sort(function (a, b) { return a - b; }), parts = [], prev = 0;
        arr.forEach(function (c) { parts.push(c - prev); prev = c; });
        parts.push(totalFen - prev);
        return parts;
      }
      function fen() { return Math.round(parseFloat(total.value) * 100); }
      function yuan(fenValue) { return (fenValue / 100).toFixed(2); }
      function check(totalFen, count) {
        if (!(totalFen >= count)) dlog(log, '总金额至少要保证每份 1 分钱:' + count + ' 份需要不少于 ' + yuan(count) + ' 元', 'l-err');
        return totalFen >= count;
      }
      function draw(box, info, parts, totalFen, color) {
        box.replaceChildren();
        var max = Math.max.apply(null, parts), best = parts.indexOf(max), sum = 0, min = Infinity;
        parts.forEach(function (f) { sum += f; if (f < min) min = f; });
        box.style.gap = parts.length > 12 ? '4px' : '18px';
        parts.forEach(function (f, i) {
          var col = el('div', 'dm-bar-col'), bar = el('div', 'dm-bar');
          bar.style.height = Math.max(3, f / max * 100) + '%';
          bar.style.background = i === best ? 'linear-gradient(180deg,#fde68a,#d97706)' : 'linear-gradient(180deg,' + color + ',rgba(148,163,184,.15))';
          bar.title = '第 ' + (i + 1) + ' 份:' + yuan(f) + ' 元';
          if (parts.length <= 10) bar.appendChild(el('span', 'bar-val', yuan(f)));
          col.appendChild(bar);
          col.appendChild(el('div', 'dm-bar-label', parts.length <= 15 ? String(i + 1) : ''));
          box.appendChild(col);
        });
        info.innerHTML = '总额校验 ' + (sum === totalFen ? '<span style="color:#34d399">通过</span>' : '<span style="color:#fb7185">失败</span>') + '(Σ = ' + yuan(sum) + ' 元) · 最小一份 ' + yuan(min) + ' 元' +
          (min >= 1 ? ' ✓' : ' ✗') + '<br>手气最佳:<b style="color:#fde68a">第 ' + (best + 1) + ' 份 ' + yuan(max) + ' 元</b>,占总额 ' + (max / totalFen * 100).toFixed(1) + '%';
        return max;
      }
      function open() {
        var totalFen = fen(), count = sCount.get();
        if (!check(totalFen, count)) return;
        sCount.paint();
        var a = doubleAverage(totalFen, count), b = segmentCut(totalFen, count);
        var maxA = draw(leftBars, leftInfo, a, totalFen, GREEN), maxB = draw(rightBars, rightInfo, b, totalFen, PURPLE);
        stats.replaceChildren();
        dlog(log, '发了一个 ' + yuan(totalFen) + ' 元、' + count + ' 份的红包:二倍均值法手气最佳 <b>' + yuan(maxA) + ' 元</b>,线段切割法手气最佳 <b>' + yuan(maxB) + ' 元</b>;两种算法总额都守恒', 'l-ok');
      }
      function simulate() {
        var totalFen = fen(), count = sCount.get(), N = 1000;
        if (!check(totalFen, count)) return;
        var result = [[0, 0, 0, 0], [0, 0, 0, 0]], valid = true, list = [doubleAverage, segmentCut];
        for (var i = 0; i < N; i++) {
          list.forEach(function (algo, k) {
            var parts = algo(totalFen, count), sum = 0, max = 0;
            parts.forEach(function (f) { sum += f; if (f > max) max = f; if (f < 1) valid = false; });
            if (sum !== totalFen) valid = false;
            var r = result[k];
            r[0] += parts[0]; r[1] += parts[count >> 1]; r[2] += parts[count - 1]; r[3] += max;
          });
        }
        var names = ['二倍均值法', '线段切割法'];
        var html = '<div style="display:grid;grid-template-columns:1.4fr repeat(4,1fr);gap:8px;font-size:12.5px;font-family:var(--font-mono);align-items:center">' +
          '<div style="color:#64748b">各发 ' + N + ' 次</div><div style="color:#64748b">第 1 份平均</div><div style="color:#64748b">第 ' + (count >> 1) + ' 份平均</div><div style="color:#64748b">最后一份平均</div><div style="color:#64748b">手气最佳平均</div>';
        result.forEach(function (r, k) {
          html += '<div style="color:' + (k ? PURPLE : GREEN) + ';font-weight:700">' + names[k] + '</div>' + r.map(function (v, i) { return '<div style="color:' + (i === 3 ? '#fde68a' : '#e2e8f0') + ';text-align:right">' + yuan(v / N) + '</div>'; }).join('');
        });
        html += '</div>';
        var head = el('div', 'dm-panel-title', '各发 ' + thousand(N) + ' 次的平均值(元)' + (valid ? '' : ' · 校验失败'));
        stats.replaceChildren(head);
        var table = el('div', '', html);
        stats.appendChild(table);
        dlog(log, '各发 ' + thousand(N) + ' 个 ' + yuan(totalFen) + ' 元 / ' + count + ' 份的红包:校验' + (valid ? '全部通过(总额守恒,每份不少于 1 分)' : '失败') +
          ';两种算法第 1 份、中间和最后一份的平均值都接近 ' + yuan(totalFen / count) + ' 元,差别只在手气最佳:' + yuan(result[0][3] / N) + ' 元 对 ' + yuan(result[1][3] / N) + ' 元', valid ? 'l-ok' : 'l-err');
      }
      var bar = el('div', 'dm-toolbar');
      var label = el('span', '', '总金额(元)');
      label.style.cssText = 'font-size:12px;color:#e2e8f0;font-weight:700';
      bar.appendChild(label); bar.appendChild(total); bar.appendChild(sCount.wrap);
      bar.appendChild(btn('发一个红包', open));
      bar.appendChild(btn('各发 1000 次统计', simulate));
      total.addEventListener('keydown', function (e) { if (e.key === 'Enter') open(); });
      sCount.paint();
      sCount.input.addEventListener('input', function () { sCount.paint(); });
      body.appendChild(bar); body.appendChild(pair); body.appendChild(stats); body.appendChild(log);
      open();
    }
  };

  /* ═══════════ 5. Feed 推拉 ═══════════ */
  D['feed-push-pull'] = {
    title: 'Feed 流写扩散:几千个头部用户能顶上所有人',
    subtitle: '调节普通动态量、粉丝数、头部作者数量与发布频率,对比纯推模式和推拉结合每天各要写多少条收件箱记录',
    icon: 'users',
    mount: function (body) {
      var USERS = 1e8, THRESHOLD = 1e5, TOPS = [10, 30, 100, 300, 1000, 3000, 5000];
      var sPosts = slider('普通动态 / 天', CYAN, 1e7, 2e8, 1e7, 3e7, big);
      var sFans = slider('普通作者的平均粉丝数', GREEN, 50, 300, 10, 150, function (v) { return v + ' 人'; });
      var sTop = slider('头部作者人数', AMBER, 0, TOPS.length - 1, 1, 5, function (v) { return thousand(TOPS[v]) + ' 人'; });
      var sFollow = slider('每个用户平均关注几个头部作者', PURPLE, 0, 30, 1, 10, function (v) { return v + ' 个'; });
      var sTopPosts = slider('头部作者每天人均发布', RED, 1, 50, 1, 10, function (v) { return v + ' 条'; });
      var all = [sPosts, sFans, sTop, sFollow, sTopPosts];
      var bars = el('div'), facts = el('div'), log = logArea();
      facts.style.cssText = 'margin:14px 0 4px';
      var counters = U.counters([{ key: 'push', label: '纯推:每天写入', cls: 'danger' }, { key: 'hybrid', label: '推拉结合:每天写入', cls: 'ok' }, { key: 'save', label: '省下的写入' }, { key: 'qps', label: '推拉结合:平均每秒写入' }]);
      function calc() {
        var posts = sPosts.get(), fans = sFans.get(), top = TOPS[sTop.get()], follow = sFollow.get(), topPosts = sTopPosts.get();
        var topFans = Math.min(USERS, USERS * follow / top);
        var normal = posts * fans, topPush = top * topPosts * topFans, push = normal + topPush, hybrid = normal + top * topPosts;
        var save = 1 - hybrid / push, heavy = topFans >= THRESHOLD;
        all.forEach(function (s) { s.paint(); });
        bars.replaceChildren(
          barRow('纯推模式:所有人的动态都写进每个粉丝的收件箱', push, push, RED),
          barRow('推拉结合:头部作者只写自己的发件箱', hybrid, push, GREEN)
        );
        counters.set('push', big(push) + ' 条'); counters.set('hybrid', big(hybrid) + ' 条');
        counters.set('save', (save * 100).toFixed(1) + '%'); counters.set('qps', big(hybrid / 86400) + ' / 秒');
        facts.replaceChildren(
          note('① 普通作者写扩散:' + big(posts) + ' 条动态 × 平均 ' + fans + ' 个粉丝 = ' + big(normal) + ' 次写入 / 天。'),
          note('② 头部作者写扩散:' + thousand(top) + ' 人 × 每天 ' + topPosts + ' 条 × 平均 ' + big(topFans) + ' 个粉丝 = ' + big(topPush) + ' 次写入 / 天' +
            (topPush > normal ? ',比所有普通用户加起来还多' : '') + '。', '#fde68a'),
          note('③ 头部作者的平均粉丝 = 1 亿 × 人均关注 ' + follow + ' 个 ÷ ' + thousand(top) + ' 人 = ' + big(topFans) + ',' +
            (heavy ? '超过 10 万的阈值,按规则归为头部作者' : '没到 10 万的阈值,按规则他们会被当成普通作者推进收件箱'), heavy ? '#86efac' : '#fda4af'),
          note('④ 推拉结合把头部作者改成“只写发件箱”:每天少写 ' + big(push - hybrid) + ' 条(省 ' + (save * 100).toFixed(1) + '%);代价是读首页时要实时拉取头部作者的动态并归并。', '#c4b5fd'),
          note('⑤ 纯推模式还有隐性浪费:不活跃用户的收件箱照样要写。按 40% 的用户一个月不登录估算,每天约 ' + big(push * 0.4) + ' 条记录写进去却没人读。')
        );
      }
      all.forEach(function (s) { s.input.addEventListener('input', calc); });
      var card = panel('每天要写多少条收件箱记录');
      card.appendChild(bars); card.appendChild(facts);
      body.appendChild(gridOf(all.map(function (s) { return s.wrap; }), 190));
      body.appendChild(counters); body.appendChild(card); body.appendChild(log);
      calc();
      dlog(log, '把“每个用户平均关注几个头部作者”从 0 拖到 30:头部作者的人数没变,写扩散量却线性上涨。', 'l-info');
    }
  };

  /* ═══════════ 6. 支付回调幂等 ═══════════ */
  D['idempotent-callback'] = {
    title: '支付回调幂等:先查再改 vs 唯一索引 + 状态机',
    subtitle: '同一条通知正常到达、重放、并发重放,比较两种写法各入账几次;再试一条金额被篡改的通知',
    icon: 'lock',
    mount: function (body) {
      var setTimeout = window.HUB_DEMO_SYSTEM.scheduler(body);
      var TAB_A = '写法 A:先查再改', TAB_B = '写法 B:唯一索引 + 状态机';
      var impl = 'B', st, busy = false, timer = 0, actions = [], ORDER_ID = 1001;
      var orderTable = panel(), logTable = panel(), log = logArea(), hint = el('div');
      hint.style.cssText = 'font-size:12.5px;line-height:1.8;color:#9fb0c8;margin:4px 0 10px';
      var counters = U.counters([{ key: 'acks', label: '应答成功' }, { key: 'credit', label: '入账次数', cls: 'danger' }, { key: 'extra', label: '多收金额', cls: 'danger' }, { key: 'reject', label: '拒绝', cls: 'ok' }]);
      var tables = el('div');
      tables.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:14px';
      tables.appendChild(orderTable); tables.appendChild(logTable);
      function fresh() { return { status: 'WAIT_PAY', logs: [], credited: 0, payments: 0, acks: 0, rejects: 0 }; }
      st = fresh();
      function render() {
        var paid = st.status === 'PAID', cell = 'padding:5px 8px;font-family:var(--font-mono);font-size:12px';
        orderTable.innerHTML = '<div class="dm-panel-title">orders 表</div>' +
          '<div style="display:grid;grid-template-columns:1fr 1.5fr 1.2fr;gap:4px 8px;font-size:12px;font-family:var(--font-mono)">' +
          '<div style="color:#64748b">id</div><div style="color:#64748b">status</div><div style="color:#64748b">amount_cents</div>' +
          '<div style="' + cell + '">1001</div>' +
          '<div style="' + cell + '"><span style="padding:2px 10px;border-radius:99px;font-weight:700;border:1px solid ' + (paid ? '#34d399' : '#fbbf24') + ';color:' + (paid ? '#6ee7b7' : '#fde68a') + '">' + st.status + '</span></div>' +
          '<div style="' + cell + '">9990</div></div>';
        logTable.replaceChildren(el('div', 'dm-panel-title', 'notify_log 表' + (impl === 'B' ? ' · UNIQUE(trade_no)' : ' · 没有唯一索引')));
        if (!st.logs.length) logTable.appendChild(el('div', '', '(空)'));
        else {
          var grid = el('div');
          grid.style.cssText = 'display:grid;grid-template-columns:1.2fr 1fr 1.4fr;gap:4px 8px;font-size:12px;font-family:var(--font-mono)';
          ['trade_no', 'order_id', 'amount_cents'].forEach(function (h) { grid.appendChild(el('div', '', '<span style="color:#64748b">' + h + '</span>')); });
          st.logs.forEach(function (row) {
            grid.appendChild(el('div', '', '<span style="' + cell + '">' + row.no + '</span>'));
            grid.appendChild(el('div', '', '<span style="' + cell + '">' + ORDER_ID + '</span>'));
            grid.appendChild(el('div', '', '<span style="' + cell + (row.amount !== 9990 ? ';color:#fda4af' : '') + '">' + row.amount + '</span>'));
          });
          logTable.appendChild(grid);
        }
        hint.textContent = impl === 'A'
          ? '写法 A:先 SELECT 看流水里有没有、再看订单状态,然后插入流水、修改状态、入账——三步不是一个原子操作,也没有唯一索引兜底。'
          : '写法 B:先插入流水(唯一索引),再用 UPDATE ... WHERE status = \'WAIT_PAY\' 推进状态机,两者在同一个事务里;重复通知一律应答成功。';
        counters.set('acks', st.acks); counters.set('credit', st.payments);
        counters.set('extra', (st.credited > 9990 ? (st.credited - 9990) / 100 : 0).toFixed(2) + ' 元'); counters.set('reject', st.rejects);
      }
      function push(no, amount) { return function () { st.logs.push({ no: no, amount: amount }); }; }
      function credit(amount) { return function () { st.status = 'PAID'; st.credited += amount; st.payments++; }; }
      function ack(n) { return function () { st.acks += n || 1; }; }
      function reject() { return function () { st.rejects++; }; }
      function run(steps) {
        if (busy) return;
        busy = true; actions.forEach(function (b) { b.disabled = true; });
        var i = 0;
        function next() {
          if (i >= steps.length) { busy = false; actions.forEach(function (b) { b.disabled = false; }); return; }
          var s = steps[i++];
          if (s.apply) s.apply();
          dlog(log, (s.who ? '<span style="color:#c4b5fd">[' + s.who + ']</span> ' : '') + s.text, s.cls);
          render();
          timer = setTimeout(next, 420);
        }
        next();
      }
      function reset() {
        if (timer) { clearTimeout(timer); timer = 0; }
        busy = false; actions.forEach(function (b) { b.disabled = false; });
        st = fresh(); log.innerHTML = ''; render();
      }
      function normal() {
        if (busy) return;
        if (impl === 'A') {
          run([
            { text: 'SELECT notify_log:没有 T-1 → 认为是第一次通知,继续处理' },
            { text: '插入流水 T-1', apply: push('T-1', 9990) },
            { text: 'SELECT orders:状态 WAIT_PAY → 更新为 PAID,入账 99.90 元', apply: credit(9990), cls: 'l-ok' },
            { text: '应答支付平台:success', apply: ack() }
          ]);
        } else {
          run([
            { text: '验签通过,主动查单确认已支付,通知金额 9990 分与订单一致' },
            { text: 'INSERT INTO notify_log (T-1, 1001, 9990) → 成功', apply: push('T-1', 9990) },
            { text: "UPDATE orders SET status = 'PAID' WHERE id = 1001 AND status = 'WAIT_PAY' → 影响行数 <b>1</b>,入账 99.90 元", apply: credit(9990), cls: 'l-ok' },
            { text: '提交事务,应答支付平台:success', apply: ack() }
          ]);
        }
      }
      function replay() {
        if (busy) return;
        if (!st.logs.length) { dlog(log, '流水里还没有 T-1:先点 ① 让通知正常到达,再重放', 'l-err'); return; }
        if (impl === 'A') {
          run([
            { text: 'SELECT notify_log:已经有 T-1' },
            { text: '判定为重复通知,不做任何修改 → 应答支付平台:success(应答失败的话平台会一直重试)', apply: ack() }
          ]);
        } else {
          run([
            { text: '验签、查单、金额检查都通过' },
            { text: 'INSERT INTO notify_log (T-1, 1001, 9990) → <span class="l-err">UNIQUE constraint failed: notify_log.trade_no</span>', cls: 'l-hl' },
            { text: '捕获 DuplicateKeyException,判定为重复通知 → 应答支付平台:success', apply: ack() }
          ]);
        }
      }
      function concurrent() {
        if (busy) return;
        reset();
        dlog(log, '场景:支付平台因为超时重发,两条 T-1 几乎同时到达;订单还是 WAIT_PAY', 'l-info');
        if (impl === 'A') {
          run([
            { who: '通知 a', text: 'SELECT notify_log:没有 T-1 → 继续' },
            { who: '通知 b', text: 'SELECT notify_log:也没有 T-1 → 继续(a 还没来得及插入)' },
            { who: '通知 a', text: '插入流水 T-1', apply: push('T-1', 9990) },
            { who: '通知 b', text: '插入流水 T-1(没有唯一索引,照样成功)', apply: push('T-1', 9990), cls: 'l-hl' },
            { who: '通知 a', text: '读到 WAIT_PAY → 更新为 PAID,入账 99.90 元', apply: credit(9990), cls: 'l-ok' },
            { who: '通知 b', text: '也读到 WAIT_PAY(a 的修改还没提交)→ 再入账 <b>99.90 元</b>', apply: credit(9990), cls: 'l-err' },
            { text: '两条都应答 success。结果:入账 2 次,商户多收了 99.90 元', apply: ack(2), cls: 'l-err' }
          ]);
        } else {
          run([
            { who: '通知 a', text: '验签通过;INSERT INTO notify_log (T-1, 1001, 9990) → 成功', apply: push('T-1', 9990) },
            { who: '通知 b', text: 'INSERT 同一个 trade_no → <span class="l-err">唯一索引冲突</span>', cls: 'l-hl' },
            { who: '通知 a', text: "UPDATE ... WHERE status = 'WAIT_PAY' → 影响行数 1,入账 99.90 元,提交事务", apply: credit(9990), cls: 'l-ok' },
            { who: '通知 b', text: '捕获冲突,按重复通知处理 → 应答 success', apply: ack() },
            { text: '即使 b 的 UPDATE 先执行也没关系:状态机保证只有一次 UPDATE 能影响到那一行' }
          ]);
        }
      }
      function tampered() {
        if (busy) return;
        dlog(log, '场景:一条通知 T-2,金额被改成 999.90 元(实付 99.90)', 'l-info');
        if (impl === 'A') {
          if (st.status === 'PAID') {
            run([{ text: 'SELECT notify_log:没有 T-2;但订单已经是 PAID → 不再入账,应答 success', apply: ack() }]);
          } else {
            run([
              { text: 'SELECT notify_log:没有 T-2 → 继续(没有核对金额)' },
              { text: '插入流水 T-2,金额 99990 分', apply: push('T-2', 99990) },
              { text: 'WAIT_PAY → PAID,<b>入账 999.90 元</b>', apply: credit(99990), cls: 'l-err' },
              { text: '应答支付平台:success。用户实付 99.90,账上却记了 999.90', apply: ack(), cls: 'l-err' }
            ]);
          }
        } else {
          run([
            { text: '验签通过,主动查单:平台记录的实付金额是 9990 分' },
            { text: '通知金额 99990 ≠ 订单金额 9990 → <b>告警并冻结订单,不入账</b>', apply: reject(), cls: 'l-hl' },
            { text: '应答支付平台:失败,转人工核对' }
          ]);
        }
      }
      var tabs = U.tabs([TAB_A, TAB_B], TAB_B, function (name) { impl = name === TAB_A ? 'A' : 'B'; reset(); });
      var bar = el('div', 'dm-toolbar');
      actions = [
        btn('① T-1 正常到达', normal), btn('② 重放 T-1', replay), btn('③ 两条 T-1 同时到达', concurrent),
        btn('④ 金额被改的通知 T-2', tampered), btn('重置', reset, true)
      ];
      actions.forEach(function (b) { bar.appendChild(b); });
      body.appendChild(tabs); body.appendChild(hint); body.appendChild(bar); body.appendChild(tables); body.appendChild(counters); body.appendChild(log);
      render();
      dlog(log, '建议顺序:切到写法 A,点 ③ 看并发重放怎样多入账一次;再切到写法 B 重复同样的操作。', 'l-info');
    }
  };

  /* ═══════════ 7. 倒排索引 ═══════════ */
  D['inverted-index'] = {
    title: '倒排索引:词 → 文档列表是怎么长出来的',
    subtitle: '逐篇加入文档,点击任意词元看它的倒排表;再选两个词元做 AND 查询并打分',
    icon: 'search',
    mount: function (body) {
      var DOCS = ['Java 后端面试指南 JVM 调优与 MySQL 索引', '量子编程入门 从比特到量子门', 'JVM 垃圾回收与 JVM 内存模型', '后端系统设计 秒杀 缓存与消息队列', 'Java 并发编程 JVM 调优实战 调优案例', 'Redis 缓存穿透 缓存雪崩与索引优化'];
      var DICT = ['面试指南', '缓存穿透', '缓存雪崩', '倒排索引', '内存模型', '消息队列', '垃圾回收', '量子编程', '系统设计', '并发编程', '量子门', '后端', '面试', '指南', '调优', '索引', '入门', '比特', '回收', '内存', '模型', '秒杀', '缓存', '穿透', '雪崩', '优化', '实战', '案例', '设计', '编程', '量子', '并发'];
      var added = [], index = {}, sel = [];
      var docsBox = el('div'), indexBox = el('div'), queryBox = el('div'), log = logArea();
      var rowStyle = 'display:grid;grid-template-columns:96px 1fr;gap:10px;align-items:start;padding:8px 0;border-bottom:1px dashed rgba(148,163,184,.14);break-inside:avoid';
      indexBox.style.cssText = 'column-width:290px;column-gap:22px';
      function tokenize(text) {
        var out = [], i = 0, s = text.toLowerCase();
        while (i < s.length) {
          if (/[a-z0-9]/.test(s.charAt(i))) {
            var w = '';
            while (i < s.length && /[a-z0-9]/.test(s.charAt(i))) w += s.charAt(i++);
            out.push(w);
            continue;
          }
          var hit = '';
          for (var d = 0; d < DICT.length; d++) if (s.indexOf(DICT[d], i) === i) { hit = DICT[d]; break; }
          if (hit) { out.push(hit); i += hit.length; } else i++;      // 词典外的单字(与、从、到)当作停用词跳过
        }
        return out;
      }
      function toggle(term) {
        var i = sel.indexOf(term);
        if (i >= 0) sel.splice(i, 1); else { if (sel.length === 2) sel.shift(); sel.push(term); }
        render();
      }
      function termChip(term) { return chip(term, AMBER, sel.indexOf(term) >= 0, function () { toggle(term); }); }
      function render() {
        docsBox.replaceChildren();
        DOCS.forEach(function (text, id) {
          var row = el('div');
          row.style.cssText = rowStyle;
          var tag = el('div', 'dm-chip ' + (id < added.length ? 'c-cyan' : ''), '文档 ' + id);
          if (id >= added.length) tag.style.opacity = '.45';
          var bodyCol = el('div');
          bodyCol.appendChild(el('div', '', '<span style="color:#e2e8f0;font-size:12.5px">' + text + '</span>'));
          if (id < added.length) {
            var chips = el('div');
            chips.style.cssText = 'display:flex;flex-wrap:wrap;gap:6px;margin-top:8px';
            added[id].forEach(function (t) { chips.appendChild(termChip(t)); });
            bodyCol.appendChild(chips);
          }
          row.appendChild(tag); row.appendChild(bodyCol);
          docsBox.appendChild(row);
        });
        indexBox.replaceChildren();
        Object.keys(index).sort().forEach(function (term) {
          var row = el('div');
          row.style.cssText = rowStyle;
          var list = el('div');
          list.style.cssText = 'display:flex;flex-wrap:wrap;gap:6px';
          Object.keys(index[term]).map(Number).sort(function (a, b) { return a - b; }).forEach(function (d) {
            list.appendChild(chip('文档 ' + d + ' × ' + index[term][d], CYAN, false, null));
          });
          row.appendChild(termChip(term)); row.appendChild(list);
          indexBox.appendChild(row);
        });
        var n = added.length, html = '<div class="dm-panel-title">查询' + (sel.length ? ':' + sel.join(' AND ') : '') + '</div>';
        if (!sel.length) {
          html += '<div style="font-size:12.5px;color:#64748b">点一个词元:取出它的倒排表;点两个词元:两张表求交集(AND)。最多选两个。</div>';
        } else {
          var matches = Object.keys(index[sel[0]]).map(Number);
          sel.slice(1).forEach(function (t) { matches = matches.filter(function (d) { return index[t][d]; }); });
          var rows = matches.map(function (d) {
            var score = 0;
            var parts = sel.map(function (t) { var tf = index[t][d], idf = Math.log(n / Object.keys(index[t]).length); score += tf * idf; return tf + ' × ' + idf.toFixed(2); });
            return { d: d, score: score, parts: parts };
          }).sort(function (a, b) { return b.score - a.score || a.d - b.d; });
          html += rows.length ? rows.map(function (r) {
            return '<div style="padding:8px 12px;margin:6px 0;border-radius:10px;background:rgba(34,211,238,.07);border:1px solid rgba(34,211,238,.25)">' +
              '<div style="font-size:13px;color:#e2e8f0">文档 ' + r.d + ' · 得分 <b style="color:#fbbf24">' + r.score.toFixed(2) + '</b> = ' + r.parts.join(' + ') + '</div>' +
              '<div style="font-size:11.5px;color:#64748b;margin-top:2px">' + DOCS[r.d] + '</div></div>';
          }).join('') : '<div style="color:#fb7185;font-size:13px">没有文档同时包含这些词元:倒排表求交集为空,一篇原文都不用读。</div>';
          html += '<div style="font-size:11.5px;color:#64748b;margin-top:8px">得分 = Σ 词频 × ln(文档总数 ÷ 含该词的文档数),与课程程序相同的简化 TF-IDF;这里的分词用词典切出完整词。</div>';
        }
        queryBox.innerHTML = html;
      }
      function addDoc(quiet) {
        var id = added.length;
        if (id >= DOCS.length) return false;
        var tokens = tokenize(DOCS[id]);
        added.push(tokens);
        tokens.forEach(function (t) { index[t] = index[t] || {}; index[t][id] = (index[t][id] || 0) + 1; });
        if (!quiet) dlog(log, '加入文档 ' + id + ':' + DOCS[id] + '<br>分词得到 ' + tokens.length + ' 个词元:' + tokens.join('、'), 'l-info');
        return true;
      }
      function clearIndex() {
        added = []; index = {}; sel = []; log.innerHTML = ''; render();
        dlog(log, '索引已清空:倒排表随着文档逐篇加入而“长出来”', 'l-info');
      }
      var bar = el('div', 'dm-toolbar');
      bar.appendChild(btn('加入下一篇文档', function () { if (!addDoc(false)) dlog(log, '六篇文档都已加入', 'l-info'); render(); }));
      bar.appendChild(btn('全部加入', function () { while (addDoc(true)) { /* 直到加完 */ } render(); dlog(log, '六篇文档全部加入:倒排表里一共有 ' + Object.keys(index).length + ' 个词元', 'l-ok'); }));
      bar.appendChild(btn('清除选择', function () { sel = []; render(); }, true));
      bar.appendChild(btn('清空索引', clearIndex, true));
      var docsPanel = panel('文档(加入后显示分词结果,点词元即查询)'), indexPanel = panel('倒排索引:词元 → 文档列表(× 词频)');
      docsPanel.appendChild(docsBox); indexPanel.appendChild(indexBox);
      var queryPanel = panel();
      queryPanel.appendChild(queryBox);
      body.appendChild(bar); body.appendChild(docsPanel); body.appendChild(indexPanel); body.appendChild(queryPanel); body.appendChild(log);
      while (added.length < 3) addDoc(true);
      render();
      dlog(log, '已先加入前三篇。点 jvm 再点 调优:两张倒排表求交集只剩文档 0,文档 2 含 jvm 却不含 调优,被排除。点「全部加入」后,文档 4 会因为 调优 出现两次而排到文档 0 前面。', 'l-info');
    }
  };
})();
