/* Generate the Agent context-economics lesson that extends the frontier module from lessons/ai/*.md.
   The chapter is appended after the five hand-written frontier chapters. */
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const dir = path.join(root, 'lessons/ai');
const manifest = JSON.parse(fs.readFileSync(path.join(dir, 'manifest.json'), 'utf8'));
const CHECKS = ['已在动手前写下预期结果与实验前提', '已完成任务，并保留成功与边界/失败情况的证据', '能解释结果与适用范围，不只复述结论'];

function lesson(c) {
  const text = fs.readFileSync(path.join(dir, c.id + '.md'), 'utf8').replace(/\r\n?/g, '\n');
  if (!/^> \[!info\] 本章导读/m.test(text)) throw Error('Missing chapter introduction: ' + c.id);
  if (!/^> \[!tip\] 日常电脑现场/m.test(text)) throw Error('Missing everyday-scene callout: ' + c.id);
  if (!/^## 本章小结/m.test(text) || !/^## 面试速记/m.test(text)) throw Error('Missing summary or interview notes: ' + c.id);
  if (!/缓存命中/.test(text) || !/压缩/.test(text)) throw Error('Missing caching or compaction section: ' + c.id);
  if (c.practice.length !== 2 || c.points.length < 3) throw Error('Bad manifest entry: ' + c.id);
  return {
    id: c.id, title: c.title, minutes: c.minutes, points: c.points, content: text.trim(),
    practice: { task: c.practice[0], checks: CHECKS, answer: c.practice[1] }
  };
}

const chapters = manifest.chapters.map(lesson);
if (!chapters.length) throw Error('No AI lesson chapters');
const interview = (manifest.chapters[0].interview || []).map(item => ({ q: item.q, a: item.a }));
if (!interview.length) throw Error('Missing interview questions');
const file = path.join(root, 'assets/js/content/frontier_ai.js');
fs.writeFileSync(file, '/* Generated from lessons/ai/*.md by scripts/build_ai_lesson.js. */\n' +
  '(function () {\n  \'use strict\';\n  window.CONTENT = window.CONTENT || {};\n' +
  '  // Agent 上下文经济学,接在 frontier.js 的五章之后\n' +
  '  var module = window.CONTENT.frontier;\n' +
  '  if (!module) throw Error(\'frontier module must load before frontier_ai.js\');\n' +
  '  if (module.chapters.some(function (chapter) { return chapter.id === \'' + chapters[0].id + '\'; })) throw Error(\'Duplicate chapter: ' + chapters[0].id + '\');\n' +
  '  module.chapters = module.chapters.concat(' + JSON.stringify(chapters, null, 2) + ');\n' +
  '  module.interview = (module.interview || []).concat(' + JSON.stringify(interview, null, 2) + ');\n' +
  '  module.minutes = \'≈ 12 小时\';\n' +
  '  module.description = \'两块前沿内容:区块链(哈希链、共识、智能合约与 Java 的 Web3j 接入)与 AI 辅助开发(工具全景、如何选模型、提示工程、AI 时代还要不要手搓代码),以及 Agent 的上下文经济学:缓存命中、上下文压缩、省 Token 的实操与开新会话的判断。理性看待新技术,既不上头也不掉队。\';\n' +
  '})();\n');
console.log('AI lesson:', chapters.length, 'chapter,', chapters.reduce((n, c) => n + c.content.length, 0), 'characters,', interview.length, 'interview questions');
