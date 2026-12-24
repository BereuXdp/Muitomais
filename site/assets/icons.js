/* Ícones animados do Trokado (painel da loja, app do cliente e admin).
   Troca <svg class="ic"><use href="#i-nome"/></svg> pelo desenho daqui, separado em partes que se mexem.
   Cada parte é [tag, atributos, movimento, atraso em ms]. Os <symbol> das páginas ficam como reserva se este arquivo não carregar.
   Tocam ao passar o mouse ou tocar no botão/link/card, e na entrada das telas. Respeitam "reduzir movimento". */
(() => {
  const p = (d, a = '', t = 0) => ['path', { d }, a, t];
  const c = (cx, cy, r, a = '', t = 0) => ['circle', { cx, cy, r }, a, t];
  const r = (x, y, width, height, rx, a = '', t = 0) => ['rect', { x, y, width, height, rx }, a, t];
  const dot = (x, y, a = 'pop', t = 200) => p(`M${x} ${y}h.01`, a, t);
  const I = {
    grid: [r(3.5, 3.5, 7, 7, 2.6, 'pop'), r(13.5, 3.5, 7, 7, 2.6, 'pop', 70), r(13.5, 13.5, 7, 7, 2.6, 'pop', 140), r(3.5, 13.5, 7, 7, 2.6, 'pop', 210)],
    home: [p('M9.7 3.9a4 4 0 0 1 4.6 0l4 2.8A4 4 0 0 1 20 10v6a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5v-6a4 4 0 0 1 1.7-3.3z', 'hop'), p('M12 14v3', 'draw', 180)],
    users: [c(9, 8, 3.5, 'hop'), p('M2.8 19.5c.6-3.2 3.1-5 6.2-5s5.6 1.8 6.2 5', 'draw', 60), p('M16 4.8a3.4 3.4 0 0 1 0 6.4', 'right', 120), p('M18.2 14.9c1.7.8 2.7 2.4 3 4.6', 'right', 160)],
    user: [c(12, 8, 4, 'hop'), p('M4.5 20.2c.9-3.6 3.8-5.7 7.5-5.7s6.6 2.1 7.5 5.7', 'draw', 80)],
    list: [p('M8.5 6.5H20', 'draw'), p('M8.5 12H20', 'draw', 80), p('M8.5 17.5H20', 'draw', 160), dot(4, 6.5, 'pop', 0), dot(4, 12, 'pop', 80), dot(4, 17.5, 'pop', 160)],
    ticket: [p('M3 9.2V9a3.5 3.5 0 0 1 3.5-3.5h11A3.5 3.5 0 0 1 21 9v.2a2.9 2.9 0 0 0 0 5.6v.2a3.5 3.5 0 0 1-3.5 3.5h-11A3.5 3.5 0 0 1 3 15v-.2a2.9 2.9 0 0 0 0-5.6z', 'tilt'), p('M14 9v1M14 13.5v1', 'down', 120)],
    receipt: [p('M5 8a5 5 0 0 1 5-5h4a5 5 0 0 1 5 5v11.6c0 .9-1 1.4-1.7.8l-.9-.8a1.4 1.4 0 0 0-1.9 0l-1.5 1.4a1.5 1.5 0 0 1-2 0l-1.5-1.4a1.4 1.4 0 0 0-1.9 0l-.9.8c-.7.6-1.7.1-1.7-.8z', 'hop'), p('M9 9h6', 'draw', 120), p('M9 13h4', 'draw', 220)],
    shield: [p('M10.6 3.5a4 4 0 0 1 2.8 0l3.9 1.4A4 4 0 0 1 20 8.7V12c0 4.3-3 7.3-6.7 8.7a3.6 3.6 0 0 1-2.6 0C7 19.3 4 16.3 4 12V8.7a4 4 0 0 1 2.7-3.8z', 'beat'), p('M12 8.5v4', 'draw', 120), dot(12, 15.8)],
    percent: [p('M18 6L6 18', 'draw'), c(7.2, 7.2, 2.7, 'pop', 120), c(16.8, 16.8, 2.7, 'pop', 220)],
    target: [c(12, 12, 9, 'pop'), c(12, 12, 5, 'pop', 90), c(12, 12, 1, 'pop', 180)],
    badge: [r(4, 3, 16, 18, 5, 'tilt'), c(12, 10, 2.7, 'pop', 90), p('M8 17.3c.7-1.7 2.2-2.6 4-2.6s3.3.9 4 2.6', 'draw', 160)],
    store: [p('M4.5 11.5V16a5 5 0 0 0 5 5h5a5 5 0 0 0 5-5v-4.5'), p('M5.2 4.9A3 3 0 0 1 7.9 3h8.2a3 3 0 0 1 2.7 1.9l1.5 3.7a2.9 2.9 0 0 1-5.5 1.7 2.9 2.9 0 0 1-5.6 0 2.9 2.9 0 0 1-5.5-1.7z', 'swingtop'), p('M10 21v-3a2 2 0 0 1 4 0v3', 'up', 140)],
    key: [c(7.5, 12, 4, 'turnkey'), p('M11.5 12H21v3M17 12v2.5', 'turnkey')],
    gear: [p('M10.25 3.5a3.5 3.5 0 0 1 3.5 0l4.5 2.6A3.5 3.5 0 0 1 20 9.13v5.74a3.5 3.5 0 0 1-1.75 3.03l-4.5 2.6a3.5 3.5 0 0 1-3.5 0l-4.5-2.6A3.5 3.5 0 0 1 4 14.87V9.13A3.5 3.5 0 0 1 5.75 6.1z', 'spin60'), c(12, 12, 3, 'pop', 120)],
    crown: [p('M4.3 9.2c-.2-1 .9-1.7 1.7-1.1l2.4 1.8a1 1 0 0 0 1.5-.3l1.2-2.7a1 1 0 0 1 1.8 0l1.2 2.7a1 1 0 0 0 1.5.3L18 8.1c.8-.6 1.9.1 1.7 1.1l-1.1 5.6a3 3 0 0 1-3 2.4H8.4a3 3 0 0 1-3-2.4z', 'hop'), p('M8 20.5h8', 'draw', 160)],
    scan: [p('M3.5 8.5V8A4.5 4.5 0 0 1 8 3.5h.5', 'cTL'), p('M15.5 3.5h.5A4.5 4.5 0 0 1 20.5 8v.5', 'cTR'), p('M20.5 15.5v.5a4.5 4.5 0 0 1-4.5 4.5h-.5', 'cBR'), p('M8.5 20.5H8A4.5 4.5 0 0 1 3.5 16v-.5', 'cBL'), p('M7.5 12h9', 'sweep')],
    logout: [p('M14 3.5h1a5 5 0 0 1 5 5v7a5 5 0 0 1-5 5h-1'), p('M4 12h11M8 8l-4 4 4 4', 'left')],
    chev: [p('M9.5 6.5l4.4 4.4a1.5 1.5 0 0 1 0 2.2l-4.4 4.4', 'right')],
    back: [p('M20 12H4.5M10.5 6l-5.3 5.3a1 1 0 0 0 0 1.4l5.3 5.3', 'left')],
    check: [p('M5 12.5l4.3 4.3L19 7.2', 'draw')],
    x: [p('M7 7l10 10', 'draw'), p('M17 7L7 17', 'draw', 120)],
    plus: [p('M12 5.5v13M5.5 12h13', 'spin90')],
    alert: [p('M9.3 4.6a3.1 3.1 0 0 1 5.4 0l6 10.8A3.1 3.1 0 0 1 18 20H6a3.1 3.1 0 0 1-2.7-4.6z', 'shake'), p('M12 9v4', 'shake'), dot(12, 16.3, 'shake', 0)],
    info: [c(12, 12, 9, 'pop'), p('M12 11.5v4.5', 'draw', 140), dot(12, 8)],
    help: [c(12, 12, 9, 'pop'), p('M9.5 9.2a2.5 2.5 0 0 1 4.9.7c0 1.7-2.4 2.2-2.4 3.7', 'draw', 120), dot(12, 16.7, 'pop', 300)],
    menu: [p('M4.5 7h15', 'draw'), p('M4.5 12h10', 'draw', 80), p('M4.5 17h15', 'draw', 160)],
    bulb: [p('M9 17.5v-.6c0-1-.5-1.8-1.3-2.5a6.3 6.3 0 1 1 8.6 0c-.8.7-1.3 1.5-1.3 2.5v.6z', 'beat'), p('M10 21h4', 'draw', 160)],
    card: [r(2.5, 4.5, 19, 15, 5, 'tilt'), p('M2.5 9.7h19', 'draw', 100), p('M6.5 15h3', 'draw', 200)],
    wallet: [p('M17.5 7.5V7A3.5 3.5 0 0 0 14 3.5H7A3.5 3.5 0 0 0 3.5 7', 'down'), p('M3.5 7v9a4.5 4.5 0 0 0 4.5 4.5h8a4.5 4.5 0 0 0 4.5-4.5v-4A4.5 4.5 0 0 0 16 7.5H4'), p('M20.5 12H17a2 2 0 0 0 0 4h3.5', 'right', 120)],
    pix: [p('M12 3l3 3-3 3-3-3z', 'down'), p('M12 15l3 3-3 3-3-3z', 'up', 60), p('M6 9l3 3-3 3-3-3z', 'right', 120), p('M18 9l3 3-3 3-3-3z', 'left', 180)],
    barcode: [p('M4 6v12', 'draw'), p('M8 6v12', 'draw', 50), p('M12 6v12', 'draw', 100), p('M16 6v12', 'draw', 150), p('M20 6v12', 'draw', 200)],
    lock: [p('M8 10.5V7.5a4 4 0 0 1 8 0v3', 'unlock'), r(4, 10.5, 16, 10.5, 4.5), p('M12 14.7v2', 'draw', 180)],
    file: [p('M13.5 3H9a5 5 0 0 0-5 5v8a5 5 0 0 0 5 5h6a5 5 0 0 0 5-5V9.5', 'hop'), p('M13.5 3v3a3.5 3.5 0 0 0 3.5 3.5h3z', 'pop', 100), p('M8.5 14.5h6', 'draw', 200)],
    copy: [p('M5.5 15A3 3 0 0 1 3 12V7a4 4 0 0 1 4-4h5a3 3 0 0 1 3 2.5', 'cTL'), r(8.5, 8.5, 12.5, 12.5, 4.5, 'cBR')],
    mail: [r(3, 4.5, 18, 15, 5, 'hop'), p('M7 9.5l3.6 2.5a2.5 2.5 0 0 0 2.8 0L17 9.5', 'draw', 120)],
    play: [p('M7.5 6.7c0-1.5 1.6-2.4 2.9-1.6l8 5.2a2 2 0 0 1 0 3.4l-8 5.2c-1.3.8-2.9-.1-2.9-1.6z', 'right')],
    search: [c(11, 11, 7, 'look'), p('M20.5 20.5l-4.4-4.4', 'look')],
    headset: [p('M4 14.5V12a8 8 0 0 1 16 0v2.5', 'draw'), r(3, 13.5, 4.5, 6.5, 2.2, 'left', 80), r(16.5, 13.5, 4.5, 6.5, 2.2, 'right', 80)],
    ext: [p('M11 4H9a5 5 0 0 0-5 5v6a5 5 0 0 0 5 5h6a5 5 0 0 0 5-5v-2'), p('M12 12l8-8M14.8 4H20v5.2', 'cTR')],
    refresh: [p('M19.5 10a8 8 0 0 0-14.3-2.8M5 3.8v3.7h3.7M4.5 14a8 8 0 0 0 14.3 2.8M19 20.2v-3.7h-3.7', 'spin180')],
    bell: [p('M6 9.5a6 6 0 0 1 12 0c0 2.5.6 3.9 1.3 5 .6 1-.1 2.5-1.4 2.5H6.1c-1.3 0-2-1.5-1.4-2.5.7-1.1 1.3-2.5 1.3-5z', 'swingtop'), p('M10 20.3a2.5 2.5 0 0 0 4 0', 'swingtop', 80)],
    eye: [p('M2.8 13.2a2.2 2.2 0 0 1 0-2.4C4.6 8 7.7 5.5 12 5.5s7.4 2.5 9.2 5.3a2.2 2.2 0 0 1 0 2.4C19.4 16 16.3 18.5 12 18.5S4.6 16 2.8 13.2z', 'blink'), c(12, 12, 3, 'blink')],
    gift: [p('M12 7.5S10.8 3 8.3 3a2.25 2.25 0 0 0 0 4.5zM12 7.5S13.2 3 15.7 3a2.25 2.25 0 0 1 0 4.5z', 'hop'), r(3, 7.5, 18, 4.5, 2, 'hop'), p('M5 12v4a5 5 0 0 0 5 5h4a5 5 0 0 0 5-5v-4M12 7.5V21')],
    clock: [c(12, 12, 9), p('M12 7v5', 'hand'), p('M12 12l3 2', 'draw', 160)],
    history: [p('M4 8.5A9 9 0 1 1 3 12', 'draw'), p('M3.5 4v4.5H8', 'pop', 200), p('M12 7.5V12l3 2', 'draw', 260)],
    pin: [p('M12 21c-1.2 0-7-5.3-7-11a7 7 0 0 1 14 0c0 5.7-5.8 11-7 11z', 'drop'), c(12, 10, 2.5, 'drop')],
    hash: [p('M5 9h14.5', 'draw'), p('M4.5 15H19', 'draw', 80), p('M10 4L8 20', 'draw', 140), p('M16 4l-2 16', 'draw', 200)],
    qr: [r(3.5, 3.5, 6.5, 6.5, 2.2, 'pop'), r(14, 3.5, 6.5, 6.5, 2.2, 'pop', 70), r(3.5, 14, 6.5, 6.5, 2.2, 'pop', 140), p('M14 14h2.5v2.5M20.5 14v.01M14 20.5h2.5M20.5 17.5v3h-.5', 'pop', 210)],
    mesa: [p('M4.5 3v4.5a3 3 0 0 0 6 0V3M7.5 3v18', 'cTL'), p('M18.5 21V3.5c-2.3.4-4 3-4 6.5v2a2 2 0 0 0 2 2h2', 'cTR')],
    image: [r(3, 3.5, 18, 17, 5, 'tilt'), c(8.7, 9, 1.7, 'pop', 120), p('M4 18l4.3-4a2 2 0 0 1 2.7 0l1.5 1.4 2.8-2.7a2 2 0 0 1 2.8 0l2.7 2.7', 'draw', 160)],
    mic: [r(8.7, 3, 6.6, 11, 3.3, 'hop'), p('M5 11.5a7 7 0 0 0 14 0', 'draw', 100), p('M12 18.5V21', 'draw', 240)],
    share: [p('M8.7 13.4l6.6 3.7M15.3 6.9l-6.6 3.7', 'draw'), c(6, 12, 2.9, 'pop'), c(18, 5.5, 2.9, 'pop', 120), c(18, 18.5, 2.9, 'pop', 180)],
    star: [p('M10.7 4.1a1.45 1.45 0 0 1 2.6 0l1.7 3.5c.2.4.6.7 1.1.8l3.8.5c1.2.2 1.7 1.7.8 2.5l-2.8 2.7c-.3.3-.5.8-.4 1.3l.7 3.8c.2 1.2-1.1 2.1-2.1 1.6l-3.4-1.8a1.45 1.45 0 0 0-1.4 0l-3.4 1.8c-1 .5-2.3-.4-2.1-1.6l.7-3.8c.1-.5-.1-1-.4-1.3L3.3 11.4c-.9-.8-.4-2.3.8-2.5l3.8-.5c.5-.1.9-.4 1.1-.8z', 'spin72')],
    pulse: [p('M3 12h3.2a1 1 0 0 0 1-.7L10 4.5l4 15 2.7-6.8a1 1 0 0 1 1-.7H21', 'draw')],
    layout: [r(3, 3.5, 18, 17, 5), p('M3 9h18', 'draw', 60), p('M9.5 9v11.5', 'draw', 180)],
    scale: [p('M12 4v16.5M8 20.5h8'), p('M5 7h14M5 7l-2.7 5.5a2.9 2.9 0 0 0 5.4 0zM19 7l-2.7 5.5a2.9 2.9 0 0 0 5.4 0z', 'tilt')]
  };

  const css = `
  .ic { overflow: visible; }
  .ic > * { transform-box: fill-box; transform-origin: center; }
  .ic > .vb { transform-box: view-box; transform-origin: 12px 12px; }
  .ic.go > * { animation-duration: .62s; animation-timing-function: cubic-bezier(.3,1.35,.5,1); animation-fill-mode: backwards; animation-delay: calc(var(--t, 0ms) + var(--in, 0ms)); }
  .ic.go > .draw { animation-name: ic-draw; animation-timing-function: cubic-bezier(.5,0,.2,1); }
  .ic.go > .pop { animation-name: ic-pop; } .ic.go > .hop { animation-name: ic-hop; } .ic.go > .drop { animation-name: ic-drop; }
  .ic.go > .beat { animation-name: ic-beat; } .ic.go > .tilt { animation-name: ic-tilt; } .ic.go > .shake { animation-name: ic-shake; animation-duration: .7s; animation-timing-function: ease-in-out; }
  .ic.go > .right { animation-name: ic-move; --x: 4px; --y: 0px; } .ic.go > .left { animation-name: ic-move; --x: -4px; --y: 0px; }
  .ic.go > .up { animation-name: ic-move; --x: 0px; --y: -3px; } .ic.go > .down { animation-name: ic-move; --x: 0px; --y: 3px; }
  .ic.go > .cTL { animation-name: ic-move; --x: -2px; --y: -2px; } .ic.go > .cTR { animation-name: ic-move; --x: 2px; --y: -2px; }
  .ic.go > .cBL { animation-name: ic-move; --x: -2px; --y: 2px; } .ic.go > .cBR { animation-name: ic-move; --x: 2px; --y: 2px; }
  .ic.go > .sweep { animation-name: ic-sweep; animation-duration: .9s; animation-timing-function: ease-in-out; }
  .ic.go > .spin60 { animation-name: ic-spin; --a: 60deg; } .ic.go > .spin72 { animation-name: ic-spin; --a: 72deg; } .ic.go > .spin90 { animation-name: ic-spin; --a: 90deg; } .ic.go > .spin180 { animation-name: ic-spin; --a: 180deg; }
  .ic.go > .hand { animation-name: ic-spin; --a: 360deg; animation-timing-function: cubic-bezier(.5,0,.2,1); }
  .ic > .swingtop { transform-origin: 50% 0; } .ic.go > .swingtop { animation-name: ic-swing; animation-duration: .8s; animation-timing-function: ease-in-out; }
  .ic.go > .turnkey { animation-name: ic-key; animation-timing-function: ease-in-out; } .ic.go > .look { animation-name: ic-look; animation-duration: .8s; animation-timing-function: ease-in-out; }
  .ic > .unlock { transform-origin: 100% 100%; } .ic.go > .unlock { animation-name: ic-unlock; animation-duration: .75s; animation-timing-function: ease-in-out; }
  .ic.go > .blink { animation-name: ic-blink; animation-duration: .45s; animation-timing-function: ease-in-out; }
  @keyframes ic-draw { from { stroke-dasharray: 1 1; stroke-dashoffset: 1; opacity: 0; } 12% { opacity: 1; } to { stroke-dasharray: 1 1; stroke-dashoffset: 0; } }
  @keyframes ic-pop { from { transform: scale(.3); opacity: 0; } }
  @keyframes ic-hop { 40% { transform: translateY(-2.5px); } }
  @keyframes ic-drop { from { transform: translateY(-7px); opacity: 0; } }
  @keyframes ic-beat { 40% { transform: scale(1.14); } }
  @keyframes ic-tilt { 35% { transform: rotate(-11deg); } 70% { transform: rotate(5deg); } }
  @keyframes ic-shake { 15%, 55% { transform: rotate(-9deg); } 35%, 75% { transform: rotate(9deg); } }
  @keyframes ic-move { 45% { transform: translate(var(--x), var(--y)); } }
  @keyframes ic-sweep { 25% { transform: translateY(-5px); } 75% { transform: translateY(5px); } }
  @keyframes ic-spin { to { transform: rotate(var(--a)); } }
  @keyframes ic-swing { 20% { transform: rotate(14deg); } 45% { transform: rotate(-11deg); } 70% { transform: rotate(6deg); } }
  @keyframes ic-key { 45% { transform: rotate(-28deg); } }
  @keyframes ic-look { 25% { transform: translate(-2px, 1px) rotate(-10deg); } 60% { transform: translate(2px, -1.5px) rotate(9deg); } }
  @keyframes ic-unlock { 35%, 65% { transform: translateY(-2px) rotate(16deg); } }
  @keyframes ic-blink { 50% { transform: scaleY(.12); } }
  @media (prefers-reduced-motion: reduce) { .ic.go > * { animation: none !important; } }`;
  // estes giram em torno do centro do ícone inteiro, e não de cada parte
  const VB = new Set(['turnkey', 'look', 'shake', 'hand', 'spin60', 'spin90', 'spin180', 'tilt']);
  const NS = 'http://www.w3.org/2000/svg';
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  const timers = new WeakMap();
  const play = (svg, wait = 0) => {
    if (!svg.dataset.i) return;
    clearTimeout(timers.get(svg)); svg.classList.remove('go'); svg.getBoundingClientRect();
    svg.style.setProperty('--in', wait + 'ms'); svg.classList.add('go');
    timers.set(svg, setTimeout(() => svg.classList.remove('go'), wait + 1250));
  };
  const swap = use => {
    const svg = use.parentNode, name = (use.getAttribute('href') || '').slice(3), parts = I[name];
    if (!parts) return null;
    svg.textContent = ''; svg.setAttribute('viewBox', '0 0 24 24'); svg.dataset.i = name;
    parts.forEach(([tag, at, mov, t]) => {
      const el = document.createElementNS(NS, tag);
      for (const k in at) el.setAttribute(k, at[k]);
      if (mov) el.setAttribute('class', mov + (VB.has(mov) ? ' vb' : ''));
      if (mov === 'draw') el.setAttribute('pathLength', 1);
      if (t) el.style.setProperty('--t', t + 'ms');
      svg.appendChild(el);
    });
    return svg;
  };
  // entrada: ícones em destaque tocam quando a tela abre; os de aviso, sempre que o aviso aparece
  let fresh = 0; const open = () => { fresh = performance.now(); };
  addEventListener('hashchange', open, true);
  const scan = () => {
    let n = 0;
    document.querySelectorAll('svg.ic > use[href^="#i-"]').forEach(u => {
      const s = swap(u); if (!s) return;
      if (s.closest('.sh-ic, .ok-burst')) play(s, 160);
      else if (performance.now() - fresh < 1200 && s.closest('.kc-ic, .kg-ic, .m-ic, .act-ic, .item-ic, .tile')) play(s, Math.min(140 + n++ * 80, 900));
    });
  };
  open(); scan();
  new MutationObserver(scan).observe(document.body, { childList: true, subtree: true });

  // passar o mouse ou tocar: anima os ícones que pertencem àquele botão, link ou card
  const HOST = 'a, button, label, summary, .kc, .kg, .item, .act, .card-head, .m-banner';
  const hit = e => {
    const h = e.target.closest && e.target.closest(HOST);
    if (!h || (e.type === 'pointerover' && (e.pointerType === 'touch' || h.contains(e.relatedTarget)))) return;
    h.querySelectorAll('svg.ic[data-i]').forEach(s => { if (s.closest(HOST) === h) play(s); });
  };
  document.addEventListener('pointerover', hit);
  document.addEventListener('pointerdown', e => { if (e.pointerType === 'touch') hit(e); });
  document.addEventListener('focusin', e => { if (e.target.matches && e.target.matches('a:focus-visible, button:focus-visible')) hit(e); });
  window.TrokadoIcones = { nomes: Object.keys(I), tocar: play };
})();
