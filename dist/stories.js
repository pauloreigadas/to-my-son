/* stories.html: parents build picture stories with Pogg and friends, read them with the child and print them.
   The first part is pure data and helpers (tests/stories.cjs loads it without a DOM); the page code only runs on stories.html. */
(() => {
  const HOME = /[?&]from=v5\.html/.test(globalThis.location?.search || '') ? 'v5.html' : 'v4.html'; // back to the version that opened the parents' area
  // places: wall and floor colours, a framed sign on the wall and one thing on the floor
  const PLACES = {
    home: ['#fdf1dc', '#d9b98f', '🖼️', '🛋️'], kitchen: ['#fff6e0', '#d9c3a0', '🍳', '🍽️'], bedroom: ['#e6e4fb', '#c7b7a0', '🌙', '🛏️'], bathroom: ['#e1f3f6', '#b9d3d8', '🫧', '🛁'],
    school: ['#fff4cf', '#c9b48f', '🔤', '📚'], park: ['#d9f0ff', '#9fd08a', '☀️', '🌳'], shop: ['#f3f7e3', '#cfd6c0', '🏷️', '🛒'],
    doctor: ['#e8f6ee', '#c4d8cc', '🩺', '🧸'], dentist: ['#e3f4f7', '#c9d9de', '🦷', '🪥'], haircut: ['#fde8ef', '#d8c3c9', '🪞', '💈'],
    car: ['#dff1ff', '#a9b3bd', '🛣️', '🚗'], bus: ['#e8f1ff', '#b3bcc6', '🚏', '🚌'], party: ['#fff0f6', '#e2c9a8', '🎉', '🎈'],
    restaurant: ['#fff3e6', '#d7b896', '🍽️', '🍝'], library: ['#f4efe6', '#c8a77e', '📚', '🪑'], libdesk: ['#f4efe6', '#c8a77e', '📚', '🖥️'], waiting: ['#f0f4ee', '#cfd6cc', '🕒', '🪑'],
    walk: ['#e6f5ff', '#c9c3b4', '🚦', '🚶'], taxi: ['#fff7d1', '#b4b6b8', '🚖', '🚕'], train: ['#e2edff', '#b9c1ca', '🏙️', '🚝'],
    boat: ['#dcf3ff', '#7fc3e0', '🌊', '⛴️'], bike: ['#e4f6ff', '#a8d49a', '🌤️', '🚲'], plane: ['#dceeff', '#c3c9d0', '☁️', '✈️']
  };
  // a car seen from the side (front on the right): back = shadow, inside and headrests (behind the friends), front = body with window holes, so seated friends show from the chest up
  const car = (body, dark, extra = '') => ({seats: [[.47, .773, .74], [.725, .75, .7]], belt: true,
    back: `<ellipse cx="200" cy="276" rx="178" ry="11" fill="#0000001f"/><path d="M96 196 C108 150 124 104 142 90 Q152 82 168 82 H276 Q294 82 306 94 L352 196 Z" fill="#c5d3e6"/>
      <rect x="152" y="104" width="66" height="54" rx="24" fill="#97aacb"/><rect x="266" y="106" width="44" height="46" rx="18" fill="#97aacb"/>`,
    front: `${extra}<path fill-rule="evenodd" fill="${body}" stroke="${dark}" stroke-width="3" stroke-linejoin="round" d="M96 196 C108 150 124 104 142 90 Q152 82 168 82 H276 Q294 82 306 94 L352 196 Z M128 190 L148 120 Q152 104 168 104 H240 V190 Z M256 104 H284 Q296 104 302 114 L332 190 H256 Z"/>
      <path fill="#ffffff70" d="M222 110 H234 V128 Z M262 112 H274 L262 136 Z"/>
      <path fill="${body}" stroke="${dark}" stroke-width="3" stroke-linejoin="round" d="M22 220 Q22 196 48 192 L120 186 H350 Q378 188 382 214 V238 Q382 256 362 256 H42 Q22 256 22 240 Z"/>
      <path d="M248 194 V250 M30 222 H374" stroke="${dark}" stroke-width="3" fill="none"/><rect x="206" y="204" width="28" height="8" rx="4" fill="${dark}"/>
      <rect x="18" y="238" width="368" height="12" rx="6" fill="#6b7480"/><ellipse cx="372" cy="210" rx="9" ry="7" fill="#fff6c8" stroke="${dark}" stroke-width="2"/><rect x="22" y="204" width="12" height="16" rx="4" fill="#ff6b5e"/>
      ${wheels([110, 300], dark)}`});
  const wheels = (xs, dark, y = 252, r = 38) => xs.map(x => `<circle cx="${x}" cy="${y}" r="${r}" fill="${dark}"/><circle cx="${x}" cy="${y + 4}" r="${r * .76}" fill="#2f3438"/><circle cx="${x}" cy="${y + 4}" r="${r * .4}" fill="#dfe5ea"/><circle cx="${x}" cy="${y + 4}" r="${r * .13}" fill="#9aa4ad"/>`).join('');
  const holes = rs => rs.map(([x0, y0, x1, y1]) => `M${x0} ${y0}H${x1}V${y1}H${x0}Z`).join(''); // window openings cut out of a body (fill-rule evenodd)
  const glint = rs => rs.map(([x0, y0]) => `<path fill="#ffffff70" d="M${x0 + 8} ${y0 + 6}h12l-12 22Z"/>`).join('');
  const rests = (xs, y0, y1) => xs.map(x => `<rect x="${x - 26}" y="${y0}" width="52" height="${y1 - y0}" rx="18" fill="#97aacb"/>`).join(''); // headrests behind seated friends
  const sky = '<circle cx="54" cy="44" r="22" fill="#fff3b0"/><path d="M286 52a14 14 0 0 1 26-6a12 12 0 0 1 20 10h-52a8 8 0 0 1 6-4Z" fill="#fff"/>';
  // a long vehicle (bus, train) seen from the side, front on the right: body path, window rects, colours, extra art in front and behind
  const coach = (body, wins, fill, dark, front = '', back = '') => ({seats: wins.slice(0, 3).map(([x0, , x1]) => [(x0 + x1) / 800, .747, .74]),
    back: `${back}<rect x="${wins[0][0]}" y="${wins[0][1]}" width="${wins[wins.length - 1][2] - wins[0][0]}" height="${wins[0][3] - wins[0][1]}" fill="#c5d3e6"/>${rests(wins.slice(0, 3).map(([x0, , x1]) => (x0 + x1) / 2), wins[0][1] + 18, wins[0][3] - 6)}`,
    front: `<path fill-rule="evenodd" fill="${fill}" stroke="${dark}" stroke-width="3" stroke-linejoin="round" d="${body}${holes(wins)}"/>${glint(wins)}${front}`});
  const BUS = coach('M22 78Q22 58 42 58H340Q372 58 382 88L392 150V232Q392 248 376 248H38Q22 248 22 232Z', [[40, 82, 140, 172], [152, 82, 252, 172], [264, 82, 334, 172], [346, 82, 378, 150]], '#f6b23c', '#c98612',
    `<rect x="22" y="192" width="370" height="12" fill="#e8574b"/><rect x="384" y="206" width="12" height="16" rx="4" fill="#fff6c8" stroke="#c98612" stroke-width="2"/><rect x="18" y="232" width="380" height="12" rx="6" fill="#6b7480"/>${wheels([96, 316], '#c98612', 250, 34)}`,
    '<ellipse cx="206" cy="270" rx="190" ry="10" fill="#0000001f"/>');
  // the elevated train: a raised track over the city, the carriage runs on to the left edge
  const TRAIN = coach('M-10 70H326Q378 70 390 122L396 198Q396 226 368 226H-10Z', [[16, 88, 124, 174], [140, 88, 248, 174], [262, 88, 322, 174], [338, 90, 384, 138]], '#f3f6fa', '#8a9bb3',
    `<rect x="-10" y="182" width="404" height="14" fill="#2f6fd6"/><rect x="-10" y="226" width="404" height="16" fill="#8a9bb3"/><rect x="-10" y="242" width="410" height="22" fill="#b9c3cf"/><rect x="180" y="264" width="44" height="40" fill="#b9c3cf"/>`,
    '<path d="M0 214V120h40V90h36v124h20V60h44v154h30V104h40v110h26V74h50v140h24V118h40v96Z" fill="#c9d6e6"/>');
  // a seat belt drawn on a seated friend (in the friend's own picture space, so it moves and turns with them; the car door hides its lower end)
  const BELT = '<svg class="belt" viewBox="14 -52 222 404" aria-hidden="true"><path d="M178 166 L60 218" stroke="#3d4a63" stroke-width="15" stroke-linecap="round"/><path d="M178 166 L60 218" stroke="#7184a8" stroke-width="5" stroke-linecap="round" stroke-dasharray="1 10"/></svg>';
  // the seat nearest to a point (x, y as 0..1 of the picture), or -1 when none is close enough to snap into
  const seatAt = (place, x, y) => { const ss = SCENES[place]?.seats || []; let best = -1, d = .14;
    ss.forEach(([sx, sy], k) => { const e = Math.hypot(sx - x, (sy - y) * .75); if (e < d) { d = e; best = k; } }); return best; };
  // library bookshelves full of coloured books (drawn, not an emoji sign), from x0 to x1 on the wall
  function shelves(x0, x1) {
    const W = [10, 14, 8, 12, 16, 9, 13, 11, 15, 10], H = [30, 26, 33, 28, 31, 25, 32, 29], C = ['#e8574b', '#4f8fd8', '#f2b33d', '#5bb77a', '#9b6fd1', '#f08a4b', '#3fb3b3', '#d9607f'];
    let out = `<rect x="${x0}" y="26" width="${x1 - x0}" height="188" rx="6" fill="#a8774f"/><rect x="${x0 + 8}" y="34" width="${x1 - x0 - 16}" height="172" fill="#6e4a2f"/>`, n = 0;
    for (let row = 0; row < 4; row++) { const base = 76 + row * 43; out += `<rect x="${x0}" y="${base}" width="${x1 - x0}" height="6" fill="#a8774f"/>`;
      for (let x = x0 + 12; ; n++) { const w = W[n % W.length], h = H[(n * 3) % H.length]; if (x + w > x1 - 12) break; out += `<rect x="${x}" y="${base - h}" width="${w}" height="${h}" rx="1.5" fill="${C[(n * 5) % C.length]}"/>`; x += w + 1.5; } }
    return out;
  }
  const DESK = '<rect x="214" y="150" width="172" height="108" rx="6" fill="#b98a5e"/><rect x="206" y="140" width="188" height="16" rx="5" fill="#d7a878"/><rect x="246" y="176" width="70" height="12" rx="4" fill="#3b2a1d"/><path d="M281 196 v22 m-10 -10 l10 10 l10 -10" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/><rect x="330" y="100" width="48" height="34" rx="4" fill="#3d4a63"/><rect x="335" y="105" width="38" height="24" rx="2" fill="#a9d4f5"/><rect x="350" y="134" width="8" height="8" fill="#3d4a63"/>';
  // scenes that show the action itself: the place is drawn big, the first friend sits in it (seat: x, y, size) and `front` covers the legs
  // drawn places (flat, like the vehicles): pieces shared by several rooms
  const win = (x, y, w, h, sky = '#bfe3ff', inside = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" fill="#fff" stroke="#c9b08a" stroke-width="3"/><rect x="${x + 7}" y="${y + 7}" width="${w - 14}" height="${h - 14}" fill="${sky}"/>${inside}<path d="M${x + w / 2} ${y + 7}V${y + h - 7}M${x + 7} ${y + h / 2}H${x + w - 7}" stroke="#fff" stroke-width="4"/>`;
  const plant = x => `<path d="M${x - 14} 212h28l-4 28h-20Z" fill="#d9825b"/><path d="M${x} 212c-20-10-24-34-14-46c8 14 12 26 14 46c2-24 8-40 20-50c6 18-2 38-20 50" fill="#5bb77a"/>`;
  const sheen = (x, y, w, h) => `<path d="M${x + 10} ${y + 8}h${w * .25}l-${w * .2} ${h * .5}h-${w * .12}Z" fill="#ffffff80"/>`;
  const poster = (x, y, w, h, inner) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" fill="#fff" stroke="#00000018" stroke-width="3"/>${inner}`;
  const chairBack = (x, c, d) => `<rect x="${x - 34}" y="150" width="68" height="78" rx="14" fill="${c}" stroke="${d}" stroke-width="3"/>`;
  const chairSeat = (x, c, d) => `<rect x="${x - 40}" y="222" width="80" height="18" rx="8" fill="${c}" stroke="${d}" stroke-width="3"/><path d="M${x - 30} 240v34M${x + 30} 240v34" stroke="#8a96a3" stroke-width="5" stroke-linecap="round"/>`;
  const salon = (x, back, seat, dark, metal) => ({ // a chair you sit in: back + headrest behind the friend, seat, arms and pedestal over the legs
    back: `<rect x="${x - 42}" y="104" width="84" height="128" rx="26" fill="${back}" stroke="${dark}" stroke-width="3"/>`,
    front: `<rect x="${x - 54}" y="222" width="108" height="26" rx="12" fill="${seat}" stroke="${dark}" stroke-width="3"/><rect x="${x - 62}" y="198" width="16" height="44" rx="7" fill="${metal}" stroke="${dark}" stroke-width="2"/><rect x="${x + 46}" y="198" width="16" height="44" rx="7" fill="${metal}" stroke="${dark}" stroke-width="2"/>
      <rect x="${x - 10}" y="248" width="20" height="22" fill="${metal}"/><ellipse cx="${x}" cy="274" rx="46" ry="9" fill="${metal}" stroke="${dark}" stroke-width="2"/>`});
  const DENT = salon(168, '#5bb7c9', '#6cc6d7', '#3f97a8', '#c3ccd8'), CUT = salon(180, '#3a3f46', '#4a5058', '#23272c', '#c3ccd8');
  const PLACE_ART = {
    home: {back: `${win(30, 36, 92, 84)}<rect x="22" y="30" width="18" height="100" rx="6" fill="#f2b33d"/><rect x="112" y="30" width="18" height="100" rx="6" fill="#f2b33d"/>
      ${poster(290, 40, 70, 54, '<path d="M298 86l18-22 14 14 10-10 14 18Z" fill="#7cc07a"/><circle cx="342" cy="56" r="7" fill="#f6c431"/>')}<ellipse cx="200" cy="264" rx="170" ry="22" fill="#e7c58f" opacity=".7"/>
      <rect x="246" y="130" width="146" height="72" rx="18" fill="#e98a6b" stroke="#c96a4d" stroke-width="3"/><rect x="256" y="140" width="58" height="48" rx="12" fill="#f4a988"/><rect x="322" y="140" width="58" height="48" rx="12" fill="#f4a988"/>
      <rect x="238" y="184" width="160" height="44" rx="14" fill="#f09c7d" stroke="#c96a4d" stroke-width="3"/><rect x="228" y="164" width="26" height="68" rx="12" fill="#e98a6b" stroke="#c96a4d" stroke-width="3"/><rect x="380" y="164" width="26" height="68" rx="12" fill="#e98a6b" stroke="#c96a4d" stroke-width="3"/>
      <path d="M248 230v12M388 230v12" stroke="#8a5a3c" stroke-width="6" stroke-linecap="round"/>${plant(24)}`},
    bedroom: {back: `${win(96, 34, 96, 86, '#3d4a8a', '<circle cx="124" cy="62" r="12" fill="#fff3b0"/><circle cx="130" cy="57" r="11" fill="#3d4a8a"/><circle cx="168" cy="54" r="2.5" fill="#fff"/><circle cx="156" cy="96" r="2" fill="#fff"/><circle cx="114" cy="100" r="2" fill="#fff"/>')}
      ${[[40, 50], [230, 40], [258, 92], [212, 120]].map(([x, y]) => `<path transform="translate(${x} ${y})" d="M0-8 2.4-2.4 8 0 2.4 2.4 0 8-2.4 2.4-8 0-2.4-2.4Z" fill="#f6c431"/>`).join('')}
      <rect x="20" y="176" width="52" height="64" rx="6" fill="#b98a5e" stroke="#8a5a3c" stroke-width="3"/><path d="M28 200h36" stroke="#8a5a3c" stroke-width="3"/><path d="M34 176l6-26h12l6 26Z" fill="#ffd27a"/><rect x="44" y="150" width="4" height="10" fill="#8a5a3c"/>
      <ellipse cx="190" cy="266" rx="120" ry="18" fill="#c8b8e8" opacity=".8"/><rect x="318" y="112" width="80" height="128" rx="22" fill="#b98a5e" stroke="#8a5a3c" stroke-width="3"/>
      <rect x="236" y="180" width="162" height="30" rx="10" fill="#fff" stroke="#c9c3d8" stroke-width="3"/><ellipse cx="356" cy="178" rx="30" ry="13" fill="#fff" stroke="#c9c3d8" stroke-width="3"/>
      <path d="M236 196h162v40q0 8-8 8H244q-8 0-8-8Z" fill="#7c9be8" stroke="#5a78c8" stroke-width="3"/><path d="M236 212h162" stroke="#fff" stroke-width="5" opacity=".7"/>`},
    bathroom: {back: `<path d="${Array.from({length: 13}, (_, i) => `M${i * 32} 0V212`).join('') + Array.from({length: 7}, (_, i) => `M0 ${i * 32}H400`).join('')}" stroke="#fff" stroke-width="2" opacity=".8"/>
      <ellipse cx="70" cy="78" rx="34" ry="42" fill="#d8f0ff" stroke="#9fc3c9" stroke-width="4"/><path d="M56 56q8-8 16-6" stroke="#fff" stroke-width="5" stroke-linecap="round" fill="none"/>
      <path d="M32 140h76q0 26-38 26t-38-26Z" fill="#fff" stroke="#9fc3c9" stroke-width="3"/><rect x="62" y="164" width="16" height="74" rx="4" fill="#fff" stroke="#9fc3c9" stroke-width="3"/><path d="M70 140v-12h12" stroke="#9aa4ad" stroke-width="5" fill="none" stroke-linecap="round"/>
      <rect x="236" y="70" width="44" height="6" rx="3" fill="#9aa4ad"/><rect x="242" y="74" width="32" height="50" rx="4" fill="#ff9fb8"/><path d="M242 110h32" stroke="#fff" stroke-width="4"/>
      <rect x="168" y="116" width="44" height="50" rx="7" fill="#fff" stroke="#9fc3c9" stroke-width="3"/><rect x="182" y="124" width="16" height="7" rx="3" fill="#c3ccd8"/>
      <path d="M164 174q0 32 18 42v24h16v-24q18-10 18-42Z" fill="#fff" stroke="#9fc3c9" stroke-width="3" stroke-linejoin="round"/><ellipse cx="190" cy="172" rx="28" ry="8" fill="#fff" stroke="#9fc3c9" stroke-width="3"/>
      <rect x="136" y="150" width="6" height="18" rx="2" fill="#9aa4ad"/><circle cx="148" cy="160" r="10" fill="#fff" stroke="#c9d6dc" stroke-width="2"/><circle cx="148" cy="160" r="3" fill="#c9d6dc"/>
      ${[[248, 160, 14], [272, 150, 18], [300, 158, 13], [330, 148, 17], [362, 156, 14]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" stroke="#cfe6ee" stroke-width="2"/>`).join('')}
      <path d="M380 150v-36h-22" stroke="#9aa4ad" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M224 164h176v52q0 26-26 26H250q-26 0-26-26Z" fill="#fff" stroke="#9fc3c9" stroke-width="3"/><path d="M244 242l-6 12M380 242l6 12" stroke="#9aa4ad" stroke-width="6" stroke-linecap="round"/>`},
    school: {back: `<path d="M0 6Q100 26 200 6T400 6" fill="none" stroke="#c9b48f" stroke-width="2"/>${Array.from({length: 12}, (_, i) => `<path d="M${10 + i * 33} ${10 + Math.sin(i / 1.9) * 7}l12 20 12-20Z" fill="${['#e8574b', '#4f8fd8', '#f2b33d', '#5bb77a'][i % 4]}"/>`).join('')}
      <rect x="34" y="40" width="224" height="104" rx="6" fill="#b98a5e"/><rect x="42" y="48" width="208" height="88" fill="#2f5d4a"/><rect x="60" y="138" width="172" height="8" rx="3" fill="#b98a5e"/>
      <g fill="none" stroke="#f4f1e6" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" opacity=".9"><circle cx="78" cy="78" r="12"/><path d="M78 58v-6M98 78h6M78 98v6M58 78h-6M92 64l4-4M64 64l-4-4"/><path d="M128 116V92l20-16 20 16v24ZM142 116v-12h12v12"/><path d="M196 74q10-10 20 0t20 0M196 98q10-10 20 0t20 0"/></g>
      <circle cx="320" cy="64" r="24" fill="#fff" stroke="#3d4a63" stroke-width="4"/><path d="M320 50v14l10 6" stroke="#3d4a63" stroke-width="4" stroke-linecap="round" fill="none"/>
      <rect x="282" y="150" width="108" height="88" rx="6" fill="#b98a5e" stroke="#8a5a3c" stroke-width="3"/><path d="M286 194h100" stroke="#8a5a3c" stroke-width="4"/>
      ${[[292, 10, '#e8574b'], [304, 8, '#4f8fd8'], [314, 12, '#f2b33d'], [328, 9, '#5bb77a'], [340, 11, '#9b6fd1'], [354, 8, '#f08a4b'], [292, 12, '#3fb3b3'], [306, 9, '#d9607f'], [318, 13, '#4f8fd8'], [334, 10, '#e8574b']].map(([x, w, c], i) => `<rect x="${x}" y="${i < 6 ? 160 : 202}" width="${w}" height="${i < 6 ? 32 : 30}" rx="2" fill="${c}"/>`).join('')}`},
    park: {back: `${sky}<path d="M0 214Q70 168 150 196T300 186T400 196V214Z" fill="#7cc07a"/>${[[40, 150], [124, 168]].map(([x, y]) => `<rect x="${x - 6}" y="${y}" width="12" height="${216 - y}" fill="#8a5a3c"/><circle cx="${x}" cy="${y - 22}" r="${x < 100 ? 40 : 28}" fill="#5bb77a"/>`).join('')}
      <path d="M262 236L284 90M378 236L356 90M284 90H356" stroke="#e8574b" stroke-width="8" stroke-linecap="round" fill="none"/><path d="M304 92v92M336 92v92" stroke="#9aa4ad" stroke-width="3"/><rect x="296" y="182" width="48" height="10" rx="4" fill="#f2b33d" stroke="#c98612" stroke-width="2"/>
      <path d="M0 262Q200 236 400 262V300H0Z" fill="#e3d3b2"/>`},
    shop: {back: `${[[8, 126], [262, 392]].map(([x0, x1]) => `<rect x="${x0}" y="34" width="${x1 - x0}" height="206" rx="6" fill="#c3ccd8" stroke="#9aa4ad" stroke-width="3"/>` + [80, 130, 180, 230].map((y, r) => `<rect x="${x0}" y="${y}" width="${x1 - x0}" height="8" fill="#9aa4ad"/>` + Array.from({length: Math.floor((x1 - x0 - 12) / 22)}, (_, i) => r % 2 ? `<circle cx="${x0 + 16 + i * 22}" cy="${y - 10}" r="9" fill="${['#e8574b', '#f2b33d', '#5bb77a', '#f08a4b'][(i + r) % 4]}"/>` : `<rect x="${x0 + 8 + i * 22}" y="${y - 34}" width="17" height="34" rx="3" fill="${['#4f8fd8', '#e8574b', '#f2b33d', '#9b6fd1', '#3fb3b3'][(i + r) % 5]}"/>`).join('')).join('')).join('')}
      <rect x="150" y="20" width="96" height="30" rx="8" fill="#e8574b"/><path d="M168 35h60" stroke="#fff" stroke-width="6" stroke-linecap="round" stroke-dasharray="10 8"/><path d="M198 0v20" stroke="#9aa4ad" stroke-width="3"/>`},
    doctor: {back: `${poster(30, 30, 64, 96, [0, 1, 2, 3, 4].map(i => `<rect x="${62 - (22 - i * 4) / 2}" y="${42 + i * 16}" width="${22 - i * 4}" height="${10 - i * 1.4}" rx="2" fill="#3d4a63"/>`).join(''))}
      <rect x="124" y="34" width="64" height="56" rx="6" fill="#fff" stroke="#c4d8cc" stroke-width="3"/><path d="M156 46v32M140 62h32" stroke="#e8574b" stroke-width="10"/>${plant(112)}
      <rect x="232" y="176" width="166" height="30" rx="10" fill="#6cb4e4" stroke="#4a8cc4" stroke-width="3"/><rect x="232" y="178" width="166" height="10" fill="#fff" opacity=".85"/><rect x="232" y="146" width="44" height="40" rx="10" fill="#6cb4e4" stroke="#4a8cc4" stroke-width="3"/>
      <path d="M248 206v36M382 206v36" stroke="#8a96a3" stroke-width="7" stroke-linecap="round"/><rect x="290" y="226" width="60" height="14" rx="3" fill="#c3ccd8"/>`},
    dentist: {seats: [[.42, .82, .82]], back: `${poster(30, 30, 60, 70, '<path d="M46 46q14-8 14 2q0-10 14-2q8 8 0 22q-4 22-8 22q-3 0-6-14q-3 14-6 14q-4 0-8-22q-8-14 0-22Z" fill="#fff" stroke="#9fc3c9" stroke-width="3"/>')}
      <rect x="22" y="150" width="70" height="88" rx="6" fill="#fff" stroke="#c9d9de" stroke-width="3"/><path d="M22 190h70M57 150v88" stroke="#c9d9de" stroke-width="3"/>
      <path d="M296 240V60Q296 40 270 40H210" stroke="#9aa4ad" stroke-width="8" fill="none" stroke-linecap="round"/><ellipse cx="200" cy="48" rx="26" ry="14" fill="#c3ccd8" stroke="#8a96a3" stroke-width="3"/><ellipse cx="200" cy="54" rx="16" ry="6" fill="#fff6c8"/>
      <rect x="318" y="160" width="64" height="12" rx="4" fill="#c3ccd8"/><rect x="346" y="172" width="8" height="66" fill="#9aa4ad"/>${DENT.back}`, front: DENT.front},
    haircut: {seats: [[.45, .82, .82]], back: `<rect x="236" y="26" width="144" height="128" rx="22" fill="#b98a5e"/><rect x="246" y="36" width="124" height="108" rx="16" fill="#d8f0ff"/>${sheen(246, 36, 124, 108)}
      <rect x="236" y="160" width="144" height="10" rx="4" fill="#b98a5e"/>${[[250, '#5bb77a'], [270, '#ff9fb8'], [292, '#4f8fd8'], [348, '#f2b33d']].map(([x, c]) => `<rect x="${x}" y="140" width="14" height="20" rx="4" fill="${c}"/>`).join('')}
      <rect x="36" y="40" width="24" height="112" rx="12" fill="#fff" stroke="#c9b0b6" stroke-width="3"/><path d="M38 60l20 14M38 84l20 14M38 108l20 14M38 132l20 14" stroke="#e8574b" stroke-width="7"/><path d="M38 72l20 14M38 96l20 14M38 120l20 14" stroke="#4f8fd8" stroke-width="5"/>
      <path d="M270 262l8-4M300 268l6 3M112 266l-6-4M90 258l8 2" stroke="#8a5a3c" stroke-width="3" stroke-linecap="round"/>${CUT.back}`, front: CUT.front},
    party: {back: `${[[0, 200, 4], [200, 400, 8]].map(([a, b, o]) => `<path d="M${a} 10Q${(a + b) / 2} 56 ${b} 10" fill="none" stroke="#c9a7b8" stroke-width="2"/>` + Array.from({length: 6}, (_, i) => { const x = a + 18 + i * 30, y = 10 + Math.sin((i + .5) / 6 * Math.PI) * 30; return `<path d="M${x} ${y}l12 22 12-22Z" fill="${['#e8574b', '#f2b33d', '#4f8fd8', '#5bb77a', '#9b6fd1'][(i + o) % 5]}"/>`; }).join('')).join('')}
      ${[[40, 110, '#e8574b'], [70, 96, '#4f8fd8'], [56, 132, '#f2b33d'], [360, 104, '#9b6fd1'], [334, 120, '#5bb77a']].map(([x, y, c]) => `<path d="M${x} ${y + 26}q-6 30 4 60" stroke="#9aa4ad" stroke-width="2" fill="none"/><ellipse cx="${x}" cy="${y}" rx="18" ry="22" fill="${c}"/><path d="M${x - 4} ${y + 21}l4 6 4-6Z" fill="${c}"/><ellipse cx="${x - 6}" cy="${y - 8}" rx="4" ry="6" fill="#fff" opacity=".5"/>`).join('')}
      ${Array.from({length: 18}, (_, i) => `<rect x="${(i * 89) % 380 + 10}" y="${(i * 47) % 150 + 50}" width="6" height="6" rx="1" transform="rotate(${i * 37} ${(i * 89) % 380 + 13} ${(i * 47) % 150 + 53})" fill="${['#e8574b', '#f2b33d', '#4f8fd8', '#5bb77a'][i % 4]}" opacity=".7"/>`).join('')}
      <rect x="258" y="190" width="134" height="50" rx="6" fill="#ff9fb8" stroke="#e07b98" stroke-width="3"/><path d="M258 206q16 10 33 0t34 0t33 0t34 0" fill="none" stroke="#fff" stroke-width="4"/>
      <rect x="298" y="150" width="56" height="40" rx="6" fill="#fff4dc" stroke="#d9b98f" stroke-width="3"/><rect x="306" y="130" width="40" height="22" rx="5" fill="#ffd6e2" stroke="#d9b98f" stroke-width="3"/><path d="M298 168h56" stroke="#ff9fb8" stroke-width="5"/>
      ${[316, 326, 336].map(x => `<rect x="${x - 2}" y="116" width="4" height="14" fill="#4f8fd8"/><ellipse cx="${x}" cy="112" rx="3" ry="5" fill="#f6c431"/>`).join('')}`},
    kitchen: {seats: [[.3, .86, .8], [.68, .86, .8]], back: `<rect x="96" y="20" width="200" height="54" rx="6" fill="#9fd0b4" stroke="#6fae8c" stroke-width="3"/><path d="M162 20v54M230 20v54" stroke="#6fae8c" stroke-width="3"/>${[129, 196, 263].map(x => `<rect x="${x - 10}" y="60" width="20" height="5" rx="2" fill="#6fae8c"/>`).join('')}
      <rect x="18" y="40" width="70" height="200" rx="12" fill="#f4f7fa" stroke="#b9c3cf" stroke-width="3"/><path d="M18 116h70M76 70v30M76 132v40" stroke="#b9c3cf" stroke-width="4" stroke-linecap="round"/>
      ${win(306, 32, 80, 70)}<rect x="300" y="150" width="100" height="90" fill="#9fd0b4" stroke="#6fae8c" stroke-width="3"/><rect x="296" y="142" width="104" height="12" rx="4" fill="#e8e0d0" stroke="#c9b08a" stroke-width="2"/><path d="M314 128h40v14h-40Z" fill="#e8574b"/><path d="M354 132h16" stroke="#3d4a63" stroke-width="4" stroke-linecap="round"/>
      ${[120, 272].map(x => `<rect x="${x - 34}" y="136" width="68" height="94" rx="12" fill="#d7a878" stroke="#b98a5e" stroke-width="3"/><path d="M${x - 20} 152h40M${x - 20} 168h40" stroke="#b98a5e" stroke-width="4"/>`).join('')}`,
      front: `<rect x="56" y="196" width="296" height="16" rx="6" fill="#d7a878" stroke="#b98a5e" stroke-width="3"/><path d="M80 212v58M328 212v58" stroke="#b98a5e" stroke-width="10" stroke-linecap="round"/>`},
    restaurant: {seats: [[.3, .86, .8], [.68, .86, .8]], back: `${win(152, 34, 96, 82)}${poster(40, 44, 64, 50, '<circle cx="72" cy="69" r="16" fill="#f2b33d"/><path d="M60 69h24M72 57v24" stroke="#e8574b" stroke-width="4"/>')}
      ${[120, 272].map(x => `<path d="M${x} 0v40" stroke="#3d4a63" stroke-width="2"/><path d="M${x - 18} 56q0-16 18-16t18 16Z" fill="#f2b33d" stroke="#c98612" stroke-width="2"/><ellipse cx="${x}" cy="58" rx="8" ry="4" fill="#fff6c8"/>`).join('')}
      ${[120, 272].map(x => `<rect x="${x - 36}" y="132" width="72" height="100" rx="16" fill="#b98a5e" stroke="#8a5a3c" stroke-width="3"/><rect x="${x - 26}" y="144" width="52" height="30" rx="8" fill="#e8574b"/>`).join('')}`,
      front: `<rect x="56" y="196" width="296" height="14" rx="6" fill="#fff" stroke="#d7b896" stroke-width="3"/><path d="M64 208h280v52H64Z" fill="#fff"/>${Array.from({length: 7}, (_, i) => `<rect x="${72 + i * 40}" y="208" width="20" height="52" fill="#e8574b" opacity=".75"/>`).join('')}<path d="M64 260h280" stroke="#d7b896" stroke-width="3"/>
        ${[120, 272].map(x => `<ellipse cx="${x}" cy="196" rx="30" ry="7" fill="#fff" stroke="#c3ccd8" stroke-width="3"/><ellipse cx="${x}" cy="194" rx="16" ry="4" fill="#f2b33d"/>`).join('')}<rect x="190" y="170" width="14" height="26" rx="4" fill="#cfe9f5" stroke="#9aa4ad" stroke-width="2"/>`},
    waiting: {seats: [[.28, .84, .76], [.5, .84, .76], [.72, .84, .76]], back: `<circle cx="200" cy="58" r="26" fill="#fff" stroke="#3d4a63" stroke-width="4"/><path d="M200 42v16l11 7" stroke="#3d4a63" stroke-width="4" stroke-linecap="round" fill="none"/>
      ${poster(40, 40, 62, 74, '<circle cx="71" cy="66" r="14" fill="#5bb77a"/><path d="M52 104q19-18 38 0" stroke="#4f8fd8" stroke-width="6" fill="none"/>')}${poster(300, 40, 62, 74, '<path d="M318 96l13-30 13 30Z" fill="#f2b33d"/><circle cx="331" cy="56" r="6" fill="#e8574b"/>')}${plant(376)}
      ${[112, 200, 288].map(x => chairBack(x, '#5aa0d8', '#3a74a8')).join('')}`, front: [112, 200, 288].map(x => chairSeat(x, '#4a8cc4', '#3a74a8')).join('')}
  };
  const SCENES = {
    ...PLACE_ART,
    car: car('#e8463b', '#c9372d'),
    bus: BUS, train: TRAIN,
    // inside a plane: round windows to the sky, seat backs behind the friends, cushions and armrests over their legs
    plane: {seats: [[.29, .84, .8], [.71, .84, .8]],
      back: `<rect width="400" height="300" fill="#eef2f7"/><path d="M0 0H400V24Q200 50 0 24Z" fill="#d6dde8"/><rect y="236" width="400" height="64" fill="#8da0c4"/>
        ${[60, 200, 340].map(x => `<rect x="${x - 26}" y="56" width="52" height="70" rx="26" fill="#c3ccd8"/><rect x="${x - 19}" y="63" width="38" height="56" rx="19" fill="#9fd3ff"/><path d="M${x - 14} 102a8 8 0 0 1 14-6a7 7 0 0 1 12 6Z" fill="#fff"/>`).join('')}
        ${[116, 284].map(x => `<rect x="${x - 46}" y="104" width="92" height="150" rx="26" fill="#3a6fc4"/><rect x="${x - 34}" y="110" width="68" height="26" rx="10" fill="#fff"/>`).join('')}`,
      front: [116, 284].map(x => `<rect x="${x - 54}" y="222" width="108" height="40" rx="14" fill="#2f5ca8" stroke="#244a8a" stroke-width="3"/><rect x="${x - 62}" y="206" width="16" height="58" rx="7" fill="#244a8a"/><rect x="${x + 46}" y="206" width="16" height="58" rx="7" fill="#244a8a"/>`).join('')},
    // on the deck of a ferry: the cabin behind, railing and hull in front, waves over the hull
    boat: {seats: [[.4, .72, .72], [.62, .72, .72]],
      back: `${sky}<path d="M0 214Q60 186 120 204T260 198T400 206V214H0Z" fill="#9fcf9a"/><rect x="262" y="70" width="36" height="56" fill="#e8574b" stroke="#c9372d" stroke-width="3"/><rect x="262" y="70" width="36" height="12" fill="#2f3438"/>
        <rect x="70" y="118" width="280" height="98" rx="10" fill="#fff" stroke="#9fb0c4" stroke-width="3"/>${[100, 160, 220, 280].map(x => `<rect x="${x}" y="136" width="44" height="34" rx="8" fill="#9fd3ff"/>`).join('')}<rect x="58" y="110" width="304" height="12" rx="6" fill="#2f6fd6"/>`,
      front: `<path d="M20 172H392" stroke="#9fb0c4" stroke-width="5"/>${Array.from({length: 16}, (_, i) => `<path d="M${26 + i * 24} 172V212" stroke="#9fb0c4" stroke-width="3"/>`).join('')}
        <path d="M14 210H396L368 270H46Z" fill="#fff" stroke="#9fb0c4" stroke-width="3" stroke-linejoin="round"/><path d="M30 246H382L368 270H46Z" fill="#e8574b"/>${[80, 140, 200, 260, 320].map(x => `<circle cx="${x}" cy="228" r="7" fill="#9fd3ff" stroke="#9fb0c4" stroke-width="3"/>`).join('')}
        <path d="M0 262Q25 250 50 262T100 262T150 262T200 262T250 262T300 262T350 262T400 262V300H0Z" fill="#5aaed6"/><path d="M0 278Q25 268 50 278T100 278T150 278T200 278T250 278T300 278T350 278T400 278" fill="none" stroke="#fff" stroke-width="3" opacity=".6"/>`},
    // a bike on a park path: the friend stands astride it, the frame and wheels in front
    bike: {seats: [[.5, .93, .8]],
      back: `${sky}<path d="M0 214Q50 170 100 196T210 186T320 194T400 180V214Z" fill="#7cc07a"/>${[[48, 170], [356, 160]].map(([x, y]) => `<rect x="${x - 6}" y="${y}" width="12" height="${214 - y}" fill="#8a5a3c"/><circle cx="${x}" cy="${y - 20}" r="34" fill="#5bb77a"/>`).join('')}<path d="M0 238Q200 226 400 238V300H0Z" fill="#e3d3b2"/>`,
      front: `${[132, 268].map(x => `<circle cx="${x}" cy="256" r="38" fill="none" stroke="#2f3438" stroke-width="9"/><circle cx="${x}" cy="256" r="5" fill="#9aa4ad"/><path d="M${x - 30} 256H${x + 30}M${x} 226V286" stroke="#c3ccd8" stroke-width="2"/>`).join('')}
        <path d="M132 256L176 200H252L268 256M176 200L200 256H232L252 200M200 256L132 256" fill="none" stroke="#2f6fd6" stroke-width="9" stroke-linejoin="round" stroke-linecap="round"/>
        <path d="M252 200L246 178M234 176H262" stroke="#2f3438" stroke-width="8" stroke-linecap="round"/><path d="M176 200L170 186M156 184H186" stroke="#2f3438" stroke-width="9" stroke-linecap="round"/><circle cx="200" cy="256" r="10" fill="#2f3438"/>`},
    // walking: a street with houses, a traffic light and a zebra crossing
    walk: {back: `${sky}${[[0, 110, '#f2c1a8'], [92, 84, '#c9d6e6'], [196, 120, '#f6d98a']].map(([x, y, c]) => `<rect x="${x}" y="${y}" width="96" height="${214 - y}" fill="${c}"/><path d="M${x - 6} ${y}L${x + 48} ${y - 34}L${x + 102} ${y}Z" fill="#c97a5a"/><rect x="${x + 16}" y="${y + 24}" width="24" height="26" rx="3" fill="#9fd3ff"/><rect x="${x + 56}" y="${y + 24}" width="24" height="26" rx="3" fill="#9fd3ff"/>`).join('')}
      <rect x="318" y="190" width="12" height="24" fill="#8a5a3c"/><circle cx="324" cy="172" r="30" fill="#5bb77a"/><rect x="364" y="70" width="8" height="144" fill="#4b5563"/><rect x="350" y="40" width="36" height="78" rx="8" fill="#2f3438"/><circle cx="368" cy="56" r="9" fill="#e8574b"/><circle cx="368" cy="78" r="9" fill="#f6c431" opacity=".35"/><circle cx="368" cy="100" r="9" fill="#5bd17a"/>
      <rect y="214" width="400" height="20" fill="#d8d3c6"/><rect y="234" width="400" height="66" fill="#6b7480"/>${Array.from({length: 8}, (_, i) => `<rect x="${14 + i * 50}" y="244" width="28" height="56" fill="#fff"/>`).join('')}`},
    library: {back: shelves(20, 380)},
    libdesk: {back: shelves(20, 196) + DESK},
    taxi: car('#f6c431', '#c99a12', '<rect x="196" y="64" width="54" height="20" rx="6" fill="#fff3b0" stroke="#c99a12" stroke-width="3"/>')
  };
  const TRANSPORT = ['walk', 'car', 'bus', 'taxi', 'train', 'boat', 'bike', 'plane']; // shown in their own palette tab
  const FEELS = {happy: '😊', calm: '😌', proud: '🥰', excited: '🤩', surprised: '😮', worried: '😟', scared: '😨', sad: '😢', angry: '😠', frustrated: '😣', shy: '😳'};
  const HARD = ['worried', 'scared', 'sad', 'angry', 'frustrated', 'shy'];
  const PROPS = ['🎮', '📖', '💳', '🎧', '🧸', '📚', '🎒', '🪥', '🦷', '✂️', '💡', '⏰', '🍎', '🥪', '🎁', '🎂', '🎈', '🧩', '🖍️', '🛁', '🚽', '👟', '🧥', '☂️', '🔊', '🤫', '✋', '👍', '⭐', '❤️', '🫂', '💊', '🩹', '🧼', '💦', '💇', '👕', '🥣', '🥤', '🛏️'];
  const SAYS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
  // rules a story can show on every page (not a step of the flow); the parent's own rules are {id: 'c-…', text}
  const NO = ['strangers', 'dogs']; // "no" rules get a red no-sign over their picture
  const RULES = {hand: '👫', stay: '🧍', strangers: '🗣️', dogs: '🐕', road: '🚦', seatbelt: '💺', wait: '⏳', quiet: '🤫', touch: '✋', help: '🙋'};
  // ready-made stories: per page [place, feeling, things, a second friend]; a travel page has no fixed words, they follow the transport chosen
  // small steps of the day: [room, picture]; one tap adds a whole page with words ready (story.act.<id>)
  const ACTS = {wake: ['bedroom', '⏰'], pee: ['bathroom', '🚽'], handwash: ['bathroom', '🧼'], face: ['bathroom', '💦'], teeth: ['bathroom', '🪥'], hair: ['bathroom', '💇'], bath: ['bathroom', '🛁'],
    dress: ['bedroom', '👕'], breakfast: ['kitchen', '🥣'], powder: ['kitchen', '🥤'], shoes: ['home', '👟'], bag: ['home', '🎒'], sleep: ['bedroom', '🛏️']};
  const A = a => [ACTS[a][0], null, [ACTS[a][1]], null, a]; // a template step made from an activity (no tpl.* text: its words come from the activity)
  const TEMPLATES = {
    dentist: [['home', null, ['🪥']], ['car', null, []], ['waiting', null, ['🧸', '📚']], ['dentist', 'worried', ['💡']], ['dentist', 'calm', ['🦷']], ['home', 'proud', ['⭐']]],
    haircut: [['haircut', null, []], ['car', null, []], ['haircut', null, ['🧥']], ['haircut', 'worried', ['✂️', '🔊']], ['haircut', 'calm', ['🎧']], ['home', 'happy', ['⭐']]],
    school: [['home', null, ['🎒']], ['bus', null, ['🎒']], ['school', 'worried', []], ['school', null, [], 'milo'], ['school', null, ['📚', '🖍️']], ['home', 'proud', ['⭐']]],
    library: [['home', null, ['📚', '🎧']], ['car', null, []], ['libdesk', null, ['📚', '🎮']], ['library', 'calm', ['🎧']], ['library', null, ['📖', '🎮']], ['libdesk', 'happy', ['💳', '📚']]],
    morning: [A('wake'), A('pee'), A('handwash'), A('breakfast'), A('powder'), A('teeth'), A('face'), A('dress'), ['home', 'proud', ['⭐']]],
    party: [['party', 'excited', ['🎁']], ['car', null, ['🎁']], ['party', 'surprised', ['🎈', '🔊']], ['party', 'calm', ['🎧']], ['party', null, ['🎂'], 'luna'], ['home', 'happy', ['⭐']]]
  };
  // calm tools: things the child can do or ask for to stay regulated, drawn as green "I can" stickers (same handling as the rule signs)
  const TOOLS = {headphones: '🎧', break: '⏸️', breathe: '🌬️', quietspace: '🛋️', count: '🔢', fidget: '🪀', teddy: '🧸', water: '💧', move: '🤸', hug: '🤗', sunglasses: '🕶️'};
  const TPL_RULES = {library: [[2, 'stay'], [3, 'quiet']], dentist: [[3, 'breathe', 'tool']], haircut: [[3, 'headphones', 'tool']], party: [[2, 'break', 'tool']]}; // signs a ready-made story starts with: [page, id, kind]
  const RULE_SPOTS = [[.87, .22], [.67, .22], [.87, .6], [.12, .62]]; // where rule and calm signs go when tapped in or moved from an old story
  const PROP_SPOTS = [[.8, .56], [.62, .56], [.48, .2]]; // clear of the wall sign (right, top) and the floor thing (bottom right)
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  // a page: a place, things placed on it (x, y as 0..1 of the picture; friends stand on y), and its words
  function page(hero, place = 'home', feel = null, props = [], extra = null) {
    const [seat, seat2] = SCENES[place]?.seats || [];
    const items = [seat ? {t: 'friend', v: hero, x: seat[0], y: seat[1], s: seat[2], f: 1, seat: 0} : {t: 'friend', v: hero, x: .34, y: .94, s: 1, f: 1}];
    if (extra) items.push(seat2 ? {t: 'friend', v: extra, x: seat2[0], y: seat2[1], s: seat2[2], f: -1, seat: 1} : {t: 'friend', v: extra, x: .6, y: .94, s: .92, f: -1});
    if (feel) items.push({t: 'feel', v: feel, x: .14, y: .22, s: 1, f: 1});
    props.forEach((p, i) => { const [x, y] = PROP_SPOTS[i % PROP_SPOTS.length]; items.push({t: 'prop', v: p, x, y, s: 1, f: 1}); });
    return {place, items, text: '', auto: true};
  }
  // a step of the day: its room, the friend, the picture next to them (on the table when seated), and act for the words
  function actPage(hero, a) {
    const pg = page(hero, ACTS[a][0]), seated = pg.items[0].seat != null;
    pg.items.push({t: 'prop', v: ACTS[a][1], x: seated ? .44 : .54, y: seated ? .6 : .52, s: 1, f: 1}); pg.act = a; return pg;
  }
  // the rules a story picked, in order, skipping ids no longer in the list (an own rule deleted later)
  const ruleList = (ids, own, t) => (ids || []).map(id => RULES[id] ? {id, icon: RULES[id], text: t('rule.' + id), own: false, no: NO.includes(id)}
    : (r => r && {id, icon: '⭐', text: r.text, own: true})(own.find(r => r.id === id))).filter(Boolean);
  const addOwn = (own, text) => (text = String(text).trim()) ? {id: 'c-' + uid(), text} : null;
  const blank = (hero, title) => ({id: uid(), title, friend: hero, pages: [page(hero)], updated: Date.now()});
  function fromTemplate(id, hero, t) {
    const pages = TEMPLATES[id].map(([pl, fe, pr, ex, act], i) => act ? actPage(hero, act) : Object.assign(page(hero, pl, fe, pr, ex && ex !== hero ? ex : null), TRANSPORT.includes(pl) ? {} : {text: t(`tpl.${id}.${i + 1}`), auto: false}));
    (TPL_RULES[id] || []).forEach(([i, r, k]) => addRule(pages[i], r, null, k));
    return {id: uid(), title: t(`tpl.${id}.title`), friend: hero, pages, updated: Date.now()};
  }
  // put a rule sign on a page, in the first free rule spot
  function addRule(pg, v, pos, t = 'rule') {
    const n = pg.items.filter(i => i.t === 'rule' || i.t === 'tool').length, [x, y] = pos || RULE_SPOTS[n % RULE_SPOTS.length];
    pg.items.push({t, v, x, y, s: 1, f: 1});
  }
  // stories saved before rules became signs kept them in story.rules: put them on the first step at a real place (else the first step)
  function migrateRules(story) {
    if (!story.rules) return false;
    const pg = story.pages.find(p => DEST(p.place) && p.place !== 'home') || story.pages[0];
    story.rules.forEach(r => addRule(pg, r)); delete story.rules; return true;
  }
  // words written from what is on the page: the first friend is "me", others are "with me"; a hard feeling adds a calming step
  // a travel page names where the trip goes (the next real place, not the waiting room) and starts with "First," or "Then"
  const DEST = p => !TRANSPORT.includes(p) && p !== 'waiting' && p !== 'libdesk'; // trips end at a real place: skip the waiting room and the library desk
  function suggest(pg, t, nameOf, pages = [pg]) {
    const friends = pg.items.filter(i => i.t === 'friend'), feel = pg.items.find(i => i.t === 'feel'), i = pages.indexOf(pg);
    const to = TRANSPORT.includes(pg.place) && pages.slice(i + 1).find(p => DEST(p.place))?.place;
    const out = [pg.act ? t('story.act.' + pg.act) : to ? t(pages.slice(0, i).some(p => TRANSPORT.includes(p.place)) ? 'story.then' : 'story.first', {s: t('story.ride.' + pg.place, {to: t('story.to.' + to)})}) : t('story.go.' + pg.place)];
    friends.slice(1).forEach(f => out.push(t('story.with', {name: nameOf(f.v)})));
    if (feel) { out.push(t('story.feel.' + feel.v)); if (HARD.includes(feel.v)) out.push(t('story.cope')); }
    return out.join(' ');
  }
  const keys = () => [...Object.keys(PLACES).flatMap(p => ['story.place.' + p, 'story.go.' + p, TRANSPORT.includes(p) ? 'story.ride.' + p : DEST(p) ? 'story.to.' + p : null].filter(Boolean)), 'story.first', 'story.then', ...Object.keys(FEELS).map(f => 'story.feel.' + f), 'story.cope', 'story.with',
    ...SAYS.map(n => 'story.say.' + n), ...Object.keys(RULES).map(r => 'rule.' + r), ...Object.keys(TOOLS).map(k => 'tool.' + k), ...Object.keys(ACTS).flatMap(a => ['act.' + a, 'story.act.' + a]), ...Object.entries(TEMPLATES).flatMap(([id, ps]) => ['tpl.' + id + '.title', ...ps.flatMap(([pl, , , , act], i) => TRANSPORT.includes(pl) || act ? [] : [`tpl.${id}.${i + 1}`])])];
  window.PoggStories = {PLACES, SCENES, BELT, seatAt, TRANSPORT, FEELS, HARD, PROPS, SAYS, RULES, NO, TOOLS, ACTS, actPage, ruleList, addOwn, addRule, RULE_SPOTS, migrateRules, TEMPLATES, page, blank, fromTemplate, suggest, keys};

  if (typeof document === 'undefined' || !document.getElementById('storyApp')) return;

  /* ---------------- the page ---------------- */
  const I = window.PoggI18n, T = (k, v) => I.t(k, v), C = window.PoggCharacters, S = window.PoggStories;
  const $ = id => document.getElementById(id), app = $('storyApp');
  const esc = s => String(s).replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]));
  // TODO: temporary friend for Jordan to play with in stories only (not in the game); remove BOING and the FRIENDS/art uses below when done
  const btn = x => `<circle cx="${x}" cy="226" r="21" fill="#e2312b" stroke="#b81f1a" stroke-width="3"/><circle cx="${x - 6}" cy="223" r="3.2" fill="#1b1b20"/><circle cx="${x + 6}" cy="223" r="3.2" fill="#1b1b20"/>`;
  const BOING = {id: 'boing', name: 'N_I_N_J_I', svg: `<svg viewBox="14 -52 222 404" aria-hidden="true">
    <g fill="#1d1d23" stroke="#1d1d23" stroke-width="12" stroke-linejoin="round">
      <path d="M70 112 62 38 114 78Z"/><path d="M180 112 188 38 136 78Z"/>
      <path d="M62 176Q30 160 28 112Q56 116 82 150Z"/><path d="M188 176Q220 160 222 112Q194 116 168 150Z"/>
      <rect x="84" y="280" width="34" height="50" rx="10"/><rect x="132" y="280" width="34" height="50" rx="10"/>
      <path d="M125 74C78 74 60 104 60 146C60 178 40 206 42 246C44 296 88 310 125 310C162 310 206 296 208 246C210 206 190 178 190 146C190 104 172 74 125 74Z"/>
    </g>
    <path d="M86 112Q86 96 104 96H146Q164 96 164 112V138Q164 164 125 164Q86 164 86 138Z" fill="#f6f3ec"/>
    <ellipse cx="109" cy="128" rx="6.5" ry="9.5" fill="#1b1b20"/><ellipse cx="141" cy="128" rx="6.5" ry="9.5" fill="#1b1b20"/>
    <circle cx="111" cy="124" r="2.2" fill="#fff"/><circle cx="143" cy="124" r="2.2" fill="#fff"/>
    ${btn(94)}${btn(156)}</svg>`};
  const FRIENDS = [...C.catalog, BOING];
  const friendOf = id => FRIENDS.find(c => c.id === id) || C.catalog[0];
  const nameOf = id => friendOf(id).name;
  const KEY = 'pogg-v2-stories';
  let stories = [];
  try { stories = JSON.parse(localStorage.getItem(KEY) || '[]'); if (!Array.isArray(stories)) stories = []; } catch { stories = []; }
  if (stories.map(S.migrateRules).some(Boolean)) try { localStorage.setItem(KEY, JSON.stringify(stories)); } catch {}
  const RKEY = 'pogg-v2-rules'; // the parent's own rules, shared by every story of this player
  let own = [];
  try { own = JSON.parse(localStorage.getItem(RKEY) || '[]'); if (!Array.isArray(own)) own = []; } catch { own = []; }
  const saveOwn = () => { try { localStorage.setItem(RKEY, JSON.stringify(own)); } catch { alert(T('st.savefail')); } };
  // a rule as a road-sign sticker: "no" rules = red ring and slash over the picture, the others = a blue "do this" disc
  const sign = r => `<b class="sg${r.no ? ' no' : ''}${r.tool ? ' tool' : ''}"><i>${r.icon}</i></b>`;
  const signOf = it => it.t === 'rule' ? S.ruleList([it.v], own, T)[0] : S.TOOLS[it.v] && {icon: S.TOOLS[it.v], text: T('tool.' + it.v), tool: true};
  let saveTimer;
  const save = () => { clearTimeout(saveTimer); saveTimer = setTimeout(() => { try { localStorage.setItem(KEY, JSON.stringify(stories)); } catch {} }, 250); };
  let hero = (() => { try { return JSON.parse(localStorage.getItem('pogg-v2-character')) || 'pogg'; } catch { return 'pogg'; } })();
  if (!FRIENDS.some(c => c.id === hero)) hero = 'pogg';
  let n = 0; // unique id prefix for every drawn friend
  const art = id => friendOf(id).svg || C.art(friendOf(id), `s${n++}-`);
  const words = (pg, story = editing) => pg.auto ? S.suggest(pg, T, nameOf, story?.pages) : pg.text;

  function scene(pg) {
    const [wall, floor, sign, thing] = S.PLACES[pg.place] || S.PLACES.home, sc = S.SCENES[pg.place];
    const back = `<svg class="pl" viewBox="0 0 400 300" preserveAspectRatio="none" aria-hidden="true"><rect width="400" height="300" fill="${wall}"/><rect y="214" width="400" height="86" fill="${floor}"/><rect y="210" width="400" height="6" fill="#fff" opacity=".6"/>
      ${sc ? sc.back : `<rect x="250" y="34" width="96" height="78" rx="10" fill="#fff" stroke="#00000014" stroke-width="3"/><text x="298" y="88" font-size="46" text-anchor="middle">${sign}</text><text x="352" y="268" font-size="54" text-anchor="middle">${thing}</text>`}</svg>`;
    const front = sc?.front ? `<svg class="pl pl-front" viewBox="0 0 400 300" preserveAspectRatio="none" aria-hidden="true">${sc.front}</svg>` : '';
    const order = pg.items.map((it, i) => [it, i]).sort((a, b) => (a[0].t !== 'friend') - (b[0].t !== 'friend')); // friends, then the front of the scene, then the rest
    const nf = order.findIndex(([it]) => it.t !== 'friend'), at = nf < 0 ? order.length : nf;
    return back + order.map(([it, i], k) => (k === at ? front : '') + item(it, i, sc)).join('') + (at === order.length ? front : '');
  }
  function item(it, i, sc) {
      const st = `left:${it.x * 100}%;top:${it.y * 100}%;--s:${it.s};--f:${it.f}`;
      if (it.t === 'friend') return `<div class="si si-friend" data-i="${i}" style="${st}">${art(it.v)}${sc?.belt && it.seat != null ? S.BELT : ''}</div>`;
      if (it.t === 'rule' || it.t === 'tool') { const r = signOf(it); return r ? `<div class="si si-rule" data-i="${i}" style="${st}">${sign(r)}<small>${esc(r.text)}</small></div>` : ''; }
      if (it.t === 'feel') return `<div class="si si-feel" data-i="${i}" style="${st}"><span>${S.FEELS[it.v]}</span><small>${esc(I.word(it.v))}</small></div>`;
      return `<div class="si si-prop${sc && !sc.seats ? ' on-art' : ''}" data-i="${i}" style="${st}">${it.v}</div>`; // a white disc keeps it readable on drawn scenery
  }
  const canvas = (pg, cls = '') => `<div class="pg ${cls}">${scene(pg)}</div>`;

  /* ---------- library ---------- */
  const pagesOf = n => n === 1 ? T('st.onepage') : T('st.pages', {n});
  function library() {
    editing = null;
    const mine = stories.slice().sort((a, b) => b.updated - a.updated).map(s => `<article class="st-card st-mine">
      <button type="button" class="st-thumb" data-edit="${s.id}" aria-label="${T('st.edit')}: ${esc(s.title)}">${canvas(s.pages[0])}</button><b>${esc(s.title)}</b><small>${pagesOf(s.pages.length)}</small>
      <div class="st-acts"><button type="button" class="st-go" data-read="${s.id}">📖 ${T('st.read')}</button><button type="button" data-edit="${s.id}" aria-label="${T('st.edit')}" title="${T('st.edit')}">✏️</button><button type="button" data-print="${s.id}" aria-label="${T('st.print')}" title="${T('st.print')}">🖨️</button><button type="button" class="del" data-del="${s.id}" aria-label="${T('st.delete')}" title="${T('st.delete')}">🗑️</button></div></article>`).join('');
    app.innerHTML = `<header class="st-top st-libtop"><a class="st-back" href="${HOME}">🏠 ${T('st.back')}</a><div class="st-head"><h1>🧩 ${T('st.title')}</h1><p class="st-sub">${T('st.sub')}</p></div></header>
      ${mine ? `<section><h2>${T('st.mine')}</h2><div class="st-grid">${mine}</div></section>` : ''}
      <section class="st-make"><h2>${T('st.make')}</h2>
        <p class="st-hint2">${T('st.templates')}</p><div class="st-grid" id="stStarts"></div></section>
      <p class="st-tipline">💡 ${T('st.tip')}</p>`;
    drawStarts();
    app.querySelectorAll('[data-edit]').forEach(b => b.onclick = () => edit(b.dataset.edit));
    app.querySelectorAll('[data-read]').forEach(b => b.onclick = () => read(find(b.dataset.read)));
    app.querySelectorAll('[data-print]').forEach(b => b.onclick = () => print(find(b.dataset.print)));
    app.querySelectorAll('[data-del]').forEach(b => b.onclick = () => { if (confirm(T('st.confirmdel'))) { stories = stories.filter(s => s.id !== b.dataset.del); save(); library(); } });
    window.scrollTo(0, 0);
  }
  // blank + ready-made starts, drawn with the chosen friend; each thumbnail shows the story's main place (not home, travel or the waiting room)
  function drawStarts() {
    const box = $('stStarts');
    box.innerHTML = `<button type="button" class="st-card st-blank" id="stNew"><div class="st-thumb st-plus">＋</div><b>${T('st.new')}</b></button>` + Object.keys(S.TEMPLATES).map(id => {
      const ps = S.TEMPLATES[id], p = ps.find(q => !S.TRANSPORT.includes(q[0]) && q[0] !== 'home' && q[0] !== 'waiting') || ps[0];
      return `<button type="button" class="st-card st-tpl" data-tpl="${id}"><div class="st-thumb">${canvas(S.page(hero, p[0], null, p[2]))}</div><b>${esc(T('tpl.' + id + '.title'))}</b><small>${pagesOf(ps.length)}</small></button>`; }).join('');
    $('stNew').onclick = () => pickFriend(h => S.blank(h, T('st.untitled')));
    box.querySelectorAll('[data-tpl]').forEach(b => b.onclick = () => pickFriend(h => S.fromTemplate(b.dataset.tpl, h, T)));
  }
  // after choosing how to start: who is the story about? the friend picked makes the story and opens it
  const picker = document.createElement('dialog'); picker.className = 'st-pick'; document.body.append(picker);
  function pickFriend(make) {
    picker.innerHTML = `<button type="button" class="st-x" aria-label="${T('st.close')}">×</button><h2>${T('st.who')}</h2>
      <div class="st-pickgrid">${FRIENDS.map(c => `<button type="button" data-hero="${c.id}" aria-pressed="${c.id === hero}">${c.svg || C.art(c, 'k-' + c.id + '-')}<span>${c.name}</span></button>`).join('')}</div>`;
    picker.querySelector('.st-x').onclick = () => picker.close();
    picker.querySelectorAll('[data-hero]').forEach(b => b.onclick = () => { hero = b.dataset.hero; picker.close(); const s = make(hero); stories.push(s); save(); edit(s.id); });
    picker.showModal(); picker.querySelector('[aria-pressed=true]')?.focus();
  }
  const find = id => stories.find(s => s.id === id);

  /* ---------- editor ---------- */
  let editing = null, at = 0, sel = -1, tab = 'friends';
  const cur = () => editing.pages[at];
  const touch = () => { editing.updated = Date.now(); save(); };
  const TABS = {friends: '👫', day: '🪥', places: '🏠', feelings: '😊', things: '🧸', help: '✋', words: '💬'}; // the places tab also holds the transport, the help tab the rules and the calm tools
  // editor: title bar, the steps as a flow on top, then the side panel (icon tabs) beside the picture with its words right under it
  function edit(id) {
    editing = find(id); at = 0; sel = -1;
    app.innerHTML = `<header class="st-top st-edtop"><button type="button" class="st-back" id="stLib">← ${T('st.stories')}</button>
      <input id="stTitle" class="st-title" aria-label="${T('st.titlelabel')}" value="${esc(editing.title)}" maxlength="60">
      <button type="button" class="st-btn" id="stRead">📖 ${T('st.read')}</button><button type="button" class="st-btn" id="stPrint">🖨️ ${T('st.print')}</button></header>
      <nav class="st-strip" id="stStrip"></nav>
      <div class="st-ed">
        <aside class="st-pal"><div class="st-tabs" role="tablist">${Object.entries(TABS).map(([k, ic]) => `<button type="button" role="tab" data-tab="${k}"><i>${ic}</i><span>${T('st.tab.' + k)}</span></button>`).join('')}</div>
          <div class="st-palbody" id="stItems"></div></aside>
        <main class="st-main"><div class="st-stepbar"><b id="stStepN"></b><button type="button" class="st-peek" id="stPeek">👁️ ${T('st.preview')}</button><span class="st-pacts" id="stPacts"></span></div>
          <div class="st-stagewrap"><div class="st-stage" id="stStage"></div><div class="st-tools" id="stTools" hidden><button type="button" data-tool="smaller" aria-label="${T('st.smaller')}">➖</button><button type="button" data-tool="bigger" aria-label="${T('st.bigger')}">➕</button><button type="button" data-tool="flip" aria-label="${T('st.flip')}">↔️</button><button type="button" data-tool="remove" aria-label="${T('st.remove')}">🗑️</button></div></div>
          <div class="st-cap"><div class="st-caphead"><label for="stText">${T('st.caption')}</label><button type="button" class="st-sug" id="stSuggest">✨ ${T('st.suggest')}</button></div><textarea id="stText" rows="2"></textarea></div></main>
      </div>`;
    $('stLib').onclick = library;
    $('stTitle').oninput = e => { editing.title = e.target.value || T('st.untitled'); touch(); };
    $('stRead').onclick = () => read(editing);
    $('stPeek').onclick = () => read(editing, at); // this page as the child will see it
    $('stPrint').onclick = () => print(editing);
    $('stText').oninput = e => { cur().text = e.target.value; cur().auto = false; touch(); drawStrip(); };
    $('stSuggest').onclick = () => { cur().auto = true; touch(); drawText(); drawStrip(); };
    app.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => { tab = b.dataset.tab; drawPalette(); });
    app.querySelectorAll('[data-tool]').forEach(b => b.onclick = () => tool(b.dataset.tool));
    drawPalette(); drawAll(); window.scrollTo(0, 0);
  }
  function drawAll() { drawStage(); drawText(); drawStrip(); }
  function drawText() { $('stText').value = words(cur()); }
  function drawStage() {
    const st = $('stStage'); st.innerHTML = canvas(cur(), 'edit');
    const pg = st.querySelector('.pg'); pg.id = 'stCanvas';
    pg.querySelectorAll('.si').forEach(el => { if (+el.dataset.i === sel) el.classList.add('sel'); el.addEventListener('pointerdown', e => moveItem(e, el, pg)); });
    pg.addEventListener('pointerdown', e => { if (e.target === pg || e.target.closest('.pl')) { sel = -1; drawStage(); } });
    $('stTools').hidden = sel < 0;
  }
  function drawStrip() {
    const s = $('stStrip'), n = editing.pages.length;
    s.innerHTML = editing.pages.map((pg, i) => `<button type="button" class="st-pthumb${i === at ? ' on' : ''}" data-p="${i}" aria-label="${T('st.page', {n: i + 1})}" aria-current="${i === at}">${canvas(pg)}<span>${i + 1}</span></button>`).join('')
      + `<button type="button" class="st-addstep" data-pa="add">＋<span>${T('st.addpage')}</span></button>`;
    $('stStepN').textContent = `${T('st.page', {n: at + 1})} / ${n}`;
    $('stPacts').innerHTML = [['dup', '⧉', 'st.duppage', false], ['left', '◀', 'st.left', at === 0], ['right', '▶', 'st.right', at === n - 1], ['del', '🗑️', 'st.delpage', n < 2]]
      .map(([k, ic, lab, off]) => `<button type="button" data-pa="${k}" aria-label="${T(lab)}" title="${T(lab)}" ${off ? 'disabled' : ''}>${ic}</button>`).join('');
    s.querySelectorAll('[data-p]').forEach(b => b.onclick = () => { at = +b.dataset.p; sel = -1; drawAll(); });
    app.querySelectorAll('[data-pa]').forEach(b => b.onclick = () => pageAct(b.dataset.pa));
    s.querySelector('.on')?.scrollIntoView({block: 'nearest', inline: 'nearest'});
  }
  function pageAct(a) {
    const ps = editing.pages;
    if (a === 'add') { ps.splice(at + 1, 0, S.page(editing.friend, cur().place)); at++; }
    if (a === 'dup') { ps.splice(at + 1, 0, JSON.parse(JSON.stringify(cur()))); at++; }
    if (a === 'del' && ps.length > 1) { ps.splice(at, 1); at = Math.min(at, ps.length - 1); }
    if (a === 'left' && at > 0) { [ps[at - 1], ps[at]] = [ps[at], ps[at - 1]]; at--; }
    if (a === 'right' && at < ps.length - 1) { [ps[at + 1], ps[at]] = [ps[at], ps[at + 1]]; at++; }
    sel = -1; touch(); drawAll();
  }
  // the palette of a tab: one or more sections [heading key, hint key, grid kind, items]
  function sections(tab) {
    const place = tr => Object.entries(S.PLACES).filter(([id]) => S.TRANSPORT.includes(id) === tr).map(([id, p]) => ({t: 'place', v: id, html: `<i style="background:${p[0]}">${p[3]}</i>`, label: T('story.place.' + id)}));
    return tab === 'friends' ? [[null, 'st.drag', 'friends', FRIENDS.map(c => ({t: 'friend', v: c.id, html: c.svg || C.art(c, 'p-' + c.id + '-'), label: c.name}))]]
      : tab === 'day' ? [[null, 'st.dayhint', 'day', Object.entries(S.ACTS).map(([id, [, icon]]) => ({t: 'act', v: id, html: `<i>${icon}</i>`, label: T('act.' + id)}))]]
      : tab === 'places' ? [['st.tab.places', 'st.drag', 'places', place(false)], ['st.tab.transport', null, 'places', place(true)]]
      : tab === 'feelings' ? [[null, 'st.drag', 'feelings', Object.entries(S.FEELS).map(([id, e]) => ({t: 'feel', v: id, html: `<i>${e}</i>`, label: I.word(id)}))]]
      : tab === 'things' ? [[null, 'st.drag', 'things', S.PROPS.map(p => ({t: 'prop', v: p, html: `<i>${p}</i>`, label: ''}))]]
      : tab === 'help' ? [['st.tab.rules', 'st.ruleshint', 'rules', S.ruleList([...Object.keys(S.RULES), ...own.map(r => r.id)], own, T).map(r => ({t: 'rule', v: r.id, html: sign(r), label: r.text, del: r.own})), true],
        ['st.tab.tools', 'st.toolshint', 'rules', Object.entries(S.TOOLS).map(([id, icon]) => ({t: 'tool', v: id, html: sign({icon, tool: true}), label: T('tool.' + id)}))]]
      : [[null, 'st.drag', 'words', S.SAYS.map(n => ({t: 'say', v: n, html: '', label: T('story.say.' + n)}))]];
  }
  function drawPalette() {
    if (!TABS[tab]) tab = 'friends';
    app.querySelectorAll('[data-tab]').forEach(b => b.setAttribute('aria-selected', String(b.dataset.tab === tab)));
    const box = $('stItems'), secs = sections(tab), list = secs.flatMap(sc => sc[3]);
    let k = 0;
    const btn = x => (it => x.del ? `<div class="st-rule">${it}<button type="button" class="st-rdel" data-rdel="${esc(x.v)}" aria-label="${T('st.ruledel')}">✕</button></div>` : it)(`<button type="button" class="st-it" data-k="${k++}" ${x.label ? `aria-label="${esc(x.label)}"` : ''}>${x.html}${x.label ? `<span>${esc(x.label)}</span>` : ''}</button>`);
    box.innerHTML = secs.map(([head, hint, kind, items, form]) => `${head ? `<h4 class="st-sec">${T(head)}</h4>` : ''}${hint ? `<p class="st-hint">${T(hint)}</p>` : ''}<div class="st-items st-k-${kind}">${items.map(btn).join('')}</div>`
      + (form ? `<form class="st-radd"><input id="stRuleNew" maxlength="80" placeholder="${T('st.rulenew')}" aria-label="${T('st.rulenew')}"><button type="submit">＋ ${T('st.ruleadd')}</button></form>` : '')).join('');
    box.querySelectorAll('.st-it').forEach(b => b.addEventListener('pointerdown', e => dragNew(e, b, list[+b.dataset.k])));
    if (tab === 'help') ownRules(box);
  }

  // the parent's own rules: delete one (it leaves every story) or write a new one (it goes on this page)
  function ownRules(box) {
    box.querySelectorAll('[data-rdel]').forEach(b => b.onclick = () => { if (!confirm(T('st.ruledelq'))) return; const id = b.dataset.rdel;
      own = own.filter(r => r.id !== id); saveOwn(); stories.forEach(st => st.pages.forEach(pg => { pg.items = pg.items.filter(i => !(i.t === 'rule' && i.v === id)); }));
      sel = -1; touch(); drawPalette(); drawAll(); });
    box.querySelector('form').onsubmit = e => { e.preventDefault(); const r = S.addOwn(own, $('stRuleNew').value); if (!r) return;
      own.push(r); saveOwn(); drawPalette(); add({t: 'rule', v: r.id}, null); $('stRuleNew').focus(); };
  }

  /* drag from the palette (pointer events, so touch screens work too); a tap adds it in a default spot */
  function dragNew(e, btn, item) {
    if (e.button > 0) return;
    const x0 = e.clientX, y0 = e.clientY; let ghost = null;
    btn.setPointerCapture?.(e.pointerId);
    const move = ev => {
      if (!ghost && Math.hypot(ev.clientX - x0, ev.clientY - y0) < 6) return;
      if (!ghost) { ghost = document.createElement('div'); ghost.className = 'st-ghost'; ghost.innerHTML = item.t === 'say' ? `<b>${esc(item.label)}</b>` : btn.innerHTML; document.body.append(ghost); }
      ghost.style.left = ev.clientX + 'px'; ghost.style.top = ev.clientY + 'px';
      $('stCanvas')?.classList.toggle('hot', !!document.elementFromPoint(ev.clientX, ev.clientY)?.closest('#stCanvas, .st-cap'));
    };
    const up = ev => {
      btn.removeEventListener('pointermove', move); btn.removeEventListener('pointerup', up); btn.removeEventListener('pointercancel', up);
      $('stCanvas')?.classList.remove('hot');
      if (!ghost) { add(item, null); return; }
      ghost.remove();
      const hit = document.elementFromPoint(ev.clientX, ev.clientY), pg = hit?.closest('#stCanvas');
      if (pg) { const r = pg.getBoundingClientRect(); add(item, [(ev.clientX - r.left) / r.width, (ev.clientY - r.top) / r.height]); }
      else if (hit?.closest('.st-cap') && item.t === 'say') add(item, null);
    };
    btn.addEventListener('pointermove', move); btn.addEventListener('pointerup', up); btn.addEventListener('pointercancel', up);
  }
  const clamp = v => Math.max(.04, Math.min(.98, v));
  function add(item, pos) {
    const pg = cur();
    if (item.t === 'act') { // a step of the day becomes the next page; an untouched page is used instead of left empty
      const np = S.actPage(editing.friend || hero, item.v), blank = pg.auto && !pg.act && pg.place === 'home' && pg.items.length === 1;
      if (blank) editing.pages[at] = np; else editing.pages.splice(++at, 0, np);
      sel = -1; touch(); drawAll(); return;
    }
    if (item.t === 'place') { pg.place = item.v; const ss = S.SCENES[item.v]?.seats;
      pg.items.filter(i => i.t === 'friend').forEach((f, k) => { if (ss?.[k]) Object.assign(f, {x: ss[k][0], y: ss[k][1], s: ss[k][2], seat: k}); else if (f.seat != null) { delete f.seat; Object.assign(f, {y: .94, s: 1}); } }); }
    else if (item.t === 'say') { const w = T('story.say.' + item.v); pg.text = ((pg.auto ? words(pg) : pg.text) + ' ' + w).trim(); pg.auto = false; }
    else {
      if ((item.t === 'rule' || item.t === 'tool') && !pos) { S.addRule(pg, item.v, null, item.t); sel = pg.items.length - 1; touch(); drawAll(); return; }
      if (item.t === 'friend' && !pg.items.some(i => i.t === 'friend')) editing.friend = editing.friend || item.v;
      const [x, y] = pos || (item.t === 'friend' ? [.3 + .22 * pg.items.filter(i => i.t === 'friend').length % 3, .94] : item.t === 'feel' ? [.14, .22] : [.78, .4]);
      pg.items.push({t: item.t, v: item.v, x: clamp(x), y: clamp(y), s: 1, f: 1}); sel = pg.items.length - 1;
      if (item.t === 'friend') seatIn(pg, pg.items[sel], pos ? S.seatAt(pg.place, x, y) : (S.SCENES[pg.place]?.seats || []).findIndex((_, k) => !pg.items.some(f => f.seat === k)));
    }
    touch(); drawAll();
  }
  // put a friend into seat k of the page's scene (pushing out whoever sat there), or take them out of their seat when k < 0
  function seatIn(pg, f, k) {
    const ss = S.SCENES[pg.place]?.seats;
    if (!ss || k < 0) { if (f.seat != null) { delete f.seat; f.s = 1; } return; }
    pg.items.forEach(o => { if (o !== f && o.seat === k) { delete o.seat; Object.assign(o, {y: .94, s: 1}); } });
    Object.assign(f, {x: ss[k][0], y: ss[k][1], s: ss[k][2], seat: k});
  }
  // move a placed thing; a tap selects it for the size / turn / remove buttons
  function moveItem(e, el, pg) {
    e.stopPropagation(); e.preventDefault();
    const i = +el.dataset.i, it = cur().items[i], r = pg.getBoundingClientRect(), x0 = e.clientX, y0 = e.clientY, ix = it.x, iy = it.y;
    sel = i; pg.querySelectorAll('.si').forEach(s => s.classList.toggle('sel', s === el)); $('stTools').hidden = false;
    el.setPointerCapture?.(e.pointerId);
    const move = ev => { it.x = clamp(ix + (ev.clientX - x0) / r.width); it.y = clamp(iy + (ev.clientY - y0) / r.height); el.style.left = it.x * 100 + '%'; el.style.top = it.y * 100 + '%'; };
    const up = () => { el.removeEventListener('pointermove', move); el.removeEventListener('pointerup', up); el.removeEventListener('pointercancel', up);
      if (it.t === 'friend' && S.SCENES[cur().place]) { const was = it.seat; seatIn(cur(), it, S.seatAt(cur().place, it.x, it.y)); if (it.seat !== was) { touch(); drawAll(); return; } }
      touch(); drawStrip(); if (cur().auto) drawText(); };
    el.addEventListener('pointermove', move); el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
  }
  function tool(name) {
    const it = cur().items[sel]; if (!it) return;
    if (name === 'bigger') it.s = Math.min(2.2, +(it.s * 1.15).toFixed(2));
    if (name === 'smaller') it.s = Math.max(.4, +(it.s / 1.15).toFixed(2));
    if (name === 'flip') it.f = -it.f;
    if (name === 'remove') { cur().items.splice(sel, 1); sel = -1; }
    touch(); drawAll();
  }
  document.addEventListener('keydown', e => { if (editing && sel >= 0 && /^(Delete|Backspace)$/.test(e.key) && !e.target.closest('input, textarea')) tool('remove'); });

  /* ---------- read with the child ---------- */
  const reader = document.createElement('dialog'); reader.className = 'st-reader'; document.body.append(reader);
  const voice = {en: 'en-US', fr: 'fr-FR', pt: 'pt-BR'}[I.lang] || 'en-US';
  function speak(text) { if (!window.speechSynthesis) return; speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(text); u.lang = voice; u.rate = .85; speechSynthesis.speak(u); }
  function read(story, i = -1) {
    const last = story.pages.length, end = i >= last;
    const body = i < 0 ? cover(story) : end ? `<div class="st-end">⭐<b>${T('st.theend')}</b>⭐</div>` : `${canvas(story.pages[i])}<p class="st-words">${esc(words(story.pages[i], story))}</p>`;
    reader.innerHTML = `<button type="button" class="st-x" aria-label="${T('st.close')}">×</button><div class="st-rbody">${body}</div>
      <div class="st-rnav"><button type="button" data-go="-1" aria-label="${T('st.prev')}" ${i < 0 ? 'disabled' : ''}>◀</button>
      ${i >= 0 && !end ? `<button type="button" class="st-say" aria-label="${T('st.listen')}">🔊</button>` : ''}<span>${i < 0 ? '' : end ? '' : `${i + 1} / ${last}`}</span>
      <button type="button" data-go="1" aria-label="${T('st.next')}" ${end ? 'disabled' : ''}>▶</button></div>`;
    reader.querySelector('.st-x').onclick = () => { speechSynthesis?.cancel(); reader.close(); };
    reader.querySelectorAll('[data-go]').forEach(b => b.onclick = () => read(story, i + +b.dataset.go));
    reader.querySelector('.st-say')?.addEventListener('click', () => speak(words(story.pages[i], story)));
    if (!reader.open) reader.showModal();
  }
  reader.addEventListener('keydown', e => { const b = reader.querySelector(e.key === 'ArrowRight' ? '[data-go="1"]' : e.key === 'ArrowLeft' ? '[data-go="-1"]' : null); if (b && !b.disabled) b.click(); });
  const cover = story => `<div class="st-cover"><h2>${esc(story.title)}</h2><div class="st-coverart">${art(story.friend)}</div><p>${T('st.starring', {name: nameOf(story.friend)})}</p></div>`;

  /* ---------- print: the story as a flow of numbered steps with arrows, 4 (2x2) or 6 (3x2) on each landscape sheet ---------- */
  const sheet = document.createElement('div'); sheet.id = 'stSheet'; document.body.append(sheet);
  function print(story) {
    const ps = story.pages, per = ps.length <= 4 ? 4 : 6, c = per / 2, sheets = Math.ceil(ps.length / per);
    const step = (pg, i) => { const j = i % per, more = i < ps.length - 1; // ➜ to the next step in the row; a new row starts with a ➜ on its left
      const w = words(pg, story), size = w.length > 170 ? ' xlong' : w.length > 95 ? ' long' : ''; // long captions get smaller type so the sheet still fits one page
      return `<div class="fs${size}${more && (j + 1) % c ? ' to-r' : ''}${j && j % c === 0 ? ' from' : ''}"><b class="fn">${i + 1}</b>${canvas(pg)}<p>${esc(w)}</p></div>`; };
    sheet.innerHTML = Array.from({length: sheets}, (_, k) => `<section class="pp flow" style="--c:${c}"><h2>${esc(story.title)}${sheets > 1 ? ` <small>${k + 1} / ${sheets}</small>` : ''}</h2>
      <div class="fg">${ps.slice(k * per, k * per + per).map((pg, j) => step(pg, k * per + j)).join('')}</div></section>`).join('');
    document.title = story.title;
    setTimeout(() => window.print(), 50);
  }
  window.addEventListener('afterprint', () => { sheet.innerHTML = ''; document.title = T('st.title'); });

  document.title = T('st.title');
  library();
})();
