/* Lesson sources are the single source of truth. This check regenerates the generated content files, then really
   executes every runnable code block in lessons/design, lessons/astro and lessons/reverse and compares stdout with
   the adjacent ```output block. Java needs javac/java (JDK 17+ on PATH, compiled with --release 8), Python needs
   `python` on PATH; SQL uses the very sql.js build the website bundles. No browser needed. */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const vm = require('node:vm');
const { spawnSync } = require('node:child_process');
const root = path.resolve(__dirname, '..');
const SETS = [
  { build: 'build_design_module.js', target: 'assets/js/content/design.js', dir: 'lessons/design' },
  { build: 'build_astro_lessons.js', target: 'assets/js/content/cosmos_astro.js', dir: 'lessons/astro' },
  // The reverse chapter is appended to the hand-written module, so the manifest holds only the generated chapters.
  { build: 'build_reverse_lesson.js', target: 'assets/js/content/reverse_phishing.js', dir: 'lessons/reverse' },
  // Same for the Agent context-economics chapter in the frontier module.
  { build: 'build_ai_lesson.js', target: 'assets/js/content/frontier_ai.js', dir: 'lessons/ai' }
];
const RUNNABLE = ['java', 'python', 'sql', 'javascript'];
const ACTIVE = SETS.filter(set => {
  const manifest = path.join(root, set.dir, 'manifest.json');
  return fs.existsSync(manifest) && JSON.parse(fs.readFileSync(manifest, 'utf8')).chapters.length > 0;
});
const norm = text => text.replace(/\r\n?/g, '\n').replace(/^\n+|\n+$/g, '');
const work = fs.mkdtempSync(path.join(os.tmpdir(), 'hub-lessons-'));

function tool(names, args, options) {
  for (const name of names) {
    const found = spawnSync(name, args, options);
    if (found.error && found.error.code === 'ENOENT') continue;
    return found;
  }
  throw Error('Missing tool: ' + names[0]);
}

/* ---------- 1. generated files must match the lesson sources ---------- */
for (const set of ACTIVE) {
  const target = path.join(root, set.target), before = fs.readFileSync(target, 'utf8');
  const build = spawnSync(process.execPath, [path.join(root, 'scripts', set.build)], { encoding: 'utf8' });
  assert.equal(build.status, 0, set.build + ' failed: ' + build.stderr);
  assert.ok(fs.readFileSync(target, 'utf8') === before, set.target + ' is stale; run node scripts/' + set.build + ' first, then verify.');
}

/* ---------- 2. the site's own source preparation and dependency boundary ---------- */
class Port { postMessage() {} }
const context = { console, setTimeout, clearTimeout, TextDecoder, URL };
context.MessageChannel = class { constructor() { this.port1 = new Port(); this.port2 = new Port(); } };
context.self = context;
context.window = context;
context.self.location = { href: 'http://127.0.0.1/assets/js/virtual-worker.js' };
context.importScripts = () => {};
vm.createContext(context);
for (const file of ['assets/js/virtual-worker.js', 'assets/js/runner.js']) {
  vm.runInContext(fs.readFileSync(path.join(root, file), 'utf8'), context, { filename: file });
}
const boundaryType = context.window.HUB_RUNNER.boundaryType;
const initSqlJs = require(path.join(root, 'assets/vendor/sql.js/sql-wasm.js'));
const wasmBinary = fs.readFileSync(path.join(root, 'assets/vendor/sql.js/sql-wasm.wasm'));

/* ---------- 3. execution helpers ---------- */
const cell = value => value === null ? 'NULL' : value instanceof Uint8Array ? Array.from(value).map(b => b.toString(16).padStart(2, '0')).join('') : String(value);
let sequence = 0;

function runJava(code) {
  // Same preparation as the website: choose the file name and the class whose main runs.
  const prepared = context.javaSource(code, '');
  const dir = path.join(work, 'java-' + sequence++);
  fs.mkdirSync(dir);
  fs.writeFileSync(path.join(dir, prepared.filename), prepared.source);
  const compiled = tool(['javac'], ['--release', '8', '-encoding', 'UTF-8', '-proc:none', '-d', dir, path.join(dir, prepared.filename)], { encoding: 'utf8' });
  assert.equal(compiled.status, 0, 'javac failed:\n' + compiled.stderr);
  // The website JVM runs with en/US so number formatting does not depend on the maintainer's locale.
  const ran = tool(['java'], ['-Duser.language=en', '-Duser.country=US', '-Dfile.encoding=UTF-8', '-cp', dir, prepared.main], { encoding: 'utf8', input: '', timeout: 180000 });
  assert.equal(ran.status, 0, 'java exited with ' + ran.status + '\n' + ran.stderr);
  return ran.stdout;
}

function runPython(code) {
  const file = path.join(work, 'python-' + sequence++ + '.py');
  fs.writeFileSync(file, code);
  const ran = tool(['python', 'python3'], ['-I', '-X', 'utf8', file], { encoding: 'utf8', input: '', timeout: 120000, env: { ...process.env, PYTHONIOENCODING: 'utf-8' } });
  assert.equal(ran.status, 0, 'python exited with ' + ran.status + '\n' + ran.stderr);
  return ran.stdout;
}

const sqlReady = initSqlJs({ wasmBinary });
async function runSql(code) {
  const SQL = await sqlReady;
  const db = new SQL.Database(), out = [];
  try {
    for (const statement of db.iterateStatements(code)) {
      try {
        const columns = statement.getColumnNames(), rows = [];
        while (statement.step()) rows.push(statement.get());
        // Same text the website shows for each statement, in statement order.
        if (columns.length) out.push([columns, ...rows].map(row => row.map(cell).join(' | ')).join('\n'));
        else out.push('语句执行成功 · 影响行数 ' + db.getRowsModified());
      } catch (error) {
        // The website drops earlier results and shows only the failing statement, then stops.
        out.length = 0;
        out.push(error.message);
        break;
      } finally { statement.free(); }
    }
  } finally { db.close(); }
  return out.join('\n');
}

function runJavaScript(code) {
  const lines = [];
  vm.runInNewContext(code, { console: { log: (...args) => lines.push(args.map(String).join(' ')) } }, { timeout: 10000 });
  return lines.join('\n');
}

const EXEC = { java: runJava, python: runPython, sql: runSql, javascript: runJavaScript };

/* ---------- 4. walk every lesson ---------- */
function blocks(content) {
  const out = [];
  for (const m of content.matchAll(/^```([^\s`]+)([^\n]*)\n([\s\S]*?)^```\s*$/gm)) out.push({ lang: m[1].toLowerCase(), code: m[3] });
  return out;
}

(async () => {
  const report = { chapters: 0, executed: {}, compared: 0, readingOnly: 0 };
  try {
    for (const set of ACTIVE) {
      const manifest = JSON.parse(fs.readFileSync(path.join(root, set.dir, 'manifest.json'), 'utf8'));
      for (const chapter of manifest.chapters) {
        const content = fs.readFileSync(path.join(root, set.dir, chapter.id + '.md'), 'utf8').replace(/\r\n?/g, '\n');
        const list = blocks(content);
        report.chapters++;
        for (let i = 0; i < list.length; i++) {
          const block = list[i];
          if (!RUNNABLE.includes(block.lang)) continue;
          const label = set.dir + '/' + chapter.id + ' block ' + (i + 1) + ' (' + block.lang + ')';
          if (block.lang === 'java' && boundaryType('java', block.code)) {
            // Framework integrations are reading material by design; everything else must really run.
            assert.equal(boundaryType('java', block.code), 'framework', label + ' is neither runnable nor a framework integration');
            report.readingOnly++;
            continue;
          }
          const next = list[i + 1];
          const expected = next && next.lang === 'output' ? norm(next.code) : null;
          const actual = norm(await EXEC[block.lang](block.code));
          report.executed[block.lang] = (report.executed[block.lang] || 0) + 1;
          if (expected === null) continue;
          report.compared++;
          assert.equal(actual, expected, label + ' output differs from the lesson:\n--- actual ---\n' + actual + '\n--- lesson ---\n' + expected);
        }
      }
    }
  } finally {
    fs.rmSync(work, { recursive: true, force: true });
  }
  if (process.argv[2]) fs.writeFileSync(path.resolve(process.argv[2]), JSON.stringify(report, null, 2) + '\n');
  console.log('PASS: ' + report.chapters + ' lessons regenerated from sources; ' +
    Object.entries(report.executed).map(([lang, n]) => n + ' ' + lang).join(', ') + ' blocks executed for real; ' +
    report.compared + ' outputs match the lessons; ' + report.readingOnly + ' framework blocks are reading only.');
})().catch(error => {
  fs.rmSync(work, { recursive: true, force: true });
  console.error(error.message);
  process.exit(1);
});
