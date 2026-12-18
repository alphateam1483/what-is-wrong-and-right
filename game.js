// game.js - screens, sounds and scoring. Story data and judge rules live in stories.js.
const $ = s => document.querySelector(s), A = 'assets/', K = Object.keys(JUDGES);
const L = { right: 'Right', wrong: 'Wrong', unsure: 'Unsure' };
const ic = n => `<img class="ic" src="${A}icons/${n}.svg" alt="">`;
const app = $('#app');
let st = { l: 0, i: 0, order: [], v: {}, vd: {}, s: null, locked: false, muted: false, sc: [], tops: [] };

const mus = new Audio(); mus.loop = true; mus.volume = 0.2;
const snd = n => { if (st.muted) return; const a = new Audio(A + 'snd/' + n); a.volume = 0.6; a.play().catch(() => {}); };
const shuffle = a => a.map(x => [Math.random(), x]).sort((p, q) => p[0] - q[0]).map(x => x[1]);

// Who did the player think like? Highest score wins; close scores = Shape-Shifter.
function whoWon(sc) {
  const v = K.map(k => sc[k]), mx = Math.max(...v), mn = Math.min(...v), lead = K.filter(k => sc[k] === mx);
  if (mx - mn <= 1) return { name: 'The Shape-Shifter', note: 'You change your method depending on the story.', keys: K };
  if (lead.length > 1) return { name: 'Part ' + lead.map(k => JUDGES[k].name).join(', part '), note: 'You mix methods.', keys: lead };
  const j = JUDGES[lead[0]];
  return { name: j.title, note: `You thought like ${j.name}: ${j.about.toLowerCase()}.`, keys: lead };
}
const bars = (sc, mx) => K.map(k => `<div class="row"><span>${JUDGES[k].name}</span><div class="bar"><i style="width:${sc[k] / mx * 100}%"></i></div><b>${sc[k]}</b></div>`).join('');
const faces = keys => keys.map(k => `<img class="face" src="${A}av/${k}_neutral.png" alt="${JUDGES[k].name}">`).join('');

function home() {
  document.body.className = 'l1'; mus.pause(); st.sc = []; st.tops = [];
  app.innerHTML = `<main class="home card"><h1>Whose Right Is Right?</h1>
    <p>Four judges. One story. Drag the sliders and watch them change their minds.</p>
    <div class="faces">${K.map(k => `<div><img src="${A}av/${k}_neutral.png" alt=""><b>${JUDGES[k].name}</b><br><small>${JUDGES[k].about}</small></div>`).join('')}</div>
    <p class="note">The judges are lenses, not final answers.</p>
    <button id="go">${ic('circle-arrow-right')} Start</button></main>`;
  $('#go').onclick = () => level(0);
}

function level(l) {
  st.l = l; st.i = 0; st.order = shuffle(LEVELS[l].storyIds);
  st.sc[l] = Object.fromEntries(K.map(k => [k, 0]));
  document.body.className = 'l' + (l + 1);
  mus.src = A + 'music/l' + (l + 1) + '.mp3'; if (!st.muted) mus.play().catch(() => {});
  story();
}

function story() {
  const s = STORIES.find(x => x.id === st.order[st.i]);
  st.s = s; st.v = startValues(s); st.locked = false; st.vd = getVerdicts(s, st.v);
  const n = String(s.id).padStart(2, '0');
  app.innerHTML = `<header class="top"><span>${LEVELS[st.l].name} · Story ${st.i + 1} of 5</span><div class="bar"><i style="width:${st.i * 20}%"></i></div><button id="mute" title="Sound">${ic(st.muted ? 'volume-off' : 'volume-2')}</button></header>
  <main><div class="panel"><img src="${A}panels/story${n}.jpg" alt=""><h2>${s.title}</h2></div>
  <p id="scene" class="card"></p>
  <div class="card">${s.sliders.map((x, j) => `<label class="sl">${ic('sliders-horizontal')} ${x.label}: <b id="o${j}"></b><input type="range" min="0" max="${x.options.length - 1}" step="1" value="0" data-j="${j}"></label>`).join('')}</div>
  <div id="judges" class="judges"></div><p id="flip" class="fnote"></p>
  <div id="choice" class="card choice"><p><b>${s.question}</b></p><button data-y="1">Yes</button><button data-y="0">No</button></div></main>`;
  draw();
  $('#mute').onclick = mute;
  document.querySelectorAll('input[type=range]').forEach(r => r.oninput = () => move(r));
  document.querySelectorAll('#choice button').forEach(b => b.onclick = () => lock(b.dataset.y === '1'));
}

// Redraw the scene text, slider labels and the four judge cards.
function draw(flips = [], match = []) {
  const s = st.s;
  $('#scene').textContent = renderScene(s, st.v);
  s.sliders.forEach((x, j) => $('#o' + j).textContent = x.options[st.v[x.id]].label);
  $('#judges').innerHTML = K.map(k => {
    const d = st.vd[k];
    return `<div class="j ${d.verdict}${flips.includes(k) ? ' flip' : ''}${match.includes(k) ? ' match' : ''}"><img src="${A}av/${k}_${d.verdict}.png" alt=""><b>${JUDGES[k].name}</b><span class="badge">${L[d.verdict]}</span><p>${d.line}</p></div>`;
  }).join('');
}

// Player moved a slider: ask the judges again and show who changed their mind.
function move(r) {
  if (st.locked) return;
  const x = st.s.sliders[+r.dataset.j], old = st.vd;
  st.v[x.id] = +r.value; st.vd = getVerdicts(st.s, st.v);
  const fl = K.filter(k => old[k].verdict !== st.vd[k].verdict);
  draw(fl);
  $('#flip').textContent = fl.length ? `Moving "${x.label}" flipped: ` + fl.map(k => `${JUDGES[k].name} ${L[old[k].verdict]} → ${L[st.vd[k].verdict]}`).join(', ') : '';
  snd('tick.wav'); if (fl.length) snd('swoosh.wav');
}

// Player locks Yes/No. A judge scores a point when it agrees with the player.
function lock(yes) {
  st.locked = true; snd('lock.wav');
  document.querySelectorAll('input[type=range]').forEach(r => r.disabled = true);
  const m = K.filter(k => judgeMatches(st.vd[k].verdict, yes));
  m.forEach(k => st.sc[st.l][k]++);
  draw([], m); $('#flip').textContent = '';
  $('#choice').innerHTML = `<p>You said <b>${yes ? 'Yes' : 'No'}</b> to: ${st.s.action}.</p>
    <p>${m.length ? 'Agreed with you: <b>' + m.map(k => JUDGES[k].name).join(', ') + '</b>.' : 'No judge agreed with you this time.'}</p>
    <button id="nx">${ic('circle-arrow-right')} ${st.i < 4 ? 'Next story' : 'Finish level'}</button>`;
  $('#nx').onclick = () => { st.i++; st.i < 5 ? story() : profile(); };
}

function profile() {
  const l = st.l, sc = st.sc[l], t = whoWon(sc), last = l === 2;
  st.tops[l] = t; snd('level.wav');
  const tot = Object.fromEntries(K.map(k => [k, st.sc.reduce((a, x) => a + x[k], 0)]));
  app.innerHTML = `<main class="prof card"><h1>${ic('trophy')} ${LEVELS[l].name} complete</h1><div class="faces">${faces(t.keys)}</div>
    <h2>${t.name}</h2><p>${t.note}</p><h3>This level</h3>${bars(sc, 5)}<h3>All levels so far</h3>${bars(tot, 5 * (l + 1))}
    <p class="note">${last ? '' : LEVELS[l + 1].name + ': ' + LEVELS[l + 1].mood}</p>
    <button id="nx">${ic('circle-arrow-right')} ${last ? 'See my final profile' : 'Start ' + LEVELS[l + 1].name}</button></main>`;
  $('#nx').onclick = () => last ? final(tot) : level(l + 1);
}

function final(tot) {
  const t = whoWon(tot), n = st.tops.map(x => x.name); mus.pause(); snd('fanfare.mp3');
  const j = n.every(x => x === n[0]) ? 'You stayed consistent across all three levels.' : `Your style shifted as the stakes grew: ${n[0]} at the start, ${n[2]} at the end.`;
  app.innerHTML = `<main class="prof card"><h1>${ic('trophy')} Your final profile</h1><div class="faces">${faces(t.keys)}</div>
    <h2>${t.name}</h2><p>${t.note}</p>${bars(tot, 15)}<h3>Your journey</h3>
    <p>${n.map((x, i) => `Level ${i + 1}: <b>${x}</b>`).join(' · ')}</p><p>${j}</p>
    <p class="note">These four judges are lenses, not final answers. Real thinkers have disagreed for centuries.</p>
    <button id="re">${ic('rotate-ccw')} Play again</button></main>`;
  $('#re').onclick = home;
}

function mute() {
  st.muted = !st.muted; st.muted ? mus.pause() : mus.play().catch(() => {});
  $('#mute').innerHTML = ic(st.muted ? 'volume-off' : 'volume-2');
}

home();
