/* Generate the system-design module from lessons/design/*.md and its manifest. */
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const dir = path.join(root, 'lessons/design');
const manifest = JSON.parse(fs.readFileSync(path.join(dir, 'manifest.json'), 'utf8'));
const CHECKS = ['已在动手前写下预期结果与实验前提', '已完成任务，并保留成功与边界/失败情况的证据', '能解释结果与适用范围，不只复述结论'];

function lesson(id) {
  const text = fs.readFileSync(path.join(dir, id + '.md'), 'utf8').replace(/\r\n?/g, '\n');
  if (!/^> \[!info\] 本章导读/m.test(text)) throw Error('Missing chapter introduction: ' + id);
  if (!/```output\n/.test(text)) throw Error('Missing program output: ' + id);
  if (!/^## 本章小结/m.test(text) || !/^## 思考与讨论/m.test(text)) throw Error('Missing summary or discussion: ' + id);
  return text.trim();
}

const chapters = manifest.chapters.map(c => {
  if (c.practice.length !== 2 || c.points.length < 3) throw Error('Bad manifest entry: ' + c.id);
  return {
    id: c.id, title: c.title, minutes: c.minutes, points: c.points, content: lesson(c.id),
    practice: { task: c.practice[0], checks: CHECKS, answer: c.practice[1] }
  };
});
if (!chapters.length) throw Error('No chapters');
const m = manifest.module;
const moduleData = {
  id: 'design', title: m.title, en: m.en, icon: m.icon, color: m.color, tagline: m.tagline,
  description: m.description, minutes: m.minutes, chapters, interview: manifest.interview
};
if (manifest.interview.some(qa => !qa.q || !qa.a)) throw Error('Incomplete interview item');
const file = path.join(root, 'assets/js/content/design.js');
fs.writeFileSync(file, '/* Generated from lessons/design/*.md by scripts/build_design_module.js. */\n' +
  '(function () {\n  \'use strict\';\n  window.CONTENT = window.CONTENT || {};\n  window.CONTENT.design = ' + JSON.stringify(moduleData, null, 2) + ';\n})();\n');
console.log('Design module:', chapters.length, 'chapters,', chapters.reduce((n, c) => n + c.content.length, 0),
  'characters,', manifest.interview.length, 'interview questions');
