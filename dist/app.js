const $ = id => document.getElementById(id);
const actions = window.POGG_ACTIONS;
const motions = window.POGG_MOTIONS;
const allKeys = Object.keys(actions).filter(key => !actions[key].hidden);
// Bundle actions bought in the Store (V2+) are only available once owned; V1 simply shows the owned ones.
const isOpen = key => !window.PoggBundles || window.PoggBundles.unlocked(key);
const actionKeys = allKeys.filter(isOpen);
const scene = document.querySelector('.scene');
// Typed words (any language) are resolved by PoggI18n.resolveWord; display words come from PoggI18n.word.
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
// Silent scenes (crying, babies...) are marked clearly so nobody waits for a sound.
const isQuiet = key => Boolean(key && window.PoggAudio?.isQuiet?.(key));
const quietMark = document.createElement('div');
quietMark.id = 'quietMark'; quietMark.hidden = true; quietMark.setAttribute('role', 'status');
quietMark.innerHTML = `<span aria-hidden="true">🔇</span> ${window.PoggI18n.t('ui.nosound')}`;
scene.append(quietMark);
function moodText(key) {
  if (window.PoggAudio.muted) return window.PoggI18n.t('ui.mood.off');
  if (!key) return window.PoggI18n.t('ui.mood.idle');
  return isQuiet(key) ? '🔇 ' + window.PoggI18n.t('ui.nosound.long') : '♪ ' + window.PoggAudio.musicFor(key);
}
function showQuiet(key) {
  const quiet = isQuiet(key);
  quietMark.hidden = !quiet;
  scene.dataset.quiet = quiet ? 'true' : '';
  $('musicMood').classList.toggle('quiet', quiet);
}
let timer;
let active = [];
let lastAction = '';

function animate(element, frames, duration, extra = {}) {
  if (!element || !frames) return;
  if (reducedMotion.matches) {
    // Keep a recognizable pose and prop without rapid movement.
    frames = [frames[Math.floor(frames.length / 2)], frames[Math.floor(frames.length / 2)]];
  }
  active.push(element.animate(frames, {duration, easing:'ease-in-out', fill:'both', ...extra}));
}
function reset() {
  window.PoggBackgrounds?.clear();
  window.PoggScenes?.stop();
  window.PoggAudio?.stop();
  $('musicMood').textContent=moodText('');showQuiet('');
  clearTimeout(timer);
  active.forEach(animation => animation.cancel());
  active = [];
  scene.dataset.scene = 'meadow';
  scene.dataset.action = '';
  $('actor').dataset.playing = 'false';
  $('actor').removeAttribute('data-eyes');
  $('actor').removeAttribute('data-mouth');
  $('prop').textContent = '';
  $('effect').textContent = '';
  $('pogg').setAttribute('aria-label', window.PoggCharacters.description());
  document.querySelectorAll('.card').forEach(card => card.setAttribute('aria-pressed', 'false'));
}
function play(word) {
  const raw = word.trim().toLowerCase();
  const key = window.PoggI18n.resolveWord(raw) ?? raw;
  reset();
  const unknown = !Object.hasOwn(actions, key) || !isOpen(key);
  if (unknown && !raw) {
    $('bubble').textContent = window.PoggI18n.t('ui.start');
    return;
  }
  // Words the game does not know yet get a thinking scene instead of an error.
  const id = unknown ? 'think' : key;
  const action = actions[id];
  const motion = motions[action.motion];
  const premium = window.PoggScenes?.has(id);
  const duration = premium ? window.PoggScenes.durations[id] : 3200;
  lastAction = id;
  $('musicMood').textContent=moodText(id);showQuiet(id);
  const message = window.PoggCharacters.message(unknown ? window.PoggI18n.t('ui.think', {word: raw.toUpperCase()}) : window.PoggI18n.t('msg.' + id));
  $('bubble').textContent = message;
  $('pogg').setAttribute('aria-label', `${window.PoggCharacters.current.name}: ${message}`);
  scene.dataset.scene = action.scene;
  scene.dataset.action = id;
  window.PoggBackgrounds?.show(id);
  $('actor').dataset.playing = 'true';
  $('actor').dataset.eyes = motion.eyes || '';
  $('actor').dataset.mouth = motion.mouth || '';
  $('prop').dataset.placement = action.placement;
  $('prop').textContent = action.prop;
  $('effect').textContent = action.effect;
  document.querySelector(`[data-action="${id}"]`)?.setAttribute('aria-pressed', 'true');
  if (premium) {
    $('prop').textContent = '';
    $('effect').textContent = '';
    window.PoggScenes.play(id, reducedMotion.matches);
  } else {
  animate($('actor'), motion.actor || [{transform:'translateY(0)'},{transform:'translateY(-3px)'},{transform:'translateY(0)'}], duration);
  animate($('rightArm'), motion.right, duration);
  animate($('leftArm'), motion.left, duration);
  animate($('prop'), motion.prop, duration);
  animate($('effect'), motion.effect || [{opacity:0},{opacity:1},{opacity:1}], duration);
  if (motion.legs) {
    const angle = motion.legs === 'kick' ? 35 : motion.legs === 'sit' ? 45 : 18;
    const count = motion.legs === 'fast' ? 8 : motion.legs === 'cycle' ? 6 : 4;
    const legDuration = duration / count;
    const left = [{transform:`rotate(-${angle}deg)`},{transform:`rotate(${angle}deg)`},{transform:`rotate(-${angle}deg)`}];
    const right = [{transform:`rotate(${angle}deg)`},{transform:`rotate(-${angle}deg)`},{transform:`rotate(${angle}deg)`}];
    animate($('leftLeg'), left, legDuration, {iterations:count});
    animate($('rightLeg'), right, legDuration, {iterations:count});
  }
  }
  timer = setTimeout(() => {
    reset();
    $('bubble').textContent = unknown ? window.PoggI18n.t('ui.unknown') : window.PoggI18n.t('ui.fun');
  }, duration + 250);
}
function mode(picture) {
  $('spelling').hidden = picture;
  $('pictures').hidden = !picture;
  $('spellingTab').setAttribute('aria-pressed', String(!picture));
  $('pictureTab').setAttribute('aria-pressed', String(picture));
}
$('spellingTab').onclick = () => mode(false);
$('pictureTab').onclick = () => mode(true);
$('form').onsubmit = event => {
  event.preventDefault();
  const typed = $('word').value;
  $('word').value = '';
  play(typed);
};
// The empty box suggests a different example word every few seconds.
let hintTimer;
function rotateExample() {
  const pick = actionKeys[Math.floor(Math.random() * actionKeys.length)];
  $('word').placeholder = window.PoggI18n.t('ui.typetry', {word: window.PoggI18n.word(pick).toUpperCase()});
}
rotateExample();
hintTimer = setInterval(() => { if (!document.hidden && !$('word').value) rotateExample(); }, 3500);
$('random').onclick = () => {
  const choices = actionKeys.filter(key => key !== lastAction);
  play(choices[Math.floor(Math.random() * choices.length)]);
};
document.querySelectorAll('[data-word]').forEach(button => button.onclick = () => play(button.dataset.word));
Object.entries(actions).filter(([, action]) => !action.hidden).forEach(([word, action]) => {
  const button = document.createElement('button');
  button.className = 'card';
  button.dataset.action = word;
  if (!isOpen(word)) button.classList.add('scope-off'); // locked bundle action: hidden until bought
  button.setAttribute('aria-label', window.PoggI18n.word(word));
  button.setAttribute('aria-pressed', 'false');
  const icon = document.createElement('span');
  icon.setAttribute('aria-hidden', 'true');
  icon.textContent = action.icon;
  const label = document.createElement('b');
  label.textContent = window.PoggI18n.word(word).toUpperCase();
  button.append(icon, label);
  if (isQuiet(word)) {
    button.classList.add('is-quiet');
    const mute = document.createElement('i');
    mute.className = 'quiet-badge'; mute.textContent = '🔇'; mute.setAttribute('aria-hidden', 'true');
    button.append(mute);
    button.setAttribute('aria-label', window.PoggI18n.t('ui.silent', {word: window.PoggI18n.word(word)}));
  }
  if (action.isNew) {
    button.classList.add('is-new');
    const badge = document.createElement('i');
    badge.className = 'new-badge';
    badge.textContent = window.PoggI18n.t('ui.new');
    button.append(badge);
    button.setAttribute('aria-label', window.PoggI18n.t('ui.newaction', {word: window.PoggI18n.word(word)}));
  }
  button.onclick = () => play(word);
  $('cards').append(button);
});
const scrollActions = direction => $('cards').scrollBy({left:direction * Math.max(200, $('cards').clientWidth * .75), behavior:reducedMotion.matches ? 'instant' : 'smooth'});
$('prev').onclick = () => scrollActions(-1);
$('next').onclick = () => scrollActions(1);
$('cards').onkeydown = event => {
  if (event.target === $('cards') && ['ArrowLeft','ArrowRight'].includes(event.key)) {
    event.preventDefault(); scrollActions(event.key === 'ArrowRight' ? 1 : -1);
  }
};
$('help').onclick = () => $('instructions').showModal();
$('close').onclick = () => $('instructions').close();
$('instructions').onclick = event => {
  if (event.target === $('instructions')) {
    const r = event.target.getBoundingClientRect();
    if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) event.target.close();
  }
};
$('actionCount').textContent = window.PoggI18n.t('ui.ways', {n: actionKeys.length});
$('wordList').textContent = actionKeys.map(word => window.PoggI18n.word(word).toUpperCase()).join(' · ');
reducedMotion.addEventListener('change', () => { reset(); $('bubble').textContent = window.PoggI18n.t('ui.again'); });

const soundButton = $('soundToggle');
function updateSoundButton() {
  const on = !window.PoggAudio.muted;
  soundButton.textContent = on ? window.PoggI18n.t('ui.sound.on') : window.PoggI18n.t('ui.mood.off');
  soundButton.setAttribute('aria-pressed', String(on));
  $('musicMood').textContent=moodText(on?scene.dataset.action:'');
  soundButton.setAttribute('aria-label', on ? window.PoggI18n.t('ui.sound.turnoff') : window.PoggI18n.t('ui.sound.turnon'));
}
soundButton.onclick = () => { window.PoggAudio.setMuted(!window.PoggAudio.muted); updateSoundButton(); };
updateSoundButton();
document.addEventListener('visibilitychange', () => { if (document.hidden) reset(); });

// Remember the chosen friend so switching versions (V1-V4) or reloading does not ask again.
let savedFriend = null;
try { savedFriend = JSON.parse(localStorage.getItem('pogg-v2-character') || 'null'); } catch {}
if (savedFriend && window.PoggCharacters.catalog.some(c => c.id === savedFriend)) window.PoggCharacters.apply(savedFriend);
else window.PoggCharacters.open(true);
