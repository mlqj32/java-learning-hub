/* Generate the astronomy lessons that extend the cosmos module from lessons/astro/*.md. */
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const dir = path.join(root, 'lessons/astro');
const manifest = JSON.parse(fs.readFileSync(path.join(dir, 'manifest.json'), 'utf8'));
const CHECKS = ['已在动手前写下预期结果与实验前提', '已完成任务，并保留成功与边界/失败情况的证据', '能解释结果与适用范围，不只复述结论'];

function lesson(c) {
  const text = fs.readFileSync(path.join(dir, c.id + '.md'), 'utf8').replace(/\r\n?/g, '\n');
  if (!/^> \[!info\] 本章导读/m.test(text)) throw Error('Missing chapter introduction: ' + c.id);
  if (!/^## 本章小结/m.test(text) || !/^## 思考与讨论/m.test(text)) throw Error('Missing summary or discussion: ' + c.id);
  if (c.practice.length !== 2 || c.points.length < 3) throw Error('Bad manifest entry: ' + c.id);
  return {
    id: c.id, title: c.title, minutes: c.minutes, points: c.points, content: text.trim(),
    practice: { task: c.practice[0], checks: CHECKS, answer: c.practice[1] }
  };
}

const chapters = manifest.chapters.map(lesson);
if (!chapters.length || chapters.length !== manifest.chapters.length) throw Error('No astronomy chapters');
const file = path.join(root, 'assets/js/content/cosmos_astro.js');
fs.writeFileSync(file, '/* Generated from lessons/astro/*.md by scripts/build_astro_lessons.js. */\n' +
  '(function () {\n  \'use strict\';\n  window.CONTENT = window.CONTENT || {};\n' +
  '  // 天文学篇接在量子编程 14 章之后;模块标题等信息定义在 content/cosmos.js\n' +
  '  window.CONTENT.cosmos.chapters = window.CONTENT.cosmos.chapters.concat(' + JSON.stringify(chapters, null, 2) + ');\n})();\n');
console.log('Astronomy lessons:', chapters.length, 'chapters,', chapters.reduce((n, c) => n + c.content.length, 0), 'characters');
