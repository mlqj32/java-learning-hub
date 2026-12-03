/* ═══════════════════════════════════════════════════
   SVG 图解 · 系统设计与场景实战
   五步框架 / 短链链路 / 秒杀漏斗 / 红包生命周期 / 推与拉 /
   扫码登录时序 / 倒排索引 / 演进阶梯
   ═══════════════════════════════════════════════════ */
(function () {
  'use strict';
  window.DIAGRAMS = window.DIAGRAMS || {};
  var D = window.DG.D;
  var DARK = '#0b1020';

  /* 1. 场景题五步框架 */
  DIAGRAMS['d-sd-five-steps'] = {
    title: '场景题五步框架:先问、再算、后画图',
    caption: '需求决定设计,估算决定方案的量级。先给出最简单的可行方案,再按估算结果说明在哪里加组件;最后主动讲设计会在哪里坏、怎么演进、怎么兜底。',
    svg: (function () {
      var g = D(900, 320);
      var steps = [
        ['澄清需求', '功能与非功能', '读写比、延迟、一致性', '#22d3ee'],
        ['估算', 'QPS 与峰值', '存储、带宽', '#34d399'],
        ['画架构', '先画数据流', '再画组件', '#fbbf24'],
        ['深入关键点', '存储、一致性', '可用性、热点', '#fb923c'],
        ['演进与兜底', '哪里会坏', '怎么扩容、降级', '#c084fc']
      ];
      var x0 = 15, w = 150, gap = 30, y = 48, h = 118;
      steps.forEach(function (s, i) {
        var x = x0 + i * (w + gap);
        g.rect(x, y, w, h, s[3], { rx: 14 });
        g.raw('<circle cx="' + (x + 26) + '" cy="' + (y + 26) + '" r="12" fill="' + s[3] + '"/>');
        g.text(x + 26, y + 30, String(i + 1), 'dg-label', { fill: DARK, weight: 700 });
        g.text(x + 46, y + 30, s[0], 'dg-title', { anchor: 'start', fill: '#e8eef7', maxWidth: w - 56 });
        g.text(x + 16, y + 66, s[1], 'dg-label', { anchor: 'start', fill: s[3], weight: 700, maxWidth: w - 26 });
        g.text(x + 16, y + 88, s[2], 'dg-sub', { anchor: 'start', maxWidth: w - 26 });
        if (i < steps.length - 1) g.arrow(x + w + 4, y + h / 2, x + w + gap - 5, y + h / 2, { c: s[3] });
      });
      var minutes = [5, 5, 10, 15, 10], names = ['需求', '估算', '架构', '深入', '兜底'];
      var bx = 15, bw = 870, by = 206, cursor = bx;
      minutes.forEach(function (m, i) {
        var sw = bw * m / 45;
        g.rect(cursor, by, sw - 3, 30, steps[i][3], { rx: 8, fill: steps[i][3] });
        g.text(cursor + sw / 2 - 1.5, by + 20, names[i] + ' ' + m + '′', 'dg-label', { fill: DARK, weight: 700 });
        cursor += sw;
      });
      g.text(450, 196, '45 分钟的建议时间分配', 'dg-label', { fill: '#cbd5e1' });
      g.text(450, 266, '深入关键点占三分之一;画框图反而最短,因为它人人都会。', 'dg-sub');
      return g.done();
    })()
  };

  /* 2. 短链:创建与跳转 */
  DIAGRAMS['d-tinyurl-flow'] = {
    title: '短链系统:创建是低频写,跳转是高频读',
    caption: '创建时生成全局唯一编号并转成短码落库;跳转时走旁路缓存,命中直接返回,未命中才查数据库并回填。点击量统计异步进行,不占跳转主链路。',
    svg: (function () {
      var g = D(900, 372);
      g.text(450, 30, '两条链路分开设计', 'dg-title');
      function node(x, y, title, sub, color) {
        g.rect(x, y, 130, 64, color, { rx: 12 });
        g.text(x + 65, y + 27, title, 'dg-title', { fill: '#e8eef7', maxWidth: 114 });
        g.text(x + 65, y + 48, sub, 'dg-sub', { maxWidth: 114 });
      }
      g.text(30, 60, '创建(低频写)', 'dg-label', { anchor: 'start', fill: '#34d399', weight: 700 });
      [['调用方', '提交长网址', '#94a3b8'], ['应用服务', '校验与规范化', '#34d399'], ['发号器', '雪花 ID → Base62', '#22d3ee'],
       ['MySQL', '短码与长网址落库', '#38bdf8'], ['返回短码', 's.example.com/9nSp', '#a3e635']].forEach(function (n, i) {
        var x = 30 + i * 160;
        node(x, 70, n[0], n[1], n[2]);
        if (i < 4) g.arrow(x + 132, 102, x + 156, 102, { c: '#34d399' });
      });
      g.text(30, 162, '跳转(高频读)', 'dg-label', { anchor: 'start', fill: '#22d3ee', weight: 700 });
      [['浏览器', '点击短链', '#94a3b8'], ['短链服务', '校验短码格式', '#22d3ee'], ['Redis', '命中:直接返回', '#fb7185'],
       ['MySQL', '未命中才查', '#38bdf8'], ['302 跳转', '回到原网址', '#a3e635']].forEach(function (n, i) {
        var x = 30 + i * 160;
        node(x, 172, n[0], n[1], n[2]);
        if (i < 4) g.arrow(x + 132, 204, x + 156, 204, { c: '#22d3ee' });
      });
      g.arrow(575, 168, 415, 168, { c: '#fbbf24', dash: true, t: '回填缓存' });
      g.arrow(255, 238, 255, 288, { c: '#c084fc', dash: true, t: '异步', dx: 14 });
      g.rect(190, 292, 480, 44, '#c084fc', { rx: 12 });
      g.text(430, 311, '点击量统计:跳转时发一条消息 → 消息队列 → 统计服务汇总', 'dg-label', { fill: '#e9d5ff', maxWidth: 460 });
      g.text(430, 329, '统计允许少量丢失,不允许拖慢跳转', 'dg-sub');
      return g.done();
    })()
  };

  /* 3. 秒杀漏斗 */
  DIAGRAMS['d-seckill-funnel'] = {
    title: '秒杀漏斗:请求越早被拒绝,系统越安全',
    caption: '100 万个请求逐层递减:页面与接入层挡掉绝大多数,Redis 只放行库存允许的数量,数据库最终只处理那一万个成功者。数字是示意量级,随活动规模变化。',
    svg: (function () {
      var g = D(900, 402);
      g.text(450, 30, '每一层只放行必要的请求', 'dg-title');
      var layers = [
        ['100 万个请求', 380, '#fb7185', '页面层', '按钮防重;售罄后前端不再发请求'],
        ['约 5 万个', 310, '#fbbf24', '接入层', '网关限流(令牌桶);验证码错峰'],
        ['约 1 万个', 240, '#34d399', '缓存层', 'Lua 原子判重并预扣库存'],
        ['排队落库', 190, '#22d3ee', '异步层', '消息队列削峰,用户看到排队中'],
        ['1 万张订单', 160, '#818cf8', '数据库层', '条件更新加唯一索引落库']
      ];
      layers.forEach(function (l, i) {
        var y = 48 + i * 64;
        g.rect(40, y, l[1], 46, l[2], { rx: 10 });
        g.text(58, y + 28, l[0], 'dg-title', { anchor: 'start', fill: l[2] });
        g.text(470, y + 20, l[3], 'dg-title', { anchor: 'start', fill: '#e8eef7' });
        g.text(470, y + 39, l[4], 'dg-sub', { anchor: 'start', maxWidth: 400 });
        if (i < layers.length - 1) g.arrow(110, y + 48, 110, y + 62, { c: l[2] });
      });
      g.text(450, 384, '到达数据库时,剩下的恰好是可能成功的 1 万个', 'dg-sub');
      return g.done();
    })()
  };

  /* 4. 红包生命周期 */
  DIAGRAMS['d-redpacket-flow'] = {
    title: '拼手气红包:从发出去到退回来',
    caption: '发红包时把金额按分拆好并冻结发送者的钱;抢红包用一段 Lua 脚本原子完成判重、取金额、记录领取人;入账走消息队列;24 小时后未领取的部分由状态机保证只退一次。',
    svg: (function () {
      var g = D(900, 320);
      g.text(450, 30, '四个阶段,两处原子操作,一道唯一索引', 'dg-title');
      var stages = [
        ['发红包', '按分拆好金额', '冻结发送者的钱', '#fbbf24', ['二倍均值法', 'Redis 列表 + 集合', '数据库事务冻结']],
        ['抢红包', '判重、取一份、记录', '一次 Lua 脚本完成', '#fb7185', ['原子操作', '一人只能一次', '过期时间一并校验']],
        ['入账', '消息队列异步', '领取记录 + 余额流水', '#34d399', ['同一个事务', '唯一索引防重复', '对账兜底']],
        ['退款', '24 小时后触发', '未领取部分退回', '#22d3ee', ['延迟消息', '状态机只执行一次', '按剩余金额退']]
      ];
      stages.forEach(function (s, i) {
        var x = 30 + i * 215, w = 190, y = 50, h = 104;
        g.rect(x, y, w, h, s[3], { rx: 14 });
        g.text(x + w / 2, y + 30, s[0], 'dg-title', { fill: '#e8eef7' });
        g.text(x + w / 2, y + 56, s[1], 'dg-label', { fill: s[3], weight: 700, maxWidth: w - 16 });
        g.text(x + w / 2, y + 80, s[2], 'dg-sub', { maxWidth: w - 16 });
        if (i < stages.length - 1) g.arrow(x + w + 2, y + h / 2, x + w + 21, y + h / 2, { c: s[3] });
        s[4].forEach(function (c, k) { g.chip(x, 176 + k * 32, c, s[3]); });
      });
      g.text(450, 296, '金额全程用整数分;用户看到抢到与钱真正到账之间,隔着消息队列和账务事务', 'dg-sub');
      return g.done();
    })()
  };

  /* 5. Feed 流:推、拉、推拉结合 */
  DIAGRAMS['d-feed-push-pull'] = {
    title: 'Feed 流的推与拉:写扩散还是读扩散',
    caption: '推模式在发布时把动态写进每个粉丝的收件箱,读快写慢;拉模式只在读时归并关注对象的发件箱,写快读慢。生产系统常按粉丝数分级,两者结合。',
    svg: (function () {
      var g = D(900, 316);
      var panels = [['推(写扩散)', '#fb7185'], ['拉(读扩散)', '#22d3ee'], ['推拉结合', '#34d399']];
      panels.forEach(function (p, i) {
        g.text(160 + i * 290, 30, p[0], 'dg-title', { fill: p[1] });
        g.rect(20 + i * 290, 42, 280, 256, p[1], { rx: 14 });
      });
      /* 推 */
      g.rect(100, 62, 120, 36, '#fda4af', { rx: 10 });
      g.text(160, 85, '作者的发件箱', 'dg-label', { fill: '#ffe4e6' });
      ['粉 1', '粉 2', '粉 3', '粉 4'].forEach(function (f, k) {
        var cx = 61 + k * 62;
        g.rect(cx - 27, 172, 54, 42, '#fda4af', { rx: 8 });
        g.text(cx, 189, f, 'dg-label', { fill: '#ffe4e6' });
        g.text(cx, 205, '收件箱', 'dg-sub', { fill: '#ffe4e6', maxWidth: 50 });
        g.arrow(160, 100, cx, 170, { c: '#fb7185' });
      });
      g.text(160, 240, '写 N 次(N = 粉丝数)', 'dg-label', { fill: '#fecdd3' });
      g.text(160, 262, '读首页:只查 1 个收件箱', 'dg-label', { fill: '#e2e8f0' });
      g.text(160, 286, '头部用户一次发布 = 上千万次写', 'dg-sub', { maxWidth: 256 });
      /* 拉 */
      ['关注 1', '关注 2', '关注 3', '关注 4'].forEach(function (f, k) {
        var cx = 351 + k * 62;
        g.rect(cx - 27, 62, 54, 34, '#a5f3fc', { rx: 8, fill: '#a5f3fc' });
        g.text(cx, 83, f, 'dg-label', { fill: '#083344', maxWidth: 50 });
        g.arrow(cx, 98, 450, 174, { c: '#22d3ee' });
      });
      g.rect(390, 176, 120, 36, '#a5f3fc', { rx: 10, fill: '#a5f3fc' });
      g.text(450, 198, '首页:归并排序', 'dg-label', { fill: '#083344' });
      g.text(450, 240, '读 M 次(M = 关注数)', 'dg-label', { fill: '#a5f3fc' });
      g.text(450, 262, '发布:只写 1 次发件箱', 'dg-label', { fill: '#e2e8f0' });
      g.text(450, 286, '关注几百人,每次读都要归并', 'dg-sub', { maxWidth: 256 });
      /* 推拉结合 */
      ['普通作者:推进每个粉丝的收件箱', '头部作者:只写自己的发件箱', '首页 = 收件箱 + 实时拉取,再归并', '收件箱定长,只留最新 1000 条', '翻页用游标,不用 OFFSET'].forEach(function (line, k) {
        g.text(620, 84 + k * 42, line, 'dg-sub', { anchor: 'start', fill: k === 2 ? '#bbf7d0' : '#cbd5e1', maxWidth: 250 });
      });
      return g.done();
    })()
  };

  /* 6. 扫码登录时序 */
  DIAGRAMS['d-qrcode-login'] = {
    title: '扫码登录:扫码不等于登录',
    caption: '服务器生成一次性票据;手机扫码只是登记是谁扫的,必须再点一次确认,浏览器才能拿到登录态。身份以服务器记录的扫码人为准,票据用完立即作废。',
    svg: (function () {
      var g = D(900, 396);
      var lanes = [[170, '浏览器(待登录)', '#22d3ee'], [450, '服务器', '#a78bfa'], [730, '手机 App(已登录)', '#34d399']];
      lanes.forEach(function (l) {
        g.rect(l[0] - 78, 40, 156, 30, l[2], { rx: 9 });
        g.text(l[0], 60, l[1], 'dg-label', { fill: '#e8eef7', weight: 700 });
        g.raw('<line x1="' + l[0] + '" y1="70" x2="' + l[0] + '" y2="352" stroke="#475569" stroke-dasharray="5,5"/>');
      });
      var msgs = [
        [170, 450, 100, '① 申请票据', false],
        [450, 170, 130, '返回票据:2 分钟内有效', true],
        [170, 450, 160, '② 轮询:扫了吗', false],
        [730, 450, 190, '③ 已登录的手机扫码', false],
        [170, 450, 220, '轮询', false],
        [450, 170, 250, '已扫码,等待确认', true],
        [730, 450, 280, '④ 确认登录(展示设备和地点)', false],
        [170, 450, 310, '⑤ 轮询', false],
        [450, 170, 340, '登录成功:下发登录态,票据作废', true]
      ];
      msgs.forEach(function (m) {
        var right = m[0] < m[1];
        g.arrow(m[0] + (right ? 6 : -6), m[2], m[1] - (right ? 10 : -10), m[2], { c: m[4] ? '#a78bfa' : '#22d3ee', dash: m[4], t: m[3], tc: '#cbd5e1' });
      });
      g.text(462, 238, '服务端记住:是谁扫的', 'dg-sub', { anchor: 'start', fill: '#c4b5fd' });
      g.text(450, 378, '多一步确认,是为了让用户有机会发现扫错了', 'dg-sub');
      return g.done();
    })()
  };

  /* 7. 倒排索引 */
  DIAGRAMS['d-inverted-index'] = {
    title: '倒排索引:把文档到词反过来存',
    caption: '正排是文档里有哪些词;倒排是每个词出现在哪些文档里。查询时直接取出关键词的倒排表求交集,不必扫描任何文档原文。',
    svg: (function () {
      var g = D(900, 302);
      g.text(150, 34, '正排:文档 → 词', 'dg-title');
      g.text(610, 34, '倒排:词 → 文档列表', 'dg-title');
      [['文档 0', 'JVM 调优指南'], ['文档 1', '量子编程入门'], ['文档 2', 'JVM 内存模型']].forEach(function (d, i) {
        var y = 46 + i * 44;
        g.rect(30, y, 240, 38, '#38bdf8', { rx: 10 });
        g.text(46, y + 24, d[0], 'dg-label', { anchor: 'start', fill: '#7dd3fc', weight: 700 });
        g.text(96, y + 24, d[1], 'dg-label', { anchor: 'start', fill: '#e2e8f0', maxWidth: 160 });
      });
      g.arrow(280, 109, 350, 109, { c: '#a78bfa', t: '分词后倒过来', tc: '#d8b4fe' });
      [['jvm', [0, 2], '#22d3ee'], ['调优', [0], '#fbbf24'], ['量子', [1], '#fb7185'], ['编程', [1], '#fb7185']].forEach(function (t, i) {
        var y = 46 + i * 44;
        g.rect(380, y, 480, 38, t[2], { rx: 10 });
        g.text(396, y + 24, t[0], 'dg-title', { anchor: 'start', fill: t[2] });
        g.text(470, y + 24, '→', 'dg-label', { anchor: 'start' });
        t[1].forEach(function (d, k) { g.chip(510 + k * 104, y + 7, '文档 ' + d, '#38bdf8'); });
      });
      g.rect(30, 230, 830, 58, '#34d399', { rx: 12 });
      g.text(445, 254, '查询 jvm AND 调优:[0, 2] ∩ [0] = [0]', 'dg-title', { fill: '#a7f3d0' });
      g.text(445, 274, '两张倒排表求交集,一篇原文都不用读;再按词频和稀有程度打分', 'dg-sub');
      return g.done();
    })()
  };

  /* 8. 演进阶梯 */
  DIAGRAMS['d-scale-evolution'] = {
    title: '演进路线:每一步都是被具体症状逼出来的',
    caption: '从一台服务器到微服务,台阶越高代价越大。先度量症状,再用成本最低的办法解决;下一步永远留到症状真正出现之后。',
    svg: (function () {
      var g = D(900, 326);
      g.text(450, 30, '症状出现之前,不要提前走上下一级台阶', 'dg-title');
      var stages = [
        ['单机', '症状:慢查询', '先索引,再优化', '#94a3b8', 96],
        ['缓存 + 读写分离', '症状:读压力大', '代价:复制延迟', '#22d3ee', 126],
        ['按业务垂直拆分', '症状:库和团队太大', '代价:跨库事务', '#34d399', 156],
        ['分库分表', '症状:单表几千万行', '代价:分布式 ID', '#fbbf24', 186],
        ['微服务', '症状:发布互相阻塞', '代价:治理复杂', '#c084fc', 216]
      ];
      var base = 288, w = 160;
      stages.forEach(function (s, i) {
        var x = 15 + i * 177, h = s[4], y = base - h;
        g.rect(x, y, w, h, s[3], { rx: 12 });
        g.text(x + w / 2, y + 26, s[0], 'dg-title', { fill: '#e8eef7', maxWidth: w - 16 });
        g.text(x + w / 2, y + 54, s[1], 'dg-label', { fill: s[3], weight: 700, maxWidth: w - 16 });
        g.text(x + w / 2, y + 76, s[2], 'dg-sub', { maxWidth: w - 16 });
      });
      g.line2(15, 288, 885, 288, '#475569');
      g.text(450, 308, '微服务解决的是团队规模的问题,不是性能问题', 'dg-sub');
      return g.done();
    })()
  };
})();
