"""Reproducible, local reverse-engineering lessons and chapter-specific evidence guides."""
from pathlib import Path
import json
from build_learning_content import chapter

ROOT = Path(__file__).resolve().parents[1]

DEPTH = {
'r01': r'''
## 从“工具清单”走向一份可复核的分析记录

先问自己到底要回答什么：文件属于哪种格式？某个输入为什么被拒绝？应用为什么启动失败？问题越具体，越容易知道应该收集哪些证据。不要一开始就同时打开十种工具，否则很容易把“看到了很多窗口”误认为“理解了程序”。

建议按四步开展第一次分析：① 记录样本来源、文件名、大小、SHA-256 与工具版本；② 只读检查头部、字符串、导入/引用信息；③ 写出一个能被证伪的假设；④ 对自己编译的程序做一次受控实验，然后记录假设是否成立。本模块新增的后三章提供了可直接创建的样本，不需要寻找来源不明的可执行文件。

| 记录项 | 好的记录 | 不足的记录 |
| --- | --- | --- |
| 研究问题 | 为什么输入 2 返回 retry？ | 学习逆向 |
| 静态证据 | score 方法偏移 0 读取参数，偏移 2 乘 3 | 好像有加密 |
| 动态证据 | 同一构建分别输入 2/3，输出 retry/ok | 点了几次能用 |
| 结论范围 | 此样本的边界为 3，还未验证溢出输入 | 这个软件没有安全性 |

注意 shell 平台差异：file、xxd、strings 是 Unix 风格工具，Windows PowerShell 不一定自带。不要因为命令不存在就重装 JDK。可使用后面的 Python 标准库只读实验，或者明确在 WSL/Linux 执行。APK 是压缩容器，直接对整个压缩包跑 strings 不能保证找到 DEX 内部的字符串；应先识别容器并解压自己构建的样本，再观察具体文件。

### 一次分析的停止条件

当证据足以回答原来的问题，就可以结束这轮实验。把“不知道”留在报告里，例如“没有执行网络行为，无法判断此字符串是否实际被使用”。逆向恢复的是可观察结构和行为，通常不能恢复原始注释、所有变量名、作者意图或完整构建环境。能够说明限制，比给一个过度肯定的结论更专业。
''',
'r02': r'''
## 纸上推演：从字节、寄存器到一个函数的结果

把“读到四个字节”和“读到一个数字”分开。字节 78 56 34 12 按小端无符号 32 位解释是 0x12345678；同样的四个字节换成浮点格式会成为另一个值。数值类型、位宽、有无符号、字节序是四个独立条件，不能只凭屏幕显示的 100 就推断内存里一定是四字节整数。

```python
import struct

data = bytes.fromhex('78 56 34 12')
print(hex(int.from_bytes(data, 'little')))
print(hex(int.from_bytes(data, 'big')))
print(struct.unpack('<i', bytes.fromhex('ff ff ff ff'))[0])
print(struct.unpack('<I', bytes.fromhex('ff ff ff ff'))[0])
```

```output
0x12345678
0x78563412
-1
4294967295
```

读汇编先确定目标架构和调用约定。Windows x64 常用 RCX、RDX、R8、R9 传前四个整数/指针参数；Linux x86-64 System V 常用 RDI、RSI、RDX、RCX、R8、R9。ARM64 又是另一套。若把 Linux 的第一个参数默认当 RCX，后面的推理很可能全错。

### 不要逐字翻译指令，先追踪数据来源

对一个计算“输入乘三再加一”的函数，先标出参数从哪里进入、结果从哪里返回，再追踪算术和分支。lea 不必总解释为“取某个变量的地址”，编译器常用它进行整数运算；cmp 通常更新标志位，不把比较结果直接写成 0/1；后续有符号跳转与无符号跳转使用不同的标志条件。

练习时先为每条指令写“读什么、改什么”，再手算两组输入。最后对自己编译的同一构建做动态验证。优化器可能内联函数、删除栈帧指针、合并表达式，所以“每个函数一定有 push rbp / mov rbp,rsp”不是通用规则。先用未优化版本认识栈，再比较优化构建，能避免把教学模板当成硬件定律。
''',
'r03': r'''
## 地址换算必须先问：地址属于哪个坐标系

磁盘文件偏移是从文件开头数多少字节；RVA 是相对模块映像基址的地址；VA 是进程虚拟地址。ASLR 可能改变加载基址，因此同一段代码的 VA 跨运行变化，并不意味着文件内容变化。先写清坐标系，再做任何加减。

PE 某节的 VirtualAddress=0x1000、PointerToRawData=0x400、SizeOfRawData=0x600。RVA=0x1234 位于这个节的文件映射范围内，则文件偏移为 0x1234-0x1000+0x400=0x634。这个公式有前提，不能对所有 RVA 生搬硬套：如果位置落在节的零填充尾部，内存中有空间，磁盘却未必存在对应字节。

| 情形 | 能不能直接用节换算公式 |
| --- | --- |
| RVA 落入该节且差值小于原始数据大小 | 可继续检查文件边界后换算 |
| RVA 在映像头部 | 按头部映射单独处理 |
| 只存在于虚拟大小中的零填充区域 | 没有可读取的原始文件字节 |
| 算出的偏移超过文件末尾 | 数据损坏或解析条件错误，应停止 |

ELF 中 section 主要服务链接和分析，segment 描述运行时加载映射。去掉 section header 的文件仍可能执行，所以“没有节表”不能等同于“不是有效 ELF”。class 的多字节整数主要按大端读取，而 PE 常用小端；解析器若沿用同一字节序，会把版本号和偏移全读错。

### 用边界检查保护解析器

读取偏移之前先检查剩余长度；读取表项前验证 count、entry_size 及它们的乘积是否越界；遇到不支持的版本明确报错，不凭猜测继续读取。新增的 r17 章用人工生成的最小字节夹具演示 PE 头检查，它只是格式实验，不是完整 Windows 加载器。能识别魔数，不代表文件一定可执行、可信或无恶意。
''',
'r04': r'''
## 静态分析跟做：给“看不懂的函数”建立证据链

练习对象使用自己编译的简单函数：输入数量，数量小于 3 输出 retry，否则输出 ok。第一轮保留源码和调试符号，确认工具导入配置正确；第二轮再隐藏源码，只依据产物分析。这样你能区分“自己不会分析”和“导入时选错架构”。

导入后按顺序完成：确认位数/字节序 → 等待自动分析完成 → 搜索 ok/retry 字符串 → 查看字符串交叉引用 → 找到引用函数 → 在反汇编与伪代码之间核对比较和跳转 → 把函数重命名为有证据支持的名字，比如 checkQuantity，而不是一开始就猜它是 decrypt。

### 在记录里同时保留“事实”和“推断”

事实可以是“同一函数引用两个输出字符串”“某分支比较输入与常数 3”；推断是“这里可能是数量门槛”。再用输入 2、3、4 运行自己构建的程序，观察行为是否对应。一个字符串可能在错误处理、测试代码甚至不可达代码里出现，仅有字符串本身不能证明该路径实际执行。

伪代码不是原始源码。反编译器猜测类型和控制结构，指针被误识别为整数时，后面的所有索引表达式都会变得古怪。先根据调用约定和指令宽度纠正类型，再看伪代码是否变清楚；不要为了一段漂亮的 C 语句忽略底层实际的有符号比较。

| 卡住的位置 | 下一条低成本验证 |
| --- | --- |
| 函数名都是自动生成的 | 从字符串引用、导入函数和调用者恢复职责 |
| 伪代码显示奇怪强转 | 核对位宽、符号性、函数签名 |
| 找不到 main | 区分入口包装、运行时启动代码和业务函数 |
| 优化后函数消失 | 检查是否被内联，比较未优化构建 |

本章验收应是“一页带引用关系的函数行为说明”，而不是工具安装截图。保存工程数据库方便续做，同时记录原始样本哈希，避免下次拿了不同构建还沿用旧地址。
''',
'r05': r'''
## 动态验证：先观察路径，不改判断结果

把目标问题缩成“输入 2 与 3，哪条判断第一次产生不同结果”。在自己的程序上给业务函数入口设断点，分别记录参数、关键比较、返回值。单步时先预测下一条指令会改变哪个寄存器，再执行并核对；这能训练读指令，而不是只会按 F8。

| 位置 | 记录内容 | 作用 |
| --- | --- | --- |
| 函数入口 | 构建哈希、参数值、线程 | 证明比较的是同一个输入环境 |
| 条件跳转之前 | 比较的两个值、相关标志 | 解释为什么选择某个分支 |
| 返回之前 | 返回寄存器或返回对象 | 检查推断与实际结果是否一致 |

软件断点通常通过插入陷阱指令暂停；硬件断点利用处理器调试资源，数量和可监视长度受平台限制。数据断点回答“谁修改了这里”，但对象移动、地址重用、表达式优化都会影响观察对象。先确认断点绑定的确实是当前对象的存储位置。

### 为什么一边调试一边修改会让结论变弱

改返回值或跳转能验证某条路径“如果成立会怎样”，却不能证明程序原来就会这样运行。报告里分别写“原始行为”和“实验干预后的行为”。学习阶段优先用普通输入触发两条路径，把断点用于观察；后面的新增实验用 JDK 自带 jdb，不需要更改第三方程序或绕过任何实际保护。

如果断点不命中，先查是否运行了旧产物、目标函数被内联、程序提前退出或断点设在另一模块版本。重编译会使偏移失效，ASLR 会使绝对地址变化。线上多线程程序暂停还会改变时序，因此在调试器里“问题消失”不能证明并发 bug 已被修好。
''',
'r06': r'''
## 值为什么看起来相同，实际上却不是同一个字段

把实验限制在自己编写的计分器：score 从 100 开始，输入 add 后加 5，输入 reset 后恢复 100。先在源码级调试器里观察字段，再理解内存扫描为什么会出现许多候选。一个进程里可能同时保存真实分数、界面文字“100”、旧对象、日志缓冲区和临时计算结果，它们有相同数值却承担不同角色。

连续记录 100 → 105 → 110，只能缩小候选，不能单凭一次命中确定字段身份。验证身份需要回答：变化时机是否一致？读写者是谁？重新创建计分器后候选是否仍然属于当前对象？界面刷新后是否保留？这些问题也适用于定位普通业务程序的脏状态。

### Java 对象不能照搬 native 指针直觉

Java 引用不保证是可直接使用的机器地址。压缩指针、GC 移动对象、JIT 优化会让“固定地址加字段偏移”不适合作为普通 Java 应用逻辑。JOL 展示的是特定 VM 配置下的布局观察，不能证明某条跨重启地址链永久有效。针对自己的 Java 程序，优先用字段断点、堆转储和对象身份确认。

| 实验观察 | 更稳妥的解释 |
| --- | --- |
| 修改某个数后画面短暂变化 | 可能只改了显示缓存 |
| 下一次同步恢复旧值 | 另一个状态源覆盖了本地副本 |
| 重启后旧地址无效 | 基址、分配位置或对象生命周期发生变化 |
| 数值变化却扫不到 | 位宽、浮点表示、编码或观察对象可能错误 |

把本章的最终产物写成“状态源与展示层的关系图”。这比记住某款游戏某个版本的偏移更有迁移价值。服务端权威的业务数据不会因为客户端某段内存被改，就自动获得合法权益；真正安全的系统要独立验证操作及最终状态。
''',
'r07': r'''
## 从防守角度拆开“看见”这件事

客户端能够画出角色，说明它获得了某些角色数据；但“服务器发送过数据”“当前应当允许显示”“玩家实际看到”是三个不同条件。理解这个差异，比学会画一个方框更接近反作弊设计的核心。

用自己生成的三个点练投影即可，不需要读取任何游戏进程。世界坐标乘观察投影矩阵得到齐次坐标 (x,y,z,w)，再除以 w 得到标准化设备坐标。w 很小或位于相机后方时需要剔除，否则会出现巨大方框、镜像或除零。屏幕坐标还需要考虑视口大小、Y 轴方向、DPI 与窗口缩放，不能把一套像素常量用于所有设备。

### 服务端少发数据，客户端减少不必要信任

如果不可见敌人的精确坐标不应被知道，就应评估兴趣区域管理与可见性裁剪，而不是只依赖客户端“请不要显示”。不过服务端也需要平衡延迟、声音、预测和状态同步，不能简单宣称“只发可见对象就完全解决作弊”。设计需要明确威胁模型、允许误差和游戏体验代价。

| 检测信号 | 可以支持什么判断 | 不能单独证明什么 |
| --- | --- | --- |
| 不合理命中率/反应时间 | 值得进一步审查 | 某一位玩家一定作弊 |
| 异常模块或句柄 | 存在需调查的访问路径 | 所有外部读取都能发现 |
| 客户端完整性异常 | 本地环境可能被修改 | 服务器状态已经被破坏 |

先用标注过的本地测试数据衡量误报、漏报与延迟，再决定如何处置。辅助功能、录屏、叠加显示等正常软件也可能出现相似信号。把检测等同封禁会伤害正常用户；将多种证据组合、保留复核路径才是工程问题。
''',
'r08': r'''
## 字节码阅读的顺序：先描述符，再操作数栈

看到 score:(I)I，先翻译为“接收一个 int，返回 int”。J 是 long，D 是 double，V 是 void，L...; 是引用类型，[I 是 int 数组。方法描述符比变量名更可靠，混淆通常不会改变调用必须遵守的类型约定。

```text
方法：static int score(int n) { return n * 3 + 1; }
局部变量槽 0：n
iload_0   栈 [] → [n]
iconst_3  栈 [n] → [n,3]
imul      栈 [n,3] → [3*n]
iconst_1  栈 [3*n] → [3*n,1]
iadd      栈 [3*n,1] → [3*n+1]
ireturn   返回栈顶 int
```

静态方法没有 this，实例方法的槽 0 通常是 this，参数从后续槽开始；long/double 在局部变量表中占两个槽。不是每个 iload_0 都代表第一个显式参数，也不是所有值都只占一个槽。

### 把“看反编译源码”变成“验证某个语义”

分别编译带/不带调试信息的同一源文件，用 javap -c -p -s -l 对照。LocalVariableTable 可能告诉你变量名，但去掉调试信息后仍可读描述符和指令。反编译器输出的变量名和 for/while 结构可能是恢复出来的近似表达，不能用来证明原作者写的是哪种语法。

再观察 try/finally 的异常表、lambda 与字符串拼接的 invokedynamic。invokedynamic 不是“动态生成任意代码”的同义词，它通过引导方法建立调用点；不同 JDK 和编译目标可能产生不同实现。新增 r16 章会把从源码、描述符、指令、输入输出到报告的整个链条完整走一遍。

本章自检：能否不运行先手算 score(2) 与 score(3)，并在看见分支时写出每条路径上的操作数栈？如果还做不到，先停在这一个函数练习，没必要同时去背全部 JVM 指令表。
''',
'r09': r'''
## 可复现实验条件：先用自己的 debug APK 建基线

准备 Android Studio、Android SDK Build Tools、一个模拟器和自己创建的 Empty Activity 项目。记录包名、minSdk/targetSdk、构建类型、签名证书摘要和 APK 哈希。第一轮直接安装原始 debug APK 并启动，确认应用本身正常，再讨论拆包与重建。

APK 是容器而不是单一代码文件。解压可看到文件清单，但 AndroidManifest.xml 常是二进制 XML，resources.arsc 是资源表，classes.dex 是字节码；用普通文本编辑器直接打开不能期待都能读懂。JADX 主要帮助阅读 DEX 的近似源码，apktool 擅长资源与 smali 的解码/重建，二者不是“任选一个就覆盖所有格式”。

### 不改业务逻辑，先完成一次资源往返实验

在自己的应用中准备一个固定标题“本地实验”。通过工具解码副本，只修改一个文本资源，构建后对齐、使用实验密钥签名，再验证签名。最后在可重置的模拟器里安装。目标是理解构建和身份链，而不是修改第三方应用权限或校验。

| 症状 | 先核对的证据 |
| --- | --- |
| 同包更新失败 | 安装包与已安装应用的签名证书是否一致 |
| 安装成功但启动崩溃 | adb logcat 中第一条相关异常和 ABI |
| 资源重建失败 | 工具版本、资源引用和框架依赖 |
| 找不到某个类 | multidex、代码裁剪、动态模块或 native 实现 |

现代 APK 签名 v2/v3 位于 APK Signing Block，不能只检查 META-INF 就判断是否签名。签名后再改内容会破坏签名，所以对齐与签名顺序要依据具体 Build Tools 文档。不要把实验签名密钥误用于正式发布，也不要为了实验覆盖手机里的真实应用数据。

最终报告保留原始/重建哈希、工具版本、证书摘要、安装结果与变化截图。两个 APK 大小不同并不能说明行为改变；真正的验收是应用按预期启动且只有计划中的资源变化。
''',
'r10': r'''
## 找到 JNI 边界：先连通 Java 声明与 native 实现

遇到 native 方法时，不要继续在 Java 伪代码里寻找一个不存在的方法体。先记录完整类名、方法名和描述符，再确认库通过哪个 System.loadLibrary 加载。APK 的 lib/arm64-v8a 与 lib/x86_64 面向不同 ABI，模拟器架构不匹配会直接导致加载失败。

JNI 可通过约定导出名关联，也可在 JNI_OnLoad 中使用 RegisterNatives 动态注册。搜不到长长的 Java_package_Class_method 导出名，不代表 native 方法不存在；要查注册表中“名称、描述符、函数地址”的关系。C++ 符号还可能经过名称修饰，导出表只是线索之一。

### ARM64 参数别从 x86 经验硬套

一般整数/指针参数从 x0-x7 传递，返回值常在 x0/w0，具体仍以 ABI 和函数类型为准。JNI 方法还接收 JNIEnv* 与 jobject/jclass 等隐藏参数，所以 Java 层的第一个显式 int 不一定在你直觉里的第一个寄存器。jstring 也不是可以直接当 char* 读的普通 C 字符串。

| 问题 | 应该收集什么 |
| --- | --- |
| UnsatisfiedLinkError | 缺库、缺符号还是注册失败的具体消息 |
| 只在某设备崩溃 | ABI、系统版本、库构建、native 崩溃栈 |
| Java 代码只剩调用入口 | so 导出/注册关系，而不只是继续搜索 DEX |
| 怀疑加固 | 包结构、加载路径、运行现象的组合证据 |

“加固后一定能在某个时刻拿到完整原始 DEX”不是通用事实。实现可能只按需处理部分代码、依赖 native 虚拟化或改变表示，观察到可执行行为不等于能恢复完整原工程。学习先用自己 NDK 构建的加法函数，比较声明、注册、反汇编与运行结果；先建立跨边界的数据流，再研究复杂保护机制。
''',
'r11': r'''
## 插桩先做观测：比较插入前后的同一条调用

把实验目标写成“记录我自己的 Calculator.add 入参、返回值和耗时”，而不是先改变结果。原始调用 add(2,3) 返回 5，插桩后仍应返回 5。只有外部可观察行为保持一致，才能把新增日志当作对原程序的测量。

方法名不够定位一个调用，必须加上所属类、参数类型和类加载器。重载方法可能同名不同参，同一个类名也可能由不同加载器定义。attach 面向已经运行的进程，spawn 从启动阶段介入；若要观察初始化路径，晚附加就可能错过关键事件。

### 自己调用自己：插桩最常见的递归陷阱

包装方法中若再次通过同一个已替换入口调用，就会无限递归。应明确保留原始调用句柄，确认使用的是预期重载，并在异常时保持原有异常语义。日志打印也有成本，主线程频繁输出可能改变时序，导致原来没有的卡顿或死锁。

| 对照实验 | 预期 |
| --- | --- |
| 不插桩 | 返回 5，无观测日志 |
| 只记录输入输出 | 返回仍为 5，多一条观测记录 |
| 输入导致业务异常 | 异常类型/传播规则与基线一致 |
| 关闭观测 | 恢复基线，不残留重复包装 |

运行时版本、ABI 和工具版本不匹配会导致会话失败，先核对这些，再分析应用逻辑。不要为了让工具连上就随意关闭设备安全设置。普通 Java 场景也能先用代理、AOP 或 JDK 调试器理解“在调用边界观察”的思想，再迁移到自己的 Android 实验程序。

本章报告要写明观测点、漏掉的时间段以及工具对时序的影响。测量总会影响被测对象，“加了日志以后正常了”反而可能是并发问题的线索。
''',
'r12': r'''
## 从一条消息变成一条字节流：协议分析最容易漏的台阶

TCP 提供有序字节流，不保留应用层消息边界。一次 send 不保证对端一次 recv 完整收到；两条消息可能一起到，一条也可能分多次到。所谓“粘包/半包”不是 TCP 错了，而是应用没有定义或正确解析帧边界。

给本地实验协议规定：前 2 字节是大端无符号长度，接着是 UTF-8 消息体，长度最大 1024。接收端先累计满头，再检查长度范围，再等待足量消息体，消费一帧后保留剩余字节。新增 r18 章提供完全离线的解析器，用同一批字节模拟任意拆分与合并，无需连接真实服务。

### 抓包看到的东西与看不到的东西

看到 TCP 连接和 TLS 握手，不代表能读到 HTTP 正文；看到域名线索，不代表所有请求都使用了那个主机。应用层内容加密时，应该在自己的测试应用/服务中开启受控日志或使用开发者提供的调试方式，保持安全配置与实验边界清楚。

| 证据 | 可支持的结论 | 常见过度推断 |
| --- | --- | --- |
| 本地抓包有重传 | 链路或接收确认存在异常线索 | 必然是服务端程序慢 |
| HTTPS 正文不可读 | 当前采集位置没有明文可见性 | 一定使用了额外自定义加密 |
| App 拒绝测试代理证书 | 存在信任策略差异，需要继续定位 | 必然只有 Pinning 这一种原因 |

签名和加密也要分开：哈希不是加密，编码不是加密；MD5(参数+固定盐)不等于可靠的消息认证。自己设计协议时优先标准认证机制并考虑时间窗、随机数和重放，不能只靠一个藏在客户端的常量。分析报告记录字段位置、长度、字节序、编码、校验覆盖范围和未知字段，不要只留下“抓到了一个包”的截图。
''',
'r13': r'''
## 解题记录应该保留推导，不只保留最后的字符串

先把题目输入转换拆成确定步骤，例如 UTF-8 编码 → 每字节 XOR 0x23 → 逆序。逆向时按相反顺序撤销：先逆序，再 XOR。XOR 是自逆操作，逆序也自逆，但两步的组合顺序不能凭直觉交换。每撤销一步就检查中间字节，而不是一口气写十行脚本后只看最终输出。

```python
source = b'JAVA'
encoded = bytes(x ^ 0x23 for x in source)[::-1]
decoded = bytes(x ^ 0x23 for x in encoded[::-1])
print(encoded.hex())
print(decoded.decode('ascii'))
assert decoded == source
```

```output
62756269
JAVA
```

### 可解约束不等于现实路径一定可达

符号执行把输入当作变量，将分支转成约束求解。你仍需处理输入长度、字符范围、整数溢出、外部调用和状态初始化。求解器给出的模型如果不满足真实程序的前置条件，可能无法实际运行到目标分支。最终必须把候选输入交给原始、未修改的练习样本验证。

比较“理解校验算法”和“修改分支让它总成功”：后者可以展示控制流干预，却没有恢复原校验的语义，也不能证明拿到了有效输入。报告把两种实验分开，保留原始哈希与操作副本，防止把修改后的样本误当成原题。

遇到复杂题先做切片：从关键比较向前追踪输入相关的数据流，暂时放下不影响结果的界面、日志、初始化噪声。设置时间预算，记录每个已排除假设。迁移能力来自识别数据表示和变换，不来自背某个工具的按钮位置。
''',
'r14': r'''
## 不运行未知样本，也能完成第一份可信的静态报告

从自制无害样本开始，里面只放一个实验标记字符串 LAB_ONLY_NO_NETWORK。记录来源、大小和 SHA-256，再观察格式、导入项、可读字符串和元数据。不要因为字符串出现一个 URL 就断言程序已经外传数据，也不要因为没有 URL 就断言它没有联网能力。

### 区分观察、关联与确认

“文件包含域名文本”是观察；“该域名曾被报告用于某活动”是外部关联；“该构建在受控环境访问该域名”才是行为证据。这三种结论需要不同的数据来源。哈希标识某个具体文件，不代表同一家族所有变种；签名存在也不等于发布者或文件行为可信。

| 证据项 | 报告应包含 |
| --- | --- |
| 样本身份 | 哈希算法、完整摘要、文件大小 |
| 分析环境 | 工具版本、是否执行过、可见性限制 |
| 静态发现 | 偏移/引用关系，避免只贴可疑字符串 |
| 检测规则 | 命中依据、预期误报、无害对照集结果 |
| 待确认问题 | 需要哪一种额外证据才能判断 |

YARA 等规则要同时对正样本与干净对照测试。只匹配“http”或通用运行库字符串会产生大量误报；把某个文件的所有字节写成规则，又会对轻微变化完全失效。规则质量在稳定区分能力，不能只看“我的一个样本命中了”。

后续若需要真实恶意行为分析，应由具备隔离与处置能力的专业环境完成。本课程的新增实验只处理自制字节与文本，不提供恶意样本下载或运行任务。不要把家庭电脑上的“开一个虚拟机”直接当作已证明完整隔离，更不能将真实敏感文件上传到公开样本平台来换取检测结论。
''',
'r15': r'''
## 证据核实：把情绪紧迫感变成一个可执行流程

把“立刻照做，否则出事”的来电拆成四个问题：对方自称谁？要求我做什么？哪个事实可以从独立官方渠道核验？有没有要求转账、共享屏幕、交验证码或安装陌生远控？即使对方知道姓名、订单号，也不能证明其身份，因为这些信息可能来自泄漏或套取。

练习情景：自称平台客服的人准确报出订单号，要求开屏幕共享“取消自动扣费”。正确的核验不是点对方发的链接，而是结束这次联系，自己打开原平台 App 的订单/客服入口核实。不要以“我已经聊了很久，对方应该可信”替代独立验证。

### 止损不等于保证追回，也没有固定黄金窗口

应尽快停止继续付款，保留聊天、交易凭证和相关账号，联系银行/支付平台尝试止付并向警方报案。越早处理越有利，但不存在适用于所有案件的“15 分钟内必能追回”规则，也不应因为已经超过某个时间就放弃报案。资金转为虚拟资产也不等于天然不可追踪；追踪与冻结能力受平台、司法协作和具体链路影响。

在中国境内遇到紧急危险或诈骗案件可拨 110；96110 主要用于反诈预警劝阻和咨询，不应替代紧急报警。境外中国公民可通过中国领事服务网核对所在使领馆与外交部全球领事保护与服务应急热线，联系方式应以官方最新公布为准。

无法给出可信的“逃生成功率”，也不能为所有被控制情景规定一条固定行动路线。优先保障人身安全，在可行且安全时联系当地紧急服务、使领馆及可信联系人，提供可核实的位置和身份信息；避免向陌生“救援中介”继续付款或暴露求助行动。地理名单会变化，不能把国家或地区标签当作对某份工作安全性的证明。

### 每月一次的家庭演练

约定家人紧急借款须通过原有号码回拨核验，不只相信语音、视频或聊天头像；对异常请求设置短暂停顿和第二人确认。演练中不需要模拟真实转账，只记录能否找到官方入口、能否说清不提供验证码的原因。安全习惯依赖可执行流程，而不是责怪受害者“怎么这么容易相信”。
'''
}

LABS = [
chapter('r16', '完整实验一：只用 JDK 读懂一个 class 文件', 100,
        ['自制样本', 'javap', '栈推演', 'jdb 调试'], r'''
> [!info] 本章导读 · 把“理解字节码”变成一次能重做的实验
> 不安装反编译器，不下载陌生样本。你自己写 20 行 Java，先预测源码结果，再只看 class 文件，最后用 JDK 自带调试器核对。一次完成“源码 → 产物 → 静态证据 → 动态验证”的完整闭环。

## 实验环境与成功标准

JDK 17，Windows PowerShell 或 macOS/Linux 终端均可。新建独立目录 reverse-lab，确认 java、javac、javap、jdb 来自同一套 JDK。本章命令均在这个目录执行。完成后应能解释 score 的参数/返回类型、每条算术指令和 decision 的边界，并提交三组输入的验证表。

## 第一步：创建样本，先手算再运行

**先讲概念：** 读 class 文件前，先写一个足够小的样本，小到能手工算出常量池和操作数栈的变化。先手算再运行，后面的字节码才有对照物。

```java BytecodeLab.java
public class BytecodeLab {
    static int score(int n) {
        return n * 3 + 1;
    }

    static String decision(int n) {
        return score(n) >= 10 ? "ok" : "retry";
    }

    public static void main(String[] args) {
        int n = args.length == 0 ? 2 : Integer.parseInt(args[0]);
        System.out.println("score=" + score(n));
        System.out.println("decision=" + decision(n));
    }
}
```

```shell
javac -g -encoding UTF-8 BytecodeLab.java
java BytecodeLab 2
java BytecodeLab 3
```

```output
score=7
decision=retry
score=10
decision=ok
```

-g 保留调试信息，使后面能按源码行/方法设置断点；不代表改变了业务计算。n=2 得 7，小于 10；n=3 得 10，包含等号，所以走 ok。先用纸算出这个差异，后面才能判断反汇编是否支持同一个结论。

## 第二步：把描述符和操作数栈对起来

**先讲概念：** 描述符用一组字符表示字段和方法的类型，操作数栈是 JVM 执行指令时的工作区。把 javap 的输出和栈的进出对上，就能读懂每条指令在做什么。

```shell
javap -c -p -s -l BytecodeLab
```

JDK 17 的 score 关键片段如下，其他方法的常量池编号可能因编译器构建不同而变化：

```text
static int score(int);
  descriptor: (I)I
  Code:
     0: iload_0
     1: iconst_3
     2: imul
     3: iconst_1
     4: iadd
     5: ireturn
```

descriptor 的 (I)I 表示一个 int 参数、返回 int。score 是 static，局部变量槽 0 对应 n。读取 n，压入 3，乘法消费两个操作数并压回乘积，再加 1，最终返回 int。偏移 0、1、2 是此方法字节码内的偏移，不是进程内存地址，也不是源文件行号。

在 decision 中找到调用 score 的 invokestatic，随后找到 10 与条件跳转。不要只背 if_icmplt 的名字：直接写出栈顶两个值及分支条件，再映射到源码的 >=。编译器常把“失败分支”作为跳转目标，所以指令看起来可能与源码条件反向。

## 第三步：隐藏变量名，判断还能知道什么

**先讲概念：** 调试信息（局部变量表、行号）不是运行必需，删掉后程序照跑，但变量名和源码行号会消失。这个实验用来理解“可读性信息”和“执行信息”的边界。

```shell
javac -g:none -encoding UTF-8 BytecodeLab.java
javap -c -p -s -l BytecodeLab
```

这次缺少行号/局部变量调试表，但方法描述符和算术行为仍在。你可能不能知道参数原来叫 n，却仍能判断它乘 3 再加 1。把“原始命名无法恢复”和“行为不可分析”分开，是阅读混淆产物的第一步。

## 第四步：重新带调试信息编译，用 jdb 观察

**先讲概念：** 带调试信息重新编译后，用 jdb 设断点、看栈帧和局部变量，就能把静态字节码和动态执行对应起来。观察点要选在状态变化前后。

```shell
javac -g -encoding UTF-8 BytecodeLab.java
jdb -classpath . BytecodeLab 3
```

启动 jdb 后，在它自己的提示符中逐条输入以下命令，不是在外面的 PowerShell 中输入：

```text
stop in BytecodeLab.score
run
locals
where
step
cont
```

stop in 按方法设断点；locals 在暂停现场显示参数；where 显示当前调用栈。score 可能被 main 和 decision 各调用一次，所以继续后再次停在同一方法是正常的。完成观察后用 cont 继续，直到程序退出，再用 exit 结束会话。

## 第五步：边界与失败输入

| 输入 | score | decision | 解释 |
| --- | --- | --- | --- |
| 2 | 7 | retry | 未到阈值 |
| 3 | 10 | ok | 等号包含在成功分支 |
| 4 | 13 | ok | 超过阈值 |
| abc | 不产生正常结果 | NumberFormatException | main 解析整数失败 |

int 算术有溢出，不能据此证明所有大整数输入都满足数学上的单调关系。若需求要求任意大整数，应更换表示并定义范围；本实验只验证表中输入。对实验输入记录明确范围，比泛泛说“所有情况都对”可靠。

## 排错与验收报告

找不到主类先检查当前目录和 -classpath；locals 提示没有信息则确认最后一次编译用了 -g；断点停在与源码不符的位置先重新编译并核对当前源文件。保存 javac -version、源文件与 class 哈希、score 的逐指令栈表、三组验证输出和一项尚未验证的限制。

## 面试速记

- 描述符提供方法类型，调试信息提供可选的源码映射。
- 静态方法槽 0 是第一个参数，实例方法通常为 this。
- 方法字节码偏移、文件偏移和虚拟地址属于不同坐标系。
- 伪代码是解释，指令与真实运行是核对证据。
- 结论要注明构建、输入范围和未验证限制。
'''),
chapter('r17', '完整实验二：用 Python 写一个有边界检查的文件头检查器', 110,
        ['只读解析', 'class/PE', '截断输入', '负面用例'], r'''
> [!info] 本章导读 · 为什么解析器不能“看到 MZ 就算成功”
> 格式标记只是入口。一个只有两个字节的文件也能以 MZ 开头，但它显然不是可加载的 Windows 程序。本实验用自己构造的无害字节夹具练习偏移、字节序和截断检查，不执行任何产物。

## 实验条件与范围

Python 3.10+ 标准库即可，不需要 pip。准备上一章的 BytecodeLab.class。本解析器只读取头部，不能代替完整 class/PE 校验，更不能判断文件是否安全。pe_fixture.bin 是人工夹具，没有完整节表、代码或加载语义，绝不用于执行。

## 第一步：实现一个严格的读取函数

**先讲概念：** 解析二进制文件先要有边界检查：每次读固定长度前，确认剩余字节足够，否则就拒绝，而不是让解析器越界。先实现一个严格的读取函数，后面所有解析都建立在它上面。

```python inspect_header.py
from pathlib import Path
import hashlib
import struct
import sys


def need(data, offset, size):
    if offset < 0 or size < 0 or offset > len(data) - size:
        raise ValueError('truncated or out-of-range input')
    return data[offset:offset + size]


def describe(data):
    if data.startswith(bytes.fromhex('ca fe ba be')):
        need(data, 0, 10)
        minor, major, cp_count = struct.unpack('>HHH', data[4:10])
        return f'class major={major} minor={minor} constant_pool_count={cp_count}'
    if data.startswith(b'MZ'):
        need(data, 0x3c, 4)
        pe_offset = struct.unpack('<I', data[0x3c:0x40])[0]
        if need(data, pe_offset, 4) != b'PE\0\0':
            raise ValueError('bad PE signature')
        machine, sections = struct.unpack('<HH', need(data, pe_offset + 4, 4))
        return f'PE machine=0x{machine:04x} sections={sections}'
    return 'unknown format'


def main():
    if len(sys.argv) != 2:
        raise SystemExit('usage: python inspect_header.py FILE')
    path = Path(sys.argv[1])
    if path.stat().st_size > 16 * 1024 * 1024:
        raise SystemExit('lab limit: input must be <= 16 MiB')
    data = path.read_bytes()
    print('size=' + str(len(data)))
    print('sha256=' + hashlib.sha256(data).hexdigest())
    try:
        print(describe(data))
    except ValueError as error:
        raise SystemExit(str(error))


if __name__ == '__main__':
    main()
```

need 先检查边界，再取切片。Python 切片越界经常只返回较短结果，不会像某些数组访问那样立刻报错，所以不能把“没有异常”当作长度足够。16 MiB 是本实验的资源上限，避免不小心把巨大文件一次读入内存。

## 第二步：对自己的 class 文件运行

**先讲概念：** 用自己生成的 class 文件做输入，能同时验证解析器的正确性和健壮性。先看魔数、版本、常量池计数是否符合规范，再逐步深入。

```shell
python inspect_header.py BytecodeLab.class
```

最后一行的 major 在 JDK 17 默认编译下为 61；大小、哈希和常量池数量取决于源文件及编译选项，不能照抄别人的值。使用 --release 11 编译时 major 将变成 55，即使运行 javac 的 JDK 本身是 17。格式版本与工具版本不能混为一谈。

## 第三步：生成一个不会执行的 PE 头夹具

**先讲概念：** 测试坏数据要构造“看似合法、实际越界”的样本。手工拼一个 PE 头夹具，故意把某个长度字段改大，观察解析器是否在越界前拒绝。

```python make_fixture.py
from pathlib import Path
import struct

data = bytearray(0x88)
data[0:2] = b'MZ'
struct.pack_into('<I', data, 0x3c, 0x80)
data[0x80:0x84] = b'PE\0\0'
struct.pack_into('<HH', data, 0x84, 0x8664, 1)
Path('pe_fixture.bin').write_bytes(data)
print('fixture bytes=' + str(len(data)))
```

```shell
python make_fixture.py
python inspect_header.py pe_fixture.bin
```

生成器打印 fixture bytes=136。检查器最后一行应为：

```output
PE machine=0x8664 sections=1
```

0x3c 是 DOS 头中的 e_lfanew 位置，其中保存 PE 签名的文件偏移。先跳到 0x80，再验证 PE\0\0，之后读取 Machine 与节数量。0x8664 表示 x86-64。只读取了这几项，不代表已经验证完整 COFF/Optional Header 和节数据。

## 第四步：证明解析器能拒绝坏数据

**先讲概念：** 拒绝坏数据的能力要靠断言证明：同一个解析器，对合法样本给出预期结构，对每一类损坏样本都抛出明确错误。测试覆盖的是边界，不是顺利路径。

```python test_header.py
import struct
import unittest
from inspect_header import describe


class HeaderTest(unittest.TestCase):
    def test_class_header(self):
        data = bytes.fromhex('ca fe ba be 00 00 00 3d 00 02')
        self.assertIn('major=61', describe(data))

    def test_truncated_dos_header(self):
        with self.assertRaises(ValueError):
            describe(b'MZ')

    def test_pe_offset_outside_file(self):
        data = bytearray(64)
        data[:2] = b'MZ'
        struct.pack_into('<I', data, 0x3c, 0xffffffff)
        with self.assertRaises(ValueError):
            describe(data)

    def test_unknown_is_not_called_safe(self):
        self.assertEqual('unknown format', describe(b'ordinary text'))


if __name__ == '__main__':
    unittest.main()
```

执行 python -m unittest test_header -v，应四项通过。给解析器一个截断样本会失败，给普通文本返回 unknown format。unknown 只表示不支持当前格式，不能解释为“安全”或“无恶意”。

## 思考：怎样扩成真正的解析器

下一步可以增加完整 COFF 头、可选头大小与节表边界检查，再实现有前提的 RVA→文件偏移。每增加一个字段，同时增加正常、截断、极端长度用例。不要先把所有格式字段都读出来，最后才补错误处理；不可信长度会沿数据流影响之后所有读取。

## 面试速记

- 先验证长度再读取，不信任文件里的偏移和计数。
- PE 多为小端，class 多字节字段按大端，按格式分别处理。
- 魔数识别、结构校验、可执行性、安全性是四种不同判断。
- 哈希标识具体字节，不能单独证明文件可信。
- 用坏输入验证失败路径，与用好输入验证成功同样重要。
'''),
chapter('r18', '完整实验三：离线还原一个会拆分与合并的二进制协议', 100,
        ['长度前缀', '流式解析', '拆包与合包', '分析报告'], r'''
> [!info] 本章导读 · 明明发了两条消息，为什么只收到半条
> 不抓取第三方通信，也不需要配置代理。本章自己定义一个极小协议，把完全相同的字节按不同块送给解析器。你会看到“读到的块”和“业务消息”为什么不是一回事，并用测试证明解析器与分块方式无关。

## 协议约定先写清，代码才有正确标准

帧格式是 2 字节大端无符号长度 + UTF-8 消息体。长度只计算消息体的字节数，不包含头部，范围为 0~1024。空消息合法；非法 UTF-8 或超长声明使当前会话失败。实际网络程序还应有超时、累计缓冲区和连接级资源限制，本实验仅处理离线字节。

例如 OK 编码为 00 02 4f 4b；“你”在 UTF-8 中是三个字节，所以长度必须为 3，不能用 Python 字符个数 1 当作长度。这是协议分析中“看起来都是长度，实则单位不同”的常见错误。

## 实现：缓冲未完成帧，消费后保留剩余字节

**先讲概念：** 二进制协议常把一条消息拆到多个 TCP 包里，也可能一个包里有多条消息。解析器要缓冲未完成帧，消费后保留剩余字节，才能正确处理粘包与拆包。

```python frame_lab.py
MAX_BODY = 1024


def encode(text):
    payload = text.encode('utf-8')
    if len(payload) > MAX_BODY:
        raise ValueError('message too large')
    return len(payload).to_bytes(2, 'big') + payload


class Decoder:
    def __init__(self):
        self.buffer = bytearray()
        self.failed = False

    def feed(self, chunk):
        if self.failed:
            raise ValueError('decoder is closed after invalid input')
        if len(self.buffer) + len(chunk) > 65536:
            self.failed = True
            raise ValueError('lab buffer limit exceeded')
        self.buffer.extend(chunk)
        messages = []
        try:
            while len(self.buffer) >= 2:
                length = int.from_bytes(self.buffer[:2], 'big')
                if length > MAX_BODY:
                    raise ValueError('declared length exceeds limit')
                if len(self.buffer) < 2 + length:
                    break
                payload = bytes(self.buffer[2:2 + length])
                messages.append(payload.decode('utf-8'))
                del self.buffer[:2 + length]
        except (ValueError, UnicodeDecodeError):
            self.failed = True
            self.buffer.clear()
            raise
        return messages


if __name__ == '__main__':
    wire = encode('OK') + encode('你好')
    decoder = Decoder()
    print(decoder.feed(wire[:1]))
    print(decoder.feed(wire[1:5]))
    print(decoder.feed(wire[5:]))
```

```output
[]
['OK']
['你好']
```

第一次只有一个头字节，不足以知道长度，所以返回空列表；第二次凑齐 OK 帧并留下下一帧的部分头；第三次补齐第二帧。输出空列表不表示出错，也不表示连接已结束，只表示当前没有完整消息。

## 测试：把每一个切分位置都试一遍

**先讲概念：** 协议解析的边界在“切分位置”：把同一段字节流在每个可能的位置切开，逐一喂给解析器，结果都应与一次性输入一致。这是验证缓冲逻辑最直接的方法。

```python test_frame.py
import unittest
from frame_lab import Decoder, encode


class FrameTest(unittest.TestCase):
    def test_every_split_point(self):
        wire = encode('OK') + encode('你好')
        for cut in range(len(wire) + 1):
            decoder = Decoder()
            actual = decoder.feed(wire[:cut]) + decoder.feed(wire[cut:])
            self.assertEqual(['OK', '你好'], actual, 'cut=' + str(cut))
            self.assertEqual(0, len(decoder.buffer))

    def test_one_byte_at_a_time(self):
        decoder = Decoder()
        actual = []
        for byte in encode('你好'):
            actual.extend(decoder.feed(bytes([byte])))
        self.assertEqual(['你好'], actual)

    def test_empty_message(self):
        self.assertEqual([''], Decoder().feed(encode('')))

    def test_oversized_length(self):
        with self.assertRaises(ValueError):
            Decoder().feed(bytes.fromhex('04 01'))

    def test_invalid_utf8(self):
        with self.assertRaises(UnicodeDecodeError):
            Decoder().feed(bytes.fromhex('00 01 ff'))


if __name__ == '__main__':
    unittest.main()
```

执行 python -m unittest test_frame -v，应五项通过。第一项不是只挑一个看起来顺眼的分割位置，而是枚举整个字节流的所有二段切分，确保解析与读取块大小无关。

## 从实验迁移到真实协议分析

先观察同一种消息的多份样本，标出哪些字节不变、哪些随长度/内容变化，再提出长度、类型、序列号等字段假设。用新的样本验证，尤其测试中文、空内容和长度变化。一次恰好匹配可能只是巧合，不能靠一个包“猜中”整个协议。

这个协议没有认证、加密或完整性保护，不能直接拿去承担敏感业务。长度前缀解决消息边界，TLS 解决传输保密和服务端身份等问题，业务权限控制解决谁能做什么；不同层的机制不能互相替代。

## 最终分析报告：把别人能复核的东西留下

记录协议版本、字段表、字节序、长度单位、样例十六进制、解析器、成功/失败测试和未支持场景。明确“未收到完整帧”和“收到非法帧”的差别，以及连接结束时剩余半帧该如何报告。报告里的每个结论都指向一个样本或测试，不用工具截图代替推导。

## 面试速记

- TCP 是字节流，读取块不等于业务消息。
- 长度字段必须明确单位、字节序和是否包含头部。
- 不完整输入需要缓存，非法输入需要明确失败语义。
- 用不同分块方式验证同一字节流，检查协议解析不变量。
- 边界、认证、加密、业务权限各解决不同层的问题。
''')]


def build():
    script = r'''// Generated by scripts/build_reverse_labs.py
(function () {
  "use strict";
  var module = window.CONTENT.reverse;
  var additions = ADDITIONS;
  module.chapters.forEach(function (chapter) {
    if (additions[chapter.id]) chapter.content = chapter.content.replace(/\n## 面试速记/, '\n' + additions[chapter.id] + '\n\n## 面试速记');
  });
  module.chapters = module.chapters.concat(LABS);
  module.tagline = '从格式与字节码到可复核的分析实验';
  module.description = '18 章逆向学习路线：覆盖汇编、PE/ELF/class/DEX、静态分析、动态调试、Java/Android、协议与防御。原有各章补充证据推导、实验前提和排错方法；三套自制样本实验可用 JDK/Python 在本地复现。';
  module.minutes = '≈ 40 小时（含实验）';
})();
'''
    script = script.replace('ADDITIONS', json.dumps(DEPTH, ensure_ascii=False, indent=2)).replace('LABS', json.dumps(LABS, ensure_ascii=False, indent=2))
    (ROOT / 'assets/js/content/reverse-labs.js').write_text(script, encoding='utf-8')


if __name__ == '__main__':
    build()
