'use strict';
(() => {
const $ = (s, root = document) => root.querySelector(s);
const $$ = (s, root = document) => [...root.querySelectorAll(s)];
const paths = {
  grid: '<rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/>',
  headphones: '<path d="M3 15v-3a9 9 0 0 1 18 0v3"/><rect x="3" y="12" width="5" height="9" rx="2"/><rect x="16" y="12" width="5" height="9" rx="2"/>',
  star: '<path d="m12 2.5 3.1 6.1 6.7 1a.5.5 0 0 1 .3.9l-4.9 4.7 1.2 6.3a.5.5 0 0 1-.7.5L12 18.9 6.3 22a.5.5 0 0 1-.7-.5l1.2-6.3-4.9-4.7a.5.5 0 0 1 .3-.9l6.7-1z" transform="translate(0 -1)"/>',
  search: '<circle cx="10.5" cy="10.5" r="7.3"/><path d="m16 16 5 5"/>',
  settings: '<path d="m9.3 2.7.5-.7h4.4l.5.7.5 2a8 8 0 0 1 2.1 1.2l2-.6.9.2 2.1 3.7-.2.9-1.5 1.5v1.8l1.5 1.5.1.9-2.1 3.6-.8.2-2-.6a9 9 0 0 1-2.1 1.2l-.5 2-.6.5H9.9l-.6-.5-.5-2A9 9 0 0 1 6.7 19l-2 .6-.8-.2-2.1-3.6.1-.9 1.5-1.5v-1.8l-1.5-1.5-.2-.9 2.1-3.7.9-.2 2 .6a8 8 0 0 1 2.1-1.2z" transform="translate(1.2 .8) scale(.9)"/><circle cx="12" cy="12" r="3.4"/>',
  volume: '<path d="M11 4.3a.7.7 0 0 0-1.1-.6L5.5 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.5l4.4 4.3a.7.7 0 0 0 1.1-.6z"/><path d="M15 8a6 6 0 0 1 0 8m3.3-11.2a10.5 10.5 0 0 1 0 14.4"/>',
  turtle: '<path d="M3 15a7 7 0 1 1 14 0H2l-1 1m16-4 1-2a2.5 2.5 0 0 1 5 1v2a1 1 0 0 1-1 1h-2l-2 2h-1M5 15v2a1.5 1.5 0 0 0 3 0v-2m4 0v2a1.5 1.5 0 0 0 3 0v-2M7 13l3-3 3 3"/>',
  play: '<circle cx="12" cy="12" r="9.3"/><path d="m10 8.7 5 3.3-5 3.3z" fill="currentColor" stroke-width="1.4"/>',
  stop: '<circle cx="12" cy="12" r="9.3"/><rect x="9" y="9" width="6" height="6" rx=".5" fill="currentColor"/>',
  check: '<path d="m5 12 4.5 4.5L19 7"/>',
  done: '<circle cx="12" cy="12" r="9.5"/><path d="m8 12 3 3 5-6"/>',
  close: '<path d="m6 6 12 12M6 18 18 6"/>',
  book: '<path d="M12 6C9 4 5 4 2 5v14c3-1 7-1 10 1 3-2 7-2 10-1V5c-3-1-7-1-10 1Zm0 0v14"/>',
  bulb: '<path d="M9 17c0-4-4-4-4-9a7 7 0 0 1 14 0c0 5-4 5-4 9ZM10 21h4m-2-4v-5l-2-2m2 2 2-2" transform="translate(0 .7)"/>',
  compare: '<path d="M3 10v4m4-8v12m4-15v18m4-13v8m4-10v12m3-8v4"/>',
  repeat: '<path d="M3 12a9 9 0 1 0 3-7L3 8m0-5v5h5"/>'
};
function icon(key, size = 20) {
  return `<svg class="ic ic-${key}" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[key]}</svg>`;
}
$$('[data-icon]').forEach(el => el.outerHTML = icon(el.dataset.icon));
$('.ribbons').innerHTML = Array.from({length:13}, (_,i) =>
  `<path d="M0 ${135+i*4} C178 ${135-i*10} 220 ${164+i*9} 393 ${108+i*4} S594 ${44-i*3} 740 ${125+i*6}" fill="none" stroke="#fff" stroke-width="1.4" opacity="${.35+i*.023}"/>`).join('');

const all = window.PHONEMES, sound = id => all.find(p => p.id === id);
const spell = word => word.replace(/[\[\]]/g, '');
const mark = word => word.replace('[', '<em>').replace(']', '</em>');
const groups = [
  ['单元音', 0, 12], ['双元音', 12, 20], ['爆破音', 20, 26], ['摩擦音', 26, 35],
  ['破擦音', 35, 37], ['鼻音', 37, 40], ['其他辅音', 40, 44]
];
const ranges = {all:'全部',vowel:'元音',consonant:'辅音'};
const stateKey = 'phono.progress.v1';
let prefs = {};
try { prefs = JSON.parse(localStorage.getItem(stateKey)) || {}; } catch {}
const saved = new Set(all.filter(p => prefs.saved?.includes(p.id)).map(p => p.id));
const learned = new Set(all.filter(p => prefs.learned?.includes(p.id)).map(p => p.id));
let current = sound(prefs.last) || all[0], page, filter = 'all', list = [], quiz;
const search = $('#search'), sheet = $('#sheet'), modal = $('#modal');
const narrow = matchMedia('(max-width: 850px)');
let toastTimer;
function toast(text) {
  const el = $('#toast');
  (sheet.open ? sheet : document.body).append(el);
  el.textContent = text;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 2200);
}
function persist() {
  try {
    localStorage.setItem(stateKey, JSON.stringify({...prefs, saved:[...saved], learned:[...learned], last:current.id}));
  } catch { toast('浏览器未允许保存，进度仅在本次打开时有效'); }
}
function progress() {
  $('progress').value = learned.size;
  $('#progress-count').innerHTML = `<b>${learned.size}</b> / 44`;
}
function showModal(title, content) {
  modal.innerHTML = `<div class="modal-head"><h2 id="dialog-title">${title}</h2><button class="icon-btn" data-action="close" aria-label="关闭">${icon('close')}</button></div>${content}`;
  modal.setAttribute('aria-labelledby','dialog-title');
  modal.showModal();
}
function updateControls() {
  const b = $('#sequence');
  b.innerHTML = sequence ? icon('stop')+'停止连播' : icon('play')+'连续播放';
  b.classList.toggle('active', !!sequence);
  b.disabled = !list.length;
  queueBadge();
}
function queueBadge() {
  const badge = $('#stop-queue');
  badge.hidden = !sequence || $('#sequence').getBoundingClientRect().bottom > 0;
  if (!badge.hidden) badge.innerHTML = icon('stop') + '停止连播　'+(list.length-sequence.length)+' / '+list.length;
}
$('#stop-queue').onclick = () => halt();
window.addEventListener('scroll', () => { if (sequence) queueBadge(); }, {passive:true});
const player = new Audio();
let animation, sequence, timeout, generation = 0;
function halt(cancelQueue = true) {
  generation++;
  player.onended = player.onerror = null;
  player.pause();
  clearTimeout(timeout);
  animation?.forEach(el => el.classList.remove('playing'));
  animation = null;
  if (cancelQueue && sequence) {
    sequence = null;
    updateControls();
  }
}
function play(item, el, {slow = false, queue = false, end} = {}) {
  halt(!queue);
  const turn = generation;
  const isWord = typeof item === 'string';
  const src = isWord ? 'audio/words/'+item+'.mp3' : 'audio/sounds/'+item.id+'.mp3';
  const elements = [el];
  if (!isWord && page !== 'practice' && current === item) {
    elements.push(...$$('.focus-sound,.tile.selected'));
  }
  animation = elements.filter(Boolean);
  const fail = () => {
    if (turn !== generation) return;
    halt();
    toast('音频暂时无法播放，请重试');
  };
  player.defaultPlaybackRate = slow ? 0.72 : 1;
  player.src = window.AUDIO_EMBED?.[src] || src;
  player.playbackRate = player.defaultPlaybackRate;
  player.preservesPitch = true;
  player.onended = () => {
    if (turn !== generation) return;
    animation?.forEach(node => node.classList.remove('playing'));
    if (end) timeout = setTimeout(end, 750);
  };
  player.onerror = fail;
  animation.forEach(node => node.classList.add('playing'));
  player.play().catch(fail);
}
function runQueue() {
  if (sequence) return halt();
  sequence = list.slice();
  updateControls();
  function next() {
    const p = sequence?.shift();
    if (!p) { halt(); toast('已播完当前列表'); return; }
    select(p);
    queueBadge();
    const tile = $('.selected');
    const box = tile.getBoundingClientRect();
    if (box.bottom > innerHeight - 15 || box.top < 0) tile.scrollIntoView({block:'center',behavior:'smooth'});
    play(p, tile, {queue:true, end:prefs.readWord ?
      () => play(spell(p.words[0][0]), $('.word'), {queue:true, end:next}) : next});
  }
  next();
}
function wave() {
  return '<span class="wave" aria-hidden="true">'+[5,9,16,11,24,35,20,13,26,16,10,6].map((h,i)=>
    `<i style="height:${h}px;animation-delay:-${i*.17}s"></i>`).join('')+'</span>';
}
function wordRow([word, ipa, meaning]) {
  return `<button data-word="${spell(word)}" class="word" aria-label="听例词 ${spell(word)}，${meaning}"><b lang="en">${mark(word)}</b><span class="trans">/${ipa}/</span><span class="meaning">${meaning}</span><span class="mini-speaker">${icon('volume',17)}</span></button>`;
}
function controls() {
  const id = current.id, isSaved = saved.has(id), isDone = learned.has(id);
  const star = $('[data-action="save"]', sheet.open ? sheet : $('#detail'));
  const done = $('[data-action="learned"]', sheet.open ? sheet : $('#detail'));
  if (!star || !done) return;
  star.title = isSaved ? '取消收藏' : '收藏音标';
  star.setAttribute('aria-label', star.title);
  star.setAttribute('aria-pressed', isSaved);
  done.innerHTML = icon('done',19)+(isDone ? '已学会' : '标记为已学');
  done.setAttribute('aria-pressed', isDone);
}
function details() {
  const p = current;
  const parent = narrow.matches ? sheet : $('#detail');
  const pair = sound(p.pair);
  parent.innerHTML = `
    <div class="detail-top">
      <div class="detail-head">
        <span class="tag">${p.name}</span>
        <button class="icon-btn fav" data-action="save">${icon('star',22)}</button>
        ${narrow.matches ? `<button class="icon-btn" data-action="dismiss" aria-label="收起">${icon('close',22)}</button>` : ''}
      </div>
      <button class="focus-sound" data-play="${p.id}" aria-label="播放 /${p.ipa}/">${wave()}<strong>/${p.ipa}/</strong>${wave()}</button>
      <div class="playbacks"><button class="primary" data-play="${p.id}">${icon('volume')}正常播放</button><button class="secondary" data-play="${p.id}" data-slow>${icon('turtle',21)}慢速播放</button></div>
    </div>
    <div class="detail-body">
      <h3>${icon('bulb')}发音要领</h3>
      <p class="tips">${p.tip}</p>
      <h3>${icon('book',19)}例词跟读</h3>
      <div class="word-list">${p.words.map(wordRow).join('')}</div>
      <div class="comparison"><span>易混音对比</span>
        ${[p,pair].map(q => `<button data-play="${q.id}">/${q.ipa}/ ${icon('volume',16)}</button>`).join('')}
      </div>
      <button class="wide secondary" data-action="learned"></button>
    </div>`;
  if (narrow.matches && !sheet.open) return;
  controls();
}
function select(p, open = false) {
  current = p;
  persist();
  $$('.tile').forEach(el => {
    const active = el.dataset.id === p.id;
    el.classList.toggle('selected', active);
    el.setAttribute('aria-pressed', active);
  });
  if (open && narrow.matches && !sheet.open) sheet.showModal();
  details();
  $('#detail').scrollTop = 0;
  if (sheet.open) sheet.scrollTop = 0;
}
function inRange(p, range) {
  return range === 'all' || (range === 'vowel' && +p.id <= 20) ||
    (range === 'consonant' && +p.id > 20) || (range === 'saved' && saved.has(p.id));
}
function tile(p) {
  const word = search.value.trim().toLowerCase();
  const sample = (word && p.words.find(w => spell(w[0]).includes(word) || w[2].includes(word))) || p.words[0];
  return `<button class="tile${p === current?' selected':''}" data-id="${p.id}" aria-pressed="${p === current}" aria-label="听 /${p.ipa}/，${spell(sample[0])}">
    <span class="tile-status">${learned.has(p.id) ? icon('done',16) : saved.has(p.id) ? icon('star',15) : ''}</span>
    ${icon('volume',16)}<strong>/${p.ipa}/</strong><span class="sample" lang="en">${spell(sample[0])}</span>
  </button>`;
}
function filterList() {
  const query = search.value.trim().toLowerCase();
  const ipa = query.replaceAll('/','').replace(/[:：]/g,'ː').replaceAll('g','ɡ');
  const matches = p => (!query || (ipa && p.ipa.includes(ipa)) || p.name.includes(query) ||
    p.words.some(([w,,zh]) => spell(w).includes(query) || zh.includes(query)));
  const base = all.filter(p => (page !== 'saved' || saved.has(p.id)) && matches(p));
  list = base.filter(p => inRange(p,filter));
  const exact = query && list.find(p => p.ipa === ipa || p.words.some(w => spell(w[0]) === query || w[2] === query));
  if (exact && !list.includes(current)) current = exact;
  if (list.length && !list.includes(current)) current = list[0];
  $('#filters').innerHTML = Object.entries(ranges).map(([key, title]) =>
    `<button data-filter="${key}" aria-pressed="${key===filter}">${title} <span>${base.filter(p=>inRange(p,key)).length}</span></button>`).join('');
  updateControls();
  $('.workspace').classList.toggle('no-result',!list.length);
  if (!list.length) {
    const empty = page === 'saved' && !saved.size;
    $('#results').innerHTML = `<div class="empty">${icon(empty?'star':'search',38)}
      <h2>${empty?'还没有收藏的音标':'没有找到匹配的音标'}</h2>
      <p>${empty?'点一下发音面板上的星星，就能把想复习的音标放在这里。':'试试输入 sheep、绵羊 或 /iː/。'}</p>
      <button class="primary" data-action="${empty?'home':'clear'}">${empty?'去学音标':'显示全部'}</button></div>`;
    $('#detail').innerHTML = '';
    return;
  }
  const items = query || page === 'saved' ? [[query ? '搜索结果' : '收藏的音标', 0, 44]] : groups;
  $('#results').innerHTML = items.map(([name, start, end]) => {
    const collection = list.filter(p => +p.id > start && +p.id <= end);
    return collection.length ? `<section class="group g${start}">
      <h2>${name}<span>${collection.length}</span></h2>
      <div class="tiles">${collection.map(tile).join('')}</div></section>` : '';
  }).join('');
  details();
}
function searchUpdate() {
  halt();
  if (page === 'practice') {
    history.replaceState(null,'','#learn');
    renderPage(false);
  }
  filter = 'all';
  const q = search.value.trim().toLowerCase();
  if (q) current = all.find(p => p.ipa === q.replaceAll('/','').replaceAll(':','ː') ||
    p.words.some(w => spell(w[0]) === q || w[2] === q)) || current;
  filterList();
}
function toggle(set) {
  const id = current.id;
  if (set.has(id)) set.delete(id); else set.add(id);
  persist();
  progress();
  if (page === 'saved' && set === saved) {
    if (sheet.open) sheet.close();
    filterList();
  } else {
    controls();
    const node = $('.tile.selected');
    if (node) node.outerHTML = tile(current);
  }
  if (set === saved) toast(set.has(id) ? '已加入我的收藏' : '已取消收藏');
}
function shuffle(items) {
  const copy = [...items];
  for (let i = copy.length-1; i>0; --i) {
    const j = Math.floor(Math.random()*(i+1));
    [copy[i],copy[j]] = [copy[j],copy[i]];
  }
  return copy;
}
const quizEl = $('#practice');
function quizSetup() {
  quiz = null;
  quizEl.innerHTML = `<div class="quiz-setup panel">
    <h2>选择练习范围</h2>
    <div class="scopes">${Object.entries({...ranges,saved:'我的收藏'}).map(([key,label]) => {
      const count = all.filter(p=>inRange(p,key)).length;
      return `<button class="scope" data-scope="${key}" aria-pressed="${key==='all'}" ${count?'':'disabled'}>${icon(key==='saved'?'star':key==='all'?'grid':'compare',24)}<strong>${label}</strong><span>${count} 个音标</span></button>`;
    }).join('')}</div>
    <div class="total"><span>每轮题数</span><div>${[5,10,20].map(n=>`<button data-count="${n}" aria-pressed="${n===10}">${n} 题</button>`).join('')}</div></div>
    <button class="primary wide" data-action="begin">${icon('headphones')}开始练习</button>
  </div>`;
}
function beginQuiz(targets, count) {
  const questions = [];
  while (questions.length < count) {
    const batch = shuffle(targets);
    if (batch.length > 1 && batch[0] === questions.at(-1)) batch.push(batch.shift());
    questions.push(...batch);
  }
  quiz = {questions:questions.slice(0,count), index:0, errors:[], targets};
  showQuestion();
}
function showQuestion() {
  const {index,questions,targets} = quiz;
  const p = questions[index];
  quiz.answered = false;
  const pool = targets.length >= 4 ? targets : all;
  const pair = sound(p.pair);
  const choices = [p, ...(pool.includes(pair)?[pair]:[])];
  const extras = shuffle(pool.filter(q => !choices.includes(q)));
  choices.push(...extras.slice(0,4-choices.length));
  quizEl.innerHTML = `<div class="panel quiz">
    <div class="quiz-header"><strong>第 ${index+1} / ${questions.length} 题</strong><button data-action="quit">退出练习</button></div>
    <progress max="${questions.length}" value="${index}"></progress>
    <h2>你听到了哪个音标？</h2>
    <button class="listen" data-play="${p.id}" aria-label="再听一次">${wave()}<span>${icon('volume',32)}</span>${wave()}</button>
    <div class="options">${shuffle(choices).map((q,i)=>`<button data-answer="${q.id}"><small>${'ABCD'[i]}</small>/${q.ipa}/</button>`).join('')}</div>
    <div id="feedback" aria-live="polite"></div>
  </div>`;
  play(p, $('.listen'));
  if ($('.quiz').getBoundingClientRect().top < 0) $('.quiz').scrollIntoView({block:'start'});
}
function answer(id) {
  if (quiz.answered) return play(sound(id), $('[data-answer="'+id+'"]'));
  quiz.answered = true;
  const p = quiz.questions[quiz.index];
  const correct = id === p.id;
  if (!correct) quiz.errors.push(p);
  $$('.options button').forEach(el => {
    el.classList.toggle('good',el.dataset.answer===p.id);
    el.classList.toggle('bad',!correct && el.dataset.answer===id);
    el.title = '点击对比发音';
  });
  $('.quiz progress').value = quiz.index+1;
  $('#feedback').innerHTML = `<h3 class="${correct?'right':'wrong'}">${correct?'答对了！':'正确答案是'} /${p.ipa}/</h3>
    ${wordRow(p.words[0])}
    <p>点击选项可以对比发音。</p>
    <button class="primary wide" data-action="next">${quiz.index+1 === quiz.questions.length ? '查看结果' : '下一题'}</button>`;
  $('#feedback').scrollIntoView({block:'nearest'});
}
function finishQuiz() {
  halt();
  const {questions,errors} = quiz;
  quizEl.innerHTML = `<div class="panel summary">
    <h2>${errors.length ? '本轮练习完成' : '全部答对！'}</h2>
    <div class="score">${questions.length-errors.length} <small>/ ${questions.length}</small></div>
    ${errors.length ? `<h3>再听听这些音标</h3><div class="tiles">${[...new Set(errors)].map(p=>`<button class="tile" data-play="${p.id}"><strong>/${p.ipa}/</strong>${spell(p.words[0][0])}</button>`).join('')}</div>
      <button class="primary wide" data-action="retry">重练错题</button>` : ''}
    <button class="wide secondary" data-action="again">${icon('repeat')}再来一轮</button>
    <button class="text-btn" data-action="quit">选择练习范围</button>
  </div>`;
  if ($('.summary').getBoundingClientRect().top < 0) $('.summary').scrollIntoView({block:'start'});
}
function renderPage(reset = true) {
  halt();
  if (sheet.open) sheet.close();
  if (modal.open) modal.close();
  page = ['saved','practice'].includes(location.hash.slice(1)) ? location.hash.slice(1) : 'learn';
  const isQuiz = page === 'practice', isSaved = page === 'saved';
  document.body.dataset.page = page;
  if (reset) {
    search.value = '';
    $('.utilities').classList.remove('expanded');
    filter = 'all';
  }
  $$('nav a').forEach(a => {
    if (a.dataset.page === page) a.setAttribute('aria-current','page');
    else a.removeAttribute('aria-current');
  });
  $('h1').textContent = isQuiz ? '听音练习' : isSaved ? '我的收藏' : '英语音标学习';
  $('.subtitle').textContent = isQuiz ? '听发音，选择对应的音标。' : isSaved ? '集中复习容易混淆的音标。' : '点击音标听发音，跟读例词。';
  document.title = 'Phono · '+$('h1').textContent;
  $('.workspace').hidden = isQuiz;
  quizEl.hidden = !isQuiz;
  if (isQuiz) quizSetup();
  else { quizEl.innerHTML = ''; filterList(); progress(); }
  window.scrollTo(0,0);
}
function settings() {
  halt();
  showModal('学习设置', `<label class="setting"><span>连播时加读首个例词</span><input type="checkbox" id="readWord" ${prefs.readWord?'checked':''}></label>
    <label class="setting"><span>音标卡片显示例词</span><input type="checkbox" id="showWords" ${prefs.hideWords?'':'checked'}></label>
    <p>点击「标记为已学」更新进度。进度、收藏和设置仅保存在当前浏览器。</p>
    <button class="wide primary" data-action="close">完成</button>`);
  $('#readWord').onchange = e => { prefs.readWord = e.target.checked; persist(); };
  $('#showWords').onchange = e => { prefs.hideWords = !e.target.checked; applyPrefs(); persist(); };
}
function applyPrefs() {
  document.body.classList.toggle('hide-words',!!prefs.hideWords);
}
function credits() {
  halt();
  showModal('发音说明与来源', `<div class="sources">
    <p>这里采用常见的英式英语音标体系，共 20 个元音和 24 个辅音。部分口音会合并某些音，如 /ʊə/ 和 /ɔː/。</p>
    <p>单音取自不同说话人的示范。部分辅音为了听清起音，带有很短的过渡音。练习时也请听例词里自然连读的效果。</p>
    <p id="voice-note">例词使用英式英语合成语音。</p>
    <a href="https://www.teachingenglish.org.uk/sites/teacheng/files/PhonemicCharts.pdf" target="_blank" rel="noopener">British Council 英语音标表</a>
    <button data-license="sounds">音标录音与许可</button>
    <button data-license="words">例词音频与许可</button>
    <button data-license="fonts">Noto Sans 字体许可</button>
  </div>`);
}
function showLicense(key,title) {
  const content = window.PHONO_CREDITS[key]
    .replaceAll('&','&amp;').replaceAll('<','&lt;')
    .replace(/^# (.*)$/gm,'<b>$1</b>')
    .replace(/^\| --- .*$/gm,'')
    .replace(/^\| (.*) \|\r?\n/gm, (_,line) => '<span class="entry">'+line.split(' | ').join('　·　')+'</span>')
    .replace(/\[([^\]]+)\]\((https:\/\/[^\s)]+)\)/g,'<a href="$2" target="_blank" rel="noopener">$1</a>');
  showModal(title, '<div class="license">'+content+'</div><button class="secondary wide" data-action="credits">返回发音说明</button>');
  modal.scrollTop = 0;
}
const actions = {
  home: () => { location.hash = '#learn'; },
  dismiss: () => sheet.close(),
  close: () => modal.close(),
  save: () => toggle(saved),
  learned: () => toggle(learned),
  clear: () => { search.value = ''; searchUpdate(); },
  credits,
  begin: () => {
    const scope = $('[data-scope][aria-pressed="true"]').dataset.scope;
    beginQuiz(all.filter(p => inRange(p,scope)), Number($('[data-count][aria-pressed="true"]').dataset.count));
  },
  quit: () => { halt(); quizSetup(); },
  next: () => { if (++quiz.index < quiz.questions.length) showQuestion(); else finishQuiz(); },
  retry: () => beginQuiz([...new Set(quiz.errors)], quiz.errors.length),
  again: () => beginQuiz(quiz.targets, quiz.questions.length)
};
document.addEventListener('click', e => {
  const b = e.target.closest('button');
  if (!b) return;
  const d = b.dataset;
  if (d.license) return showLicense(d.license,b.textContent);
  if (d.action) return actions[d.action]();
  if (d.filter) {
    halt(); filter = d.filter; filterList();
    $('[data-filter="'+filter+'"]').focus({preventScroll:true});
  } else if (d.id) {
    select(sound(d.id),true);
    play(current,b);
  } else if (d.play) play(sound(d.play),b,{slow:d.slow !== undefined});
  else if (d.word) play(d.word,b);
  else if (d.scope || d.count) {
    $$('button',b.parentElement).forEach(btn=>btn.setAttribute('aria-pressed',btn===b));
  } else if (d.answer) answer(d.answer);
});
for (const box of [sheet,modal]) {
  box.addEventListener('click', e => {
    if (e.target !== box) return;
    const r = box.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) box.close();
  });
}
sheet.addEventListener('close', () => {
  halt();
  const notification = $('#toast', sheet);
  if (notification) document.body.append(notification);
  sheet.innerHTML = '';
  if (!narrow.matches) details();
});
narrow.addEventListener('change', () => {
  if (sheet.open) sheet.close();
  if (page !== 'practice' && list.length) details();
});
$('#sequence').onclick = runQueue;
$('#settings').onclick = settings;
function openSearch() {
  $('.utilities').classList.add('expanded');
  search.focus(); search.select();
}
$('#open-search').onclick = () => {
  if ($('.utilities').classList.contains('expanded')) {
    actions.clear(); $('.utilities').classList.remove('expanded');
  } else openSearch();
};
search.addEventListener('input',searchUpdate);
search.addEventListener('blur', () => { if (!search.value) $('.utilities').classList.remove('expanded'); });
document.addEventListener('keydown',e => {
  if (modal.open || sheet.open || e.altKey || e.ctrlKey || e.metaKey) return;
  if (e.target === search) {
    if (e.key === 'Escape') { actions.clear(); search.blur(); }
    if (e.key === 'Enter' && list.length && page !== 'practice') {
      search.blur(); select(current,true); play(current,$('.selected'));
    }
    return;
  }
  if (e.key === '/') { e.preventDefault(); openSearch(); }
  if (e.key === 'Escape') { halt(); if (search.value) actions.clear(); }
  if (page === 'practice' && /^[a-d]$/i.test(e.key)) $$('.options button')['abcd'.indexOf(e.key.toLowerCase())]?.click();
});
window.addEventListener('hashchange',()=>renderPage());
window.addEventListener('pagehide',()=>halt());
applyPrefs();
renderPage();
})();
