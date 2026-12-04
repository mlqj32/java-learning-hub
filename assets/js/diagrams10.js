/* ═══════════════════════════════════════════════════
   SVG 图解 · Agent 上下文经济学
   每轮重发与缓存前缀 / 两种用法的对话账单 / 会话决策树
   ═══════════════════════════════════════════════════ */
(function () {
  'use strict';
  window.DIAGRAMS = window.DIAGRAMS || {};
  var D = window.DG.D;
  var CYAN = '#22d3ee', GREEN = '#34d399', AMBER = '#fbbf24', RED = '#fb7185', PURPLE = '#c084fc', GRAY = '#94a3b8';

  /* 1. 每轮重发:前缀命中、尾部新增 */
  DIAGRAMS['d-ai-context-replay'] = {
    title: '每一轮都把整段历史重发:缓存只认“连续相同的前缀”',
    caption: '同一段对话的第 1、3、20 轮:system、工具、历史都在前缀里,命中后按约 0.1 倍计费;只有本轮新增按 1.25 倍写入。轮数越多,前缀越长,单轮越贵——这就是平方项的来源。',
    svg: (function () {
      var g = D(900, 440);
      var cols = [
        { x: 24, t: '第 1 轮', history: '历史 0(第一轮)', bill: '写入 ≈ 20k', raw: '无缓存 16k' },
        { x: 324, t: '第 3 轮', history: '历史 5.6k', bill: '计费 ≈ 4.5k', raw: '无缓存 21.6k' },
        { x: 624, t: '第 20 轮', history: '历史 53.2k', bill: '计费 ≈ 9.2k', raw: '无缓存 69.2k' }
      ];
      cols.forEach(function (c) {
        var x = c.x, w = 252;
        g.rect(x, 64, w, 256, '#334155', { rx: 14 });
        g.text(x + w / 2, 90, c.t, 'dg-title', { fill: '#e8eef7' });
        g.rect(x + 10, 106, w - 20, 34, GREEN, { rx: 8 }); g.text(x + 20, 128, 'system + 项目规则  8k', 'dg-label', { anchor: 'start', fill: '#e8eef7', maxWidth: w - 34 });
        g.rect(x + 10, 146, w - 20, 34, GREEN, { rx: 8 }); g.text(x + 20, 168, '工具定义  6k', 'dg-label', { anchor: 'start', fill: '#e8eef7', maxWidth: w - 34 });
        g.rect(x + 10, 186, w - 20, 42, GREEN, { rx: 8 }); g.text(x + 20, 212, c.history, 'dg-label', { anchor: 'start', fill: '#e8eef7', maxWidth: w - 34 });
        g.rect(x + 10, 234, w - 20, 34, AMBER, { rx: 8, fill: AMBER }); g.text(x + 20, 256, '本轮新增  2k', 'dg-label', { anchor: 'start', fill: '#0b1020', weight: 700, maxWidth: w - 34 });
        g.rect(x + 10, 274, w - 20, 30, PURPLE, { rx: 8, fill: PURPLE }); g.text(x + 20, 294, '输出  0.8k', 'dg-label', { anchor: 'start', fill: '#0b1020', weight: 700, maxWidth: w - 34 });
        g.text(x + w / 2, 336, c.bill, 'dg-label', { fill: c.raw === '无缓存 16k' ? AMBER : '#e8eef7', weight: 700 });
        g.text(x + w / 2, 354, c.raw, 'dg-sub', { fill: GRAY });
      });
      g.chip(24, 380, '命中缓存 ≈ 0.1×', GREEN);
      g.chip(244, 380, '新增写入 ≈ 1.25×', AMBER);
      g.chip(474, 380, '输出 ≈ 4×', PURPLE);
      g.text(450, 424, '轮数越多,命中越多,单轮也越贵:平方项来自不断变长的历史。', 'dg-sub', { fill: '#cbd5e1' });
      return g.done();
    })()
  };

  /* 2. 对话示例:省着用 vs 费着用 */
  DIAGRAMS['d-ai-agent-dialog'] = {
    title: '同一件事的两次对话:工具结果搬多搬少,账单差一个数量级',
    caption: '左边先搜后读、日志过滤,历史里只留下 1.9k 的工具结果;右边整仓通读、整段输出,历史迅速涨到 90k 以上,之后每一轮都在为它重复付费。',
    svg: (function () {
      var g = D(900, 580);
      function panel(x, title, sub, color) {
        g.rect(x, 48, 420, 476, color, { rx: 16 });
        g.text(x + 210, 78, title, 'dg-title', { fill: color });
        g.text(x + 210, 96, sub, 'dg-sub', { maxWidth: 390 });
      }
      function bubble(x, y, role, text, tokens, color) {
        g.rect(x + 8, y, 404, 58, color, { rx: 10 });
        g.chip(x + 16, y + 8, role, color);
        g.text(x + 16, y + 46, text, 'dg-label', { anchor: 'start', fill: '#e8eef7', maxWidth: 330 });
        g.text(x + 396, y + 24, tokens, 'dg-label', { anchor: 'end', fill: color, weight: 700 });
      }
      panel(20, '省着用:先搜后读', '工具结果小,追问时前缀几乎全命中', GREEN);
      panel(460, '费着用:整仓通读', '工具结果大,每一轮都在为它付费', RED);
      var left = [
        ['你', '登录接口 500,先只看 AuthController', '0.05k'],
        ['Agent', 'grep -n login --include=*.java → 3 个文件', '0.2k'],
        ['Agent', '读 AuthController.java 第 40–90 行', '0.9k'],
        ['Agent', 'mvn test 2>&1 | tail -20', '0.5k'],
        ['Agent', '改 2 行 → 重跑通过', '0.3k']
      ];
      var right = [
        ['你', '登录挂了,帮我看看整个项目', '0.05k'],
        ['Agent', 'cat 全仓库日志', '26k'],
        ['Agent', '整读 4 个文件', '52k'],
        ['Agent', '重跑测试,日志全贴', '12k'],
        ['Agent', '重写整个类,输出全文', '2k']
      ];
      left.forEach(function (b, i) { bubble(20, 112 + i * 66, b[0], b[1], b[2], GREEN); });
      right.forEach(function (b, i) { bubble(460, 112 + i * 66, b[0], b[1], b[2], RED); });
      g.text(230, 462, '历史里的工具结果 ≈ 1.9k;全程输入 ≈ 3.4k', 'dg-label', { fill: GREEN, weight: 700 });
      g.text(230, 482, '同样的错误,答案一样,账单小一个数量级', 'dg-sub', { fill: '#cbd5e1' });
      g.text(670, 462, '第 5 轮起每轮重发 ≈ 92k', 'dg-label', { fill: RED, weight: 700 });
      g.text(670, 482, '命中缓存也要 9.2k/轮,窗口也快被占满', 'dg-sub', { fill: '#cbd5e1' });
      g.text(450, 548, '省 token 的核心不是“少问”,而是“少搬”:先搜后读、过滤输出、只回结论。', 'dg-sub', { fill: '#e2e8f0' });
      return g.done();
    })()
  };

  /* 3. 会话决策树 */
  DIAGRAMS['d-ai-session-decision'] = {
    title: '新需求进来:继续用,还是开新会话?',
    caption: '先问是不是同一目标、同一批文件,再问上下文是否已经压缩过或接近窗口上限,最后看是不是只是追问小修。换目标就新开;同一目标的长需求拆阶段,用交接文件串起来。',
    svg: (function () {
      var g = D(900, 452);
      g.rect(330, 20, 240, 44, '#e8eef7', { rx: 12 });
      g.text(450, 48, '新需求 / 新问题进来', 'dg-title', { fill: '#e8eef7' });
      var qs = [
        { y: 92, t: '① 同一目标、同一批文件?' },
        { y: 168, t: '② 已压缩 ≥2 次,或上下文 > 70%?' },
        { y: 244, t: '③ 只是追问 / 小修,缓存还热?' }
      ];
      var outs = [
        { y: 92, title: '新开会话', sub: '写 HANDOFF:目标/已改/未决/下一步', c: GREEN },
        { y: 168, title: '先落盘 STATE.md,再新开', sub: '把结论与未决问题写下来', c: AMBER },
        { y: 244, title: '原会话继续(最省)', sub: '缓存最热,边际成本最低', c: CYAN }
      ];
      qs.forEach(function (q) {
        g.rect(330, q.y, 240, 44, '#334155', { rx: 10 });
        g.text(450, q.y + 27, q.t, 'dg-label', { fill: '#e8eef7', weight: 700, maxWidth: 220 });
      });
      outs.forEach(function (o, i) {
        g.rect(640, o.y, 236, 60, o.c, { rx: 12 });
        g.text(758, o.y + 25, o.title, 'dg-label', { fill: o.c, weight: 700, maxWidth: 216 });
        g.text(758, o.y + 45, o.sub, 'dg-sub', { maxWidth: 216 });
        g.arrow(574, o.y + 22, 636, o.y + 22, { c: o.c, t: i === 0 ? '否' : '是', tc: o.c });
      });
      g.arrow(450, 64, 450, 88, { c: GRAY });
      g.arrow(450, 136, 450, 164, { c: GRAY, t: '是', tc: GRAY, dx: 16 });
      g.arrow(450, 212, 450, 240, { c: GRAY, t: '否', tc: GRAY, dx: 16 });
      g.rect(330, 320, 240, 60, PURPLE, { rx: 12 });
      g.text(450, 345, '同会话,但先复述目标', 'dg-label', { fill: PURPLE, weight: 700, maxWidth: 220 });
      g.text(450, 365, '确认影响面再动手', 'dg-sub', { maxWidth: 220 });
      g.arrow(450, 288, 450, 316, { c: PURPLE, t: '否', tc: PURPLE, dx: 16 });
      g.text(450, 424, '换目标就新开;同一目标的长需求拆阶段,用规格文件与交接文件串起来。', 'dg-sub', { fill: '#e2e8f0' });
      return g.done();
    })()
  };
})();
