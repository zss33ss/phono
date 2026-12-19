import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { relative, sep } from 'node:path';
import { Script } from 'node:vm';
import { credits } from './credits.mjs';

const root = fileURLToPath(new URL('../dist/', import.meta.url));
const files = new Set();
for (const entry of readdirSync(root, { recursive: true, withFileTypes: true })) {
  const name = relative(root, entry.parentPath + sep + entry.name).split(sep).join('/');
  assert(!entry.isSymbolicLink() && !entry.name.startsWith('.'), '请移除部署目录中的链接或隐藏文件 ' + name);
  if (entry.isFile()) files.add(name);
}
const read = name => {
  assert(files.has(name), '找不到文件，请检查大小写 ' + name);
  const data = readFileSync(root + name);
  assert(data.length, '文件为空 ' + name);
  return data;
};
const text = name => read(name).toString('utf8');
const html = text('index.html');
for (const [,path] of html.matchAll(/(?:src|href)="([^"#]+)"/g)) {
  if (!path.startsWith('https://')) read(path);
}
for (const [,path] of text('style.css').matchAll(/url\(["']?([^"')]+)["']?\)/g)) read(path);
for (const file of files) {
  if (file.endsWith('.js')) new Script(text(file), {filename: file});
}
globalThis.window = {};
await import('../dist/data.js');
await import('../dist/credits.js');
const { PHONEMES: sounds, PHONO_CREDITS: sources } = window;
assert.deepEqual(sources, credits(), '授权说明已变化，请执行 npm run credits 后重新检查');
assert.equal(sounds.length, 44, '当前教学体系须包含 44 个音标');
assert.equal(new Set(sounds.map(p => p.ipa)).size, sounds.length, '存在重复音标');
const required = new Set();
function audio(path) {
  const data = read(path);
  const header = data.subarray(0, 3).toString('ascii');
  assert(data.length > 512 && (header === 'ID3' || (data[0] === 255 && (data[1] & 224) === 224)),
    '音频头部或大小异常 ' + path);
  required.add(path);
}
let count = 0;
for (const [i,p] of sounds.entries()) {
  assert.equal(p.id, String(i+1).padStart(2,'0'), '请保持音标 ID 与原有顺序一致');
  assert(p.name && p.ipa && p.tip, '音标信息不完整 ' + p.id);
  assert(p.pair !== p.id && sounds.some(q => q.id === p.pair), '易混音 ID 无效 ' + p.id);
  assert(sources.sounds.includes('| ' + p.id + '.mp3 | /' + p.ipa + '/ |'), '请核对单音署名 ' + p.id);
  audio('audio/sounds/' + p.id + '.mp3');
  assert(p.words.length >= 3, '至少需要 3 个例词 ' + p.id);
  for (const [word,ipa,meaning] of p.words) {
    assert(/^[a-z]*\[[a-z]+\][a-z]*$/.test(word), '例词中须用一组方括号标记发音字母 ' + word);
    assert(ipa.includes(p.ipa) && meaning, '请核对例词音标和释义 ' + word);
    audio('audio/words/' + word.replace(/[\[\]]/g,'') + '.mp3');
    count++;
  }
}
for (const name of files) {
  if (name.endsWith('.mp3')) assert(required.has(name), '未引用的音频 ' + name);
}
console.log('检查通过 · ' + sounds.length + ' 个音标 · ' + count + ' 个例词 · ' + required.size + ' 条音频');
