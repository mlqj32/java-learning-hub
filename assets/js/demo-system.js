(function () {
  'use strict';
  var U = window.HUB_LAB_UI, live = new Set();
  var guides = {
    'concat-bench': ['修改拼接次数，再比较累计复制量。', '观察 n 翻倍后两种方法的工作量如何增长；这里不测量 JVM 耗时。'],
    'sort-visual': ['输入重复值，分别选择四种算法，点击下一步。', '黄色比较、粉色写入；对照 key、pivot 和原始编号，回退核对每次变化。'],
    'hashmap-put': ['先插入几个 key，再自动演示扩容。', '观察桶索引、链和容量；小容量与简化 hash 便于理解，不是完整 HashMap 实现。'],
    'thread-life': ['按操作按钮触发状态迁移。', '观察箭头与日志，区分 BLOCKED、WAITING 和 TIMED_WAITING；没有启动真实线程。'],
    'prodcons': ['启动生产与消费，再改变速度或暂停一方。', '观察缓冲区满/空时的等待；动画调度不代表真实线程时序。'],
    'threadpool': ['逐个提交，再压满线程池。', '按核心线程→队列→额外线程→拒绝观察任务去向；任务耗时为模型设定。'],
    'classload': ['按加载步骤推进，再观察双亲委派。', '先看父加载器，失败才由子加载器尝试；不是真实类加载日志。'],
    'jvm-memory': ['分配对象并观察方法调用，再触发回收。', '区分栈帧、堆对象与元数据；内存大小及存活规则经过简化。'],
    'gc-demo': ['分配对象后触发 GC，对比回收前后。', '观察存活对象移动与年龄；不是某个收集器的完整实现。'],
    'bptree': ['输入键并查找，沿高亮节点走到叶子。', '核对每次范围选择；树阶数与页结构用于教学。'],
    'tx-isolation': ['切换隔离级别，推进两个事务的操作。', '记录每次读到的值；固定时序说明特定异常，不代表所有 SQL 情况。'],
    'mvcc': ['依次更新版本，再从不同快照读取。', '沿版本链核对可见性；规则与事务字段是教学简化。'],
    'cache-3': ['切换缓存故障，再观察保护措施前后。', '比较请求去向与数据库压力；动画请求率不是性能测试。'],
    'redis-lock': ['让多个客户端竞争，再开关锁策略。', '观察持锁者与被拒请求；租约、网络与故障需要真实服务另测。'],
    'mq-peak': ['制造流量高峰，观察入队与消费。', '对照队列积压和处理速度；并未连接真实消息中间件。'],
    'aop-proxy': ['分别发起代理调用与内部调用。', '观察通知是否经过代理；这是调用链模型，不启动 Spring。'],
    'singleton': ['切换安全策略，再触发竞争。', '比较实例数与步骤；固定竞争时序用于复现问题。'],
    'tx-rollback': ['选择异常及捕获方式，再提交业务操作。', '观察事务边界与数据变化；没有真实数据库事务。'],
    'memory-scan': ['扫描 925 → 花掉 25 → 扫描 900 → 核对唯一候选。', '后续扫描只过滤上次候选；唯一命中仍需验证，网页只操作虚拟内存。'],
    'esp-principle': ['开关覆盖层，再打开证据提示。', '比较数据与可见画面；截图是否包含覆盖层取决于捕获方式，证据不自动等于处罚。'],
    'apk-unpack': ['逐步推进解包与重建，再检查签名。', '这是工具流程说明；本章顶部实验可注入跳过签名/签名后修改的故障。'],
    'bytecode': ['修改参数，再逐条执行操作数栈指令。', '对照局部变量、栈和返回值；只执行页面注明的固定样本。'],
    'http-flow': ['单步查看一次访问，再自动播放。', '时间均为设定样例，不能据此判断真实请求瓶颈。'],
    'process-schedule': ['切换 RR 与 FCFS，观察同一组任务。', '核对到达、完成、周转与等待时间；时间片切换开销设为零。'],
    'bst-visual': ['插入不同键，再查找存在/不存在的键。', '沿左右分支核对比较次数；普通 BST 在有序输入下可能退化为链。'],
    'scam-quiz': ['先选自己的判断，再查看解释。', '依据授权、资金流与证据判断；答题不是运行恶意样本。'],
    'pe-explorer': ['依次选择文件头、节与目录。', '图中是固定布局说明；本章免环境实验能实际读取十六进制字段。'],
    'model-picker': ['调整任务约束并比较建议。', '观察约束如何改变选择；建议不是模型能力或成本的实测排名。'],
    'qubit-bloch': ['拖动 θ 与 φ,或点 |0⟩、|1⟩、|+⟩、|−⟩ 预设。', '观察概率幅、测量概率和 Bloch 坐标;φ 不改变计算基测量概率,但会改变干涉。'],
    'grover-amp': ['切换 N,拖动迭代次数,或点“跳到最佳”。', '目标概率按 sin²((2k+1)θ) 起伏;最佳迭代约 (π/4)√N,过头会下降。'],
    'capacity-est': ['拖动日活、人均请求、峰值倍数、写比例和数据大小,或先点一个预设。', '沿着流程图核对每一步换算:日请求去掉 5 个零约等于平均 QPS;机器数量按峰值而不是均值准备;数字是量级估算,不是压测结论。'],
    'bloom-filter': ['先“随机加入 5 个”,再输入一个没加入过的短码点“查询”;最后点“测试 200 个不存在的短码”。', '绿格是刚置 1 的位,红格是查询遇到的 0(一定不存在),黄格是查询命中的 1;误判只发生在“不存在被判成存在”,加入越多误判率越高。'],
    'seckill-flow': ['调好请求量、限流阈值、库存和落库速度后点“开始开抢”,逐秒观察。', '核对每一层放行和挡掉的数量:进入数据库的写入等于库存,而不是开抢请求量;拖动滑块会重新开始,动画不是性能测试。'],
    'red-packet': ['输入总金额和个数,点“发一个红包”;再点“各发 1000 次统计”。', '对比两种算法的手气最佳:二倍均值法更均匀,线段切割法更容易出大奖;两种算法每个位置的平均值都接近总金额除以份数。'],
    'feed-push-pull': ['拖动“每个用户平均关注几个头部作者”和头部作者的发布频率。', '看纯推与推拉结合的每天写入量差距:头部作者人数很少,写扩散量却随粉丝数线性上涨;读首页的归并代价没有画出来。'],
    'idempotent-callback': ['先在写法 B 下点 ①②,再切到写法 A 点 ③,然后切回写法 B 点 ③;最后两种写法各点一次 ④。', '对比入账次数与多收金额:先查再改在并发重放时会入账两次;唯一索引挡住重复流水,状态机保证只推进一次,重复通知一律应答成功。'],
    'inverted-index': ['点“加入下一篇文档”或“全部加入”,再在倒排表里点一个、两个词元。', '看倒排表怎样随文档加入而变长;两个词元时两张表求交集,得分 = 词频 × ln(文档总数 ÷ 含该词的文档数);分词用的是小型词典。'],
    'cosmic-scale': ['拖动滑块或点“下一站”,从地球一路走到可观测宇宙;也可以点“自动漫游”。', '距离用“10 的几次方公里”标尺,指数每加 1 距离乘以 10;光行时 = 距离 ÷ 光速,只有可观测宇宙一站按共动距离解释。'],
    'voyage-calc': ['分别选择目的地与速度,观察时间怎样跨过天、年、万年、亿年。', '时间 = 距离 ÷ 速度,按匀速直线飞行计算,不含加速、减速和轨道;0.01c 以上的速度是尚未实现的设想。'],
    'hubble-fit': ['拖动 H0,观察直线与数据点之间的残差虚线;再点“最佳拟合”和两个“哈勃张力”按钮对比。', '直线和正文的最小二乘法是同一个模型(带一个很小的截距),斜率就是哈勃常数;残差均方根最小时拟合最好,这时的 H0 与哈勃时间和正文输出一致。这里是 8 颗超新星的示意数据,真实测量要用成千上万颗并做加权。'],
    'earth-calendar': ['拖动日期滑块,或点事件按钮直接跳转;把日期拖到最右端,再拖动“12 月 31 日”的时刻。', '地球之年里 1 秒约等于 144 年:寒武纪大爆发在 11 月 18 日,恐龙在 12 月 26 日灭绝,人类文明只占最后 83 秒。'],
    'habitable-zone': ['切换恒星,拖动距离滑块,或点行星按钮直接跳到金星、地球、火星、比邻星 b 等。', '平衡温度随距离的平方根下降;宜居带按 273~373 K 粗略标出,并按地球校准加了 33 K 温室效应,真实行星取决于大气。'],
    'drake-calc': ['先点三个预设,再单独拖动后四个因子(fl、fi、fc、L)。', '前三个因子有观测依据,后四个几乎全靠推测;同一组“合理”取值,答案可以从一亿分之一跨到几千,相差十个数量级。'],
    'phish-drill': ['点“下一步”走完九步,或点“自动走一遍”;右侧切换“诱饵话术 / 为什么危险 / 应该怎么做 / 代码里的证据”。', '每一步单独看都只是“再确认一下”,连起来是支付所需的全部要素;手机屏幕上的输入框都是不可填写的占位,演练不会收集任何信息。'],
    'url-anatomy': ['点预设按钮,或在输入框里粘贴一个网址,按回车或点“解析”。', '只在本地用 new URL 拆解,不会访问它;看被标红的那一段——注册域名才是“谁在开门”,前面再像官方也没用,短链接和 IP 地址则根本看不出要去哪。'],
    'phish-spread': ['拖动四个比例,或点三个“核实率”预设。', 'R 大于 1 链就会自己长大,小于 1 会自己熄灭;数值是期望值,参数是假设,不是统计。核实率是四项里唯一由你决定的。'],
    'pig-ledger': ['拖动首周投入、每周加码倍数、“收益率”和止损周;再打开“申请全部提现”。', '黄色是平台页面显示的余额,红色是你真实转出的钱;“提现要交税”只是让你再转一次的理由,累计转出永远比显示余额少的那部分才是真实损失。'],
    'token-budget': ['拖动会话轮数、稳定前缀、每轮新增、缓存命中率和输出,或点三个预设。', '看单轮机费和累计账单怎样随轮数增长:命中率 0% 就是无缓存;倍率是相对单价的示意,不是厂商报价,窗口 128k 只用于演示。']
  };
  function scheduler(host) {
    var scope = host._demoScope;
    return function (fn, ms) {
      if (!scope || scope.dead) return 0;
      var id = window.setTimeout(function () { scope.timers.delete(id); if (!scope.dead && host.isConnected) fn(); }, ms);
      scope.timers.add(id); return id;
    };
  }
  function sleepFor(host, ms) {
    return new Promise(function (resolve) {
      var scope = host._demoScope;
      if (!scope || scope.dead) { resolve(false); return; }
      var cancel = function () { resolve(false); };
      scope.cancelers.add(cancel);
      scheduler(host)(function () { scope.cancelers.delete(cancel); resolve(true); }, ms);
    });
  }
  function mount(host, name) {
    var demo = window.DEMOS[name]; if (!demo) throw Error('未注册演示 ' + name);
    var stopCurrent = null, dead = false;
    var guide = U.el('details', 'demo-guide'), summary = U.el('summary', '', '怎么操作 · 观察什么'); guide.appendChild(summary);
    (guides[name] || ['逐步操作并核对状态。', '教学模型；不代表任意外部环境。']).forEach(function (s) { guide.appendChild(U.el('p', '', s)); }); guide.open = true; host.appendChild(guide);
    var reset = U.button('↺ 重新开始此演示', load); reset.classList.add('demo-reset'); host.appendChild(reset);
    var body = U.el('div', 'demo-instance'); host.appendChild(body);
    body.addEventListener('click', function (event) {
      var target = event.target.closest('button');
      if (target && /^\s*↺/.test(target.textContent) && !/清空/.test(target.textContent)) { event.preventDefault(); event.stopImmediatePropagation(); load(); }
    }, true);
    function load() {
      if (dead) return; if (stopCurrent) stopCurrent(); body.replaceChildren();
      var scope = { dead: false, timers: new Set(), cancelers: new Set() }; body._demoScope = scope;
      var cleanup = demo.mount(body, {});
      body.querySelectorAll('.dm-switch').forEach(function (node) { node.tabIndex = 0; node.setAttribute('role', 'switch'); function sync() { node.setAttribute('aria-checked', String(node.classList.contains('on'))); } sync(); node.addEventListener('click', sync); node.addEventListener('keydown', function (e) { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); node.click(); } }); });
      stopCurrent = function () { scope.dead = true; scope.timers.forEach(window.clearTimeout); scope.timers.clear(); scope.cancelers.forEach(function (fn) { fn(); }); scope.cancelers.clear(); if (typeof cleanup === 'function') cleanup(); };
    }
    load();
    function stop() { if (dead) return; dead = true; if (stopCurrent) stopCurrent(); live.delete(stop); }
    live.add(stop); return stop;
  }
  function dispose() { Array.from(live).forEach(function (stop) { stop(); }); }
  window.HUB_DEMO_SYSTEM = { mount: mount, dispose: dispose, scheduler: scheduler, sleepFor: sleepFor, guides: guides };
  window.DUTIL.sleepFor = sleepFor;
})();
