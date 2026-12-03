/* ═══════════════════════════════════════════════════
   SVG 图解 · 天文学篇
   宇宙尺度阶梯 / 太阳系三层边界 / 旅行者旅程 / 银河系 /
   距离阶梯 / 三个视界 / 生命史 / 宜居带 / 航行时间 / 德雷克方程
   ═══════════════════════════════════════════════════ */
(function () {
  'use strict';
  window.DIAGRAMS = window.DIAGRAMS || {};
  var D = window.DG.D;
  var DARK = '#0b1020';
  function log10(x) { return Math.log(x) / Math.LN10; }
  // Rotated shapes are emitted as point-by-point polygons: browsers enlarge a rotated shape's
  // bounding box to its corners, which would stretch the diagram's viewBox with empty space.
  function ellipsePoints(cx, cy, rx, ry, angleDeg, fromDeg, toDeg, steps) {
    var a = angleDeg * Math.PI / 180, pts = [];
    for (var i = 0; i <= steps; i++) {
      var t = (fromDeg + (toDeg - fromDeg) * i / steps) * Math.PI / 180, ex = rx * Math.cos(t), ey = ry * Math.sin(t);
      pts.push((cx + ex * Math.cos(a) - ey * Math.sin(a)).toFixed(1) + ',' + (cy + ex * Math.sin(a) + ey * Math.cos(a)).toFixed(1));
    }
    return pts.join(' ');
  }

  /* 1. 宇宙尺度阶梯(对数坐标) */
  DIAGRAMS['d-cosmic-scale'] = {
    title: '宇宙的尺子:从地球到 930 亿光年',
    caption: '横轴是对数尺度(公里):每往右一格,数字就大一个数量级。编号对应下方的说明卡。人类习惯的线性直觉,在这条轴上从第二站就开始失效。',
    svg: (function () {
      var g = D(900, 436);
      var stops = [
        ['地球直径', '1.27 万公里', '所有人类历史的发生地', 4.1, '#22d3ee'],
        ['地月距离', '38.4 万公里', '光走 1.28 秒,阿波罗飞船飞了 3 天', 5.6, '#34d399'],
        ['日地距离', '1 AU ≈ 1.5 亿公里', '阳光到地球需要 8 分 19 秒', 8.2, '#fbbf24'],
        ['海王星轨道', '30 AU', '行星区的尽头,阳光要走 4 小时', 9.7, '#60a5fa'],
        ['旅行者 1 号', '173 AU ≈ 1 光日', '人类制造物到达的最远处', 10.4, '#fb7185'],
        ['奥尔特云外缘', '约 10 万 AU ≈ 1.6 光年', '太阳引力最后的势力范围', 13.2, '#c084fc'],
        ['比邻星', '4.25 光年', '离太阳最近的恒星', 13.6, '#f472b6'],
        ['银河系直径', '约 87,400 光年', '几千亿颗恒星组成的棒旋星系', 17.9, '#a78bfa'],
        ['可观测宇宙直径', '约 930 亿光年', '光来得及到达我们的全部范围', 23.9, '#e2e8f0']
      ];
      var x0 = 40, per = 40, y0 = 66;
      g.line2(x0, y0, x0 + 20 * per + 10, y0, '#475569');
      for (var e = 4; e <= 24; e += 2) {
        var tx = x0 + (e - 4) * per;
        g.line2(tx, y0 - 5, tx, y0 + 5, '#334155');
        g.text(tx, y0 + 36, '10^' + e, 'dg-sub');
      }
      stops.forEach(function (s, i) {
        var x = x0 + (s[3] - 4) * per, up = i % 2 === 0, cy = up ? y0 - 15 : y0 + 15;
        g.raw('<line x1="' + x + '" y1="' + y0 + '" x2="' + x + '" y2="' + (cy + (up ? 9 : -9)) + '" stroke="' + s[4] + '" stroke-width="1.2"/>');
        g.raw('<circle cx="' + x + '" cy="' + cy + '" r="9" fill="' + DARK + '" stroke="' + s[4] + '" stroke-width="1.8"/>');
        g.text(x, cy + 3.5, String(i + 1), 'dg-label', { fill: s[4], weight: 700 });
      });
      stops.forEach(function (s, i) {
        var cx = 15 + (i % 3) * 290, cy = 136 + Math.floor(i / 3) * 98;
        g.rect(cx, cy, 280, 88, s[4], { rx: 12 });
        g.raw('<circle cx="' + (cx + 26) + '" cy="' + (cy + 26) + '" r="11" fill="' + s[4] + '"/>');
        g.text(cx + 26, cy + 30, String(i + 1), 'dg-label', { fill: DARK, weight: 700 });
        g.text(cx + 46, cy + 30, s[0], 'dg-title', { anchor: 'start', fill: '#e8eef7', maxWidth: 220 });
        g.text(cx + 16, cy + 56, s[1], 'dg-label', { anchor: 'start', fill: s[4], weight: 700, maxWidth: 250 });
        g.text(cx + 16, cy + 76, s[2], 'dg-sub', { anchor: 'start', maxWidth: 250 });
      });
      return g.done();
    })()
  };

  /* 2. 太阳系的三层边界(对数 AU) */
  DIAGRAMS['d-solar-system'] = {
    title: '太阳系有多大:行星区只是最里面的一小段',
    caption: '横轴是离太阳的距离(对数刻度,单位 AU)。八颗行星挤在最左边一小段里;柯伊伯带在 30~50 AU,日球层顶约 120 AU;奥尔特云从约 2,000 AU 一直延伸到 10 万 AU;最近的恒星比邻星在 26.8 万 AU 之外。',
    svg: (function () {
      var g = D(900, 304);
      function x(au) { return 60 + (log10(au) + 0.523) * 130; }
      var y0 = 160;
      g.text(450, 34, '离太阳的距离(对数刻度,每格乘以 10)', 'dg-title');
      g.line2(60, y0, 850, y0, '#475569');
      [0.3, 1, 10, 100, 1000, 10000, 100000].forEach(function (au, i) {
        g.line2(x(au), y0 - 5, x(au), y0 + 5, '#334155');
        g.text(x(au), y0 + 24, ['0.3', '1', '10', '100', '1,000', '1 万', '10 万'][i], 'dg-sub');
      });
      g.text(846, y0 + 24, 'AU', 'dg-sub', { anchor: 'start' });
      /* 行星区 */
      g.rect(x(0.39) - 8, y0 - 9, x(30) - x(0.39) + 16, 18, '#60a5fa', { rx: 9, fill: 'rgba(96,165,250,.18)' });
      [['水星', 0.39, 0], ['金星', 0.72, 1], ['地球', 1, 0], ['火星', 1.52, 1], ['木星', 5.2, 0], ['土星', 9.5, 0], ['天王星', 19.2, 1], ['海王星', 30, 0]].forEach(function (p) {
        var px = x(p[1]), ly = p[2] ? 130 : 108;
        g.raw('<circle cx="' + px + '" cy="' + y0 + '" r="3.6" fill="#e8eef7"/>');
        g.raw('<line x1="' + px + '" y1="' + (ly + 4) + '" x2="' + px + '" y2="' + (y0 - 9) + '" stroke="#64748b" stroke-width="1"/>');
        g.text(px, ly, p[0], 'dg-label', { fill: '#e2e8f0', maxWidth: 46 });
      });
      /* 柯伊伯带 */
      g.rect(x(30), y0 + 9, x(50) - x(30), 12, '#818cf8', { rx: 4, fill: 'rgba(129,140,248,.35)' });
      g.raw('<line x1="300" y1="196" x2="' + x(30) + '" y2="' + (y0 + 22) + '" stroke="#818cf8" stroke-width="1"/>');
      g.text(253, 206, '柯伊伯带 30~50 AU', 'dg-sub', { anchor: 'start', fill: '#c7d2fe', maxWidth: 150 });
      /* 日球层顶 */
      var hx = x(120);
      g.raw('<line x1="' + hx + '" y1="' + (y0 - 20) + '" x2="' + hx + '" y2="' + (y0 + 12) + '" stroke="#34d399" stroke-dasharray="5,4" stroke-width="1.6"/>');
      g.text(hx, 108, '日球层顶', 'dg-label', { fill: '#6ee7b7', weight: 700, maxWidth: 70 });
      g.text(hx, 130, '约 120 AU', 'dg-sub', { fill: '#6ee7b7', maxWidth: 70 });
      /* 奥尔特云 */
      g.rect(x(2000), y0 - 10, x(100000) - x(2000), 20, '#c084fc', { rx: 8, fill: 'rgba(192,132,252,.22)' });
      g.text((x(2000) + x(100000)) / 2, 108, '奥尔特云', 'dg-title', { fill: '#e9d5ff', maxWidth: 200 });
      g.text((x(2000) + x(100000)) / 2, 130, '约 2,000~10 万 AU', 'dg-sub', { fill: '#e9d5ff', maxWidth: 200 });
      /* 探测器与恒星 */
      [['旅行者 1 号 173 AU(1 光日)', 173, 206, 430], ['旅行者 2 号 143 AU', 143, 228, 430], ['新视野号 约 63 AU', 63, 250, 372]].forEach(function (s) {
        var px = x(s[1]);
        g.raw('<line x1="' + px + '" y1="' + (y0 + 6) + '" x2="' + px + '" y2="' + (s[2] - 12) + '" stroke="#fb7185" stroke-width="1"/>');
        g.raw('<circle cx="' + px + '" cy="' + y0 + '" r="4.5" fill="#fb7185"/>');
        g.text(s[3], s[2], s[0], 'dg-label', { anchor: 'start', fill: '#fda4af', weight: 700, maxWidth: 170 });
      });
      g.raw('<line x1="' + x(268000) + '" y1="' + (y0 + 6) + '" x2="' + x(268000) + '" y2="190" stroke="#f472b6" stroke-width="1"/>');
      g.raw('<circle cx="' + x(268000) + '" cy="' + y0 + '" r="4.5" fill="#f472b6"/>');
      g.text(x(268000), 206, '比邻星 26.8 万 AU', 'dg-label', { fill: '#f9a8d4', weight: 700, maxWidth: 110 });
      g.text(450, 288, '旅行者 1 号飞了 49 年,连奥尔特云内缘都还没到;按它的速度还要再飞约 500 年', 'dg-sub');
      return g.done();
    })()
  };

  /* 3. 旅行者 1 号走到哪了 */
  DIAGRAMS['d-voyager-journey'] = {
    title: '从太阳到比邻星:旅行者 1 号只走完了开头一小段',
    caption: '每根条的长度对应离太阳的距离(对数刻度)。旅行者 1 号已经穿出日球层顶,却仍在奥尔特云的包裹之中;离比邻星还有 4.25 光年,按它现在的速度要 7.5 万年。',
    svg: (function () {
      var g = D(900, 420);
      var rows = [
        ['地球', 1, '1 AU', '#22d3ee'], ['木星', 5.2, '5.2 AU', '#fbbf24'], ['海王星', 30, '30 AU', '#60a5fa'],
        ['冥王星(平均)', 39.5, '39.5 AU', '#94a3b8'], ['新视野号(2026)', 63, '约 63 AU', '#a3e635'],
        ['日球层顶', 120, '约 120 AU', '#34d399'], ['旅行者 2 号(2026)', 143, '约 143 AU', '#f472b6'],
        ['旅行者 1 号(2026)', 173, '173 AU = 1 光日', '#fb7185'], ['奥尔特云内缘', 2000, '约 2,000 AU', '#c084fc'],
        ['奥尔特云外缘', 100000, '约 10 万 AU', '#a78bfa'], ['比邻星', 268000, '26.8 万 AU', '#e2e8f0']
      ];
      var x0 = 230, x1 = 770;
      function pos(au) { return x0 + log10(au + 1) / log10(268001) * (x1 - x0); }
      g.text(450, 30, '离太阳的距离(对数条长度,不是线性距离)', 'dg-title');
      rows.forEach(function (r, i) {
        var y = 62 + i * 30;
        g.rect(15, y - 13, 870, 26, 'rgba(148,163,184,.18)', { rx: 6, fill: 'rgba(148,163,184,.045)' });
        g.text(26, y + 4, r[0], 'dg-label', { anchor: 'start', fill: '#cbd5e1', weight: 700, maxWidth: 190 });
        g.rect(x0, y - 7, Math.max(4, pos(r[1]) - x0), 14, r[3], { rx: 5, fill: 'rgba(13,20,40,.9)' });
        g.text(pos(r[1]) + 8, y + 4, r[2], 'dg-label', { anchor: 'start', fill: r[3], weight: 700, maxWidth: 110 });
      });
      g.text(450, 398, '1 光年 ≈ 63,241 AU;旅行者 1 号已飞约 0.0027 光年,到奥尔特云内缘还要约 500 年', 'dg-sub');
      return g.done();
    })()
  };

  /* 4. 银河系俯视示意 */
  DIAGRAMS['d-milky-way'] = {
    title: '银河系:一个棒旋星系,太阳在猎户臂上',
    caption: '俯视示意(旋臂位置不按比例)。恒星盘直径约 87,400 光年,中心的核球被一根棒穿过,中心是人马座 A* 黑洞。太阳距银心约 2.6 万光年,以约 220 km/s 绕银心旋转,一圈约 2.2 亿年。',
    svg: (function () {
      var g = D(900, 450), cx = 450, cy = 212, tilt = -12;
      g.raw('<polygon points="' + ellipsePoints(cx, cy, 345, 160, tilt, 0, 360, 72) + '" fill="rgba(96,165,250,.07)" stroke="#60a5fa" stroke-dasharray="6,5"/>');
      g.raw('<polygon points="' + ellipsePoints(cx, cy, 300, 150, tilt, 0, 360, 72) + '" fill="none" stroke="#818cf8" stroke-width="1.6" stroke-dasharray="7,5"/>');
      g.raw('<polygon points="' + ellipsePoints(cx, cy, 150, 66, tilt, 0, 360, 60) + '" fill="none" stroke="#c084fc" stroke-width="1.6" stroke-dasharray="7,5"/>');
      g.raw('<ellipse cx="' + cx + '" cy="' + cy + '" rx="72" ry="48" fill="rgba(251,191,36,.16)" stroke="#fbbf24"/>');
      g.raw('<rect x="' + (cx - 88) + '" y="' + (cy - 15) + '" width="176" height="30" rx="15" fill="rgba(251,191,36,.4)" transform="rotate(' + tilt + ' ' + cx + ' ' + cy + ')"/>');
      g.raw('<circle cx="' + cx + '" cy="' + cy + '" r="3.2" fill="#fff"/>');
      g.text(cx, cy + 32, '人马座 A*', 'dg-label', { fill: '#fffbeb', weight: 700, maxWidth: 90 });
      g.text(cx, cy + 68, '核球与棒', 'dg-label', { fill: '#fde68a', weight: 700 });
      g.text(cx, cy + 86, '中心黑洞约 410 万倍太阳质量', 'dg-sub', { maxWidth: 240 });
      g.text(742, 99, '英仙臂', 'dg-label', { anchor: 'start', fill: '#c7d2fe', weight: 700 });
      g.text(392, 142, '人马臂', 'dg-label', { anchor: 'start', fill: '#e9d5ff', weight: 700 });
      g.arrow(cx + 8, cy - 4, 588, 152, { c: '#fde68a', dash: true, t: '2.6 万光年' });
      g.raw('<circle cx="596" cy="147" r="5.5" fill="#fde68a"/>');
      g.text(596, 129, '太阳(猎户臂)', 'dg-title', { fill: '#fef3c7', maxWidth: 130 });
      g.arrow(612, 163, 640, 177, { c: '#fde68a' });
      g.text(650, 183, '公转方向 约 220 km/s', 'dg-sub', { anchor: 'start', fill: '#fde68a', maxWidth: 190 });
      [[120, 70], [820, 300], [770, 44], [176, 352], [60, 240]].forEach(function (p) {
        g.raw('<circle cx="' + p[0] + '" cy="' + p[1] + '" r="4" fill="none" stroke="#94a3b8" stroke-width="1.4"/>');
      });
      g.text(128, 56, '银晕里的球状星团', 'dg-sub', { fill: '#cbd5e1', maxWidth: 150 });
      g.arrow(111, 404, 789, 404, { c: '#60a5fa' });
      g.arrow(789, 404, 111, 404, { c: '#60a5fa' });
      g.text(450, 396, '恒星盘直径约 87,400 光年', 'dg-label', { fill: '#cbd5e1' });
      g.text(450, 428, '俯视图示意:两条主旋臂用虚线画出,太阳位于人马臂与英仙臂之间的猎户臂上', 'dg-sub');
      return g.done();
    })()
  };

  /* 5. 距离阶梯 */
  DIAGRAMS['d-distance-ladder'] = {
    title: '距离阶梯:五级接力,每一级靠上一级校准',
    caption: '雷达量太阳系,视差量邻近恒星,造父变星量星系,Ia 型超新星量宇宙深处,红移量可观测宇宙的边缘。任何一级里的系统误差,都会顺着阶梯传到所有更高的层级。',
    svg: (function () {
      var g = D(900, 368);
      var steps = [
        ['① 行星际雷达', '太阳系内', '雷达脉冲的', '往返时间', '#22d3ee'],
        ['② 三角视差', '到几万光年', '地球公转造成的', '恒星位置偏移', '#34d399'],
        ['③ 造父变星', '到约 1 亿光年', '光变周期决定', '真实亮度', '#fbbf24'],
        ['④ Ia 型超新星', '到 100 亿光年外', '爆炸时的亮度', '几乎一致', '#fb923c'],
        ['⑤ 宇宙学红移', '到可观测宇宙边缘', '空间膨胀', '把光谱拉长', '#c084fc']
      ];
      steps.forEach(function (s, i) {
        var x = 15 + i * 175, y = 204 - i * 34;
        g.rect(x, y, 160, 118, s[4], { rx: 12 });
        g.text(x + 80, y + 28, s[0], 'dg-title', { fill: '#e8eef7', maxWidth: 144 });
        g.text(x + 80, y + 54, s[1], 'dg-label', { fill: s[4], weight: 700, maxWidth: 144 });
        g.text(x + 80, y + 80, s[2], 'dg-sub', { maxWidth: 144 });
        g.text(x + 80, y + 98, s[3], 'dg-sub', { maxWidth: 144 });
        if (i < steps.length - 1) g.arrow(x + 162, y + 52, x + 193, y + 36, { c: s[4] });
      });
      g.text(450, 350, '越往上越依赖上一级的校准:哈勃张力,就可能是某一级里藏着系统误差', 'dg-sub');
      return g.done();
    })()
  };

  /* 6. 三个视界 */
  DIAGRAMS['d-horizons'] = {
    title: '三个半径:能看到的、够得着的、正在失去的',
    caption: '以我们为圆心:哈勃半径(约 145 亿光年)处空间膨胀的速度等于光速;事件视界(约 167 亿光年)是今天发出的光未来最远能到达的地方;粒子视界(约 470 亿光年)是今天能看到的最远处。比事件视界更远的星系,看得见,却永远够不着。',
    svg: (function () {
      var g = D(900, 422), cx = 450, cy = 198, k = 160 / 46.9;
      g.raw('<circle cx="' + cx + '" cy="' + cy + '" r="' + (46.9 * k) + '" fill="rgba(129,140,248,.06)" stroke="#818cf8" stroke-width="1.6"/>');
      g.raw('<circle cx="' + cx + '" cy="' + cy + '" r="' + (16.7 * k) + '" fill="rgba(52,211,153,.12)" stroke="#34d399" stroke-width="1.6"/>');
      g.raw('<circle cx="' + cx + '" cy="' + cy + '" r="' + (14.5 * k) + '" fill="none" stroke="#fbbf24" stroke-width="1.6" stroke-dasharray="6,4"/>');
      g.raw('<circle cx="' + cx + '" cy="' + cy + '" r="4" fill="#fff"/>');
      g.text(cx, cy + 22, '我们', 'dg-label', { fill: '#fff', weight: 700 });
      [[330, 110], [560, 96], [590, 245], [320, 262], [330, 150], [540, 130], [520, 300]].forEach(function (p) {
        g.raw('<circle cx="' + p[0] + '" cy="' + p[1] + '" r="3" fill="#c7d2fe"/>');
      });
      g.text(cx, 30, '粒子视界 约 470 亿光年:今天能看到的全部范围', 'dg-title', { fill: '#c7d2fe', maxWidth: 520 });
      g.line2(cx + 58, cy - 40, 640, 84, '#34d399');
      g.text(646, 80, '事件视界 约 167 亿光年', 'dg-label', { anchor: 'start', fill: '#6ee7b7', weight: 700, maxWidth: 230 });
      g.text(646, 98, '今天发的光未来最远能到', 'dg-sub', { anchor: 'start', maxWidth: 230 });
      g.line2(cx + 42, cy + 30, 640, 322, '#fbbf24');
      g.text(646, 326, '哈勃半径 约 145 亿光年', 'dg-label', { anchor: 'start', fill: '#fde68a', weight: 700, maxWidth: 230 });
      g.text(646, 344, '此处空间膨胀的速度等于光速', 'dg-sub', { anchor: 'start', maxWidth: 230 });
      g.text(450, 384, '看得见,却够不着:事件视界之外的星系,永远收不到我们今天发出的任何消息', 'dg-sub', { fill: '#fda4af' });
      g.text(450, 404, '半径按简化模型的比例绘制(普朗克卫星参数,只含物质与暗能量)', 'dg-sub');
      return g.done();
    })()
  };

  /* 7. 地球生命史 */
  DIAGRAMS['d-life-timeline'] = {
    title: '地球生命史:46 亿年里,复杂生命只出现在最后一段',
    caption: '横条按真实比例切分四个宙。生命在 3 月下旬出现,此后大半年都是单细胞;真核细胞到 8 月才出现,寒武纪大爆发已是 11 月中旬,恐龙在 12 月 26 日灭绝,整个人属都在 12 月 31 日。',
    svg: (function () {
      var g = D(900, 338), x0 = 30, k = 850 / 4.54;
      function x(ago) { return x0 + (4.54 - ago) * k; }
      var eons = [['冥古宇', 4.54, 4.0, '#94a3b8'], ['太古宇', 4.0, 2.5, '#34d399'], ['元古宇', 2.5, 0.538, '#22d3ee'], ['显生宇', 0.538, 0, '#c084fc']];
      g.text(450, 28, '距今年代(亿年):横条按真实比例绘制', 'dg-title');
      eons.forEach(function (e, i) {
        var left = x(e[1]), w = x(e[2]) - left;
        g.rect(left, 90, w, 50, e[3], { rx: 4, fill: e[3], op: 0.82 });
        g.text(left + w / 2, 112, e[0], 'dg-title', { fill: DARK, weight: 700, maxWidth: w - 10 });
        g.text(left + w / 2, 130, i === 3 ? '5.4 亿年前至今' : (e[1] + '~' + e[2] + ' 亿年前'), 'dg-sub', { fill: DARK, maxWidth: w - 8 });
      });
      [['月球诞生', '45 亿年前', 4.50, 1], ['最早的生命证据', '34.8 亿年前', 3.48, 0], ['大氧化事件', '24 亿年前', 2.40, 1],
       ['真核细胞', '18 亿年前', 1.80, 0], ['多细胞生物', '12 亿年前', 1.20, 1], ['寒武纪大爆发', '5.4 亿年前', 0.538, 0],
       ['恐龙灭绝', '6600 万年前', 0.066, 1]].forEach(function (e) {
        var ex = x(e[2]), up = e[3];
        g.raw('<line x1="' + ex + '" y1="' + (up ? 72 : 140) + '" x2="' + ex + '" y2="' + (up ? 90 : 164) + '" stroke="#e8eef7" stroke-width="1.2"/>');
        g.raw('<circle cx="' + ex + '" cy="115" r="3.4" fill="#fff"/>');
        var lx = Math.min(848, Math.max(62, ex));
        g.text(lx, up ? 46 : 182, e[0], 'dg-label', { fill: '#e8eef7', weight: 700, maxWidth: 120 });
        g.text(lx, up ? 64 : 200, e[1], 'dg-sub', { maxWidth: 120 });
      });
      [46, 40, 30, 20, 10, 0].forEach(function (t) {
        g.line2(Math.min(880, x(t / 10)), 226, Math.min(880, x(t / 10)), 234, '#475569');
        g.text(Math.min(858, Math.max(62, x(t / 10))), 250, t + ' 亿年前', 'dg-sub');
      });
      g.line2(30, 230, 880, 230, '#475569');
      g.text(30, 290, '12 月 31 日(最后一天):人属出现(280 万年前)、智人(30 万年前)、农业(1.2 万年前)、文字(5200 年前)', 'dg-label', { anchor: 'start', fill: '#fde68a', maxWidth: 840 });
      g.text(30, 314, '从生命起源到真核细胞用了约 20 亿年;从寒武纪大爆发到人类只用了 5 亿多年', 'dg-sub', { anchor: 'start', maxWidth: 840 });
      return g.done();
    })()
  };

  /* 8. 宜居带 */
  DIAGRAMS['d-habitable-zone'] = {
    title: '三颗恒星的宜居带:红矮星的宜居带只有百分之几个日地距离',
    caption: '横轴是行星到恒星的距离(对数刻度)。绿色带是简化模型算出的宜居带(行星表面允许液态水存在)。红矮星又小又暗,宜居带被压缩到离恒星极近的地方,行星容易被潮汐锁定、被耀斑袭击。',
    svg: (function () {
      var g = D(900, 366);
      function x(au) { return 200 + (log10(au) + 2) * 190; }
      var stars = [
        ['太阳', 5772, 0.801, 1.608, [['金星', 0.723], ['地球', 1.0], ['火星', 1.524]], 84],
        ['比邻星', 3040, 0.034, 0.069, [['比邻星 b', 0.049]], 178],
        ['TRAPPIST-1', 2566, 0.019, 0.038, [['d', 0.022], ['e', 0.029], ['f', 0.0385]], 272]
      ];
      g.text(450, 30, '行星到恒星的距离(对数刻度,单位 AU)', 'dg-title');
      stars.forEach(function (s, i) {
        var y = s[5];
        g.text(20, y + 4, s[0], 'dg-title', { anchor: 'start', fill: '#e8eef7', maxWidth: 160 });
        g.text(20, y + 24, '表面温度约 ' + s[1] + ' K', 'dg-sub', { anchor: 'start', maxWidth: 160 });
        g.line2(200, y, 720, y, '#475569');
        g.rect(x(s[2]), y - 17, x(s[3]) - x(s[2]), 34, '#34d399', { rx: 8, fill: 'rgba(52,211,153,.3)' });
        g.text((x(s[2]) + x(s[3])) / 2, y + 32, '宜居带', 'dg-label', { fill: '#6ee7b7', weight: 700, maxWidth: 60 });
        s[4].forEach(function (p) {
          var px = x(p[1]);
          g.raw('<circle cx="' + px + '" cy="' + y + '" r="6.5" fill="#0b1020" stroke="#e8eef7" stroke-width="1.6"/>');
          g.text(px, y - 26, p[0], 'dg-label', { fill: '#e8eef7', weight: 700, maxWidth: 64 });
        });
        [0.01, 0.1, 1].forEach(function (au, k2) {
          g.line2(x(au), y - 5, x(au), y + 5, '#334155');
          if (i === 2) g.text(x(au), y + 50, ['0.01 AU', '0.1 AU', '1 AU'][k2], 'dg-sub');
        });
      });
      g.text(450, 350, '红矮星的宜居带只有日地距离的百分之几:行星几天就公转一圈,一面可能永远朝着恒星', 'dg-sub');
      return g.done();
    })()
  };

  /* 9. 到比邻星要多久 */
  DIAGRAMS['d-voyage-time'] = {
    title: '4.25 光年,不同速度要飞多久',
    caption: '横轴是时间(对数刻度,年)。逃逸速度最快的旅行者 1 号要 7.5 万年;人类造出的最快物体帕克探测器的速度也要 6,600 多年;设想中的激光光帆(0.2c,只能推克级无人探测器)约 21 年。',
    svg: (function () {
      var g = D(900, 398);
      var rows = [
        ['旅行者 1 号 17 km/s', 74800, '7.5 万年', '#fb7185'],
        ['帕克探测器 192 km/s', 6620, '6,620 年', '#f472b6'],
        ['核聚变设想 0.01c', 425, '425 年', '#fbbf24'],
        ['激光光帆设想 0.2c(克级无人)', 21, '21 年', '#34d399'],
        ['光速(任何物体都达不到)', 4.25, '4.25 年', '#e2e8f0']
      ];
      var x0 = 270, span = 560;
      function pos(t) { return x0 + (log10(t) - log10(4)) / (5 - log10(4)) * span; }
      [10, 100, 1000, 10000, 100000].forEach(function (t, i) {
        g.line2(pos(t), 58, pos(t), 66, '#334155');
        g.text(pos(t), 52, ['10 年', '100 年', '1,000 年', '1 万年', '10 万年'][i], 'dg-sub');
      });
      g.line2(x0, 62, x0 + span + 10, 62, '#475569');
      rows.forEach(function (r, i) {
        var y = 104 + i * 50, px = pos(r[1]);
        g.text(20, y + 4, r[0], 'dg-label', { anchor: 'start', fill: '#cbd5e1', weight: 700, maxWidth: 236 });
        g.rect(x0, y - 13, Math.max(3, px - x0), 26, r[3], { rx: 6, fill: 'rgba(13,20,40,.9)' });
        g.text(px + 8, y + 4, r[2], 'dg-title', { anchor: 'start', fill: r[3], maxWidth: 70 });
      });
      g.text(450, 378, '时间按对数刻度;只画匀速飞行,不含加速与减速。0.2c 的光帆只能推动克级探测器,不能载人', 'dg-sub');
      return g.done();
    })()
  };

  /* 10. 德雷克方程 */
  DIAGRAMS['d-drake-funnel'] = {
    title: '德雷克方程:七个因子相乘,答案相差十个数量级',
    caption: 'N = R* × fp × ne × fl × fi × fc × L。前三个因子有观测依据,后四个几乎全靠推测;同一组合理的取值,既能得出"银河系里有三千个文明",也能得出"几百万个星系才有一个"。',
    svg: (function () {
      var g = D(900, 346);
      var factors = [
        ['R*', '每年新恒星', '3', '1.5'], ['fp', '有行星比例', '1.0', '0.9'], ['ne', '宜居行星数', '0.4', '0.1'],
        ['fl', '出现生命', '1.0', '0.001'], ['fi', '演化出智慧', '0.5', '0.001'], ['fc', '发展出通信', '0.5', '0.01'], ['L', '持续年限', '1 万年', '100 年']
      ];
      g.text(450, 30, 'N = R* × fp × ne × fl × fi × fc × L', 'dg-title', { fill: '#e8eef7' });
      factors.forEach(function (f, i) {
        var x = 15 + i * 126;
        g.rect(x, 56, 112, 54, '#818cf8', { rx: 10 });
        g.text(x + 56, 78, f[0], 'dg-title', { fill: '#e8eef7' });
        g.text(x + 56, 98, f[1], 'dg-sub', { maxWidth: 100 });
        g.chip(x + 8, 124, '乐观 ' + f[2], '#34d399');
        g.chip(x + 8, 152, '悲观 ' + f[3], '#fb7185');
        if (i < factors.length - 1) g.text(x + 118, 88, '×', 'dg-title', { fill: '#94a3b8' });
      });
      g.rect(20, 196, 420, 92, '#34d399', { rx: 12 });
      g.text(230, 222, '乐观:N ≈ 3000', 'dg-title', { fill: '#6ee7b7' });
      g.text(230, 246, '平均每隔约 1,400 光年才有一个文明', 'dg-sub', { maxWidth: 390 });
      g.text(230, 266, '信号一来一回要将近三千年', 'dg-sub', { maxWidth: 390 });
      g.rect(460, 196, 420, 92, '#fb7185', { rx: 12 });
      g.text(670, 222, '悲观:N ≈ 0.0000001', 'dg-title', { fill: '#fda4af' });
      g.text(670, 246, '平均七百多万个星系才有一个文明', 'dg-sub', { maxWidth: 390 });
      g.text(670, 266, '我们很可能是可观测宇宙里唯一的', 'dg-sub', { maxWidth: 390 });
      g.text(450, 324, '公式的价值是把大问题拆成七个可以分别研究的小问题,而不是给出一个数字', 'dg-sub');
      return g.done();
    })()
  };
})();
