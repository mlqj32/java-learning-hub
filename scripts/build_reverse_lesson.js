/* Generate the phishing lesson that extends the reverse module from lessons/reverse/*.md.
   The chapter is appended after the chapters that content/reverse.js and content/reverse-labs.js assemble. */
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const dir = path.join(root, 'lessons/reverse');
const manifest = JSON.parse(fs.readFileSync(path.join(dir, 'manifest.json'), 'utf8'));
const CHECKS = ['已在动手前写下预期结果与实验前提', '已完成任务，并保留成功与边界/失败情况的证据', '能解释结果与适用范围，不只复述结论'];

function lesson(c) {
  const text = fs.readFileSync(path.join(dir, c.id + '.md'), 'utf8').replace(/\r\n?/g, '\n');
  if (!/^> \[!info\] 本章导读/m.test(text)) throw Error('Missing chapter introduction: ' + c.id);
  if (!/^## 本章小结/m.test(text) || !/^## 思考与讨论/m.test(text)) throw Error('Missing summary or discussion: ' + c.id);
  if (!/静态分诊/.test(text)) throw Error('Missing lab section: ' + c.id);
  if (c.practice.length !== 2 || c.points.length < 3) throw Error('Bad manifest entry: ' + c.id);
  return {
    id: c.id, title: c.title, minutes: c.minutes, points: c.points, content: text.trim(),
    practice: { task: c.practice[0], checks: CHECKS, answer: c.practice[1] }
  };
}

const chapters = manifest.chapters.map(lesson);
if (!chapters.length) throw Error('No reverse lesson chapters');
const interview = (manifest.chapters[0].interview || []).map(item => ({ q: item.q, a: item.a }));
if (!interview.length) throw Error('Missing interview questions');
const file = path.join(root, 'assets/js/content/reverse_phishing.js');
fs.writeFileSync(file, '/* Generated from lessons/reverse/*.md by scripts/build_reverse_lesson.js. */\n' +
  '(function () {\n  \'use strict\';\n  window.CONTENT = window.CONTENT || {};\n' +
  '  // 钓鱼识别一章接在 reverse.js 与 reverse-labs.js 装配出的 18 章之后\n' +
  '  var module = window.CONTENT.reverse;\n' +
  '  if (module.chapters.some(function (chapter) { return chapter.id === \'' + chapters[0].id + '\'; })) throw Error(\'Duplicate chapter: ' + chapters[0].id + '\');\n' +
  '  module.chapters = module.chapters.concat(' + JSON.stringify(chapters, null, 2) + ');\n' +
  '  module.interview = (module.interview || []).concat(' + JSON.stringify(interview, null, 2) + ');\n' +
  '  module.minutes = \'≈ 32 小时\';\n' +
  '  module.description = \'完整逆向工程课程:进制与汇编、PE/ELF/class/DEX 文件格式、静态分析(IDA/Ghidra)、动态调试(x64dbg/gdb)、内存修改与外挂原理、Java 反编译、APK 解包与重打包、Android native 与加固脱壳、Frida/Xposed Hook、抓包与协议逆向、CTF 算法还原、恶意软件分析,以及社会工程学、电信诈骗防范与钓鱼网站识别。全程强调法律边界。\';\n' +
  '})();\n');
console.log('Reverse lesson:', chapters.length, 'chapter,', chapters.reduce((n, c) => n + c.content.length, 0), 'characters,', interview.length, 'interview questions');
