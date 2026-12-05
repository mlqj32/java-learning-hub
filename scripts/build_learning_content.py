"""Build the offline lesson files. No build step is required to read the website."""
from pathlib import Path
import json

ROOT = Path(__file__).resolve().parents[1]


def chapter(cid, title, minutes, points, content):
    return dict(id=cid, title=title, minutes=minutes, points=points, content=content.strip())


FOUNDATIONS = [
chapter('start01', '真正的第一课：从安装到独立运行 Hello World', 55,
        ['安装 JDK', '终端与目录', '编译运行', '错误排查'], r'''
> [!info] 本章导读 · 先让电脑听懂一句话
> 你不需要先认识八种类型、堆栈或框架。这一章只做一件事：把自己写的文字变成一个能运行的 Java 程序。第一次看到错误并不代表不适合编程；错误信息正是电脑告诉你“卡在哪一步”的线索。

## 先准备一个工作台

JDK 是开发工具箱，里面的 javac 把源文件编译成字节码，java 启动 JVM 执行字节码。编辑器用来写文字，终端用来向电脑发命令；它们都不是 Java 本身。

从 [Eclipse Temurin 官方下载页](https://adoptium.net/temurin/releases/?version=17) 选择 JDK 17。Windows 常见 Intel/AMD 电脑选择 Windows、x64、JDK 和安装程序；Apple Silicon 选择 macOS、aarch64。不要只下载 JRE，也不要把 ARM 和 x64 安装包混用。本课程基础示例以 JDK 17 为准，JDK 21 特性会单独标注。

Windows 安装时启用“Add to PATH”和“Set JAVA_HOME”（不同安装器的文字可能不同）。安装完关闭旧终端，重新打开 PowerShell。PATH 是系统搜索命令的目录清单；JAVA_HOME 指向 JDK 根目录，不是 bin，也不是 java.exe。

```shell
java -version
javac -version
```

输出中的补丁号会随安装包变化，下面只是格式示意：

```output
openjdk version "17.0.x" ...
javac 17.0.x
```

若提示找不到命令，先确认确实安装了 JDK。在 Windows 搜索“编辑系统环境变量”，进入“环境变量”，在用户 Path 中新增实际安装目录下的 bin，例如 C:\Program Files\Eclipse Adoptium\jdk-17...\bin。保留原有条目。重新打开终端后再验证。macOS/Linux 在终端用 command -v java、command -v javac 检查实际路径，按安装器说明配置 PATH，不要照抄 Windows 路径。

## 创建第一个文件：后缀名也算代码的一部分

在文档目录新建 java-lab 文件夹，用 VS Code、IDEA 或记事本创建 Hello.java。Windows 文件管理器先打开“查看 → 显示 → 文件扩展名”，确认它不是 Hello.java.txt。记事本保存时选“所有文件”和 UTF-8。

把下面整段放进 Hello.java，不要复制代码块上方的文件名标签：

```java Hello.java
public class Hello {
    public static void main(String[] args) {
        System.out.println("你好，Java！");
        System.out.println(2 + 3);
    }
}
```

先不背 public static void。只把 main 看作程序的入口，println 看作“输出一行”。双引号中的内容是文字；不加引号的 2 + 3 是计算。花括号成对围住代码，英文分号结束一条语句，中文引号不能替代英文引号。

## 运行：先到文件所在目录，再编译

在 java-lab 文件夹空白处右键“在终端中打开”。执行 dir，应该能看到 Hello.java；macOS/Linux 用 ls。工作目录相当于你当前站在哪个房间，不在文件所在房间就要写完整路径。

```shell
javac -encoding UTF-8 Hello.java
java Hello
```

```output
你好，Java！
5
```

第一条命令成功时通常不打印任何东西，而是生成 Hello.class。第二条命令用类名启动，不写 java Hello.class。改源文件后要重新编译，否则运行的仍是旧字节码。JDK 11+ 也支持 java Hello.java，但这里先练清楚“编译”和“运行”两个步骤。

## 故意犯三个错，学会读反馈

| 你改了什么 | 常见现象 | 检查方法 |
| --- | --- | --- |
| 删掉 println 后的分号 | 编译器提示需要 ; | 看报错文件名与行号，检查该行及上一行 |
| 文件名改为 hello.java，类仍叫 Hello | public 类与文件名不一致 | 大小写保持一致，文件恢复 Hello.java |
| 在别的目录执行 java Hello | 找不到或无法加载主类 | 回到 .class 所在目录，或明确指定 -cp |

错误分三类：编译错误表示代码还没变成可运行产物；运行异常表示程序启动后遇到问题；逻辑错误表示程序跑完了但结果不符合需求。后面会分别训练，不要把所有红字都归为“安装坏了”。

## 自己改需求，再进入下一课

把第一行改为自己的昵称，再加一行 10 / 3。先猜结果，重新编译后运行。结果是 3，因为两个整数相除得到整数商；想要小数可以写 10.0 / 3。现在你已经开始通过实验理解语法，而不是靠记忆截图。

## 面试速记

- 开发安装 JDK，javac 编译，java 启动程序。
- 公开类 Hello 对应 Hello.java；文件名和类名注意大小写。
- javac 成功通常没有输出；运行要使用类名。
- 修改源文件后重新编译，避免误运行旧 .class。
- 先能独立修改并运行，再研究 JVM 内部细节。
'''),
chapter('start02', '变量、判断与循环：让程序开始做决定', 80,
        ['变量与赋值', 'if/else', 'for/while', '输入与边界'], r'''
> [!info] 本章导读 · 从只会打招呼到会结账
> 上一课的程序每次输出相同内容。这次给它一张收银小票：数量可以变化，会员可以打折，还能重复统计多件商品。变量保存当前数据，判断选择路线，循环重复工作，三者就是最初的程序积木。

## 变量不是神秘的盒子，是一个有类型的名字

**先讲概念：** 变量是给一块内存起的名字，类型决定这块内存能存什么、能做哪些运算。读一段代码时先找“名字、类型、初值”三件事，再看它在哪儿被修改；名字本身不会变，变的是它代表的那块空间里的值。

```java Receipt.java
public class Receipt {
    public static void main(String[] args) {
        int priceFen = 1800;
        int count = 2;
        int totalFen = priceFen * count;
        System.out.println(totalFen);
        count = 3;
        System.out.println(totalFen);
        totalFen = priceFen * count;
        System.out.println(totalFen);
    }
}
```

```output
3600
3600
5400
```

int 表示整数，priceFen 是名字，= 是把右边的计算结果交给左边。totalFen 不是 Excel 的实时公式：第一次赋值完成后，它只保存当时的 3600。改变 count 不会自动重算 totalFen。程序按语句顺序一步步执行，这是理解复杂代码之前最重要的直觉。

局部变量必须先赋值再使用。后面数据类型表中的“默认值”主要适用于字段和数组元素，不能套在 main 里的未赋值局部变量上。变量名用有意义的英文词，金额先用整数分表示，避免过早引入浮点精度问题。

## 判断：只走符合条件的一条路线

**先讲概念：** 判断语句先算出一个布尔值，再决定走哪条分支，同一时刻只会执行其中一条。写条件之前先把它翻译成一句人话，例如“总价满 5000 才打折”，就不容易把大于和小于写反。

```java MemberPrice.java
public class MemberPrice {
    public static void main(String[] args) {
        int totalFen = 5400;
        boolean member = true;
        if (member && totalFen >= 5000) {
            totalFen = totalFen * 9 / 10;
        } else {
            System.out.println("本单没有折扣");
        }
        System.out.println(totalFen);
    }
}
```

```output
4860
```

boolean 只取 true 或 false。>= 是比较，== 判断两个基本类型值是否相等，= 是赋值。&& 表示两个条件都成立；左边为 false 时右边不必算，左边为 true 时必须继续算右边。|| 表示至少一个条件成立，左边为 true 时可以跳过右边。

只写一条 if 能处理“是或否”；三档运费则用 if / else if / else，按从上到下的顺序选择第一条成立的分支。先检查 totalFen < 0 这样的非法输入，再处理正常优惠，会比让错误数据混进计算更清楚。

## for：先画出每一轮，再背写法

**先讲概念：** 循环是把同一段代码按固定次数重复执行。别急着背括号里的三段式，先在纸上画出每一轮开始时变量的值，看清“初始、条件、更新”各自负责什么，规律自然就出来了。

**循环的边界比语法更容易错。** 写 for 之前先问三个问题：第一轮 i 是多少、最后一轮 i 是多少、循环体执行了几次。把这三个数写出来，再检查 i <= n 还是 i < n；差一个等号，结果就少一轮或多一轮。初学阶段不要靠背模板，先用小数字手算一遍，再让程序验证。

**循环变量的作用域只在循环里。** 在 for 的括号里声明 i，循环结束后就访问不到它；如果后面还要用，就在循环外声明。这个规则能帮你避免“循环结束后 i 还留着”的误用，也能让编译器更早发现变量名写错。

```java Sum.java
public class Sum {
    public static void main(String[] args) {
        int sum = 0;
        for (int i = 1; i <= 3; i++) {
            sum = sum + i;
            System.out.println("i=" + i + ", sum=" + sum);
        }
    }
}
```

```output
i=1, sum=1
i=2, sum=3
i=3, sum=6
```

执行顺序是：初始化 i=1 → 检查 i<=3 → 执行循环体 → i++ → 再检查。不是先把 i 加一才执行循环体。用纸写出每轮 i 和 sum，比盯着一行 for 更容易理解。

while 适合“不知道重复几次，只知道停止条件”的场景，比如还有订单就继续读取。务必保证条件最终可能变为 false，否则就是无限循环。break 结束当前循环，continue 跳过这一轮剩下的代码；嵌套循环中它们默认只影响最里面的一层。

## 数组与输入：让数据不再写死

数组存同类型的一组数据，下标从 0 开始。长度为 3 的数组有效下标为 0、1、2，a[3] 会越界。length 是元素数量，不是最后一个下标。

```java Cart.java
import java.util.Scanner;

public class Cart {
    public static void main(String[] args) {
        int[] prices = {1800, 1200, 500};
        int sum = 0;
        for (int i = 0; i < prices.length; i++) {
            sum += prices[i];
        }
        try (Scanner input = new Scanner(System.in)) {
            System.out.println("输入优惠金额（分）：");
            if (!input.hasNextInt()) {
                System.out.println("请输入整数");
                return;
            }
            int discount = input.nextInt();
            if (discount < 0 || discount > sum) {
                System.out.println("优惠金额不合法");
                return;
            }
            System.out.println("应付：" + (sum - discount));
        }
    }
}
```

在终端输入 500 并按回车，应付金额为 3000。这里的 import 表示使用标准库里的 Scanner；return 表示提前结束当前方法。括号里的 sum - discount 先计算，再和文字拼接；没有括号时容易把数字连成文字。

## 用边界验证，而不是只试一次成功输入

分别试优惠 0、3500、3501、-1 和 abc。前两项合法，后三项应给出提示。边界用例可以发现“把 > 写成 >=”等肉眼难察觉的问题。等到后面的自动化测试课，这些手工用例会变成能反复运行的断言。

## 面试速记

- 赋值保存当前结果，不会自动追踪右侧变量变化。
- if 选择分支，for/while 重复工作，return 结束方法。
- && 左侧 false 才短路，|| 左侧 true 才短路。
- 数组有效下标是 0 到 length-1，局部变量先赋值再使用。
- 正常、边界、非法输入都要验证。
'''),
chapter('start03', '方法与对象：把一大段程序拆成能理解的零件', 85,
        ['参数返回值', '类与对象', '构造器', '拆分文件'], r'''
> [!info] 本章导读 · 收银程序越写越长怎么办
> 计算、打印、校验全部塞在 main 里，就像把所有工具堆在一张桌子上。方法给一段动作起名字；对象把相关的数据和动作放在一起。先亲手拆开一个小程序，再进入后面的封装、继承与多态。

## 方法：输入什么，返回什么

**先讲概念：** 方法是一段有名字、可以重复调用的代码，它把输入（参数）加工成输出（返回值）。调用一个方法时先看两件事：参数的类型和个数对不对，return 给出的类型是不是调用方需要的。

```java MethodLab.java
public class MethodLab {
    static int payable(int totalFen, int discountFen) {
        if (totalFen < 0 || discountFen < 0 || discountFen > totalFen) {
            throw new IllegalArgumentException("金额不合法");
        }
        return totalFen - discountFen;
    }

    public static void main(String[] args) {
        int first = payable(3500, 500);
        int second = payable(1800, 0);
        System.out.println(first);
        System.out.println(second);
    }
}
```

```output
3000
1800
```

方法声明中的两个 int 参数是每次调用获得的输入；return 后面的表达式是结果。调用 payable(3500, 500) 时，3500 复制给 totalFen，500 复制给 discountFen。main 收到返回值后再决定怎么用。方法不是“写在前面就先执行”，只有调用才执行。

void 表示不返回结果，例如只负责打印的方法。return 不能返回 void 方法不承诺的值。当前用 static 是为了让 main 直接调用工具方法，不需要先创建对象；不是所有方法都必须写 static。throw 是明确报告无法完成操作，异常章节再解释怎样接住它。

## 类是设计，对象是一次具体创建

**先讲概念：** 类是描述“有哪些数据、能做哪些事”的模板，对象是按这个模板创建出来的一份具体数据。同一个类可以创建很多对象，每个对象有自己的字段值，互不覆盖。

```java ObjectLab.java
class Order {
    private final String name;
    private int quantity;

    Order(String name, int quantity) {
        if (quantity <= 0) {
            throw new IllegalArgumentException("数量必须为正数");
        }
        this.name = name;
        this.quantity = quantity;
    }

    void addOne() {
        quantity++;
    }

    String describe() {
        return name + " x " + quantity;
    }
}

public class ObjectLab {
    public static void main(String[] args) {
        Order first = new Order("奶茶", 1);
        Order second = new Order("咖啡", 2);
        first.addOne();
        System.out.println(first.describe());
        System.out.println(second.describe());
    }
}
```

```output
奶茶 x 2
咖啡 x 2
```

Order 定义每份订单有什么数据和行为，new Order 创建具体对象。first 与 second 是两个引用，分别指向两个对象；修改 first 的 quantity 不影响 second。构造器与类同名、没有返回类型，用来保证对象刚创建时就满足要求。this.name 表示“当前对象的 name 字段”，右侧 name 是传进来的参数。

private 限制外部直接访问字段，调用者通过 addOne、describe 这样的行为使用订单。final 字段在赋值后不能再指向别的值；它与 private 解决不同问题，不要把两个词当作同义词。

## 一个文件还是两个文件

上面的程序可以原样保存为 ObjectLab.java：只有 ObjectLab 是顶层 public 类，Order 是包内可见的辅助类。若把 Order 也改为 public，就应移到单独的 Order.java。Java 允许一个文件有多个顶层非 public 类，但不允许普通源文件里出现两个不同名的顶层 public 类。

在同一目录执行 javac -encoding UTF-8 ObjectLab.java，然后 java ObjectLab。如果拆成两个文件，可执行 javac -encoding UTF-8 Order.java ObjectLab.java。后面的 Maven 工程会把这些类放进 src/main/java，并用 package 管理名称。

## 读懂 main，不再把入口当咒语

| 部分 | 现在需要理解的意义 |
| --- | --- |
| public | 允许外部调用这个入口 |
| static | JVM 不用先创建这个类的对象即可调用 |
| void | 入口方法不通过返回值交回结果 |
| main | 约定的入口方法名 |
| String[] args | 启动时传进来的文字参数数组 |

作用域决定一个名字在哪里可用。方法参数和内部局部变量只在相应方法/代码块里有效；字段随对象保存。局部变量与字段同名时，用 this 明确指代字段。先把作用域和对象身份弄清，再学“值传递与初始化顺序”，会更容易知道那些题究竟在问什么。

## 下一步：先使用，再研究内部实现

给 Order 增加 totalFen(int priceFen) 方法，用数量乘单价；再用两个订单验证结果。先能写出、调用并解释这个方法，再进入原来的基础语法章。集合初学先会 add/get/遍历即可，源码、树化阈值和并发可以留到第二遍阅读。

## 面试速记

- 方法封装动作，参数是输入，返回值是输出；只有调用才执行。
- 类定义结构，new 创建对象，引用用来访问对象。
- 构造器建立合法初始状态，this 指向当前对象。
- static 成员属于类，实例成员随具体对象保存。
- 顶层 public 类与文件同名；多个公开类需要拆文件。
''')]

ENGINEERING = [
chapter('e01', 'Maven 与项目目录：从一个文件到可重复构建', 75,
        ['pom.xml', '依赖与版本', '构建生命周期', '可执行工程'], r'''
> [!info] 本章导读 · 为什么别人一条命令就能启动你的程序
> 单文件用 javac 很方便。但程序需要 Spring、数据库驱动和几十个依赖时，靠手工复制 jar 很快会混乱。Maven 用一份清单描述项目和依赖，让构建过程可以被别人重复。

## 环境与目录：先确认每个文件在哪

安装 JDK 17 和 [Apache Maven](https://maven.apache.org/download.cgi)，解压后把 Maven 的 bin 加到 PATH。新开终端执行 mvn -version，核对输出中的 Java version 为 17。IDEA 自带 Maven 也可用，但终端使用哪一个要单独确认。

```text
hello-service/
  pom.xml
  src/
    main/
      java/
        lab/
          DemoApplication.java
          HelloController.java
      resources/
        application.properties
    test/
      java/
        lab/
          PriceTest.java
```

pom.xml 放根目录；源码在 src/main/java；配置在 src/main/resources；测试在 src/test/java；target 是生成产物，通常不提交 Git。package lab 对应 lab 子目录，这是包名与目录的约定，不是任意摆放。

## 完整 pom：版本从哪里来

下面固定 Spring Boot 3.3.5 作为可复现实验版本，配合 JDK 17。它不是“当前最新版本”的推荐；真实上线应选仍受支持并含安全修复的版本。不要只复制 dependency 片段就期待 Maven 自动猜到版本。

**坐标决定身份，父工程决定版本。** 组织、构件、版本唯一标识一个包；父工程用依赖管理统一版本，子工程声明依赖时可省略版本。

**依赖冲突按最近路径取胜。** 同一个库被多条路径引入且版本不同，构建工具选路径最短的，不是最新。排查冲突看依赖树，确认生效版本再决定排除或显式声明。

**插件不是依赖。** 插件在构建期执行，不进入运行时类路径；把打包插件当依赖，运行时不获得任何类。读构建段先分清这两类声明。

```xml pom.xml
<project xmlns="http://maven.apache.org/POM/4.0.0"
         xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
         xsi:schemaLocation="http://maven.apache.org/POM/4.0.0 https://maven.apache.org/xsd/maven-4.0.0.xsd">
  <modelVersion>4.0.0</modelVersion>
  <groupId>lab</groupId>
  <artifactId>hello-service</artifactId>
  <version>1.0.0</version>
  <parent>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-parent</artifactId>
    <version>3.3.5</version>
    <relativePath/>
  </parent>
  <properties>
    <java.version>17</java.version>
    <project.build.sourceEncoding>UTF-8</project.build.sourceEncoding>
  </properties>
  <dependencies>
    <dependency>
      <groupId>org.springframework.boot</groupId>
      <artifactId>spring-boot-starter-web</artifactId>
    </dependency>
    <dependency>
      <groupId>org.springframework.boot</groupId>
      <artifactId>spring-boot-starter-test</artifactId>
      <scope>test</scope>
    </dependency>
  </dependencies>
  <build>
    <plugins>
      <plugin>
        <groupId>org.springframework.boot</groupId>
        <artifactId>spring-boot-maven-plugin</artifactId>
      </plugin>
    </plugins>
  </build>
</project>
```

parent 统一管理一组兼容的依赖版本；dependency 把需要的库加入项目；scope=test 表示只用于测试；plugin 定义构建动作，不等同于运行时依赖。groupId/artifactId/version 是坐标，像“出版社/书名/版次”。

## 两个类组成第一个 HTTP 服务

**先讲概念：** HTTP 服务本质是“监听端口、读请求、写响应”。不用框架，用 JDK 自带的 ServerSocket 和两个类，就能看清请求行、请求头和响应体各自长什么样。

**启动类是扫描的起点。** 自动配置与扫描以启动类所在包为根，控制器放在同包或子包才会被找到；放到兄弟包，启动不报错，访问却 404。

**可执行包不是普通压缩包。** 打包插件把依赖放进独立目录并改写清单，入口指向引导类；没有这层改写，直接执行会报缺少主清单属性。

```java src/main/java/lab/DemoApplication.java
package lab;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
public class DemoApplication {
    public static void main(String[] args) {
        SpringApplication.run(DemoApplication.class, args);
    }
}
```

```java src/main/java/lab/HelloController.java
package lab;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class HelloController {
    @GetMapping("/hello")
    public String hello(@RequestParam(defaultValue = "world") String name) {
        return "hello, " + name;
    }
}
```

在 hello-service 根目录执行下面命令。首次会联网下载依赖，纯静态学习网站可离线阅读，不代表 Maven 初次构建也不需要网络。

```shell
mvn test
mvn package
java -jar target/hello-service-1.0.0.jar
```

浏览器访问 http://localhost:8080/hello?name=Java，页面应返回：

```output
hello, Java
```

## 失败时沿证据排查

| 现象 | 优先检查 |
| --- | --- |
| Non-resolvable parent POM | 网络、代理、仓库是否可达；不要随意替换成不可信镜像 |
| release version 17 not supported | mvn -version 是否用了旧 JDK |
| 8080 已占用 | application.properties 加 server.port=8081，再访问 8081 |
| 接口 404 | URL 是否写错；Controller 是否在启动类的同包或子包 |
| no main manifest attribute | 是否配置了 Boot 插件并执行 package |

compile 编译主代码，test 执行测试，package 生成包，verify 执行更完整验证；后面的阶段会包含前面的阶段。mvn dependency:tree 可查看依赖为何被引入。遇到冲突先看树和版本管理，不要一上来把全部依赖版本手动填满。

## 面试速记

- Maven 用 pom 描述项目、依赖与构建；依赖和插件职责不同。
- parent/BOM 管版本，dependency 声明实际需要的库。
- 主代码、配置、测试按目录约定组织，target 是生成目录。
- 先验证 JDK 与 Maven，再运行项目；日志从第一条真正原因看起。
- 固定实验版本便于复现，上线版本需要独立维护。
'''),
chapter('e02', 'Git 入门：让每次修改都有可追溯的理由', 60,
        ['工作区暂存区', '提交与 diff', '分支', '冲突处理'], r'''
> [!info] 本章导读 · 别再保存“最终版2真的最终版”
> Git 保存的是有说明的历史节点。你可以看到一个 bug 是哪次修改引入的，也可以同时探索两个功能。先在自己的练习目录使用，不需要注册远程账号。

## 三个区域：写了、选了、存了

工作区是正在编辑的文件；暂存区是下一次提交选中的改动；提交是带作者和说明的历史快照。git add 不是“上传”，git commit 也不会自动发到网上。

```shell
git init
git status
git diff
git add src pom.xml
git diff --staged
git commit -m "Add hello endpoint"
git log --oneline -5
```

首次提交如提示身份未设置，在这个练习仓库设置自己的名字和邮箱：git config user.name "你的名字"、git config user.email "你的邮箱"。不要复制别人的身份。提交前用 git diff --staged 检查真正选中了什么，避免把调试输出和密码一并保存。

## 忽略生成物，不忽略协作所需的配置

```text .gitignore
target/
*.class
.idea/
*.log
.env
```

.gitignore 只影响未追踪文件，已经提交的文件不会因为补一行忽略规则就消失。密钥一旦进入历史，应撤销/轮换密钥，再处理历史；删除当前文件不等于泄漏没有发生。pom.xml、示例配置和源码则应保留，让别人能构建。

## 分支：为一个小目标开一条修改线

**先讲概念：** 分支是一条独立的修改线，从某个提交分叉，完成目标后再合并回主线。它让未完成的实验不污染 main，也让每个改动有清晰的上下文。

```shell
git switch -c feature/member-price
git status
# 修改代码并运行测试后再提交
git add src
git commit -m "Apply member discount above threshold"
git switch main
git merge feature/member-price
```

新仓库默认分支可能叫 master 或其他名称，先用 git branch 查看，再替换上面的 main。分支名字不是功能开关，它只是一个可移动的提交引用；切换前检查工作区，避免把未提交内容误以为已经安全存档。

## 冲突不是文件损坏，而是需要人做选择

两条分支改了同一处规则，Git 无法猜哪一条是正确业务语义，就会留下冲突标记。先读两边修改的目的，把文件编辑成最终需要的版本，删掉标记，运行相关测试，再 git add 和 git commit。不要简单“全部保留当前”来让红字消失。

```text
<<<<<<< HEAD
return totalFen >= 5000;
=======
return totalFen >= 6000;
>>>>>>> feature/new-threshold
```

如果需求已经改成满 60 元优惠，最终应该只有 return totalFen >= 6000;，并补 5999、6000、6001 的边界测试。解决冲突是在恢复业务含义，不是在拼出能编译的字符串。

## 撤销与协作：先看清影响范围

修改未提交时先用 git diff 看内容；git restore --staged 路径只撤销暂存，工作区修改仍在。git restore 路径会丢弃该文件尚未提交的工作区修改，执行前务必确认。对已经共享的错误提交，通常优先用 git revert 生成一个反向提交，让历史保持可追溯。

本课不需要强推、不需要删分支，也不需要重写历史。远程协作时先拉取并理解团队流程，再推送自己的分支。一个提交聚焦一个可解释的目标，比一次提交几十种改动更容易评审和排错。

## 面试速记

- add 选择提交内容，commit 保存本地历史，push 才涉及远程。
- diff 看工作区，diff --staged 看准备提交的改动。
- 分支是提交引用，冲突需要恢复正确业务语义。
- .gitignore 不会抹除已有历史，也不会撤销泄漏的凭据。
- 先检查影响范围，再选择恢复、反向提交等操作。
'''),
chapter('e03', '调试与排错：不靠猜测理解程序为什么错', 65,
        ['断点单步', '调用栈', '最小复现', '日志证据'], r'''
> [!info] 本章导读 · 程序没报错，钱却算错了
> 最难的错误常常没有红字。调试器让你在执行途中暂停，看到这一刻变量的真实值；日志帮助你在不能随时暂停的环境里重建过程。它们都服务于同一个目标：用证据淘汰猜测。

## 先造一个会算错的小程序

**先讲概念：** 调试不是盯着代码猜，而是先构造一个能稳定复现错误的最小输入，再观察程序状态与预期在哪一步分叉。先有可复现的失败，才有可验证的修复。

```java DebugPrice.java
public class DebugPrice {
    static int payable(int priceFen, int count, int discountFen) {
        int total = priceFen * count;
        int result = priceFen - discountFen;
        return result;
    }

    public static void main(String[] args) {
        int actual = payable(1800, 2, 500);
        System.out.println(actual);
    }
}
```

```output
1300
```

需求是两杯每杯 18 元，优惠 5 元，应付 31 元。实际 13 元，说明程序能运行但业务计算错误。先写下预期 3100 和实际 1300，再找第一处分歧，而不是盲目改好几行。

## 在 IDEA 或 VS Code 里停下来

用 IDE 打开包含源文件的目录，确认项目 SDK 是 17。在 int total 那一行左侧行号旁点一下设置断点，然后选择 Debug 启动 main。程序暂停时，这一行通常还没执行；单步之后再观察 total。

| 操作 | 观察什么 | 容易误会什么 |
| --- | --- | --- |
| Step Over | 执行当前行，不进入普通方法内部 | 多个调用写一行时不易看清中间结果 |
| Step Into | 进入当前调用的方法 | 不小心进入标准库，可 Step Out 返回 |
| Step Out | 完成当前方法回到调用者 | 不是撤销刚才的代码 |
| Resume | 继续到下个断点或结束 | 不保证只运行一行 |

执行 total 后应为 3600。执行 result 后变成 1300；此处用了 priceFen 而不是 total，故错误已定位。把该行改为 int result = total - discountFen;，重新运行，应该得到 3100。不要只改 main 的输入来让输出碰巧满足预期。

## 调用栈与变量：在哪一层，读哪一份数据

调用栈显示 main 调用了 payable。点不同栈帧时，局部变量窗口会切换到对应方法；两个方法里的同名变量不代表同一块局部存储。观察对象时展开字段，判断它是否为 null、是否指向预期对象。

条件断点适合“只在 count=0 时暂停”，比手工运行一百次更快。表达式求值可能调用真实方法并产生副作用；不要在排障时随手执行扣款、保存等操作。先观察纯表达式，再决定是否允许改变状态。

## 异常要读第一条业务栈与原因链

遇到 NullPointerException，先看栈中最靠近异常的自己代码行，确认哪个引用为空，再追溯它为什么没被初始化。框架异常常层层包装，用 Caused by 找底层原因；不要只复制最上层“启动失败”一句。

最小复现要保留触发条件，删除无关代码。记录输入、版本、启动命令、实际输出和预期输出。可复现的问题才能判断修复是否有效；“我这里突然好了”不是稳定结论。

## 从调试结论变成长期保护

给上面的 payable 添加三组测试：1800×2-500=3100，1800×1-0=1800，数量为 0 应拒绝。修复前第一组失败，修复后通过，这才证明测试真的能抓住该问题。日志记录订单号、状态变化和异常原因，避免记录密码、令牌或完整身份证信息。

## 面试速记

- 先写预期/实际，再定位第一处分歧，减少同时修改的变量。
- 断点处当前行通常尚未执行，单步后再看结果。
- 调用栈对应不同方法现场，局部变量有自己的作用域。
- 读异常原因链和业务代码行，做最小复现。
- 修复后增加能在修复前失败的回归测试。
'''),
chapter('e04', 'JUnit 与边界测试：把“应该没问题”变成可验证', 75,
        ['断言', '正常与边界', '异常测试', '单元与集成'], r'''
> [!info] 本章导读 · 优惠门槛改一次，要手点多少次
> 每次修改后只试一个成功订单，很容易漏掉边界。测试把需求写成机器可重复检查的规则。先用一个不依赖数据库的纯方法理解断言，再认识 Spring 测试。

## 被测代码保持单一职责

使用 Maven 课的项目，starter-test 已提供 JUnit Jupiter 与断言工具。下面文件路径与 package 必须对应。

```java src/main/java/lab/Price.java
package lab;

public class Price {
    public static int payable(int totalFen, boolean member) {
        if (totalFen < 0) {
            throw new IllegalArgumentException("金额不能为负");
        }
        return member && totalFen >= 5000 ? totalFen * 9 / 10 : totalFen;
    }
}
```

这里金额采用整数分，折扣后不足一分的部分直接截断。这是本实验明确的业务规则，不是所有支付系统都该这样舍入。真实金额范围较大时需避免乘法溢出，改用 long、Math.multiplyExact 或 BigDecimal 并明确舍入规则。

## 断言比较预期与实际，失败是有用的信号

**先讲概念：** 断言把“我认为结果应该是多少”写成可执行的比较：预期值与实际值不等就失败。测试的价值不在证明程序永远正确，而在每次修改后快速发现回归。

```java src/test/java/lab/PriceTest.java
package lab;

import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

class PriceTest {
    @Test
    void memberAtThresholdGetsDiscount() {
        assertEquals(4500, Price.payable(5000, true));
    }

    @Test
    void memberBelowThresholdPaysOriginalPrice() {
        assertEquals(4999, Price.payable(4999, true));
    }

    @Test
    void nonMemberHasNoDiscount() {
        assertEquals(5000, Price.payable(5000, false));
    }

    @Test
    void negativeAmountIsRejected() {
        assertThrows(IllegalArgumentException.class,
                () -> Price.payable(-1, true));
    }
}
```

在包含 pom.xml 的目录执行 mvn test。预期四个测试通过，控制台格式依 Maven 版本略有不同：

```output
Tests run: 4, Failures: 0, Errors: 0, Skipped: 0
```

把生产代码里的 >= 改成 >，再运行测试，memberAtThresholdGetsDiscount 应失败。然后恢复。这一步证明边界测试在检查需求，而不只是机械执行代码。

## 用例来自需求分区，不来自复制实现

| 维度 | 用例 | 在验证什么 |
| --- | --- | --- |
| 金额门槛 | 4999、5000、5001 | 边界是否包含等号 |
| 身份 | member 为 true/false | 优惠是否只适用于会员 |
| 非法输入 | -1 | 是否拒绝无法处理的数据 |
| 零值 | 0 | 是否产生负数或异常 |

不要在测试里再复制一遍同样的 if 逻辑计算“预期值”，那会把同一个错误复制两次。预期应来自手算或业务规则，尽量用具体值表达。

## 单元、集成与端到端的边界

PriceTest 不启动 Spring、不连数据库，是单元测试。验证 Mapper 与真实 MySQL 的事务行为是集成测试；验证 HTTP 请求、应用、数据库协同完成订单是更宽范围的测试。范围越大，环境成本通常越高，所以不能所有测试都套 @SpringBootTest。

Mock 模拟依赖的响应，适合隔离服务逻辑；它无法证明真实数据库 SQL 能执行。把数据库全部 Mock 掉后宣称“已验证事务”，就是把最关键的行为绕开了。结合少量真实环境测试，才能覆盖这个缺口。

## 面试速记

- 测试用断言表达需求，修复前应能失败，修复后通过。
- 按正常、边界、异常分区设计用例。
- 预期值不复制被测实现的计算逻辑。
- 单元测试隔离小范围，集成测试验证真实组件协作。
- Mock 降低依赖成本，但不能证明真实依赖行为正确。
'''),
chapter('e05', '贯穿项目：把订单系统从命令行做到可验收接口', 180,
        ['分阶段交付', 'SQL 与事务', '接口验收', '缓存与消息取舍'], r'''
> [!info] 本章导读 · 学完一堆技术，怎么证明真的会用
> 这个项目不要求第一天搭出微服务。先让一笔订单正确完成，再逐层增加存储、接口、并发保护和观测。每一阶段都有能验证的交付物，前一阶段不通过，就先不往后堆组件。

## 阶段一：纯 Java 的订单模型

前置是前三章入门、异常、集合。创建 Order、OrderItem 和 OrderService，金额统一用整数分，订单状态先只有 CREATED、PAID、CANCELLED。用 Map 保存订单，main 中演示创建、查询、取消；不要在这一阶段引入 Spring。

| 场景 | 输入/动作 | 预期 |
| --- | --- | --- |
| 正常下单 | 商品单价 1800，数量 2 | 总额 3600，状态 CREATED |
| 非法数量 | 数量 0 或 -1 | 拒绝创建，不保存半成品 |
| 支付订单 | CREATED → PAID | 状态只改变一次 |
| 取消已支付订单 | PAID → CANCELLED | 按本实验规则拒绝 |

交付物是能在 JDK 17 编译的源码、启动命令和测试记录。用 List.copyOf 等方式避免把内部可变集合直接暴露给调用者。订单状态转换集中在方法里，不能让任何代码都能 setStatus。

## 阶段二：MySQL 持久化，先小事务

前置是 SQL 入门、JDBC、事务。下面是在新的 shop_lab 库里独立执行的实验表，不与其他章节的 users、orders 混用。

```sql
CREATE DATABASE IF NOT EXISTS shop_lab DEFAULT CHARACTER SET utf8mb4;
USE shop_lab;
CREATE TABLE product (
  id BIGINT PRIMARY KEY,
  name VARCHAR(64) NOT NULL,
  price_fen BIGINT NOT NULL,
  stock INT NOT NULL
);
CREATE TABLE shop_order (
  id BIGINT PRIMARY KEY,
  request_id VARCHAR(64) NOT NULL UNIQUE,
  product_id BIGINT NOT NULL,
  quantity INT NOT NULL,
  total_fen BIGINT NOT NULL,
  status VARCHAR(16) NOT NULL
);
INSERT INTO product VALUES (1, '奶茶', 1800, 2);
```

扣库存不能“先查剩余，再无条件减”。同一事务中执行条件更新，检查受影响行数，成功后插入订单；插入失败则回滚扣减。request_id 由调用者为一次业务操作提供，数据库唯一约束防止同一请求重复入库。

```sql
START TRANSACTION;
UPDATE product SET stock = stock - 1 WHERE id = 1 AND stock >= 1;
-- 应用必须检查 affected rows = 1 才继续，不能无条件插入。
INSERT INTO shop_order
VALUES (1001, 'req-1001', 1, 1, 1800, 'CREATED');
COMMIT;
SELECT stock FROM product WHERE id = 1;
```

全新数据、无并发且只执行一次时，最终 stock 为 1。重复 request_id 的实验要由应用捕获错误并回滚事务；不要在交互终端看到错误后仍然随手 COMMIT。实验结束可重建独立练习库来恢复初始状态，勿对真实业务库操作。

## 阶段三：Spring Boot 接口契约

前置是 Maven 课、SpringMVC、声明式事务。在单体应用里提供 POST /orders、GET /orders/{id}、POST /orders/{id}/pay。先把状态码、字段与错误约定写清，再写 Controller。Controller 接收和校验输入，Service 处理业务与事务，Repository/Mapper 访问数据。

```json
{
  "requestId": "req-1001",
  "productId": 1,
  "quantity": 1
}
```

成功创建可返回 201、订单编号和 CREATED；不存在的资源返回 404；参数格式/范围错误返回 400；库存不足或状态冲突可返回 409。重复 requestId 的策略要事先选择：返回原订单，或报告冲突，不能每次重试都生成一笔新订单。

## 阶段四：并发与回归验收

只剩 2 件库存，启动 10 个并发下单请求。验收不是“没有异常”，而是成功订单数量为 2、库存为 0、库存从不为负、失败请求没有残留订单。故意让订单插入失败，证明库存扣减能够回滚。让同一 requestId 并发提交，证明唯一约束与应用处理相互配合。

把正常创建、库存不足、重复请求、状态转换和事务回滚写进测试。日志用 requestId 串起一次调用，记录关键状态，保留一次失败样例和定位过程。数据库测试使用独立 schema，测试前后恢复数据，不依赖用例执行顺序。

## 阶段五：有证据再加入 Redis 与 MQ

商品详情读很多、改很少时，才考虑缓存；先测数据库查询耗时与缓存命中率。库存和订单状态仍以数据库约束为准，不因为加入 Redis 就删除事务保护。订单成功后发送通知可以异步；一旦引入 MQ，就必须讨论消息重复、失败重试和数据库提交与发消息之间的窗口。

进阶用本地消息表/outbox 将订单与待发送事件写进同一数据库事务，独立任务投递，再让消费者按事件 ID 幂等处理。它增加了补偿、监控与积压治理成本，并不是学了消息队列就必须采用的默认架构。

## 项目交付清单

一份合格交付应包含：README 的版本与启动步骤、建表/种子数据、接口样例、自动化测试、一次并发实验结果、一次故障复盘。让另一位同学在空目录按说明启动；如果他必须靠你口头补路径、密码和操作顺序，说明交付文档还没完成。

## 面试速记

- 从可验收的小单体开始，按真实问题增加组件。
- 库存用条件更新与事务，重复请求靠业务键与唯一约束。
- 接口契约包括成功、边界、重试和失败语义。
- 并发验收检查最终不变量，而不只是 HTTP 成功率。
- 缓存、消息都引入新的失败场景，必须给出取舍与证据。
''')]


def emit(path, body):
    (ROOT / path).write_text(body, encoding='utf-8')


def build():
    emit('assets/js/content/foundations.js', '// Generated by scripts/build_learning_content.py\n(function () {\n  "use strict";\n'
         + '  var intro = ' + json.dumps(FOUNDATIONS, ensure_ascii=False, indent=2) + ';\n'
         + '  window.CONTENT.javase.chapters = intro.concat(window.CONTENT.javase.chapters);\n'
         + '  window.CONTENT.engineering = ' + json.dumps(dict(
             id='engineering', title='开发工具与项目实战', en='ENGINEERING WORKSHOP', icon='terminal', color='#7dd3fc',
             tagline='让代码能构建、能验证、能交付', description='补齐 Maven、Git、调试和自动化测试，再用订单项目串起 Java、SQL、Spring、缓存与消息。每一阶段都有明确交付物与验收条件。',
             minutes='≈ 8 小时', chapters=ENGINEERING, interview=[]), ensure_ascii=False, indent=2) + ';\n})();\n')


if __name__ == '__main__':
    build()
