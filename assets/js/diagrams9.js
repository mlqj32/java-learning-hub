/* ═══════════════════════════════════════════════════
   SVG 图解 · 反诈篇
   九步诱导链 / 钓鱼站点的架构 / 熟人钓鱼的传播链
   ═══════════════════════════════════════════════════ */
(function () {
  'use strict';
  window.DIAGRAMS = window.DIAGRAMS || {};
  var D = window.DG.D;
  var DARK = '#0b1020';
  var CYAN = '#22d3ee', GREEN = '#34d399', AMBER = '#fbbf24', RED = '#fb7185', GRAY = '#94a3b8', PURPLE = '#c084fc';

  /* 1. 九步诱导链:每一步到手的要素 */
  DIAGRAMS['d-phish-chain'] = {
    title: '九步诱导链:每一步只是“再确认一下”,连起来是一次支付授权',
    caption: '左侧是页面上的话术与每一步到手的东西;右侧把这些东西按用途排好。单看每一步都合理,集齐之后足以完成绑卡、转账或无卡支付。余额不是支付要素,它是骗子的风控。',
    svg: (function () {
      var g = D(900, 356);
      var steps = [
        ['01', '伪装首页', '官方外观 + “在线办理”', '什么都不要,先让你放松', GRAY],
        ['02', '身份信息', '“可申报 37 项补贴”', '姓名 · 身份证号', CYAN],
        ['03', '绑定银行卡', '“符合申请,预计可领”', '卡号 · 预留手机号', CYAN],
        ['04', '安全码', '“核实卡片”', '有效期 · CVV', AMBER],
        ['05', '密码', '“中国银联安全键盘”', '取款密码', RED],
        ['06', '余额', '“核实本人操作”', '可用余额(风控)', GRAY],
        ['07', '短信验证码', '“一分钟内完成”', '短信验证码', RED],
        ['08', '假成功', '“余额请勿变动,24 小时到账”', '时间', AMBER],
        ['09', '修改页 ×6', '“填错了,再填一次”', '重填的机会', PURPLE]
      ];
      g.text(16, 26, '页面上的话术 → 骗子到手的东西', 'dg-label', { anchor: 'start', fill: '#cbd5e1', weight: 700 });
      var y0 = 38, rh = 31;
      steps.forEach(function (s, i) {
        var y = y0 + i * rh;
        g.rect(14, y, 572, 27, i === 0 || i === 5 ? '#334155' : s[4], { rx: 7, op: 0.92 });
        g.raw('<circle cx="34" cy="' + (y + 13.5) + '" r="10" fill="' + (i === 0 || i === 5 ? GRAY : s[4]) + '"/>');
        g.text(34, y + 17, s[0], 'dg-label', { fill: DARK, weight: 700 });
        g.text(50, y + 17.5, s[1], 'dg-label', { anchor: 'start', fill: '#e8eef7', weight: 700, maxWidth: 80 });
        g.text(140, y + 17.5, s[2], 'dg-sub', { anchor: 'start', fill: '#cbd5e1', maxWidth: 250 });
        g.chip(404, y + 2, s[3], i === 0 || i === 5 ? GRAY : s[4]);
      });
      g.text(300, 338, '单看每一步,都只是“再确认一下”;连起来,才是一次完整的支付授权', 'dg-sub', { fill: '#e2e8f0' });

      g.text(745, 26, '一笔支付(或一次盗刷)需要什么', 'dg-label', { fill: '#e2e8f0', weight: 700 });
      var slots = [
        ['身份:姓名 + 身份证号', '← 第 02 步到手,用来确认卡是你的', CYAN],
        ['卡号 + 预留手机号', '← 第 03 步到手', CYAN],
        ['有效期 + CVV(无卡支付三要素)', '← 第 04 步到手,境外不少商户可直接扣款', AMBER],
        ['取款密码', '← 第 05 步到手', RED],
        ['短信验证码:最后一道门', '← 第 07 步到手,用来授权真实的交易', RED],
        ['可用余额', '← 第 06 步:不是支付要素,是骗子的风控', GRAY]
      ];
      slots.forEach(function (s, i) {
        var y = 64 + i * 46;
        g.rect(604, y, 282, 38, s[2], { rx: 9 });
        g.text(618, y + 15, s[0], 'dg-label', { anchor: 'start', fill: '#e8eef7', weight: 700, maxWidth: 256 });
        g.text(618, y + 31, s[1], 'dg-sub', { anchor: 'start', fill: s[2], maxWidth: 256 });
      });
      return g.done();
    })()
  };

  /* 2. 钓鱼站点的架构:手机、前端、后台 */
  DIAGRAMS['d-kit-arch'] = {
    title: '一个钓鱼站点的骨架:手机上的前端,和一秒问一次后台的“终端”',
    caption: '左边是受害者看到的,中间是下载下来的 32 个文件里的逻辑,右边是从代码里读出的后台接口。页面每隔一秒向后台取指令,所以弹窗和跳转可以由人实时操控。分析者只读字符串,不执行样本;域名与密钥在公开时必须脱敏。',
    svg: (function () {
      var g = D(900, 402);
      function column(x, w, c, title, lines, at) {
        g.rect(x, 34, w, 304, c, { rx: 14 });
        g.text(x + w / 2, 58, title, 'dg-title', { fill: c, weight: 700 });
        lines.forEach(function (t, i) { g.text(x + 16, at + i * 34, t[0], 'dg-label', { anchor: 'start', fill: '#e8eef7', weight: 700, maxWidth: w - 30 }); g.text(x + 16, at + i * 34 + 15, t[1], 'dg-sub', { anchor: 'start', maxWidth: w - 30 }); });
      }
      column(14, 212, CYAN, '受害者的手机', [
        ['只放行手机', '电脑访问:请使用手机浏览'],
        ['你输入的每个字符', 'onInput 触发即上传'],
        ['屏幕上的话术', '进度、排队、“审核通过”'],
        ['设备指纹 visitorId', '画布、字体、时区等'],
        ['localStorage', '刷新后从断点续填'],
        ['短信验证码', '银行发的,页面只是在等它']
      ], 84);
      column(272, 356, AMBER, '钓鱼前端(Vue 单页应用,32 个文件)', [
        ['路由表 15 条', '首页 → 认证 → 绑卡 → 验证码 → 假成功,外加 6 个修改页'],
        ['formData 29 个字段', '身份、卡、密码、验证码、余额、后台控制开关'],
        ['setInterval(C, 1e3)', '每 1000 毫秒把状态发给后台,并取回指令'],
        ['AES-CBC,密钥写死', '初始向量就是密钥本身:只防检测,不防人'],
        ['FingerprintJS 4.6.2', '给设备打标签,便于记住和拉黑'],
        ['按概率跳转', 't_jump:把一部分访客导向别的域名']
      ], 82);
      column(674, 212, RED, '诈骗后台与操作者', [
        ['接口主机(已脱敏)', 'api.matayr[.]cyou/api.php/'],
        ['index/config', '话术、金额、开关都由后台配置'],
        ['member/ipinfo', '返回跳转、弹窗、禁访等指令'],
        ['member/sendAdminTips', '鱼上钩了:通知人来接管'],
        ['人在回路', '你看到的“及时反应”,可能是手按的'],
        ['member/bank、member/add', '把收到的卡与身份信息入库']
      ], 84);
      g.arrow(228, 118, 268, 118, { c: CYAN, t: '输入', tc: CYAN });
      g.arrow(670, 192, 632, 192, { c: RED, t: '指令', tc: RED });
      g.arrow(632, 262, 670, 262, { c: AMBER, t: '上报', tc: AMBER });
      g.rect(14, 352, 872, 38, '#475569', { rx: 10 });
      g.text(450, 375, '整条链不需要任何“漏洞”:信任是从你这里借来的,数据是按剧本一步步要来的。', 'dg-sub', { fill: '#e2e8f0' });
      return g.done();
    })()
  };

  /* 3. 熟人钓鱼的传播链 */
  DIAGRAMS['d-account-takeover'] = {
    title: '同事的账号被盗之后:一条会自己长大的链,和唯一的断点',
    caption: '账号被盗后,骗子以本人身份给联系人发消息,甚至在一封真实的旧邮件线程里回复。点开并交出密码,你的账号成为下一个节点;换渠道核实,链就断在这里。',
    svg: (function () {
      var g = D(900, 334);
      var w = 150, gap = 28, y = 44, h = 94;
      var boxes = [
        ['① 先有一个人中招', '在别的钓鱼页输了密码', CYAN],
        ['② 账号被骗子登录', '联系人、历史邮件、称呼', CYAN],
        ['③ 以他的身份发消息', '在旧邮件线程里“回复”', AMBER],
        ['④ “熟人”的消息来了', '显示名、地址都对', AMBER],
        ['⑤ 你怎么做?', '整条链唯一的分叉点', '#e8eef7']
      ];
      boxes.forEach(function (b, i) {
        var x = 16 + i * (w + gap);
        g.rect(x, y, w, h, b[2], { rx: 12 });
        g.text(x + w / 2, y + 38, b[0], 'dg-title', { fill: '#e8eef7', weight: 700, maxWidth: w - 16 });
        g.text(x + w / 2, y + 62, b[1], 'dg-sub', { maxWidth: w - 16 });
        if (i < boxes.length - 1) g.arrow(x + w + 3, y + h / 2, x + w + gap - 4, y + h / 2, { c: b[2] });
      });
      var y2 = 186, h2 = 84;
      g.rect(372, y2, w, h2, RED, { rx: 12 });
      g.text(372 + w / 2, y2 + 32, '点开链接、交出密码', 'dg-title', { fill: RED, weight: 700, maxWidth: w - 16 });
      g.text(372 + w / 2, y2 + 54, '你的账号被盗,', 'dg-sub', { maxWidth: w - 16 });
      g.text(372 + w / 2, y2 + 69, '再发给你的联系人', 'dg-sub', { maxWidth: w - 16 });
      g.rect(728, y2, w, h2, GREEN, { rx: 12 });
      g.text(728 + w / 2, y2 + 32, '换渠道核实', 'dg-title', { fill: GREEN, weight: 700, maxWidth: w - 16 });
      g.text(728 + w / 2, y2 + 54, '用通讯录里的号码回拨;', 'dg-sub', { maxWidth: w - 16 });
      g.text(728 + w / 2, y2 + 69, '链在这里断掉', 'dg-sub', { maxWidth: w - 16 });
      g.arrow(740, y + h + 2, 526, y2 + h2 - 14, { c: RED, sw: 1.6 });
      g.text(650, 172, '点开并交出密码', 'dg-label', { fill: RED, weight: 700 });
      g.arrow(803, y + h + 2, 803, y2 - 3, { c: GREEN, sw: 1.6 });
      g.text(803, 166, '换渠道核实', 'dg-label', { fill: GREEN, weight: 700 });
      g.arrow(420, y2 - 2, 420, y + h + 3, { c: RED, dash: true });
      g.text(432, 164, '换成你的身份,再来一轮', 'dg-label', { anchor: 'start', fill: RED });
      g.text(450, 298, 'R = 联系人数 × 点开率 × 交出密码率 × (1 − 核实率)', 'dg-label', { fill: '#e8eef7', weight: 700 });
      g.text(450, 316, '前三项你控制不了;最后一项,只在你手里。', 'dg-sub', { fill: GREEN });
      return g.done();
    })()
  };
})();
