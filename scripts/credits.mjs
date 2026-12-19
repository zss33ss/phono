// Keep attribution available when the page is opened without a server.
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';

const dist = new URL('../dist/', import.meta.url);
const read = path => readFileSync(new URL(path, dist), 'utf8').replaceAll('\r\n', '\n');

export function credits() {
  return {
    sounds: read('audio/sounds/CREDITS.md'),
    words: read('audio/words/CREDITS.md'),
    fonts: read('assets/OFL.txt') + '\n\n' + read('assets/OFL-SC.txt')
  };
}

if (resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const output = 'window.PHONO_CREDITS = ' + JSON.stringify(credits()) + ';\n';
  writeFileSync(new URL('credits.js', dist), output);
  console.log('已根据音频和字体来源更新 dist/credits.js');
}
