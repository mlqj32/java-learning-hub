/* ═══════════════════════════════════════════════════
   交互演示 · 反诈篇
   九步诱导链 / URL 解剖台 / 熟人钓鱼传播模拟 / 杀猪盘账本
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
  function thousand(n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  function money(n) { return n >= 1e8 ? fix(n / 1e8, 2) + ' 亿' : n >= 1e5 ? fix(n / 1e4, 1) + ' 万' : thousand(n); }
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

  /* ═══════════ 1. 九步诱导链 ═══════════ */
  D['phish-drill'] = {
    title: '反诈演练:九步诱导链,每一步只要"再确认一下"',
    subtitle: '左边是手机屏幕上的话术,右边切换看诱饵、危险、对策和代码里的证据',
    icon: 'lock',
    mount: function (body) {
      var setTimeout = window.HUB_DEMO_SYSTEM.scheduler(body), clearTimeout = window.clearTimeout;
      function today() { var d = new Date(); return d.getFullYear() + '年' + ('0' + (d.getMonth() + 1)).slice(-2) + '月' + ('0' + d.getDate()).slice(-2) + '日'; }
      var field = function (text, filled) { return '<div class="ph-field' + (filled ? ' filled' : '') + '">' + text + '</div>'; };
      var STEPS = [
        { n: '01', name: '伪装首页', loot: '什么都不要,先让你放松',
          screen: '<div class="ph-band">人力资源和社会保障部<small>政务服务平台 · 通知公告</small></div><div class="ph-body"><p style="color:#6b7280;line-height:1.6">（这里原本是一张官网首页的截图,国徽、导航、新闻一应俱全）</p><span class="ph-btn">在线办理</span></div>',
          bait: '页面用官方名称、国徽和新闻截图建立信任,再把"在线办理"放在最显眼的位置。',
          danger: '页面看起来像官网,不能证明网址或办理入口是真的。截图里的新闻、标识、备案号都可以被复制。',
          action: '从自己找到的官方入口进去,不沿着陌生链接继续操作。',
          evidence: '首页背景是一张官网截图 <code>home.jpg</code>;弹窗的标题和公告由后台接口 <code>index/config</code> 下发,公告直接按 HTML 渲染。电脑访问只会看到"请使用手机浏览"。' },
        { n: '02', name: '身份信息', loot: ['姓名', '身份证号'],
          screen: '<div class="ph-body"><div class="ph-notice">' + today() + ' 通知</div><div style="color:#b91c1c;font-weight:800;margin:6px 0 2px">可申报 <b style="font-size:22px">37</b> 项补贴</div><div style="color:#6b7280;font-size:11px">今日申报成功率 100%</div>' + field('请输入真实姓名', true) + field('请输入身份证号', true) + '<span class="ph-btn">下一步</span></div>',
          bait: '"当前即可申报""今日申报成功率 100%"制造机会感,先要姓名和身份证号。',
          danger: '姓名与身份证号是敏感个人信息。骗子拿到它们,才能确认后面填的卡是不是你本人的卡。',
          action: '先核实主体与用途,不因为"能领补贴"就提交身份信息。',
          evidence: '两个输入框都绑定 <code>onInput</code>:每输入一个字符,整个表单就上传一次,不点"下一步"也已经发出去。身份证号还做了 GB 11643 校验位检查——保证骗到的是真号。' },
        { n: '03', name: '绑定银行卡', loot: ['银行卡号', '预留手机号'],
          screen: '<div class="ph-body"><div class="ph-notice">经查询本次实名信息符合补贴申请</div><div style="color:#374151;margin:6px 0">预计本次可申请补贴金额:<b style="color:#b91c1c">3,800 元</b></div><div style="color:#9ca3af;font-size:10px;line-height:1.5">信息加密处理,仅用于申领银行验证,请验证您本人的申领卡,认证通过之后身份信息不可更改!</div>' + field('请输入申领银行卡号', true) + field('请输入实名手机号', true) + '<span class="ph-btn">申请补贴</span></div>',
          bait: '页面声称"实名信息符合补贴申请",以发放补贴为由要银行卡和预留手机号。',
          danger: '"信息加密""中国银联"这些字样是页面自己说的,不能替代身份核验。卡号加手机号,已经足够让你成为下一通"客服电话"的目标。',
          action: '通过独立找到的官方渠道确认补贴和收款要求,不向陌生页面提交。',
          evidence: '页面写"经查询",其实没有任何查询;"预计可领金额"来自后台配置项 <code>fill_subsidy</code>。提交时调用 <code>member/add</code>,并给后台发一条"有新客户"的通知。' },
        { n: '04', name: '安全码', loot: ['有效期', 'CVV'],
          screen: '<div class="ph-body"><div class="ph-notice">核实本人信息</div><div style="color:#6b7280;font-size:11px;margin:4px 0">本次申请是否为信用卡?<b style="color:#2563eb">是</b> / 否</div>' + field('卡片有效期  09/28', true) + field('CVV  ···', true) + '<span class="ph-btn">观察下一步</span></div>',
          bait: '借"卡片核实"继续要有效期和卡片安全码,信息收集一步步加深。',
          danger: '卡号、有效期、CVV 合称"无卡支付三要素":在不少境外在线商户,有这三项就能直接扣款。领补贴从来不需要它们。',
          action: '看到索取安全码,立即停止操作,通过银行官方渠道核实。',
          evidence: '卡号输满 16 位才弹出"是否为信用卡",回答"是"才出现这两栏——样本在按卡的类型决定收什么。' },
        { n: '05', name: '密码', loot: ['取款密码'],
          screen: '<div class="ph-body"><div class="ph-notice">请验证密码</div><div style="letter-spacing:8px;font-size:20px;text-align:center;margin:10px 0;color:#111827;font-weight:800">● ● ● ● ● ●</div><div style="text-align:center;color:#9ca3af;font-size:10px">中国银联安全键盘</div><div class="ph-keys">' + ['1', '2', '3', '4', '5', '6', '7', '8', '9', '删除', '0', '完成'].map(function (k) { return '<span>' + k + '</span>'; }).join('') + '</div></div>',
          bait: '页面画了一个"中国银联安全键盘",让你把它当成银行的安全组件。',
          danger: '网页可以自己画任何键盘。补贴申领不应要求把银行卡取款密码交给一个陌生网页。',
          action: '任何网页自带的"安全键盘",都不值得信任。',
          evidence: '组件名叫 <code>VirtualKeyboard</code>:一个 <code>readonly</code> 的输入框加一排按钮,唯一的用途是记录你点了哪几个数字,顺便绕开系统键盘的密码自动填充。' },
        { n: '06', name: '余额', loot: ['可用余额'],
          screen: '<div class="ph-body"><div class="ph-notice">验证银行卡余额</div><div style="color:#374151;font-size:12px;margin:6px 0">卡号:**** **** **** 6688<br>人民币可用余额:<b>******</b></div><div style="color:#b91c1c;font-size:11px;font-weight:700">核实账户余额,验证身份</div>' + field('请验证账户余额', true) + '<span class="ph-btn">确认提交</span></div>',
          bait: '以"核实本人操作""验证身份"为由询问可用余额。',
          danger: '余额不是身份证明。它在帮骗子做风控:余额低的"客户"不值得花时间;要求补足流水、先转账的,更要立刻警惕。',
          action: '不要向任何页面透露余额,更不要按指示充值或"刷流水"。',
          evidence: '余额存入字段 <code>quota</code>。后台开启 <code>money_pass</code> 后,余额低于 <code>money_min</code> 就每 10 秒弹一次窗:"由于工资流水系统要求,请确保卡片内余额可用额度大于 2000 元"。' },
        { n: '07', name: '短信验证码', loot: ['短信验证码'],
          screen: '<div class="ph-body"><div class="ph-notice">请输入验证码</div><div style="color:#6b7280;font-size:11px;margin:4px 0">验证码已发送至 138 **** 8888</div><div class="ph-code">' + ['8', '2', '4', '', '', ''].map(function (c) { return '<i>' + c + '</i>'; }).join('') + '</div><div style="color:#9ca3af;font-size:10px;text-align:center">请在一分钟内完成输入并提交</div><span class="ph-btn" style="background:#94a3b8">倒计时 58</span></div>',
          bait: '页面说"您将收到一条六位数字的银联短信验证码",并用一分钟时限催促。',
          danger: '真实的银行验证码用来授权绑卡、转账、改预留手机号。页面所称的"认证",和你短信里写的真实用途,很可能不是一回事。',
          action: '读银行短信先看"用途"那一栏;验证码不给任何网页、任何人。',
          evidence: '页面不发短信:点"获取验证码"只是启动 120 秒倒计时并通知后台。六格验证码每输入一位就上传一次;"收不到验证码?运营商网络原因"是一段固定文案。' },
        { n: '08', name: '假成功', loot: '什么都不要了,只要时间',
          screen: '<div class="ph-body"><div class="ph-notice">企业补贴申领系统</div><div style="color:#374151;font-size:12px;margin:6px 0">当前办理人数过多<br><span style="color:#b91c1c">前方等待 9 位,目前您第 7 位</span></div><div class="ph-progress"><i style="width:98%"></i></div><div style="color:#374151;font-size:11px;line-height:1.6;margin-top:8px">✓ 验证成功,您提交的信息审核已受理,<b>余额流水请勿变动</b>,系统将在 24 小时内将补贴下发至您的账户内。</div></div>',
          bait: '"前方等待""信息提交中""请勿关闭页面"延长停留,随后显示审核受理、补贴即将到账。',
          danger: '排队人数、检测项的"通过"、成功提示,都可以由前端凭空画出来。"余额请勿变动"翻译过来是:给骗子留出转账的时间。',
          action: '如果已经在真实页面填过卡号、密码或验证码,立即联系银行官方客服采取保护措施。',
          evidence: '"前方等待 9 位"是写死的常量;进度条 15 秒走到 98% 就停住;"验证成功"由前端直接渲染,没有任何真实审核。' },
        { n: '09', name: '记住这条链', loot: ['身份', '卡号', '有效期', 'CVV', '密码', '验证码'],
          screen: '<div class="ph-body"><div class="ph-notice">演练结束</div><div style="color:#374151;font-size:12px;line-height:1.9;margin-top:6px">官方外观 → 补贴承诺 → 身份信息 → 卡片要素 → 密码/验证码 → 假审核<br><br>每一步看似只是"再验证一下",连起来却是完整的账户与交易验证要素。</div></div>',
          bait: '每一步单独看都只是一次"再确认一下",连起来才是完整的支付授权。',
          danger: '样本里还有 6 个"修改"页面:手机号、CVV、银行卡、身份证号、姓名、密码。填错了,可以让你回到对应页面重填。',
          action: '关掉可疑页面,独立核实官方渠道;发现资金风险及时联系银行,必要时报警。',
          evidence: '把九步连起来看:身份 + 卡号 + 有效期 + CVV + 密码 + 验证码,正好是一笔支付需要的全部要素。路由表里那 6 个 <code>update_*</code> 页面,就是为"重填"准备的。' }
      ];
      var idx = 0, timer = 0, autoBtn = null, view = 'bait', inited = false;
      var log = logArea(), phone = el('div', 'ph-phone'), steps = el('div', 'ph-steps'), loot = el('div', 'ph-loot'), card = el('div', '');
      phone.appendChild(el('div', 'ph-phone-top', '<span>本地演练</span><span>● 不可填写的占位</span>'));
      var screen = el('div', 'ph-screen'); phone.appendChild(screen);
      var side = el('div', 'ph-side');
      var tabs = U.tabs(['诱饵话术', '为什么危险', '应该怎么做', '代码里的证据'], '诱饵话术', function (name) {
        view = ['bait', 'danger', 'action', 'evidence'][['诱饵话术', '为什么危险', '应该怎么做', '代码里的证据'].indexOf(name)]; render();
      });
      function stopAuto() { if (timer) { clearTimeout(timer); timer = 0; } if (autoBtn) autoBtn.textContent = '▶ 自动走一遍'; }
      function render() {
        var s = STEPS[idx];
        screen.innerHTML = s.screen;
        card.className = 'ph-card ' + view;
        card.innerHTML = '<h4>' + ['第 ' + s.n + ' 步 · 页面在说什么', '为什么需要警惕', '应该怎么做', '样本里的证据'][['bait', 'danger', 'action', 'evidence'].indexOf(view)] + '</h4><p style="margin:0">' + s[view] + '</p>';
        loot.innerHTML = (typeof s.loot === 'string' ? [s.loot] : s.loot).map(function (x) { return '<span class="dm-chip ' + (typeof s.loot === 'string' && idx !== 8 ? 'c-amber' : 'c-red') + '">' + x + '</span>'; }).join('');
        Array.from(steps.children).forEach(function (b, i) { b.className = i < idx ? 'done' : i === idx ? 'on' : ''; });
      }
      function go(next) {
        next = Math.max(0, Math.min(STEPS.length - 1, next));
        if (inited && next === idx) return;   // already at the first/last step: a repeated click is a no-op
        idx = next; inited = true; render();
        var s = STEPS[idx], got = typeof s.loot === 'string' ? s.loot : s.loot.join('、');
        dlog(log, '第 ' + s.n + ' 步 <b>' + s.name + '</b>:' + (typeof s.loot === 'string' || idx === 8 ? got : '骗子新到手 ' + got), typeof s.loot === 'string' || idx === 8 ? 'l-hl' : 'l-err');
      }
      STEPS.forEach(function (s, i) { var b = btn(s.n, function () { stopAuto(); go(i); }); steps.appendChild(b); });
      var bar = el('div', 'dm-toolbar');
      bar.appendChild(btn('← 上一步', function () { stopAuto(); go(idx - 1); }, true));
      bar.appendChild(btn('下一步 →', function () { stopAuto(); go(idx + 1); }));
      autoBtn = btn('▶ 自动走一遍', function () {
        if (timer) { stopAuto(); return; }
        autoBtn.textContent = '⏸ 暂停';
        (function step() { if (idx >= STEPS.length - 1) { stopAuto(); return; } go(idx + 1); timer = setTimeout(step, 2600); })();
      });
      bar.appendChild(autoBtn);
      bar.appendChild(btn('回到首页', function () { stopAuto(); go(0); }, true));
      var drill = el('div', 'ph-drill');
      var lootPanel = panel('到这一步,骗子已经拿到'); lootPanel.appendChild(loot);
      side.appendChild(tabs); side.appendChild(card); side.appendChild(lootPanel);
      drill.appendChild(phone); drill.appendChild(side);
      body.appendChild(bar); body.appendChild(steps); body.appendChild(drill); body.appendChild(log);
      go(0);
      dlog(log, '这九步取自配套的本地反诈演练和它背后的真实样本;手机里所有输入框都是不可填写的占位。', 'l-info');
    }
  };

  /* ═══════════ 2. URL 解剖台 ═══════════ */
  D['url-anatomy'] = {
    title: 'URL 解剖台:眼睛看到的,和解析器看到的',
    subtitle: '把网址拆成几段,只有被标红的那一段代表"谁在开门"',
    icon: 'search',
    mount: function (body) {
      var OFFICIAL = ['icbc.com.cn', 'www.gov.cn', 'mohrss.gov.cn', 'apple.com', 'unionpay.com'];
      var MULTI = ['com.cn', 'gov.cn', 'net.cn', 'org.cn', 'edu.cn', 'co.uk', 'gov.uk', 'com.hk', 'com.tw', 'co.jp', 'com.au'];
      var CHEAP = ['top', 'xyz', 'cyou', 'icu', 'click', 'link', 'work', 'help', 'live', 'today', 'club', 'vip', 'shop', 'online', 'site', 'buzz', 'cam', 'cfd', 'sbs', 'rest', 'fun'];
      var PUNY = { 'xn--80ak6aa92e.com': 'аррӏе.com(五个字母全是西里尔字母)', 'xn--pple-43d.com': 'аpple.com(首字母是西里尔字母)' };
      var PRESETS = [
        ['官网', 'https://www.icbc.com.cn/page/72101810001.html'], ['品牌名当子域名', 'https://icbc.com.cn.evil.xyz/login'], ['@ 前面是幌子', 'https://icbc.com.cn@evil.xyz/'],
        ['同形字域名', 'https://xn--80ak6aa92e.com/'], ['IP 地址', 'http://192.168.1.20/pay'], ['冒充人社部', 'http://mohrss-gov.cn.top/subsidy/'], ['带端口的官网', 'https://www.gov.cn:443/zhengce/']
      ];
      var log = logArea(), input = el('input', 'ph-input'), segs = el('div', 'ph-url'), facts = el('div'), flags = el('div');
      input.type = 'text'; input.spellcheck = false; input.setAttribute('aria-label', '要解析的网址');
      input.value = PRESETS[1][1];
      function registered(host) {
        if (/^[\d.]+$/.test(host)) return '';
        var parts = host.split('.');
        if (parts.length >= 3 && MULTI.indexOf(parts.slice(-2).join('.')) >= 0) return parts.slice(-3).join('.');
        return parts.slice(-2).join('.');
      }
      function seg(text, label, cls) { return text ? '<span class="ph-seg' + (cls ? ' ' + cls : '') + '">' + text + '<small>' + label + '</small></span>' : ''; }
      function analyze() {
        var u, host, decoy = '', domain, sub = '', tld = '';
        try { u = new URL(input.value.trim()); } catch (e) {
          segs.innerHTML = '<span class="ph-seg decoy">这不是一个完整的网址<small>需要以 http:// 或 https:// 开头</small></span>'; facts.innerHTML = ''; flags.innerHTML = '';
          dlog(log, '无法解析:' + input.value.slice(0, 60), 'l-err'); return;
        }
        host = u.hostname.toLowerCase();
        if (u.username) decoy = u.username + (u.password ? ':***' : '') + '@';
        domain = registered(host);
        if (domain && host !== domain) sub = host.slice(0, host.length - domain.length - 1) + '.';
        tld = domain ? domain.split('.').pop() : '';
        var listed = OFFICIAL.indexOf(domain) >= 0;
        segs.innerHTML = seg(u.protocol + '//', '协议', '') + seg(decoy, '@ 之前:用户信息,幌子', 'decoy') + seg(sub, '子域名:随便写', 'decoy') +
          (domain ? seg(domain, listed ? '注册域名:在白名单内' : '注册域名:谁在开门', listed ? 'ok' : 'key') : seg(host, '主机:IP 地址', 'key')) +
          seg((u.port ? ':' + u.port : '') + u.pathname + u.search + u.hash, '端口、路径、参数、锚点:随便写', '');
        facts.innerHTML = '<div style="display:flex;flex-wrap:wrap;gap:8px 18px;font-size:12.5px;color:#cbd5e1"><span>真实主机 <b style="font-family:var(--font-mono);color:#fff">' + host + '</b></span><span>注册域名 <b style="font-family:var(--font-mono);color:' + (listed ? GREEN : RED) + '">' + (domain || '(无,是 IP)') + '</b></span><span>' + (listed ? '✓ 在演示白名单内' : '⚠ 不在演示白名单内') + '</span></div>';
        var list = [];
        if (u.protocol !== 'https:') list.push(['未加密的 ' + u.protocol.replace(':', ''), 'warn']);
        if (decoy) list.push(['@ 前面的 ' + u.username + ' 只是用户信息;解析器认的真实主机是 ' + host, 'danger']);
        if (/^[\d.]+$/.test(host)) list.push(['主机是 IP 地址,看不出归属,也几乎不可能是正规机构', 'danger']);
        if (/xn--/i.test(host)) list.push(['含 Punycode(xn--):域名里有非 ASCII 字符' + (PUNY[host] ? '——' + PUNY[host] : ''), 'danger']);
        if (sub) list.push(['子域名里写着「' + sub.slice(0, -1) + '」,但它是任何人都能在自己域名下随便起的', 'warn']);
        if (CHEAP.indexOf(tld) >= 0) list.push(['顶级域 .' + tld + ' 注册费只要几块钱,正规机构几乎不用', 'warn']);
        if (!list.length) list.push(['没有发现结构上的疑点。注意:这只说明"地址长得正常",不代表页面、证书或访问链路已经安全。', 'ok']);
        flags.innerHTML = list.map(function (f) {
          var color = f[1] === 'danger' ? RED : f[1] === 'warn' ? AMBER : GREEN, mark = f[1] === 'ok' ? '✓' : '⚠';
          return '<div style="display:flex;gap:9px;font-size:13px;line-height:1.7;color:#cbd5e1"><b style="color:' + color + ';flex:none">' + mark + '</b><span>' + f[0] + '</span></div>';
        }).join('');
        dlog(log, host + ' → 注册域名 <b>' + (domain || '(IP)') + '</b>:' + (listed ? '在白名单内' : '不在白名单内') + ';' + list.length + ' 条提示', listed ? 'l-ok' : 'l-hl');
      }
      input.addEventListener('input', analyze);
      var bar = el('div', 'dm-toolbar');
      PRESETS.forEach(function (p) { bar.appendChild(btn(p[0], function () { input.value = p[1]; analyze(); }, true)); });
      var box = panel(); box.appendChild(input);
      var segPanel = panel('分段:黄色可以随便写,红色才是关键'); segPanel.appendChild(segs);
      var flagPanel = panel('解析器的提示'); flagPanel.appendChild(facts); flagPanel.appendChild(el('div', '', '<div style="height:10px"></div>')); flagPanel.appendChild(flags);
      body.appendChild(bar); body.appendChild(box); body.appendChild(segPanel); body.appendChild(flagPanel); body.appendChild(log);
      analyze();
      dlog(log, '解析只在本地进行,不会访问这个网址;白名单仅用于演示,真实核对请以你自己找到的官方域名为准。', 'l-info');
    }
  };

  /* ═══════════ 3. 熟人钓鱼传播模拟 ═══════════ */
  D['phish-spread'] = {
    title: '熟人钓鱼传播模拟:每个被盗账号能带来几个新的?',
    subtitle: 'R = 联系人数 × 点开率 × 交出密码率 × (1 − 换渠道核实率);R 大于 1,链会自己长大',
    icon: 'users',
    mount: function (body) {
      var sC = slider('每个账号的联系人', CYAN, 5, 200, 1, 40, function (v) { return v + ' 人'; });
      var sK = slider('收到链接后点开的比例', AMBER, 0, 100, 1, 30, function (v) { return v + '%'; });
      var sS = slider('点开后交出密码的比例', PURPLE, 0, 100, 1, 20, function (v) { return v + '%'; });
      var sV = slider('换渠道核实的比例', GREEN, 0, 100, 1, 0, function (v) { return v + '%'; });
      var all = [sC, sK, sS, sV], log = logArea(), formula = el('div', ''), bars = el('div', 'dm-bars'), dots = el('div', 'ph-dots');
      var counter = U.counters([{ key: 'r', label: 'R · 每个被盗账号带来的下一波', cls: 'danger' }, { key: 'total', label: '6 波之后的被盗账号' }, { key: 'trend', label: '趋势' }]);
      function render(quiet) {
        var c = sC.get(), k = sK.get() / 100, s = sS.get() / 100, v = sV.get() / 100, r = c * k * s * (1 - v);
        all.forEach(function (x) { x.paint(); });
        var newly = 1, total = 1, waves = [], counts = [];
        for (var w = 1; w <= 6; w++) { newly = newly * r; total += newly; waves.push(newly); }
        counter.set('r', fix(r, 2));
        counter.set('total', total >= 1e6 ? '≥ 100 万' : thousand(total));
        counter.set('trend', r > 1 ? '扩散' : r === 1 ? '不增不减' : '熄灭');
        counter.querySelector('.dm-counter.danger').classList.toggle('ok', r < 1);
        formula.innerHTML = '<div style="font-family:var(--font-mono);font-size:13px;color:#e2e8f0;text-align:center;padding:12px;border-radius:10px;background:rgba(4,8,16,.6);border:1px solid rgba(148,163,184,.14)">' +
          c + ' × ' + Math.round(k * 100) + '% × ' + Math.round(s * 100) + '% × (1 − ' + Math.round(v * 100) + '%) = <b style="color:' + (r > 1 ? RED : GREEN) + ';font-size:17px">' + fix(r, 2) + '</b></div>';
        var max = Math.max.apply(null, waves.concat([1]));
        bars.innerHTML = '';
        waves.forEach(function (n, i) {
          var col = el('div', 'dm-bar-col'), bar = el('div', 'dm-bar');
          bar.style.height = Math.max(2, n / max * 100) + '%';
          bar.style.background = 'linear-gradient(180deg, rgba(251,113,133,.9), rgba(251,113,133,.3))';
          bar.innerHTML = '<span class="bar-val">' + waveLabel(n) + '</span>';
          col.appendChild(bar); col.appendChild(el('div', 'dm-bar-label', '第 ' + (i + 1) + ' 波'));
          bars.appendChild(col);
        });
        var colors = ['c-red', 'c-amber', 'c-cyan', 'c-purple', 'c-green'];
        var html = '<i style="background:#e8eef7" title="第一个被盗的账号"></i>', limit = 240, sum = 0;
        waves.forEach(function (n, i) {
          var count = Math.min(Math.round(n), Math.max(0, limit - sum));
          sum += count;
          for (var j = 0; j < count; j++) html += '<i class="' + colors[i] + '" style="background:' + ['#fb7185', '#fbbf24', '#22d3ee', '#c084fc', '#34d399'][i] + '"></i>';
        });
        dots.innerHTML = html;
        if (!quiet) dlog(log, 'R = ' + fix(r, 2) + ':' + (r > 1 ? '每个被盗账号平均带来 ' + fix(r, 2) + ' 个新的,第 6 波约 ' + waveLabel(waves[5]) + ' 个' : r === 1 ? '每一波持平' : '每一波都在减少,链传几轮就断') + ';6 波后约 ' + thousand(total) + ' 个账号', r > 1 ? 'l-err' : 'l-ok');
      }
      // Expected counts are fractional: keep one decimal while the numbers are small, then whole numbers.
      function waveLabel(n) { return n < 100 ? fix(n, 1) : n < 1e5 ? thousand(n) : fix(n / 1e4, 0) + ' 万'; }
      all.forEach(function (x) { x.input.addEventListener('input', function () { render(); }); });
      var bar = el('div', 'dm-toolbar');
      [['没人核实:0%', 0], ['一半人核实:50%', 50], ['九成人核实:90%', 90]].forEach(function (p) { bar.appendChild(btn('预设 · ' + p[0], function () { sV.set(p[1]); render(); }, true)); });
      var wrap = panel('每个点是一个账号:白色是第一个被盗的人,彩色是后面各波新增的(最多画 240 个)'); wrap.appendChild(dots);
      wrap.appendChild(el('div', 'ph-dot-legend', ['#fb7185|第 1 波', '#fbbf24|第 2 波', '#22d3ee|第 3 波', '#c084fc|第 4 波', '#34d399|第 5~6 波'].map(function (p) { var q = p.split('|'); return '<span><i style="background:' + q[0] + '"></i>' + q[1] + '</span>'; }).join('')));
      body.appendChild(bar); body.appendChild(gridOf(all.map(function (x) { return x.wrap; }), 190)); body.appendChild(formula); body.appendChild(counter);
      body.appendChild(el('div', 'dm-panel-title', '每一波新增的被盗账号(期望值)')); body.appendChild(bars); body.appendChild(wrap); body.appendChild(log);
      render(true);
      dlog(log, '参数是假设值,结果是期望值,不是统计;结论只依赖乘法结构:前三个参数收件人控制不了,唯一能控制的是核实率。', 'l-info');
    }
  };

  /* ═══════════ 4. 杀猪盘账本 ═══════════ */
  D['pig-ledger'] = {
    title: '杀猪盘账本:平台显示的钱,和你真实转出的钱',
    subtitle: '每周投入翻倍、页面显示 30% 周收益、提现先交"税":把剧本算一遍',
    icon: 'flame',
    mount: function (body) {
      var sStart = slider('第一周转入(元)', CYAN, 1000, 50000, 1000, 5000, function (v) { return thousand(v); });
      var sGrow = slider('每周加码倍数', AMBER, 1, 3, 0.1, 2, function (v) { return fix(v, 1) + ' 倍'; });
      var sRate = slider('平台显示的周"收益率"', PURPLE, 0, 100, 5, 30, function (v) { return v + '%'; });
      var sTax = slider('提现时要交的"税率"', RED, 0, 50, 5, 20, function (v) { return v + '%'; });
      var sStop = slider('在第几周止损', GREEN, 1, 12, 1, 6, function (v) { return '第 ' + v + ' 周'; });
      var all = [sStart, sGrow, sRate, sTax, sStop], log = logArea(), table = el('div', ''), chart = el('div', 'ph-chart'), xaxis = el('div', 'ph-x'), note = el('div', '');
      var counter = U.counters([{ key: 'shown', label: '平台页面显示的余额' }, { key: 'paid', label: '你真实转出的钱', cls: 'danger' }, { key: 'back', label: '提回到手的钱' }, { key: 'net', label: '净损失', cls: 'danger' }]);
      var withdraw = el('div', 'dm-switch'), withdrawOn = false;
      withdraw.innerHTML = '<span class="track"><span class="knob"></span></span> 在止损那一周申请全部提现';
      withdraw.addEventListener('click', function () { withdrawOn = !withdrawOn; withdraw.classList.toggle('on', withdrawOn); render(); });
      function ledger() {
        var shown = 0, paid = 0, back = 0, rows = [], deposit = sStart.get(), stop = sStop.get(), rate = sRate.get() / 100;
        for (var week = 1; week <= 12; week++) {
          paid += deposit;
          shown = (shown + deposit) * (1 + rate);
          if (week <= 2) { var cut = Math.round(shown * 0.2); back += cut; shown -= cut; }
          rows.push({ week: week, deposit: deposit, shown: Math.round(shown), paid: paid, back: back, loss: paid - back });
          // Same rule as the lesson's round(deposit * growth, -3): nearest 1000, halves go to the even multiple.
          var k = deposit * sGrow.get() / 1000, whole = Math.round(k);
          if (Math.abs(k - Math.floor(k) - 0.5) < 1e-9 && whole % 2 === 1) whole--;
          deposit = whole * 1000;
        }
        var fee = withdrawOn ? Math.round(rows[stop - 1].shown * sTax.get() / 100) : 0;
        return { rows: rows.slice(0, stop), fee: fee, earlier: stop > 1 ? rows[stop - 1].loss - rows[stop - 2].loss : 0 };
      }
      function render(quiet) {
        all.forEach(function (x) { x.paint(); });
        var L = ledger(), last = L.rows[L.rows.length - 1], paid = last.paid + L.fee;
        counter.set('shown', money(last.shown)); counter.set('paid', money(paid)); counter.set('back', money(last.back)); counter.set('net', money(paid - last.back));
        table.innerHTML = '<table class="ph-table"><thead><tr><th>周次</th><th>本周转入</th><th>平台显示</th><th>累计转出</th><th>此刻止损的损失</th></tr></thead><tbody>' +
          L.rows.map(function (r) { return '<tr><td>' + r.week + '</td><td>' + thousand(r.deposit) + '</td><td style="color:' + AMBER + '">' + thousand(r.shown) + '</td><td style="color:' + RED + '">' + thousand(r.paid) + (r === last && L.fee ? ' + 税 ' + thousand(L.fee) : '') + '</td><td>' + thousand(r.loss + (r === last ? L.fee : 0)) + '</td></tr>'; }).join('') + '</tbody></table>';
        var max = Math.max.apply(null, L.rows.map(function (r) { return Math.max(r.shown, r.paid); }));
        chart.innerHTML = L.rows.map(function (r) {
          return '<div class="ph-col' + (r === last ? ' stop' : '') + '"><b>' + money(Math.max(r.shown, r.paid)) + '</b><span class="shown" style="height:' + Math.max(2, r.shown / max * 100) + '%"></span><span class="paid" style="height:' + Math.max(2, r.paid / max * 100) + '%"></span></div>';
        }).join('');
        xaxis.innerHTML = '<span class="ph-xw">' + L.rows.map(function (r) { return '<span>W' + r.week + '</span>'; }).join('') + '</span><span class="ph-legend"><i style="background:#fbbf24"></i>平台显示 <i style="background:#fb7185;margin-left:8px"></i>你真实转出</span>';
        note.innerHTML = '<p style="font-size:13px;line-height:1.85;color:#cbd5e1;margin:10px 0 0">' + (L.earlier > 0 ? '比<b style="color:' + AMBER + '">早一周止损</b>多损失 <b style="color:' + RED + '">' + thousand(L.earlier) + '</b> 元。' : '') +
          (L.fee ? '申请全部提现时,平台要你先交 <b style="color:' + RED + '">' + thousand(L.fee) + '</b> 元的"税"——交完仍然提不出来,这是第二轮收割。' : '平台显示的' + money(last.shown) + '只是一个由代码画出来的数;你真正转出的是 <b style="color:' + RED + '">' + thousand(last.paid) + '</b> 元。') + '</p>';
        if (!quiet) dlog(log, '第 ' + last.week + ' 周止损:转出 ' + thousand(paid) + ',提回 ' + thousand(last.back) + ',净损失 <b>' + thousand(paid - last.back) + '</b>' + (L.fee ? '(含' + '税 ' + thousand(L.fee) + ')' : ''), 'l-hl');
      }
      all.forEach(function (x) { x.input.addEventListener('input', function () { render(); }); });
      var bar = el('div', 'dm-toolbar');
      bar.appendChild(btn('预设 · 课本里的剧本', function () { sStart.set(5000); sGrow.set(2); sRate.set(30); sTax.set(20); sStop.set(6); withdrawOn = false; withdraw.classList.remove('on'); render(); }, true));
      bar.appendChild(btn('预设 · 每周只多投一点', function () { sStart.set(5000); sGrow.set(1.3); sRate.set(10); sTax.set(20); sStop.set(10); withdrawOn = false; withdraw.classList.remove('on'); render(); }, true));
      bar.appendChild(withdraw);
      body.appendChild(bar); body.appendChild(gridOf(all.map(function (x) { return x.wrap; }), 170)); body.appendChild(counter);
      body.appendChild(el('div', 'dm-panel-title', '每周:平台显示 vs 真实转出')); body.appendChild(chart); body.appendChild(xaxis);
      var tblPanel = panel('账本'); tblPanel.appendChild(table); tblPanel.appendChild(note);
      body.appendChild(tblPanel); body.appendChild(log);
      render(true);
      dlog(log, '参数是示意值,不是统计;前两周允许小额提现,是为了让你相信平台是真的。', 'l-info');
    }
  };
})();
