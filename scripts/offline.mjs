import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { extname } from 'node:path';

const dist = new URL('../dist/', import.meta.url);
const build = new URL('../build/', import.meta.url);
const read = file => readFileSync(new URL(file, dist), 'utf8').replaceAll('\r\n', '\n');
const types = {
  '.mp3': 'audio/mpeg',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
};

function dataURL(file) {
  const type = types[extname(file)];
  if (!type) throw new Error(`未配置资源类型 ${file}`);
  const bytes = readFileSync(new URL(file, dist));
  return `data:${type};base64,${bytes.toString('base64')}`;
}

// 与 app.js 的音频查找键保持一致，Windows 上也使用正斜线。
const audio = {};
for (const directory of ['audio/sounds/', 'audio/words/']) {
  const files = readdirSync(new URL(directory, dist)).filter(name => name.endsWith('.mp3')).sort();
  if (!files.length) throw new Error(`没有找到音频文件 ${directory}`);
  for (const file of files) audio[directory + file] = dataURL(directory + file);
}

let html = read('index.html').replace(/(src|href)="(assets\/[^"]+)"/g,
  (_, attr, file) => `${attr}="${dataURL(file)}"`);
const css = read('style.css').replace(/url\(["']?(assets\/[^"')]+)["']?\)/g,
  (_, file) => `url("${dataURL(file)}")`);

function inline(tag, content) {
  if (!html.includes(tag)) throw new Error(`index.html 缺少 ${tag}`);
  // 用回调保留脚本中的 $1、$& 等替换表达式。
  html = html.replace(tag, () => content);
}

function script(code) {
  return `<script>${code.replace(/<\/script/gi, '<\\/script')}</script>`;
}

inline('<link rel="stylesheet" href="style.css">', `<style>${css}</style>`);
for (const file of ['credits.js', 'data.js', 'app.js']) {
  const setup = file === 'app.js' ? script(`window.AUDIO_EMBED = ${JSON.stringify(audio)};`) : '';
  inline(`<script src="${file}"></script>`, setup + script(read(file)));
}

mkdirSync(build, { recursive: true });
writeFileSync(new URL('Phono.html', build), html);
console.log(`已生成 build/Phono.html（${Object.keys(audio).length} 条音频，${Buffer.byteLength(html)} 字节）`);
