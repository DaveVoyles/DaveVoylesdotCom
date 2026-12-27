#!/usr/bin/env node
// Banned-word check for reader-facing text outside posts: content pages, layouts,
// data/ and hugo.toml. Posts are checked by check-voice.mjs.
// Usage: check-pages.mjs [--root DIR]
// Reads source, so it needs no Hugo build. Comments, code and markup names are
// dropped first. VOICE_WARN_ONLY=1 reports without failing.
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join, dirname, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const at = process.argv.indexOf('--root');
const ROOT = at > -1 ? process.argv[at + 1] : join(dirname(fileURLToPath(import.meta.url)), '../..');
const BANNED_WORD = /\b(plain|plainly|honest|honestly)\b/gi; // same list as check-voice.mjs

const files = (dir) => !existsSync(dir) ? [] : readdirSync(dir, { withFileTypes: true })
  .flatMap((e) => e.isDirectory() ? files(join(dir, e.name)) : [join(dir, e.name)]);

// String values of TOML or YAML; keys and comments are dropped.
function values(src, yaml) {
  const out = [];
  if (yaml) {
    let block = null; // indent of the line that opened a | or > block
    for (const line of src.split(/\r?\n/)) {
      const indent = line.search(/\S/);
      if (block !== null && (indent === -1 || indent > block)) { out.push(line); continue; }
      block = null;
      const v = line.replace(/^\s*(- +)*(("[^"]*"|'[^']*'|[^\s"'#][^:#]*):(\s+|$))?/, '');
      if (/^[|>][-+\d]*\s*(#.*)?$/.test(v)) block = indent;
      else if (/^["']/.test(v)) out.push(v.match(/^"(?:\\.|[^"\\])*"|^'(?:''|[^'])*'|.*/)[0]);
      else out.push(v.replace(/(^|\s)#.*$/, ''));
    }
  } else {
    const token = /#.*|("""[\s\S]*?"""|'''[\s\S]*?'''|"(?:\\.|[^"\\\n])*"|'[^'\n]*')(?!\s*=)/g;
    for (const m of src.matchAll(token)) if (m[1]) out.push(m[1]);
  }
  return out.join('\n');
}

// String literals of JS or a Hugo template action; comments are dropped.
function literals(code) {
  const token = /\/\*[\s\S]*?\*\/|\/\/.*|("(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'|`[^`]*`)/g;
  return [...code.matchAll(token)].map((m) => m[1] || '').join(' ');
}

// Visible text and text attributes of HTML or a Hugo template.
function markup(src) {
  const kept = []; // strings from template actions and scripts
  const text = src
    .replace(/\{\{-?\s*\/\*[\s\S]*?\*\/\s*-?\}\}|<!--[\s\S]*?-->/g, ' ')
    .replace(/\{\{[\s\S]*?\}\}/g, (a) => { kept.push(literals(a)); return ' '; })
    .replace(/<script\b[^>]*>([\s\S]*?)<\/script>/gi, (_, js) => { kept.push(literals(js)); return ' '; })
    .replace(/<(style|code|pre)\b[^>]*>[\s\S]*?<\/\1>/gi, ' ')
    .replace(/<\/?[A-Za-z](?:"[^"]*"|'[^']*'|[^<>"'])*>/g, (tag) =>
      [...tag.matchAll(/\s(?:alt|title|placeholder|content|label|aria-label|aria-description|aria-roledescription|aria-valuetext)\s*=\s*(?:"([^"]*)"|'([^']*)')/gi)]
        .map((m) => ` ${m[1] ?? m[2]} `).join(' ') || ' ');
  return `${text}\n${kept.join('\n')}`;
}

function page(src) {
  const m = src.replace(/^\uFEFF/, '').match(/^(\+\+\+|---)\r?\n([\s\S]*?)\r?\n\1[ \t]*(?:\r?\n|$)([\s\S]*)$/);
  const [front, body, yaml] = m ? [m[2], m[3], m[1] === '---'] : ['', src, false];
  const prose = body
    .replace(/^ {0,3}(`{3,}|~{3,})[\s\S]*?(^ {0,3}\1[`~]*[ \t]*$|(?![\s\S]))/gm, ' ')
    .replace(/(`+)[^`\n]*?\1/g, ' ')
    .replace(/\]\([^)\s]*/g, '] '); // link and image addresses
  return `${values(front, yaml)}\n${markup(prose)}`;
}

const posts = join(ROOT, 'content', 'posts') + sep;
const targets = [
  ...files(join(ROOT, 'content'))
    .filter((f) => /\.(md|html)$/.test(f) && (!f.startsWith(posts) || f === `${posts}_index.md`))
    .map((f) => [f, page]),
  ...files(join(ROOT, 'layouts')).map((f) => [f, markup]),
  ...files(join(ROOT, 'data'))
    .filter((f) => /\.(ya?ml|toml|json)$/.test(f))
    .map((f) => [f, (s) => values(s, !f.endsWith('.toml'))]),
  ...[join(ROOT, 'hugo.toml')].filter(existsSync).map((f) => [f, (s) => values(s, false)]),
];

let findings = 0;
for (const [file, read] of targets) {
  const words = read(readFileSync(file, 'utf8')).match(BANNED_WORD) || [];
  for (const word of new Set(words.map((w) => w.toLowerCase()))) {
    findings++;
    const name = relative(ROOT, file);
    console.log(`WARN ${name}: banned-word: "${word}"`);
    if (process.env.GITHUB_ACTIONS) console.log(`::error file=${name}::voice check banned-word: "${word}"`);
  }
}

const warnOnly = process.env.VOICE_WARN_ONLY === '1';
console.log(`page check: ${targets.length} file(s), ${findings} finding(s)${warnOnly ? ' (warn-only, exit 0)' : ''}`);
process.exit(findings && !warnOnly ? 1 : 0);
