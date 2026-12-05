/* Syntax, lesson shape and media references. Run with node scripts/verify_content.js. */
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const context = { console, setTimeout, clearTimeout, setInterval, clearInterval };
context.window = context;
vm.createContext(context);
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
let scripts = 0;
for (const match of html.matchAll(/<script src="([^"?]+)/g)) {
  const file = match[1];
  const source = fs.readFileSync(path.join(root, file), 'utf8');
  new vm.Script(source, { filename: file });
  scripts++;
  if (!file.endsWith('/app.js')) vm.runInContext(source, context, { filename: file });
}
let chapters = 0, chars = 0, exercises = 0, demoRefs = 0, diagramRefs = 0, sections = 0;
// A lesson must explain a term before demonstrating it. These languages are executable or configuration
// material: a section that opens with one of them has skipped the concept for a reader starting from zero.
const CODE_LANGS = new Set(['java', 'python', 'sql', 'javascript', 'js', 'shell', 'bash', 'sh', 'yaml', 'yml',
  'json', 'xml', 'html', 'css', 'groovy', 'c', 'cpp', 'go', 'kotlin', 'scala', 'properties', 'ini', 'dockerfile',
  'toml', 'console', 'lua']);
const SKIP_SECTION = /^(本章小结|面试|思考与讨论)/;
// Textbook balance: explanation (prose, tables, outputs) must account for at least half of each chapter.
// Code listings are still welcome, but they may not be the majority of what a chapter contains.
function measureChapter(content) {
  let explanation = 0, code = 0, fence = null, buf = [];
  for (const line of content.split('\n')) {
    if (line.startsWith('```')) {
      if (fence === null) { fence = (line.slice(3).trim().split(/\s+/)[0] || '').toLowerCase(); buf = []; }
      else {
        const body = buf.join('\n');
        if (CODE_LANGS.has(fence)) code += body.length; else explanation += body.length;
        fence = null; buf = [];
      }
      continue;
    }
    if (fence !== null) { buf.push(line); continue; }
    if (line.trim()) explanation += line.trim().replace(/^#+\s*/, '').length;
  }
  return { explanation, code, total: explanation + code };
}
let totalExplanation = 0, totalCode = 0;
const ids = new Set();
for (const module of Object.values(context.CONTENT)) {
  for (const chapter of module.chapters) {
    const key = module.id + '/' + chapter.id;
    if (ids.has(key)) throw Error('Duplicate chapter: ' + key);
    ids.add(key);
    if (!chapter.content || !chapter.title || !chapter.practice) throw Error('Missing lesson fields: ' + key);
    const rendered = context.MD.render(chapter.content);
    if (!rendered.html || !rendered.toc.length) throw Error('Empty render: ' + key);
    for (const ref of chapter.content.matchAll(/```demo:([\w-]+)/g)) {
      if (!context.DEMOS[ref[1]]) throw Error('Missing demo ' + ref[1] + ' in ' + key);
      demoRefs++;
    }
    for (const ref of chapter.content.matchAll(/```diagram:([\w-]+)/g)) {
      if (!context.DIAGRAMS[ref[1]]) throw Error('Missing diagram ' + ref[1] + ' in ' + key);
      diagramRefs++;
    }
    // Chapter preamble (after the intro callouts, before the first heading): a code block may not come first.
    const lines = chapter.content.split('\n');
    let openingFence = false, preambleProse = false;
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      if (/^#{2,3} /.test(line)) break;
      if (line.startsWith('```')) {
        if (!openingFence) {
          openingFence = true;
          const lang = (line.slice(3).trim().split(/\s+/)[0] || '').toLowerCase();
          if (CODE_LANGS.has(lang) && !preambleProse) {
            throw Error('Chapter ' + key + ' demonstrates before defining the concept: add a prose paragraph before its first code');
          }
        } else openingFence = false;
        continue;
      }
      if (openingFence) continue;
      if (line.trim().length >= 20) preambleProse = true;
    }
    // Section bodies: walk each ##/### heading and inspect the first significant block.
    let section = null, firstBlock = null, inFence = false;
    const checkSection = () => {
      if (!section || SKIP_SECTION.test(section)) return;
      sections++;
      if (firstBlock === 'code') {
        throw Error('Section ' + key + ' / ' + section + ' starts with a code block: explain the concept in prose first');
      }
    };
    for (const line of lines) {
      if (line.startsWith('```')) {
        if (!inFence) {
          inFence = true;
          if (section && !firstBlock) {
            const lang = (line.slice(3).trim().split(/\s+/)[0] || '').toLowerCase();
            firstBlock = CODE_LANGS.has(lang) ? 'code' : 'other';
          }
        } else inFence = false;
        continue;
      }
      if (inFence) continue;
      if (/^#{2,3} /.test(line)) { checkSection(); section = line.replace(/^#{2,3} /, ''); firstBlock = null; continue; }
      if (!section || !line.trim()) continue;
      if (!firstBlock) firstBlock = line.startsWith('|') ? 'table' : 'other';
    }
    checkSection();
    const balance = measureChapter(chapter.content);
    totalExplanation += balance.explanation;
    totalCode += balance.code;
    const share = balance.explanation / Math.max(1, balance.total);
    if (share < 0.5) {
      throw Error('Chapter ' + key + ' is only ' + (share * 100).toFixed(1) + '% explanation: add conceptual prose around the code (target 50%)');
    }
    chapters++;
    chars += chapter.content.length;
    exercises += !!chapter.practice;
  }
}
const globalShare = totalExplanation / Math.max(1, totalExplanation + totalCode);
if (globalShare < 0.6) {
  throw Error('The corpus is only ' + (globalShare * 100).toFixed(1) + '% explanation: keep conceptual prose above 60% overall');
}
const callout = context.MD.render('> [!tip] Example\n> ```java\n> int x = 1;\n> ```').html;
if (!callout.includes('code-wrap') || callout.includes('&gt;')) throw Error('Callout code did not render');
const pipeTable = context.MD.render('| A | B |\n| --- | --- |\n| `a|b` | a \\| b |').html;
if (!pipeTable.includes('a|b') || !pipeTable.includes('a | b')) throw Error('Table pipe escaped incorrectly');
// The .dg-* class rules set `fill`, and a class rule silently beats a presentation attribute: text colours on
// those classes must come from an inline style, or dark labels render light grey on bright bands.
let diagramTexts = 0;
for (const [id, diagram] of Object.entries(context.DIAGRAMS)) {
  // Some diagram groups build their SVG lazily; the pattern UML renderer has its own classes and is not checked here.
  let svg;
  try { svg = typeof diagram.svg === 'function' ? diagram.svg() : diagram.svg; } catch (_) { continue; }
  if (typeof svg !== 'string' || !/class="dg-/.test(svg)) continue;
  for (const tag of svg.match(/<text[^>]*>/g) || []) {
    if (!/\bclass="dg-/.test(tag)) continue;
    diagramTexts++;
    if (/\sfill="[^"]*"/.test(tag)) throw Error('Diagram ' + id + ' colours text with an overridden fill attribute: ' + tag);
  }
}
const stats = { scripts, modules: Object.keys(context.CONTENT).length, chapters, exercises, chars, sections,
  explanationShare: +(globalShare * 100).toFixed(1), demoRefs, diagramRefs,
  registeredDemos: Object.keys(context.DEMOS).length, registeredDiagrams: Object.keys(context.DIAGRAMS).length, diagramTexts };
console.log(JSON.stringify(stats, null, 2));
if (process.argv[2]) fs.writeFileSync(process.argv[2], JSON.stringify(context.CONTENT, null, 2));
