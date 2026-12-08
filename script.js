const stage = document.querySelector('#stage'),
  back = document.querySelector('#back'),
  shade = document.querySelector('#shade');
const state = {
  scene: 0,
  fragments: [],
  words: new Set(),
  memories: new Set(),
  choices: []
};
const titles = ['The Threshold', 'The Other Voice', 'Lost in Translation', 'The Memory Room', 'Fragments of Self', 'Beyond Translation'];
const words = [
  ['委屈', 'Feeling wronged', 'The hurt of being misunderstood when you cannot explain yourself.'],
  ['缘分', 'Fateful connection', 'A meeting that feels shaped by circumstances beyond our control.'],
  ['故乡', 'Hometown', 'A place that holds memories and belonging.'],
  ['牵挂', 'Concern', 'Carrying someone in your thoughts even when they are far away.']
];
const choices = ['归属 / Belonging', '距离 / Distance', '沉默 / Silence', '勇气 / Courage', '家 / Home', '自由 / Freedom'];
const hints = ['Move the light, then hold the door or press Enter on it.', 'Move across the reflection, then touch the words.', 'Translate and recover the meaning of three words.', 'Explore three objects. You can also use the reveal button.', 'Drag three words into the frame, or tap them.', 'Save your portrait or begin again.'];

function next(fragment) {
  if (fragment && !state.fragments.includes(fragment)) state.fragments.push(fragment);
  state.scene++;
  render();
}

function render() {
  let s = state.scene;
  back.style.backgroundImage = `url(assets/scene-${s+1}.jpg)`;
  back.style.transform = 'none';
  shade.style.background = '';
  stage.style.animation = 'none';
  void stage.offsetWidth;
  stage.style.animation = '';
  document.querySelector('#progress').textContent = `CHAPTER 0${s+1} / 06`;
  document.querySelector('#collection').textContent = state.fragments.join(' · ') || 'NO FRAGMENTS YET';
  stage.innerHTML = `<div class="eyebrow">CHAPTER 0${s+1} / ${['入口','声音','含义','记忆','碎片','自我'][s]}</div><h1>${titles[s]}</h1>`;
  [threshold, voice, translation, memory, reconstruct, ending][s]();
}

function add(html) {
  stage.insertAdjacentHTML('beforeend', html)
}

function threshold() {
  add('<p>Somewhere between the words I speak and the words I feel, I lost a part of myself.</p><p><em>Move through the darkness. Find what remains.</em></p><button class="door" id="door">Hold to open<br>门</button>');
  stage.onpointermove = e => {
    if (state.scene === 0) shade.style.background = `radial-gradient(circle 180px at ${e.clientX}px ${e.clientY}px, transparent,#05090bea)`
  };
  let timer;
  const door = document.querySelector('#door');
  door.onpointerdown = e => {
    door.setPointerCapture(e.pointerId);
    door.classList.add('holding');
    timer = setTimeout(() => next(), 1500)
  };

  function cancel() {
    clearTimeout(timer);
    door.classList.remove('holding')
  }
  door.onpointerup = cancel;
  door.onpointercancel = cancel;
  door.onkeydown = e => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      next()
    }
  };
  door.onclick = e => {
    if (e.detail === 0 && state.scene === 0) next()
  };
}

function voice() {
  add('<p>In another language, even my reflection feels unfamiliar.</p><button class="reflection" id="reflection"><strong>没事，我习惯了。</strong><small>Move across the glass · touch to listen to the other voice</small></button><p id="voiceNote"></p>');
  const r = document.querySelector('#reflection');
  r.onpointermove = e => {
    let x = (e.clientX - r.getBoundingClientRect().left) / r.offsetWidth;
    r.querySelector('strong').textContent = x > .5 ? "I’m fine. I’m used to it." : '没事，我习惯了。';
    back.style.transform = `translateX(${(x-.5)*14}px) scale(1.03)`
  };
  r.onclick = () => {
    r.querySelector('strong').textContent = 'I’m fine. / 没事。';
    document.querySelector('#voiceNote').innerHTML = 'The words are similar. The feeling may not be. <button id="voiceNext">Collect VOICE / 声音</button>';
    document.querySelector('#voiceNext').onclick = () => next('VOICE')
  };
}

function translation() {
  add('<p>Choose a word. Recover what its translation leaves behind.</p><div class="words">' + words.map((w, i) => `<button data-word="${i}">${w[0]}</button>`).join('') + '</div><div id="meaning" class="panel">Select a word to begin.</div><p id="wordCount">0 / 3 meanings recovered</p><button id="meaningNext" disabled>Collect MEANING / 含义</button>');
  document.querySelectorAll('[data-word]').forEach(b => b.onclick = () => {
    let i = +b.dataset.word,
      w = words[i];
    b.textContent = w[1];
    document.querySelector('#meaning').innerHTML = `<h2>${w[1]}</h2><button id="recover">Recover the missing meaning</button>`;
    document.querySelector('#recover').onclick = () => {
      state.words.add(i);
      document.querySelector('#meaning').textContent = w[2];
      b.classList.add('selected');
      document.querySelector('#wordCount').textContent = `${state.words.size} / 3 meanings recovered`;
      document.querySelector('#meaningNext').disabled = state.words.size < 3
    }
  });
  document.querySelector('#meaningNext').onclick = () => next('MEANING');
}

function memory() {
  add('<p>Every object remembers something. Explore three traces of a life between languages.</p><div class="objects"><button data-object="photo">01 / Photograph</button><button data-object="letter">02 / Sealed letter</button><button data-object="lamp">03 / Desk lamp</button></div><div id="memoryPanel" class="panel">The room is waiting.</div><p id="memoryCount">0 / 3 memories</p><button id="memoryNext" disabled>Collect MEMORY / 记忆</button>');
  const panel = document.querySelector('#memoryPanel');

  function collect(id, text) {
    state.memories.add(id);
    panel.textContent = text;
    document.querySelector('#memoryCount').textContent = `${state.memories.size} / 3 memories`;
    document.querySelector('#memoryNext').disabled = state.memories.size < 3
  }
  document.querySelectorAll('[data-object]').forEach(b => b.onclick = () => {
    let id = b.dataset.object;
    if (id === 'photo') {
      panel.innerHTML = '<p>Brush away the fog.</p><canvas class="scratch" width="480" height="180" aria-label="Fogged memory"></canvas><button id="reveal">Reveal memory</button>';
      let c = panel.querySelector('canvas'),
        ctx = c.getContext('2d'),
        count = 0;
      ctx.fillStyle = '#566664';
      ctx.fillRect(0, 0, 480, 180);
      c.onpointerdown = e => {
        c.setPointerCapture(e.pointerId);
        count = 0
      };
      c.onpointermove = e => {
        if (!e.buttons && e.pointerType === 'mouse') return;
        let r = c.getBoundingClientRect();
        ctx.clearRect((e.clientX - r.left) * 480 / r.width - 20, (e.clientY - r.top) * 180 / r.height - 20, 40, 40);
        if (++count > 35) collect(id, 'Home is a place where I do not have to translate myself.')
      };
      document.querySelector('#reveal').onclick = () => collect(id, 'Home is a place where I do not have to translate myself.')
    } else if (id === 'letter') {
      panel.innerHTML = '<button id="openLetter">Break the seal / 拆开信封</button>';
      document.querySelector('#openLetter').onclick = () => collect(id, 'There are things I can explain in English, but only truly feel in Chinese.')
    } else {
      shade.style.background = 'radial-gradient(circle at 70% 40%,#d3a35c44,#080d10bb)';
      collect(id, 'Some memories become clearer when we stop trying to name them.')
    }
  });
  document.querySelector('#memoryNext').onclick = () => next('MEMORY');
}

function reconstruct() {
  add('<p>Choose three words that belong to you. There is no correct answer.</p><div class="drop" id="drop">Drop your fragments here</div><div class="choices">' + choices.map((w, i) => `<button draggable="true" class="fragment" data-choice="${i}">${w}</button>`).join('') + '</div><button id="finish" disabled>Reveal your identity</button>');
  let drop = document.querySelector('#drop');

  function choose(i) {
    if (state.choices.includes(i)) state.choices = state.choices.filter(x => x !== i);
    else if (state.choices.length < 3) state.choices.push(i);
    drop.textContent = state.choices.map(x => choices[x]).join(' · ') || 'Drop your fragments here';
    drop.style.background = `rgba(185,154,107,${state.choices.length*.12})`;
    document.querySelectorAll('[data-choice]').forEach(b => b.classList.toggle('selected', state.choices.includes(+b.dataset.choice)));
    document.querySelector('#finish').disabled = state.choices.length !== 3
  }
  document.querySelectorAll('[data-choice]').forEach(b => {
    b.onclick = () => choose(+b.dataset.choice);
    b.ondragstart = e => e.dataTransfer.setData('text/plain', b.dataset.choice)
  });
  drop.ondragover = e => e.preventDefault();
  drop.ondrop = e => {
    e.preventDefault();
    let i = Number(e.dataTransfer.getData('text/plain'));
    if (Number.isInteger(i) && i >= 0 && i < choices.length && !state.choices.includes(i)) choose(i)
  };
  document.querySelector('#finish').onclick = () => next();
}

function ending() {
  add('<p><em>I am not lost in translation. I exist beyond it.</em></p><p>我并没有在翻译中迷失。我存在于语言之外。</p><canvas id="portrait" width="720" height="440"></canvas><button id="save">Save identity portrait</button> <button id="restart">Begin again</button>');
  let c = document.querySelector('#portrait'),
    ctx = c.getContext('2d');
  let g = ctx.createLinearGradient(0, 0, 720, 440);
  g.addColorStop(0, '#101f24');
  g.addColorStop(1, ['#6d5840', '#314a43', '#792d35'][state.choices[0] % 3]);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 720, 440);
  ctx.fillStyle = '#ded8ca';
  ctx.font = '18px Georgia';
  ctx.fillText('THE UNTRANSLATABLE SELF', 40, 55);
  ctx.font = '42px Georgia';
  ctx.fillText('Beyond Translation', 40, 125);
  ctx.font = '25px serif';
  state.choices.forEach((i, j) => ctx.fillText(choices[i], 40, 200 + j * 55));
  ctx.font = '16px Georgia';
  ctx.fillText('VOICE  /  MEANING  /  MEMORY', 40, 400);
  document.querySelector('#save').onclick = () => {
    let a = document.createElement('a');
    a.download = 'identity.png';
    a.href = c.toDataURL();
    a.click()
  };
  document.querySelector('#restart').onclick = () => {
    state.scene = 0;
    state.fragments = [];
    state.words.clear();
    state.memories.clear();
    state.choices = [];
    render()
  };
}
document.querySelector('#help').onclick = () => alert(hints[state.scene]);
render();

// Start automatically when allowed; otherwise use the first normal interaction.
const music = document.querySelector('#backgroundMusic');
const musicToggle = document.querySelector('#musicToggle');
let soundEnabled = true;
music.volume = 0.32;

function updateMusicButton() {
  musicToggle.textContent = soundEnabled ? 'Sound on' : 'Sound off';
  musicToggle.setAttribute('aria-pressed', String(soundEnabled));
  musicToggle.setAttribute('aria-label', soundEnabled ? 'Turn background music off' : 'Turn background music on');
}

function startMusic() {
  if (soundEnabled && music.paused) music.play().catch(() => {});
}

function unlockMusic(event) {
  if (musicToggle.contains(event.target)) return;
  startMusic();
}
document.addEventListener('pointerup', unlockMusic);
document.addEventListener('click', unlockMusic);
document.addEventListener('keydown', unlockMusic);
musicToggle.addEventListener('click', () => {
  soundEnabled = !soundEnabled;
  if (soundEnabled) startMusic();
  else music.pause();
  updateMusicButton();
});
updateMusicButton();
startMusic();