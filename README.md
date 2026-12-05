# Java 后端修炼场 · 阅读与实验版

零构建的 Java 后端学习站，阅读和代码运行均在浏览器内完成，只需 HTTP(S) 静态托管。当前为 **20 个模块、178 章、178 个对应练习、约 147 万正文字符、394 道面试题**。页面注册了 98 张 SVG 图解和 63 个知识交互演示，另有 6 个课程窗口模型和逆向 19 章免环境实验入口；课程正文使用其中 95 处图解引用、62 处知识演示引用，注册数量与引用数量并不相同。

> **2026-12-05 概念密度复核**：全量统计 178 章的“讲解字符 vs 代码字符”。修订前全局讲解占 63.1%，但仍有 35 章代码多于讲解：设计场景 29%–43%、数据结构 36%–44%、JavaSE 38%–49%，读者翻到中段容易只看到成片的代码。此次为这些章节补写约 8 万字的定义、不变量、设计取舍、失败模式与“这段代码怎么读”，把讲解放在示例之前或紧邻示例；现全局讲解占 **65.3%**，**178 章全部达到 50% 以上**，最低一章为 51.0%。`verify_content.js` 增加硬检查：任一章讲解低于 50%、或全站低于 60%，校验直接失败。

> **2026-12-05 教学顺序修订**：全站 178 章逐节复查“先概念、后案例”。此前有 223 个小节在标题后直接抛出代码、命令或配置，读者还没看到定义就要读实现；现为每个小节补写一段 **先讲概念：** 导语（是什么、为什么、读代码时先看哪几件事），再进入示例；另有 2 个以表格开头的章节补了应用地图与数学准备说明。`verify_content.js` 增加两条回归检查：任一 `##`/`###` 小节不得以代码块开头，章节开头也不得先出现代码块。正文增加约 2 万字符，现有 225 段概念导语。

> **2026-12-03 更新**：新增 **8 章“系统设计与场景实战”**（容量估算、布隆过滤器、短链系统、秒杀、红包、Feed 流、幂等回调、扫码登录、倒排索引与架构演进，配 8 张图解、7 个交互演示和 26 道面试题）；原“量子编程”模块扩展并更名为 **“量子编程与天文学”（23 章）**：前 14 章讲量子计算，后 9 章用可运行的 Python 与 Java 丈量太阳系、银河系、可观测宇宙与视界之外，追溯地球生命史，估算最近的宜居行星有多远、人类多久能到，并认真回答“宇宙里有没有第二个文明”，配 10 张图解和 6 个交互演示。逆向工程新增第 19 章 **“钓鱼网站的识别”**：以本地反诈演练和一个冒充官方的“补贴申领”站点为素材，带读者把 32 个前端文件当文本摆上解剖台（不执行样本），学会用 URL 解剖识破伪装，回答“同事被盗号后钓鱼链接会不会由他发出来”“杀猪盘中招有多严重”“被迷晕带到缅甸是否属实”，配 3 张图解、4 个交互演示、1 个静态分诊实验和 5 道面试题。本页截图与模块预览图已同步更新。

> **2026-11-22 更新**：原“宇宙航行”模块重构为 **14 章“量子编程”**，覆盖量子比特、量子门、测量与噪声、Grover/Shor/QFT、变分算法、Qiskit/Cirq/Q#、硬件、纠错与后量子密码；同步新增 Bloch 球与 Grover 交互演示、3 张量子图解。

> **2026-12-04 修复**：图解里作者指定的文字颜色被 `.dg-*` 类样式覆盖，导致亮色块上的深色字被渲染成浅灰而看不清（例如场景题五步框架的序号与时间条、宇宙尺度的序号圆圈、生命时间线）。绘图函数改为内联样式输出颜色后，逐一复查了全部 95 张图解：修正 7 处被截断成“…”的标签、3 处文字重叠、1 处箭头穿过框图，并让图解的重复适配变成幂等（不再累积悬停标题、不再逐次撑大画框）。`verify_content.js` 增加回归检查，禁止图解文字再用会被覆盖的 `fill` 属性上色。

> **2026-12-05 更新**：前沿技术模块新增第 6 章 **“Agent 的上下文经济学”**：讲清一次请求里 system、工具、历史、新增各占多少，prompt caching 为什么只认连续相同的前缀、写 1.25× 读 0.1× 与哪些操作会让缓存失效，上下文压缩的四种做法与有损代价，Agent 工具结果怎样随轮数重复计费，以及“超长会话能不能一直用”“新需求该不该新开会话”的判定顺序与交接文件模板。配 3 张图解（每轮重发与缓存前缀、省/费两种用法的对话示例、会话决策树）、1 个可调轮数与命中率的账单模拟器、2 段可运行的计费与压缩模型代码和 1 段 Java 前缀指纹程序，另加 5 道面试题。

## 界面截图

| 首页 | 量子编程与天文学模块（23 章） |
| --- | --- |
| ![首页](docs/screenshots/home.png) | ![量子编程与天文学模块](docs/screenshots/module.png) |

> 截图来自本地静态预览：首页 1200×750，模块页 960×640；课程运行器在浏览器内执行代码。

## 全部模块截图（20）

以下按学习路线排序；点击缩略图可查看 1200×750 原图。

| 模块 | 预览 |
| --- | --- |
| **JavaSE 核心基础**（15 章） | [![JavaSE 核心基础](docs/screenshots/modules/thumbs/javase.jpg)](docs/screenshots/modules/javase.png) |
| **开发工具与项目实战**（5 章） | [![开发工具与项目实战](docs/screenshots/modules/thumbs/engineering.jpg)](docs/screenshots/modules/engineering.png) |
| **Java 简史与生态全景**（5 章） | [![Java 简史与生态全景](docs/screenshots/modules/thumbs/javahistory.jpg)](docs/screenshots/modules/javahistory.png) |
| **数据结构与算法**（5 章） | [![数据结构与算法](docs/screenshots/modules/thumbs/datastructure.jpg)](docs/screenshots/modules/datastructure.png) |
| **计算机网络**（5 章） | [![计算机网络](docs/screenshots/modules/thumbs/network.jpg)](docs/screenshots/modules/network.png) |
| **操作系统**（5 章） | [![操作系统](docs/screenshots/modules/thumbs/os.jpg)](docs/screenshots/modules/os.png) |
| **MySQL 数据库内核**（9 章） | [![MySQL 数据库内核](docs/screenshots/modules/thumbs/mysql.jpg)](docs/screenshots/modules/mysql.png) |
| **原生 Java Web**（6 章） | [![原生 Java Web](docs/screenshots/modules/thumbs/javaweb.jpg)](docs/screenshots/modules/javaweb.png) |
| **JVM 虚拟机底层**（8 章） | [![JVM 虚拟机底层](docs/screenshots/modules/thumbs/jvm.jpg)](docs/screenshots/modules/jvm.png) |
| **Spring 全家桶**（13 章） | [![Spring 全家桶](docs/screenshots/modules/thumbs/spring.jpg)](docs/screenshots/modules/spring.png) |
| **Redis 缓存中间件**（9 章） | [![Redis 缓存中间件](docs/screenshots/modules/thumbs/redis.jpg)](docs/screenshots/modules/redis.png) |
| **消息队列 MQ**（4 章） | [![消息队列 MQ](docs/screenshots/modules/thumbs/mq.jpg)](docs/screenshots/modules/mq.png) |
| **Linux 工程实战**（6 章） | [![Linux 工程实战](docs/screenshots/modules/thumbs/linux.jpg)](docs/screenshots/modules/linux.png) |
| **Nginx 与 Spring Cloud**（6 章） | [![Nginx 与 Spring Cloud](docs/screenshots/modules/thumbs/cloud.jpg)](docs/screenshots/modules/cloud.png) |
| **设计模式心法**（7 章） | [![设计模式心法](docs/screenshots/modules/thumbs/patterns.jpg)](docs/screenshots/modules/patterns.png) |
| **系统设计与场景实战**（8 章） | [![系统设计与场景实战](docs/screenshots/modules/thumbs/design.jpg)](docs/screenshots/modules/design.png) |
| **前沿技术：区块链与 AI 编程**（6 章） | [![前沿技术](docs/screenshots/modules/thumbs/frontier.jpg)](docs/screenshots/modules/frontier.png) |
| **逆向工程全解**（19 章） | [![逆向工程全解](docs/screenshots/modules/thumbs/reverse.jpg)](docs/screenshots/modules/reverse.png) |
| **编程与真实世界**（14 章） | [![编程与真实世界](docs/screenshots/modules/thumbs/world.jpg)](docs/screenshots/modules/world.png) |
| **量子编程与天文学**（23 章） | [![量子编程与天文学](docs/screenshots/modules/thumbs/cosmos.jpg)](docs/screenshots/modules/cosmos.png) |

## 启动

把整个目录（包括 `assets/vendor/`）部署到任意 HTTP(S) 静态网站即可使用。访客无需安装 JDK、Python、数据库或本机执行服务；源码在浏览器 Worker / WebAssembly / 网页 JVM 中编译运行，不会提交给服务器执行。

维护者如需本地预览，可以使用任意静态服务器。例如可选的 `python scripts/serve.py` 仅提供静态文件，默认地址为 http://127.0.0.1:8766/#/playground 。此命令不是访客运行代码的前提；它没有执行 API，不启动 javac/java/Python 子进程。直接双击 `index.html` 可阅读，但浏览器的 file:// 限制会阻止 Worker 和运行时资源加载，请通过网站访问。

网站内置约 69 MB 运行时资源：Java 首次约 42 MB，Python 首次约 14 MB，按所选语言加载，后续由 HTTP 缓存复用。执行时无需 CDN；部署时应保留 WebAssembly MIME 类型 `application/wasm`，并缓存 `assets/vendor/`。来源和许可证见 [运行时说明](assets/vendor/README.md)。课程中教安装工具的章节保留为学习内容，与网页运行按钮无关。

## 网页代码与图形窗口

具体支持范围与验证记录见 [运行能力报告](docs/runtime-report.md)。

从“模块”菜单进入 **模拟实验总览 `#/simulations`**。排序支持自定义数组、单步回退、伪代码同步和状态计数；逆向 19 章都有无需目标软件的教学实验。课程代码/配置块提供逐行释义，TEXT 块仅展示和复制。逆向原理实验每章一个，位于对应小节并就地展开，不在每个代码块重复添加入口。详细覆盖清单、模型边界和验证记录见 [浏览器实验报告](docs/browser-labs-report.md)。

- 正文代码旁可打开带实时语法高亮的编辑/运行区，修改源码，查看真正的输出、异常和编译错误。标准输入、程序参数按当前源码的实际引用显示；主类可直接确定时隐藏选择项,多个入口或入口位于其他类中时显示。编辑代码后同步更新,隐藏项的旧值不传给运行器。
- Java：网站内置 Doppio JVM、Java 8 标准库和编译器，支持独立单文件、语句片段、输入、参数与主类选择。Java 9～21 新语法及 Spring 等外部依赖尚不支持，真实编译错误会显示。
- Python：网站内置 Pyodide / WebAssembly 和标准库，支持输入、参数、虚拟文件与异常反馈；不自动安装第三方包。
- JavaScript：在浏览器 Worker 真实执行，可用 console.log/input/args，无 DOM；10 秒超时终止。
- HTML/SVG：在 sandbox iframe 实际预览，支持内联 CSS/JS，禁止网络访问、表单与弹窗。
- SQL：使用网站内置 sql.js / WebAssembly，每次新建 SQLite 内存库；支持建表、插入、查询与表格输出，**不等同于 MySQL**，不能验证 MySQL 专有锁、存储引擎或用户权限。
- 课程窗口：Java 简史第 5 章的计算器、JavaFX 倒计时、弹跳小球，以及第 3 章的移动方块、MIDlet 生命周期和 RecordStore，均有可操作模型。模拟按这六个示例的逻辑制作，不执行 JVM GUI，也不支持把任意 GUI 源码自动变成窗口。
- Shell、配置、框架片段等展示环境说明；没有用预设输出冒充任意代码的执行结果。

## 编程与真实世界

入口 `#/m/world`：新增 14 章、15 个网页图形实验和 172 个源码语义检查点，约 3.8 万字符讲解，加上独立可执行代码约 6.2 万字符。可调参数、逐步回放、暂停、复位，并在独立 Worker 修改运行相同算法；原有 14 个实验的默认与变更参数共 28 次浏览器执行已核对，新增启动实验另验证 4 种运行情形。

第一章从嵌入式计算机讲起，解释 CPU 与操作系统、裸机与 RTOS、复位入口、启动例程、固件与 Flash/RAM、交叉编译、外设寄存器与中断。新增实验可切换裸机/RTOS、关闭中断、拒绝无效镜像，对照两条启动路径、状态和高亮源码；这是网页语义模型，不是具体芯片或真实 RTOS 的指令级仿真。

起搏器、医疗互锁、千年虫、阿丽亚娜 501、火星轨道器、计时误差、阿波罗调度、光时、纠错、凌日与 SETI、文明档案和综合探测任务均有对应实验。明确区分历史调查、教学模型和思想实验，不将候选当作生命发现，也不虚构“一个回车”说法的出处。详细来源、模型范围和验证见 [模块报告](docs/world-module-report.md)。

可读源在 `lessons/world/`，共享模型在 `assets/js/world-models.js`；修改后运行 `node scripts/build_world_module.js` 与 `node scripts/verify_world_module.js`。

## 内容地图

| 模块 | 章数 | 学习重点 |
| --- | ---: | --- |
| JavaSE 核心基础 | 15 | 新增安装运行、变量循环、方法对象三章；语法、集合、IO、并发、函数式 |
| 开发工具与项目实战 | 5 | Maven 完整工程、Git、调试、JUnit、分阶段订单项目 |
| Java 简史与生态 | 5 | 版本史、ME/SE/EE、桌面与游戏 |
| 数据结构与算法 | 5 | 复杂度、线性结构、树、图、算法思想 |
| 计算机网络 | 5 | 分层、HTTP/TLS/DNS、TCP/IP、排障 |
| 操作系统 | 5 | 进程线程、调度、虚拟内存、文件与 IO |
| MySQL | 9 | SQL 入门、索引、事务、MVCC、锁与日志 |
| 原生 Java Web | 6 | Tomcat、Servlet、会话、Filter、MVC、JDBC |
| JVM | 8 | 类加载、内存、对象、GC、诊断与 OOM |
| Spring 全家桶 | 13 | IoC/AOP/事务/MVC、Boot/Starter/配置部署、MyBatis |
| Redis | 9 | 类型、线程模型、持久化、缓存、锁、集群 |
| 消息队列 | 4 | RabbitMQ、Kafka、可靠消息与幂等 |
| Linux | 6 | 登录、文件权限、文本、性能、部署、Shell |
| Nginx 与 Spring Cloud | 6 | 代理、注册配置、服务调用、网关、熔断与事务 |
| 设计模式 | 7 | 原则、创建/结构/行为模式与源码应用 |
| 系统设计与场景实战 | 8 | 容量估算、布隆过滤器、短链、秒杀、红包、Feed 流、幂等回调、扫码登录、倒排索引、架构演进 |
| 前沿技术 | 6 | 区块链与 Web3j、AI 工具与选型、Agent 上下文经济学 |
| 逆向工程 | 19 | 汇编与格式、静态/动态、Java/Android、协议、防御、三套自制样本实验，以及钓鱼网站的识别与反诈 |
| 编程与真实世界 | 14 | 医疗与起搏器、千年虫、航天事故、深空自治、生命探索、文明与代码传承 |
| **量子编程与天文学** | **23** | 前 14 章：量子比特、线性代数、量子门与测量、Deutsch/Grover/Shor、QFT、变分算法、Qiskit/Cirq/Q#、硬件、纠错、后量子密码与工程落地；后 9 章：宇宙尺度、太阳系、银河系、可观测宇宙、视界之外、地球生命史、宜居带与系外行星、航行时间、德雷克方程与费米悖论 |

建议零基础先学 JavaSE 前三章，再学习工程模块的 Maven、Git、调试和测试；SQL 放在 JDBC/Spring 数据访问之前。订单项目按前置知识分阶段完成。系统设计与场景实战放在数据库、Redis、MQ 之后，作为面试前的综合练习；真实世界模块可作为零基础兴趣入口；历史、前沿、逆向、真实世界与量子编程与天文学按兴趣选修，不用把学习期限固定为几周。

## 系统设计与场景实战

入口 `#/m/design`：8 章，每章按“先估算、再选结构、再看并发、最后落到数据库”的顺序推进，覆盖容量估算、布隆过滤器、短链系统、秒杀、微信红包、Feed 流、支付回调幂等、扫码登录、倒排索引与架构演进。可运行的 Java、Python 与 SQL 代码块都能在网页里直接运行，输出与正文逐字一致；依赖 Spring 等外部环境的片段标注为仅阅读。7 个交互演示分别展示估算流程、布隆过滤器的误判、秒杀各层放行数量、两种红包算法、推拉结合的写入量、幂等写法的入账次数，以及倒排索引的构建与打分。可读源在 `lessons/design/*.md`，修改后运行 `node scripts/build_design_module.js`。

## 前沿技术：区块链与 AI 编程

入口 `#/m/frontier`：6 章。前两章讲区块链的账本、哈希链、共识，以及智能合约与 Java 的 Web3j 接入；后四章讲 AI 辅助开发：补全、对话与 Agent 三代形态，七类工具的边界，选模型的决策表，提示工程的写法，以及 AI 时代还需要哪些手写能力。

第 6 章 **“Agent 的上下文经济学”**（入口 `#/m/frontier/ch06`）回答的是用 Agent 时最容易被忽略的问题：钱和上下文到底花在哪。它先拆开一次请求——system、工具定义、历史消息、本轮新增、输出各占多少、哪部分每轮重发；再讲 prompt caching 只认“从第一个 token 起连续相同的前缀”，写入约 1.25 倍、读取约 0.1 倍、TTL 与缓存按模型隔离，并用一张表列出会让缓存失效的操作；然后用四种做法（截断、摘要、检索、外置）讲上下文压缩，配一个“12 条事实压缩后只剩 5 条”的模型说明有损代价；接着算 Agent 工具结果的钱：一个 3 万 token 的工具结果在剩余 10 轮里会被重复发送 10 次。最后回答两个高频问题：超长会话能继续但不划算（成本随轮数近似平方增长、质量随长度退化、压缩两次以上就该收尾），新需求按“换目标就新开、换文件看情况、追问小修接着聊”的顺序判断，并给出 HANDOFF 交接模板。本章配 3 张图解、1 个可调轮数/前缀/命中率的账单模拟器、2 段 Python 模型代码和 1 段 Java 前缀指纹程序，全部输出与真实运行一致。可读源是 `lessons/ai/ch06.md`，修改后运行 `node scripts/build_ai_lesson.js`。

## 量子编程与天文学

入口 `#/m/cosmos`：前 14 章是量子编程（见页首 2026-11-22 更新）。后 9 章把同一套“用代码算清浪漫问题”的方法搬到天文尺度：先用光年、天文单位和对数标尺建立尺子，再依次走出太阳系、银河系和可观测宇宙，解释宇宙膨胀、暴胀与三种视界；接着把 46 亿年生命史压缩成一年，估算宜居行星的距离、探测方法与航行时间，最后用德雷克方程、卡尔达肖夫等级和阿雷西博信息讨论“宇宙里有没有第二个文明”。所有结论都区分观测事实、估算和推测，6,464 颗系外行星、旅行者 1 号的位置等数据标注了时间。可读源在 `lessons/astro/*.md`，修改后运行 `node scripts/build_astro_lessons.js`。

## 阅读体验

- 本地 Noto Sans SC 衍生字集字体，正文与代码分设字体、字号、行距；正文支持 16/17/19px 切换。
- 专注阅读、章内目录、章节进度、练习自检进度，以及全文关键词搜索。
- 代码、输出、表格、图解独立横向滚动，避免撑宽整页；提示框内部支持代码块与表格。
- 正文与交互区禁止框选，拖动滑杆或点按按钮时不会误选文字；输入框、代码编辑器与复制按钮仍可正常选择、编辑和复制。
- 图解文字按节点宽度适配；省略标签保留完整悬停提示；可打开独立缩放窗口，支持 Esc 关闭与焦点恢复。
- 从“模块”菜单进入图解总览 `#/atlas`，集中浏览全部 98 张图解。
- 遵守系统减少动态效果设置，保留键盘焦点提示。

## 逆向篇补强

原有 15 章均增加针对性的证据推导、实验前提、失败排查和结论限制；新增：

1. **JDK 实验**：自己编写 BytecodeLab，通过 javap 读描述符和操作数栈，通过 jdb 核对调用现场。
2. **文件格式实验**：Python 标准库检查 class/PE 头，自制非可执行夹具，验证截断、越界和未知格式。
3. **协议实验**：离线长度前缀解析器，验证拆分、合并、中文、空消息、超长与非法 UTF-8。

实验以自己的程序与无害数据为对象。原有复杂工具和平台内容仍属于入门/进阶导览，不把覆盖面等同于每个方向都达到专著深度。

第 19 章 **“钓鱼网站的识别”**（入口 `#/m/reverse/r19`）把静态分析用在一件每个人都会遇到的事上：识别一个钓鱼网站。素材是一个冒充“人力资源和社会保障部”补贴申领的站点——先跟着九步诱导链走一遍配套的本地演练（首页 → 身份 → 银行卡 → 安全码 → 密码 → 余额 → 验证码 → 假成功），再把下载到的 32 个前端文件当文本摆上解剖台：路由表就是剧本，`formData` 的 29 个字段就是它想要的东西，每秒一次的轮询意味着另一端有人可以实时发指令，“信息加密处理”用的密钥写死在网页里。全章只读字符串、不执行样本，公开的域名与密钥都已脱敏。之后是用标准库写的 URL 解剖、同形异义字检查与邮件头核对，以及三个直接回答的问题：同事被盗号后钓鱼链接会不会“由他”发出来（会，账号被盗后以本人身份发给联系人是一条会自己长大的链，唯一的断点是换渠道核实）；杀猪盘中招有多严重（五个可核对的数字，加一份把“每周加码、提现先交税”算出来的账本）；“被迷晕带到缅甸”是否属实（有据可查的路径几乎全是“骗”过去的，并列出核实一条新闻的方法）。可运行代码块 9 个（Python 6、Java 1、SQL 1、JavaScript 1），输出均与真实运行逐字比对；另配 3 张图解、4 个交互演示和 1 个“只匹配、不执行”的静态分诊实验。可读源是 `lessons/reverse/r19.md`，修改后运行 `node scripts/build_reverse_lesson.js`。

## 验证与维护

```shell
node scripts/verify_content.js
node scripts/verify_world_module.js
node scripts/verify_virtual_runtime.js
node scripts/verify_runtime_options.js
node scripts/verify_line_explanations.js
node scripts/verify_highlight.js
python scripts/verify_domain_example.py
python scripts/verify_labs.py
python scripts/verify_runner.py
node scripts/verify_simulations.js
node scripts/verify_browser_labs.js
node scripts/verify_scenario_lessons.js
```

`verify_content.js` 检查 71 个页面脚本语法、章节结构、Markdown 渲染、练习数量、图解/演示引用，以及“概念先行”顺序（任一 `##`/`###` 小节和章节开头都不得先出现代码块）与讲解占比硬检查（每章讲解不少于 50%，全站不少于 60%）。`verify_labs.py` 是维护者的课程源码检查，需要 JDK 17、Python 3 与 Maven：验证新增独立 Java 程序、Python 实验、文档中的 Maven 工程和 JUnit 测试；访客网页运行无需这些环境。虚拟运行器检查源码预处理、资源哈希与纯浏览器架构；逐行释义检查语义回归，高亮检查五种语言的着色、原文保留与转义；静态服务器检查无执行 API、WASM 类型与缓存。浏览器执行记录见运行能力报告；模拟检查覆盖课程窗口、排序、字节码、文件头、协议、XOR 与代码覆盖清单。验证在临时目录创建文件，不污染课程目录。

`verify_scenario_lessons.js` 专门守卫系统设计、天文学、逆向反诈与 Agent 上下文四篇的可读源：它先重新生成 `content/design.js`、`content/cosmos_astro.js`、`content/reverse_phishing.js` 与 `content/frontier_ai.js` 并断言与仓库中的文件一致（源文件改了却没重新生成就报错），再用 JDK 17 以 `--release 8` 编译运行每一块可运行的 Java、用 Python 3 运行每一块 Python、用随站的 sql.js 运行每一块 SQL，把真实输出与正文里的输出块逐字节比对。

新增课程的可读编辑源保存在 `scripts/build_learning_content.py`、`scripts/build_reverse_labs.py`，修改后重新生成：

```shell
python scripts/build_learning_content.py
python scripts/build_reverse_labs.py
```

系统设计、天文学、逆向反诈与 Agent 上下文篇的可读源是 Markdown：

```shell
node scripts/build_design_module.js
node scripts/build_astro_lessons.js
node scripts/build_reverse_lesson.js
node scripts/build_ai_lesson.js
```

网站运行不需要执行生成脚本。`verify_domain_example.py` 是维护者回归检查,验证域名示例的实际输出与正文一致,并覆盖形近字符、全角、大小写及伪装后缀等 14 种输入；网页仍使用内置 Pyodide 执行。字体来源与许可证见 `assets/fonts/README.md`；新增文字后可用 `scripts/subset_font.py` 重建字集（需要 fonttools 和 brotli）。

原有 131 章布局已在 320、390、768、1440px 宽度逐章检查；新增真实世界 14 章已在桌面、390px、320px 检查。具体范围与限制见 `docs/optimization-report.md`。已有内容中的全部代码并未逐一执行，不再宣称所有输出都来自实测；日志、伪代码和依环境变化的结果应按正文说明理解。
