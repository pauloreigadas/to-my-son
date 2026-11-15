const $ = id => document.getElementById(id);
const actions = window.POGG_ACTIONS;
const motions = window.POGG_MOTIONS;
const actionKeys = Object.keys(actions);
const scene = document.querySelector('.scene');
const aliases = {hop:'jump', hopping:'jump', jumping:'jump', sliding:'slide', dancing:'dance', waving:'wave', sleeping:'sleep', running:'run', hello:'wave'};
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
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
  $('pogg').setAttribute('aria-label', 'Pogg, a tall lime-green creature with big oval eyes and a toothy smile');
  document.querySelectorAll('.card').forEach(card => card.setAttribute('aria-pressed', 'false'));
}
function play(word) {
  const raw = word.trim().toLowerCase();
  const key = Object.hasOwn(aliases, raw) ? aliases[raw] : raw;
  reset();
  if (!Object.hasOwn(actions, key)) {
    $('bubble').textContent = raw ? 'Try WAVE, HAT, or a picture!' : 'Type a word to get started!';
    return;
  }
  const action = actions[key];
  const motion = motions[action.motion];
  const duration = 3200;
  lastAction = key;
  $('word').value = key.toUpperCase();
  $('bubble').textContent = action.message;
  $('pogg').setAttribute('aria-label', `Pogg: ${action.message}`);
  scene.dataset.scene = action.scene;
  scene.dataset.action = key;
  $('actor').dataset.playing = 'true';
  $('actor').dataset.eyes = motion.eyes || '';
  $('actor').dataset.mouth = motion.mouth || '';
  $('prop').dataset.placement = action.placement;
  $('prop').textContent = action.prop;
  $('effect').textContent = action.effect;
  document.querySelector(`[data-action="${key}"]`).setAttribute('aria-pressed', 'true');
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
  timer = setTimeout(() => {
    reset();
    $('bubble').textContent = 'That was fun! What’s next?';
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
$('form').onsubmit = event => { event.preventDefault(); play($('word').value); };
$('random').onclick = () => {
  const choices = actionKeys.filter(key => key !== lastAction);
  play(choices[Math.floor(Math.random() * choices.length)]);
};
document.querySelectorAll('[data-word]').forEach(button => button.onclick = () => play(button.dataset.word));
Object.entries(actions).forEach(([word, action]) => {
  const button = document.createElement('button');
  button.className = 'card';
  button.dataset.action = word;
  button.setAttribute('aria-label', word);
  button.setAttribute('aria-pressed', 'false');
  const icon = document.createElement('span');
  icon.setAttribute('aria-hidden', 'true');
  icon.textContent = action.icon;
  const label = document.createElement('b');
  label.textContent = word.toUpperCase();
  button.append(icon, label);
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
$('actionCount').textContent = `${actionKeys.length} ways to play`;
$('wordList').textContent = actionKeys.map(word => word.toUpperCase()).join(' · ');
reducedMotion.addEventListener('change', () => { reset(); $('bubble').textContent = 'Ready for another action?'; });
