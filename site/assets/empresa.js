// Trokado — painel da empresa (mesmas áreas do painel original, com dados de exemplo)
(() => {
  const $ = id => document.getElementById(id);
  const icon = (n, s = '') => `<svg class="ic"${s ? ` style="${s}"` : ''}><use href="#i-${n}"/></svg>`;
  // mascote: decorativo, por isso o alt vazio
  const bird = (n, c = '') => `<img class="bird ${c}" src="assets/mascote/${n}.webp" alt="" decoding="async">`;
  const brl = v => (v < 0 ? '− ' : '') + 'R$ ' + Math.abs(v).toFixed(2).replace('.', ',').replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  const num = (v, d = 0) => v.toLocaleString('pt-BR', { minimumFractionDigits: d, maximumFractionDigits: d });
  const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const initials = n => n.split(' ').filter(w => /^[A-ZÀ-Ú]/.test(w)).map(w => w[0]).join('').slice(0, 2) || n[0].toUpperCase();
  const today = new Date();
  const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
  const fmtD = d => d.toLocaleDateString('pt-BR');
  const fmtLong = d => d.toLocaleDateString('pt-BR', { day: 'numeric', month: 'long' });
  let seed = 11;
  const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;

  // ================= dados de exemplo (trocar pela API) =================
  const UNITS = [
    { id: 'u1', n: 'BELLA CENTRO', rs: 'BELLA MESA RESTAURANTES LTDA', cnpj: '12.345.678/0001-90', city: 'Fortaleza/CE', on: true, a1: '21/08/2027' },
    { id: 'u2', n: 'BELLA JARDINS', rs: 'BELLA JARDINS ALIMENTOS LTDA', cnpj: '23.456.789/0001-01', city: 'Fortaleza/CE', on: true, a1: '05/02/2027' },
    { id: 'u3', n: 'BELLA SHOPPING', rs: 'BELLA SHOPPING GASTRONOMIA LTDA', cnpj: '34.567.890/0001-12', city: 'Fortaleza/CE', on: true, a1: null }
  ];
  const ST = { NEW: ['Novo', 'info'], RECURRING: ['Recorrente', 'ok'], ACTIVE: ['Ativo', 'ok'], AT_RISK: ['Em risco', 'warn'], INACTIVE: ['Inativo', ''] };
  const CLIENTS = [
    { id: 'c1', n: 'Mariana Costa', d: '1699', last: '09/09/2026', since: 47, first: '30/08/2026', buys: 7, ticket: 206.06, cb: 37.40, used: 0, freq: 5.0, st: 'AT_RISK', u: 'u1', day: 'segunda-feira', prod: 'Risoto de cogumelos' },
    { id: 'c2', n: 'Rafael Souza', d: '2231', last: '14/10/2026', since: 80, first: '28/07/2026', buys: 12, ticket: 98.50, cb: 54.20, used: 22.00, freq: 3.2, st: 'RECURRING', u: 'u2', day: 'sexta-feira', prod: 'Chopp 300ml' },
    { id: 'c3', n: 'Juliana Alves', d: '8810', last: '15/10/2026', since: 1, first: '15/10/2026', buys: 1, ticket: 324.15, cb: 32.41, used: 0, freq: null, st: 'NEW', u: 'u1', day: 'quinta-feira', prod: 'Massa da casa' },
    { id: 'c4', n: 'Pedro Henrique', d: '5521', last: '12/10/2026', since: 26, first: '20/09/2026', buys: 4, ticket: 142.30, cb: 22.80, used: 10.00, freq: 6.5, st: 'ACTIVE', u: 'u3', day: 'sábado', prod: 'Pizza margherita' },
    { id: 'c5', n: 'Camila Rocha', d: '0094', last: '02/08/2026', since: 120, first: '18/06/2026', buys: 3, ticket: 88.00, cb: 12.10, used: 0, freq: 9.0, st: 'INACTIVE', u: 'u2', day: 'domingo', prod: 'Água sem gás' },
    { id: 'c6', n: 'Bruno Martins', d: '7713', last: '16/10/2026', since: 64, first: '13/08/2026', buys: 9, ticket: 175.40, cb: 61.30, used: 35.00, freq: 4.1, st: 'RECURRING', u: 'u1', day: 'terça-feira', prod: 'Chopp 300ml' },
    { id: 'c7', n: 'Larissa Melo', d: '3348', last: '11/10/2026', since: 15, first: '01/10/2026', buys: 2, ticket: 260.00, cb: 26.00, used: 0, freq: 7.0, st: 'ACTIVE', u: 'u3', day: 'sexta-feira', prod: 'Petit gâteau' },
    { id: 'c8', n: 'Thiago Nunes', d: '6620', last: '20/09/2026', since: 55, first: '22/08/2026', buys: 5, ticket: 120.00, cb: 18.50, used: 0, freq: 8.0, st: 'AT_RISK', u: 'u2', day: 'quarta-feira', prod: 'Pastel de queijo' },
    { id: 'c9', n: 'Fernanda Lima', d: '4410', last: '13/10/2026', since: 33, first: '13/09/2026', buys: 6, ticket: 133.70, cb: 30.10, used: 12.50, freq: 5.5, st: 'RECURRING', u: 'u1', day: 'sexta-feira', prod: 'Risoto de cogumelos' }
  ];
  CLIENTS.forEach(c => { c.total = +(c.buys * c.ticket).toFixed(2); });
  const unitName = id => (UNITS.find(u => u.id === id) || {}).n || '—';

  const TX = [
    { dt: '16/10/2026, 20:14', c: 'Bruno Martins', u: 'u1', desc: 'Cashback', mesa: '12', nf: '25891', v: 17.54, st: 'Confirmado' },
    { dt: '15/10/2026, 13:02', c: 'Juliana Alves', u: 'u1', desc: 'Cashback', mesa: '4', nf: '25877', v: 32.41, st: 'Pendente' },
    { dt: '14/10/2026, 21:40', c: 'Rafael Souza', u: 'u2', desc: 'Resgate de cashback', mesa: '5', nf: '10988', v: -22.00, st: 'Confirmado' },
    { dt: '14/10/2026, 21:38', c: 'Rafael Souza', u: 'u2', desc: 'Cashback', nf: '10988', v: 9.85, st: 'Confirmado' },
    { dt: '13/10/2026, 19:22', c: 'Fernanda Lima', u: 'u1', desc: 'Recompensa de missão', nf: null, v: 5.00, st: 'Confirmado' },
    { dt: '12/10/2026, 12:51', c: 'Pedro Henrique', u: 'u3', desc: 'Cashback', mesa: '8', nf: '31204', v: 14.23, st: 'Confirmado' },
    { dt: '11/10/2026, 20:05', c: 'Larissa Melo', u: 'u3', desc: 'Cashback dividido na mesa', mesa: '9', nf: '31188', v: 13.00, st: 'Confirmado' },
    { dt: '09/09/2026, 19:42', c: 'Mariana Costa', u: 'u2', desc: 'Cashback', mesa: '2', nf: '10949', v: 16.07, st: 'Confirmado' },
    { dt: '09/09/2026, 16:16', c: 'Mariana Costa', u: 'u1', desc: 'Cashback', mesa: '6', nf: '25576', v: 10.19, st: 'Confirmado' }
  ];
  const VOUCHERS = [
    { code: 'VCH-7F3K', c: 'Rafael Souza', v: 22.00, u: 'u2', st: 'Usado', dt: '14/10/2026, 21:40' },
    { code: 'VCH-2M9Q', c: 'Bruno Martins', v: 35.00, u: 'u1', st: 'Usado', dt: '10/10/2026, 20:11' },
    { code: 'VCH-8P1Z', c: 'Fernanda Lima', v: 12.50, u: 'u1', st: 'Reservado', dt: '16/10/2026, 12:30' },
    { code: 'VCH-5T6W', c: 'Pedro Henrique', v: 10.00, u: 'u3', st: 'Expirado', dt: '01/09/2026, 19:05' }
  ];
  const CUPONS = [
    { u: 'u1', sit: 'VALIDADO', v: 22.10, key: '4830', tags: [['Confirmado', 'ok'], ['Confirmado sem cashback', ''], ['Valor abaixo do mínimo do programa', 'warn']], sefaz: 'Consulta à SEFAZ concluída. Cupom confirmado.', at: '06/10/2026, 19:23' },
    { u: 'u1', sit: 'VALIDADO', v: 324.15, key: '5011', tags: [['Confirmado', 'ok'], ['Cashback gerado', 'ok']], sefaz: 'Consulta à SEFAZ concluída. Cupom confirmado.', at: '06/10/2026, 19:22' },
    { u: 'u2', sit: 'PENDENTE', v: 139.00, key: '4967', tags: [['Aguardando SEFAZ', 'warn']], sefaz: 'Nota ainda não disponível na SEFAZ. Nova tentativa automática.', at: '06/10/2026, 19:22' },
    { u: 'u3', sit: 'VALIDADO', v: 87.36, key: '5043', tags: [['Confirmado', 'ok'], ['Cashback gerado', 'ok']], sefaz: 'Consulta à SEFAZ concluída. Cupom confirmado.', at: '05/10/2026, 13:10' },
    { u: 'u2', sit: 'REJEITADO', v: 297.92, key: '5038', tags: [['Rejeitado', 'err'], ['CNPJ não pertence à empresa', 'err']], sefaz: 'O emitente da nota não é uma unidade cadastrada.', at: '04/10/2026, 21:02' },
    { u: 'u1', sit: 'VALIDADO', v: 1479.97, key: '6310', tags: [['Confirmado', 'ok'], ['Cashback no teto', 'info']], sefaz: 'Consulta à SEFAZ concluída. Cupom confirmado.', at: '02/10/2026, 11:02' }
  ];
  const RISKS = [
    { id: 'r1', n: 'Thiago Nunes', uid: '0c75d95a', score: 45, lvl: 'MEDIUM', rule: 'NFCE_BURST', ruleTxt: 'Muitas NFC-e em curto período', doc: '4830', at: '06/10/2026, 19:23', st: 'open', note: '' },
    { id: 'r2', n: 'Thiago Nunes', uid: '0c75d95a', score: 45, lvl: 'MEDIUM', rule: 'NFCE_BURST', ruleTxt: 'Muitas NFC-e em curto período', doc: '5011', at: '06/10/2026, 19:22', st: 'open', note: '' },
    { id: 'r3', n: 'Larissa Melo', uid: '9b21e4c0', score: 72, lvl: 'HIGH', rule: 'TICKET_SPIKE', ruleTxt: 'Valor muito acima do ticket habitual', doc: '6310', at: '02/10/2026, 11:02', st: 'open', note: '' },
    { id: 'r4', n: 'Bruno Martins', uid: '41aa0f73', score: 28, lvl: 'LOW', rule: 'SHARED_DEVICE', ruleTxt: 'Mesmo aparelho usado em outra conta', doc: '5043', at: '28/09/2026, 20:40', st: 'approved', note: 'Casal usa o mesmo celular.' }
  ];
  const PROGRAM = { name: 'Programa padrão', on: true, v: 3, pct: 10, min: 50, cap: 10000, days: 45, hours: 48, minRedeem: 1, maxRedeem: 25, maxUse: 30, split: true, people: 10, units: ['u1', 'u2', 'u3'] };
  // demonstração: o limite de gasto fica salvo neste navegador para o app do cliente (cliente.html) ler.
  // TODO: na versão real, o app do cliente busca o limite na API do restaurante.
  const DEMO_LIMIT_KEY = 'mm-demo-limite-gasto';
  try { const s = parseFloat(localStorage.getItem(DEMO_LIMIT_KEY)); if (s > 0) PROGRAM.maxRedeem = s; } catch (e) {}
  const saveDemoLimit = () => { try { localStorage.setItem(DEMO_LIMIT_KEY, String(PROGRAM.maxRedeem)); } catch (e) {} };
  const VERSIONS = [
    { v: 3, pct: 10, min: 50, cap: 10000, days: 45 },
    { v: 2, pct: 5, min: 200, cap: 200, days: 90 },
    { v: 1, pct: 5, min: 30, cap: 50, days: 90 }
  ];
  const MISSIONS = [
    { id: 'm1', n: 'Volte 3x no mês', d: 'Ganhe 5% extra na terceira visita do mês.', from: '01/10/2026', to: '31/10/2026', kind: 'pct', val: 5, st: 'Ativa', done: 14, extra: 86.40, sales: 2140.00 },
    { id: 'm2', n: 'Almoço na semana', d: 'R$ 6 de cashback extra no almoço de segunda a sexta.', from: '06/10/2026', to: '31/10/2026', kind: 'fix', val: 6, st: 'Ativa', done: 9, extra: 54.00, sales: 980.00 },
    { id: 'm3', n: 'Prove um prato do novo menu', d: 'Ganhe cashback extra ao experimentar o novo menu.', from: '01/09/2026', to: '30/09/2026', kind: 'pct', val: 3, st: 'Encerrada', done: 31, extra: 112.70, sales: 3756.00 }
  ];
  const STAFF = [
    { n: 'Ana Ribeiro', e: 'ana@bellamesa.com.br', r: 'Proprietária', st: 'ACTIVE', owner: true },
    { n: 'Marcos Lima', e: 'marcos@bellamesa.com.br', r: 'Gerente', st: 'ACTIVE' },
    { n: 'Paula Dias', e: 'paula@bellamesa.com.br', r: 'Caixa', st: 'INVITED' },
    { n: 'Diego Santos', e: 'diego.garcom@bellamesa.com.br', r: 'Garçom', st: 'ACTIVE' }
  ];
  // demonstração: a equipe fica salva neste navegador (o login em entrar.html lê daqui)
  // TODO(API): contas e senhas ficam no servidor. Aqui, só para o teste, guardamos o hash SHA-256 da senha (nunca o texto).
  const EQUIPE_KEY = 'mm-demo-equipe';
  try { const s = JSON.parse(localStorage.getItem(EQUIPE_KEY)); if (Array.isArray(s) && s.length) { STAFF.length = 0; STAFF.push(...s); } } catch (e) {}
  const saveStaff = () => { try { localStorage.setItem(EQUIPE_KEY, JSON.stringify(STAFF)); } catch (e) {} };
  const newPass = () => Array.from({ length: 8 }, () => 'abcdefghjkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789'[Math.floor(Math.random() * 55)]).join('');
  // perfil de quem entrou (TODO: vir da autenticação real). Garçom só valida o QR do cliente no caixa.
  const qsPerfil = new URLSearchParams(location.search).get('perfil');
  const GARCOM = qsPerfil === 'garcom';
  const CAIXA = qsPerfil === 'caixa';
  // telas que o garçom pode abrir (só consulta, além do caixa)
  const GARCOM_ROUTES = ['caixa', 'voucher', 'conta'];   // garçom só usa o leitor de QR Code
  // o caixa aprova o uso de cashback que os garçons enviam, e também pode ler o QR direto
  const CAIXA_ROUTES = ['baixas', 'relatorio', 'voucher', 'conta', 'caixa', 'clientes', 'cliente', 'transacoes', 'vouchers'];
  // quem entrou: o login manda o email (?u=); sem ele, usa a primeira conta do papel
  const qsU = (new URLSearchParams(location.search).get('u') || '').toLowerCase();
  const role = GARCOM ? 'Garçom' : CAIXA ? 'Caixa' : null;
  const meStaff = role ? (STAFF.find(s => s.r === role && s.e.toLowerCase() === qsU) || STAFF.find(s => s.r === role)) : STAFF.find(s => s.owner);
  const ME = meStaff ? meStaff.n : GARCOM ? 'Garçom' : CAIXA ? 'Caixa' : 'Ana Ribeiro';

  // ---- fila de aprovação: garçom lê o QR do cliente -> caixa aprova ou recusa ----
  // PROTÓTIPO: a fila fica no localStorage e atualiza entre abas do mesmo navegador.
  // TODO(API): fila no servidor com tempo real (garçom, caixa e app do cliente em aparelhos diferentes).
  const FILA_KEY = 'mm-caixa-fila';
  const fila = {
    all: () => { try { return JSON.parse(localStorage.getItem(FILA_KEY)) || []; } catch (e) { return []; } },
    save: l => { try { localStorage.setItem(FILA_KEY, JSON.stringify(l.slice(0, 200))); } catch (e) {} },
    add: r => { const l = fila.all(); l.unshift(r); fila.save(l); },
    upd: (id, fn) => { const l = fila.all(), r = l.find(x => x.id === id); if (r) { fn(r); fila.save(l); } return r; }
  };
  const isToday = t => new Date(t).toDateString() === new Date().toDateString();
  const hm = t => new Date(t).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
  const ago = t => { const m = Math.round((Date.now() - t) / 60000); return m < 1 ? 'agora' : m < 60 ? `há ${m} min` : `às ${hm(t)}`; };
  // quanto o cliente pode usar nesta compra: o que pediu, até o limite por compra e o uso máximo (%) da compra
  const canUse = (pedido, compra) => Math.round(Math.min(pedido, PROGRAM.maxRedeem, compra * PROGRAM.maxUse / 100) * 100) / 100;
  const apCompra = {};   // valores de compra digitados pelo caixa (não se perdem quando a fila atualiza)
  const parseMoney = v => { v = String(v).trim(); if (v.includes(',')) v = v.replace(/\./g, '').replace(',', '.'); const n = parseFloat(v.replace(/[^\d.]/g, '')); return isNaN(n) ? 0 : n; };
  const KEYS = [{ id: 'k1', tail: 'mtQY', at: '15 set 2026' }];
  const COMPANY = { rs: 'BELLA MESA RESTAURANTES LTDA', fant: 'Grupo Bella Mesa', status: 'ACTIVE' };
  const PLANS = {
    essencial: { name: 'Essencial', price: 99, multi: false, feats: ['Cashback', 'Missões', 'Validação de NFC-e'] },
    profissional: { name: 'Profissional', price: 197, multi: false, feats: ['Cashback', 'Missões', 'Analytics', 'Validação de NFC-e', 'Segmentação', '1 unidade', '5 usuários', '10 missões ativas'] },
    redes: { name: 'Redes', price: 597, multi: true, feats: ['Cashback', 'Missões', 'Analytics', 'Validação de NFC-e', 'Segmentação', 'Multiunidade', '20 usuários', '50 missões ativas'] }
  };
  const qs = new URLSearchParams(location.search);
  const PLAN = { current: null, landing: PLANS[qs.get('plano')] ? qs.get('plano') : null, pick: PLANS[qs.get('plano')] ? qs.get('plano') : 'profissional', units: 3 };
  // vindo da tela de cadastro (assinar.html): o plano escolhido já está ativo
  if (qs.get('ativo') === '1' && PLAN.landing) { PLAN.current = PLAN.landing; PLAN.units = PLAN.curUnits = Math.max(2, parseInt(qs.get('unidades'), 10) || 2); }

  // ================= utilidades de interface =================
  let tt;
  const toast = m => { $('toastText').textContent = m; $('toast').classList.add('on'); clearTimeout(tt); tt = setTimeout(() => $('toast').classList.remove('on'), 2800); };
  const sheet = $('sheet'); let lastFocus = null;
  const openSheet = (tone, html) => {
    if (sheet.hidden) lastFocus = document.activeElement;
    delete $('shBody').dataset.wait;
    $('sheetBox').className = 'sheet t-' + tone; $('shBody').innerHTML = html;
    clearTimeout(sheet._t); sheet.hidden = false;
    requestAnimationFrame(() => requestAnimationFrame(() => sheet.classList.add('on')));
    const f = $('shBody').querySelector('input, select, textarea, .sh-actions .btn'); if (f) f.focus();
  };
  const closeSheet = () => {
    if (sheet.hidden) return;
    sheet.classList.remove('on'); sheet._t = setTimeout(() => { sheet.hidden = true; }, 300);
    if (lastFocus && document.contains(lastFocus)) lastFocus.focus();
  };
  $('shClose').addEventListener('click', closeSheet);
  sheet.addEventListener('click', e => { if (e.target === sheet) closeSheet(); });
  addEventListener('keydown', e => { if (e.key === 'Escape') { closeSheet(); setMenu(false); } });
  const sheetHead = (tone, ic, kicker, title, sub, b) => `${b ? bird(b, 'sh-bird') : `<span class="sh-ic">${icon(ic)}</span>`}<p class="sh-kicker">${kicker}</p><h2 class="sh-title" id="shTitle">${title}</h2>${sub ? `<p class="sh-sub">${sub}</p>` : ''}`;
  const pill = (t, k = '') => `<span class="pill ${k}">${t}</span>`;
  const head = (title, sub, acts = '') => `<div class="page-head"><div><h1>${title}</h1>${sub ? `<p>${sub}</p>` : ''}</div>${acts ? `<div class="acts">${acts}</div>` : ''}</div>`;
  const sel = (id, label, opts, val) => `<label class="field"><span>${label}</span><select class="ctl" id="${id}">${opts.map(([v, t]) => `<option value="${v}" ${v === val ? 'selected' : ''}>${t}</option>`).join('')}</select></label>`;

  // gráfico de barras (SVG) com linha opcional
  const barChart = (vals, labels, { line, color = '#fc8f2b', line2 = '#e0a100', stack, w = 600 } = {}) => {
    const W = w, H = 220, P = { l: 8, r: 8, t: 10, b: 24 };
    const n = vals.length, iw = W - P.l - P.r, ih = H - P.t - P.b, bw = iw / n;
    const max = Math.max(...vals.map((v, i) => v + (stack ? stack[i] : 0)), 1);
    let s = '';
    for (let g = 0; g <= 3; g++) { const y = P.t + ih * g / 3; s += `<line class="gl" x1="${P.l}" x2="${W - P.r}" y1="${y}" y2="${y}"/>`; }
    vals.forEach((v, i) => {
      const h = ih * v / max, x = P.l + i * bw + bw * .18, w = bw * .64;
      s += `<rect x="${x}" y="${P.t + ih - h}" width="${w}" height="${h}" rx="${Math.min(4, w / 3)}" fill="${color}" opacity=".9"><title>${labels[i]}: ${num(v, 0)}</title></rect>`;
      if (stack) { const h2 = ih * stack[i] / max; s += `<rect x="${x}" y="${P.t + ih - h - h2}" width="${w}" height="${h2}" rx="${Math.min(4, w / 3)}" fill="#0a0a0a"><title>${labels[i]}: ${stack[i]}</title></rect>`; }
      const every = Math.ceil(n / 10);
      if (i % every === 0) s += `<text class="ax" x="${P.l + i * bw + bw / 2}" y="${H - 6}" text-anchor="middle">${labels[i]}</text>`;
    });
    if (line) {
      const lm = Math.max(...line, 1);
      const pts = line.map((v, i) => `${P.l + i * bw + bw / 2},${P.t + ih - ih * .85 * v / lm}`).join(' ');
      s += `<polyline points="${pts}" fill="none" stroke="${line2}" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>`;
    }
    return `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Gráfico">${s}</svg>`;
  };
  const hbars = (rows, fmt = v => num(v)) => {
    const max = Math.max(...rows.map(r => r[1]), 1);
    return `<div class="hbars">${rows.map(([l, v], i) => `<div class="hbar"><span title="${esc(l)}">${esc(l)}</span><span class="track"><i style="--w:${Math.max(2, v / max * 100)}%;animation-delay:${i * 40}ms"></i></span><b>${fmt(v)}</b></div>`).join('')}</div>`;
  };
  const vbars = rows => {
    const max = Math.max(...rows.map(r => r[1]), 1);
    return `<div class="vbars">${rows.map(([l, v], i) => `<div><b>${num(v)}</b><i class="${v === max ? 'top' : ''}" style="--h:${v / max * 100}%;animation-delay:${i * 50}ms"></i>${l}</div>`).join('')}</div>`;
  };
  const donut = parts => {
    const total = parts.reduce((a, p) => a + p[1], 0) || 1; let acc = 0; const R = 54, C = 2 * Math.PI * R;
    const arcs = parts.map(([, v, c]) => { const len = C * v / total; const a = `<circle cx="75" cy="75" r="${R}" fill="none" stroke="${c}" stroke-width="20" stroke-dasharray="${len} ${C - len}" stroke-dashoffset="${-acc}" transform="rotate(-90 75 75)"/>`; acc += len; return a; }).join('');
    return `<svg class="donut" viewBox="0 0 150 150" aria-hidden="true"><circle cx="75" cy="75" r="${R}" fill="none" stroke="#f1f1f1" stroke-width="20"/>${arcs}</svg>`;
  };

  // ================= telas =================
  const V = {};
  const PERIOD = { today: ['Hoje', .04], '7d': ['7 dias', .24], '30d': ['30 dias', 1], '90d': ['90 dias', 2.9], custom: ['Personalizado', 1] };
  const DASH = { period: '30d', unit: 'all', sort: 'quantity' };

  V.painel = () => {
    const f = PERIOD[DASH.period][1], uf = DASH.unit === 'all' ? 1 : { u1: .46, u2: .33, u3: .21 }[DASH.unit];
    const k = f * uf;
    const kpis = [
      ['Faturamento no Trokado', brl(18420.5 * k), 12.4, true],
      ['Cashback concedido', brl(1842.05 * k), 9.8], ['Cashback utilizado', brl(612.3 * k), 21.5], ['Cashback pendente', brl(486.2 * k), -4.1],
      ['Clientes ativos', num(Math.round(184 * k) || 1), 6.2], ['Novos clientes', num(Math.round(52 * k) || 1), 18.0], ['Clientes recorrentes', num(Math.round(132 * k)), 3.4],
      ['Taxa de resgate', num(33.2, 1) + '%', 2.1], ['Ticket médio', brl(124.8 * (DASH.unit === 'u3' ? 1.12 : 1)), 14.2], ['Frequência média', num(9.4, 1) + ' dias', -6.0],
      ['NFC-e processadas', num(Math.round(412 * k)), 11.3], ['Mesas confirmadas', num(Math.round(38 * k)), 25.0]
    ];
    const n = { today: 12, '7d': 7, '30d': 30, '90d': 13, custom: 30 }[DASH.period];
    const labels = Array.from({ length: n }, (_, i) => DASH.period === 'today' ? (10 + i) + 'h' : DASH.period === '90d' ? 'S' + (i + 1) : fmtD(addDays(today, i - n + 1)).slice(0, 5));
    seed = 7 + n + (DASH.unit.length * 3);
    const total = 18420.5 * k, base = labels.map(() => 400 + rnd() * 900), soma = base.reduce((a, b) => a + b, 0);
    const sales = base.map(v => v / soma * total); // as barras somam o faturamento do período
    const share = labels.map(() => rnd());
    const novos = labels.map(() => Math.round(rnd() * 4 * uf * (DASH.period === '90d' ? 5 : 1)));
    const recs = labels.map(() => Math.round(rnd() * 7 * uf * (DASH.period === '90d' ? 5 : 1)));
    const prods = [['Chopp 300ml', 171, 98, 1197], ['Risoto de cogumelos', 88, 80, 5104], ['Pizza margherita', 76, 61, 4332], ['Água sem gás', 70, 52, 420], ['Massa da casa', 64, 60, 3648], ['Refrigerante lata', 59, 44, 413], ['Pastel de queijo', 51, 30, 918], ['Petit gâteau', 43, 41, 1290], ['Caipirinha', 39, 28, 936], ['Salada da casa', 27, 25, 1053]]
      .map(([nm, q, p, s]) => [nm, Math.round(q * k) || 1, Math.round(p * k) || 1, s * k]);
    const si = { quantity: 1, purchases: 2, spend: 3 }[DASH.sort];
    prods.sort((a, b) => b[si] - a[si]);
    const atRisk = CLIENTS.filter(c => c.st === 'AT_RISK');
    const act = MISSIONS.filter(m => m.st === 'Ativa');
    const K = Object.fromEntries(kpis.map(([l, v, d]) => [l, { v, d }]));
    const delta = d => `<em class="dl ${d >= 0 ? 'up' : 'down'}">${d >= 0 ? '▲' : '▼'} ${num(Math.abs(d), 1)}%</em>`;
    const stat = l => `<div class="st"><small>${l}</small><b>${K[l].v}</b>${delta(K[l].d)}</div>`;
    const riskOpen = RISKS.filter(r => r.st === 'open').length;
    const resg = 612.3 / 1842.05 * 100;
    const hora = today.getHours(), oi = hora < 12 ? 'Bom dia' : hora < 18 ? 'Boa tarde' : 'Boa noite';
    // ---- números do topo: valor, variação e período anterior ----
    const kc = (l, raw, d, fmt, ic, hl) => `<section class="kc${hl ? ' hl' : ''}"><div class="kc-t"><small>${l}</small><span class="kc-ic">${icon(ic)}</span></div>
      <p class="kc-v"><strong>${fmt(raw)}</strong>${delta(d)}</p><p class="kc-p">Período anterior: <b>${fmt(raw / (1 + d / 100))}</b></p></section>`;
    const int = v => num(Math.round(v) || 1, 0);
    // ---- desempenho: barras em HTML, com destaque e balão ----
    const perf = (() => {
      const size = DASH.period === '30d' ? 3 : 1, G = [];
      for (let i = 0; i < n; i += size) {
        const v = sales.slice(i, i + size).reduce((a, b) => a + b, 0), end = Math.min(i + size, n) - 1;
        G.push({ l: labels[i], full: size > 1 ? `${labels[i]} a ${labels[end]}` : DASH.period === '90d' ? 'Semana ' + (i + 1) : labels[i], v, r: v * (.42 + .3 * share[i]) });
      }
      const top = Math.max(...G.map(g => g.v), 1), raw = top / 4, mag = 10 ** Math.floor(Math.log10(raw)), step = [1, 2, 2.5, 5, 10].map(x => x * mag).find(x => x >= raw), max = step * 4;
      const best = G.findIndex(g => g.v === top), short = v => v >= 1000 ? num(v / 1000, v % 1000 ? 1 : 0) + 'k' : num(v, 0);
      return `<div class="pf" id="perf"><div class="pf-y" aria-hidden="true">${[4, 3, 2, 1, 0].map(i => `<span>${short(step * i)}</span>`).join('')}</div>
        <div class="pf-plot">${G.map((g, i) => `<button type="button" class="pf-col${i === best ? ' on' : ''}${i < G.length * .25 ? ' tl' : i >= G.length * .75 ? ' tr' : ''}" aria-label="${g.full}: vendas ${brl(g.v)}, de clientes recorrentes ${brl(g.r)}, cashback ${brl(g.v * .1)}">
          <span class="pf-area"><i class="pf-bar" style="--h:${(g.v / max * 100).toFixed(1)}%"><i style="--h:${(g.r / g.v * 100).toFixed(1)}%"></i></i>
          <span class="pf-tip" style="--b:${(g.v / max * 100).toFixed(1)}%"><b>${g.full}</b><span><i></i>Vendas<em>${brl(g.v)}</em></span><span><i class="k"></i>De recorrentes<em>${brl(g.r)}</em></span><span><i class="g"></i>Cashback<em>${brl(g.v * .1)}</em></span></span></span>
          <span class="pf-x">${g.l}</span></button>`).join('')}</div></div>`;
    })();
    // ---- medidor em arco ----
    const gauge = (() => {
      const N = 13, on = resg / 100 * N, p = (r, a) => `${(120 + r * Math.cos(a)).toFixed(2)} ${(116 - r * Math.sin(a)).toFixed(2)}`;
      const segs = Array.from({ length: N }, (_, i) => {
        const w = Math.PI / N, a = Math.PI - i * w - .046, b = Math.PI - (i + 1) * w + .046, t = Math.min(i / Math.max(on - 1, 1), 1);
        const fill = i < Math.floor(on) ? `rgb(252,${Math.round(143 + 58 * t)},43)` : i < on ? '#ffe29a' : '#eeeeee';
        return `<path d="M${p(106, a)} A106 106 0 0 1 ${p(106, b)} L${p(66, b)} A66 66 0 0 0 ${p(66, a)} Z" fill="${fill}" stroke="${fill}" stroke-width="5" stroke-linejoin="round"/>`;
      }).join('');
      return `<div class="gg"><svg viewBox="0 0 240 124" aria-hidden="true">${segs}</svg><div class="gg-c"><b>${num(resg, 1)}%</b><small>Taxa de resgate</small></div></div>`;
    })();
    const opt = (list, cur) => list.map(([v, t]) => `<option value="${v}" ${v === cur ? 'selected' : ''}>${t}</option>`).join('');
    return `
      <div class="dash-head">
        <div><h1>Visão geral</h1><p class="sub">${oi}! Este é o resumo de vendas e cashback de ${esc(COMPANY.fant)}.</p></div>
        <div class="dash-ctl">
          <label class="pick"><select id="fPeriod" aria-label="Período">${opt(Object.entries(PERIOD).filter(([v]) => v !== 'custom').map(([v, [t]]) => [v, t]), DASH.period)}</select></label>
          <label class="pick"><select id="fUnit" aria-label="Unidade">${opt([['all', 'Todas as unidades'], ...UNITS.map(u => [u.id, u.n])], DASH.unit)}</select></label>
          <button type="button" class="pick-btn" id="dashCsv">${icon('file')}Exportar</button>
        </div>
      </div>

      <div class="kcs">
        ${kc('Faturamento no Trokado', total, 12.4, brl, 'card', true)}
        ${kc('Clientes novos', 52 * k, 18.0, int, 'users')}
        ${kc('Clientes recorrentes', 132 * k, 3.4, int, 'refresh')}
        ${kc('Cashback concedido', 1842.05 * k, 9.8, brl, 'percent')}
      </div>

      <div class="duo">
        <section class="card"><div class="card-head"><div><h2>Desempenho das vendas</h2></div><div class="legend lg-top"><span><i style="--c:#dedede"></i>Vendas</span><span><i style="--c:#b9b9b9"></i>De clientes recorrentes</span></div></div>${perf}</section>
        <section class="card gg-card"><div class="card-head"><div><h2>Uso do cashback</h2></div><a class="more" href="#cashback" aria-label="Ver regras do cashback">${icon('chev')}</a></div>
          ${gauge}
          <div class="gg-kv"><div><small>Utilizado</small><b>${K['Cashback utilizado'].v}</b>${delta(K['Cashback utilizado'].d)}</div><div><small>Pendente</small><b>${K['Cashback pendente'].v}</b>${delta(K['Cashback pendente'].d)}</div></div>
        </section>
      </div>

      <section class="card tx-card"><div class="card-head"><div><h2>Últimas transações</h2></div>
        <div class="tx-ctl"><label class="tx-q">${icon('search')}<input id="txQ" type="search" placeholder="Buscar cliente" aria-label="Buscar nas últimas transações"></label>
          <label class="pick"><select id="txSort" aria-label="Ordenar transações">${opt([['data', 'Mais recentes'], ['maior', 'Maior valor'], ['menor', 'Menor valor']], 'data')}</select></label></div></div>
        <div class="tbl-wrap"><table class="tbl"><thead><tr><th>Cliente</th><th>Data</th><th>Unidade</th><th>Mesa</th><th>Tipo</th><th>Status</th><th class="num">Valor</th></tr></thead><tbody id="txBody"></tbody></table></div>
        <a class="tx-all" href="#transacoes">Ver todas as transações ${icon('chev')}</a>
      </section>

      <div class="softs">
        <a class="soft t-mint" href="#missoes"><span><small>Missões ativas</small><b>${brl(act.reduce((a, m) => a + m.extra, 0))} extra</b></span><em>${act.reduce((a, m) => a + m.done, 0)} conclusões</em></a>
        <a class="soft t-rose" href="#risco"><span><small>Alertas de risco</small><b>${riskOpen} abertos</b></span><em>revisar</em></a>
        <a class="soft t-sand" href="#clientes"><span><small>Clientes em risco</small><b>${atRisk.length} clientes</b></span><em>sem voltar</em></a>
      </div>

      <a class="bb" href="#missoes"><span class="bb-tx"><b>Traga clientes de volta</b><small>${atRisk.length} clientes pararam de vir. Crie uma missão com cashback extra para eles.</small><em>Criar missão ${icon('chev')}</em></span>${bird('voo-moeda')}</a>

      <div class="sec-title"><h2>Indicadores</h2></div>
      <div class="kgroups">
        <section class="card kg"><div class="kg-head"><span class="kg-ic">${icon('users')}</span><h2>Clientes</h2></div>
          <div class="kg-stats">${stat('Clientes ativos')}${stat('Frequência média')}</div>
          <div class="meter"><div class="meter-top"><span>Clientes que já voltaram</span><b>${Math.round(132 / 184 * 100)}%</b></div><span class="bar"><i style="--w:${Math.round(132 / 184 * 100)}%"></i></span><small>Entre os clientes ativos no período.</small></div></section>
        <section class="card kg"><div class="kg-head"><span class="kg-ic">${icon('receipt')}</span><h2>Operação</h2></div>
          <div class="kg-stats kg-3">${stat('Ticket médio')}${stat('NFC-e processadas')}${stat('Mesas confirmadas')}</div>
          <div class="meter"><div class="meter-top"><span>Cupons confirmados</span><b>${num(CUPONS.filter(c => c.sit === 'VALIDADO').length / CUPONS.length * 100, 0)}%</b></div><span class="bar"><i style="--w:${CUPONS.filter(c => c.sit === 'VALIDADO').length / CUPONS.length * 100}%"></i></span><small>Confirmados pela SEFAZ entre os cupons recebidos.</small></div></section>
      </div>

      <div class="sec-title"><h2>Análises</h2></div>
      <div class="grid-2">
        <div class="card"><div class="card-head"><div><h2>Clientes novos x recorrentes</h2><p>Novo: primeira compra nesta empresa no período. Recorrente: já comprava aqui antes.</p></div></div>
          ${barChart(novos, labels, { stack: recs, color: '#fc8f2b' })}
          <div class="legend"><span><i style="--c:#fc8f2b"></i>Novos</span><span><i style="--c:#0a0a0a"></i>Recorrentes</span></div></div>
        <div class="card"><div class="card-head"><div><h2>Tempo para o cliente retornar</h2><p>Intervalo entre visitas seguidas nesta empresa, quando a volta cai no período.</p></div></div>
          ${hbars([['Até 7 dias', Math.round(46 * k) || 2], ['8–15 dias', Math.round(31 * k)], ['16–30 dias', Math.round(18 * k)], ['31–60 dias', Math.round(7 * k)], ['Mais de 60 dias', Math.round(3 * k)]])}</div>
        <div class="card"><div class="card-head"><div><h2>Cashback gerado x utilizado</h2><p>Quanto do cashback concedido voltou como uso. Pendente não é perda.</p></div></div>
          <div class="donut-wrap">${donut([['Utilizado', 612.3, '#fc8f2b'], ['Disponível', 743.55, '#0a0a0a'], ['Pendente', 486.2, '#fcc92b']])}
          <div class="donut-legend"><span><i class="pill ok">Utilizado</i><b>${brl(612.3 * k)}</b></span><span><i class="pill">Disponível</i><b>${brl(743.55 * k)}</b></span><span><i class="pill warn">Pendente</i><b>${brl(486.2 * k)}</b></span></div></div></div>
        <div class="card"><div class="card-head"><div><h2>Quando os clientes compram</h2><p>Dia da semana das NFC-e verificadas nesta empresa.</p></div></div>
          ${vbars([['Dom', 38], ['Seg', 12], ['Ter', 41], ['Qua', 33], ['Qui', 47], ['Sex', 96], ['Sáb', 88]].map(([d, v]) => [d, Math.round(v * k)]))}</div>
      </div>

      <div class="sec-title"><h2>Produtos mais consumidos</h2>${sel('fSort', 'Ordenar', [['quantity', 'Quantidade'], ['purchases', 'Nº de compras'], ['spend', 'Valor vendido']], DASH.sort)}</div>
      <div class="grid-2">
        <div class="card"><div class="card-head"><div><h2>Top 10 produtos</h2><p>Somente itens de NFC-e verificadas desta empresa.</p></div></div>
          ${hbars(prods.map(p => [p[0], p[si]]), si === 3 ? v => brl(v) : v => num(v))}</div>
        <div class="card"><div class="card-head"><div><h2>Consumo por categoria</h2><p>12% dos itens ainda não estão categorizados.</p></div></div>
          ${hbars([['Pratos principais', 9840 * k], ['Bebidas', 4120 * k], ['Sobremesas', 1890 * k], ['Entradas', 1210 * k], ['Sem categoria', 1360 * k]], v => brl(v))}</div>
      </div>

      <div class="sec-title"><h2>Clientes que precisam de atenção</h2></div>
      <div class="card">${atRisk.map(c => `<a class="item" href="#clientes/${c.id}" style="display:flex"><span class="item-ic" style="background:#fff5d9;color:#8a5a00;border-color:#f6e3b8">${icon('alert')}</span><div class="item-body"><b>${esc(c.n)}</b><p>Em risco · Recorrente sem comprar acima do intervalo habitual nesta empresa.</p></div>${icon('chev')}</a>`).join('') || '<p class="empty">Nenhum cliente em risco.</p>'}</div>`;
  };
  V.painel.bind = () => {
    $('fPeriod').addEventListener('change', e => { DASH.period = e.target.value; render(true); $('fPeriod').focus(); });
    // gráfico: passar o mouse, tocar ou usar o teclado destaca a barra
    const cols = [...document.querySelectorAll('#perf .pf-col')], pickCol = c => cols.forEach(x => x.classList.toggle('on', x === c));
    cols.forEach(c => ['pointerenter', 'focus', 'click'].forEach(ev => c.addEventListener(ev, () => pickCol(c))));
    // últimas transações: busca e ordem
    const norm = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
    const listTx = () => {
      const q = norm($('txQ').value.trim()), o = $('txSort').value;
      const rows = TX.filter(t => (DASH.unit === 'all' || t.u === DASH.unit) && norm(t.c).includes(q)).sort((a, z) => o === 'maior' ? z.v - a.v : o === 'menor' ? a.v - z.v : tsOf(z.dt) - tsOf(a.dt)).slice(0, 6);
      $('txBody').innerHTML = rows.map(t => { const c = CLIENTS.find(x => x.n === t.c); return `<tr><td><a class="tx-c" href="${c ? '#clientes/' + c.id : '#transacoes'}"><i>${initials(t.c)}</i><b>${esc(t.c)}</b></a></td><td>${t.dt.replace(', ', ' · ')}</td><td>${unitName(t.u)}</td><td>${t.mesa ? 'Mesa ' + esc(t.mesa) : '—'}</td><td>${esc(t.desc)}</td><td>${pill(t.st, t.st === 'Confirmado' ? 'ok' : 'warn')}</td><td class="num ${t.v < 0 ? 'val-neg' : 'val-pos'}">${t.v < 0 ? '' : '+ '}${brl(t.v)}</td></tr>`; }).join('') || '<tr><td colspan="7" class="empty">Nenhuma transação encontrada.</td></tr>';
    };
    $('txQ').addEventListener('input', listTx); $('txSort').addEventListener('change', listTx); listTx();
    // exportar: o que está na tela, em planilha
    $('dashCsv').addEventListener('click', () => {
      const txt = (el, s) => el.querySelector(s).textContent.trim();
      const lines = [['Visão geral', $('fPeriod').selectedOptions[0].text, $('fUnit').selectedOptions[0].text], [], ['Indicador', 'Valor', 'Período anterior'], ...[...document.querySelectorAll('.kc')].map(c => [txt(c, 'small'), txt(c, 'strong'), txt(c, '.kc-p b')]),
        [], ['Período', 'Vendas', 'De recorrentes', 'Cashback'], ...cols.map(c => [txt(c, '.pf-tip > b'), ...[...c.querySelectorAll('.pf-tip em')].map(e => e.textContent)])];
      const csv = '\ufeff' + lines.map(l => l.map(c => '"' + String(c).replace(/"/g, '""') + '"').join(';')).join('\r\n');
      const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' })); a.download = 'visao-geral-' + DASH.period + '.csv'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
      toast('Planilha baixada.');
    });
    $('fUnit').addEventListener('change', e => { DASH.unit = e.target.value; render(); });
    $('fSort').addEventListener('change', e => { DASH.sort = e.target.value; render(); });
  };

  // --- Clientes ---
  const CL = { q: '', st: 'all', sort: 'lastPurchase', page: 1 };
  const PAGE = 6;
  const pdate = s => { const [d, m, y] = s.split('/'); return new Date(+y, m - 1, +d); };
  V.clientes = () => head('Clientes', 'Relacionamento só com esta empresa. CPF não é exibido.') + `
    <div class="filters">
      <label class="field" style="flex:1 1 220px"><span>Buscar</span><input class="ctl" id="clQ" placeholder="Nome ou final do CPF" value="${esc(CL.q)}"></label>
      ${sel('clSt', 'Status', [['all', 'Todos'], ['NEW', 'Novos'], ['RECURRING', 'Recorrentes'], ['ACTIVE', 'Ativos'], ['AT_RISK', 'Em risco'], ['INACTIVE', 'Inativos']], CL.st)}
      ${sel('clSort', 'Ordenar', [['lastPurchase', 'Última compra'], ['ticket', 'Maior ticket'], ['frequency', 'Maior frequência'], ['balance', 'Maior saldo'], ['spend', 'Maior consumo'], ['purchases', 'Mais compras']], CL.sort)}
    </div>
    <div class="card"><div class="tbl-wrap"><table class="tbl"><thead><tr><th>Cliente</th><th>Última compra</th><th class="num">Compras</th><th class="num">Ticket médio</th><th class="num">Total</th><th class="num">Cashback</th><th>Frequência</th><th>Status</th></tr></thead><tbody id="clBody"></tbody></table></div>
    <div class="pager"><button class="btn btn-ghost btn-sm" id="clPrev">Anterior</button><span id="clInfo"></span><button class="btn btn-ghost btn-sm" id="clNext">Próxima</button></div></div>`;
  V.clientes.bind = () => {
    const draw = () => {
      const q = CL.q.toLowerCase();
      let list = CLIENTS.filter(c => (CL.st === 'all' || c.st === CL.st) && (!q || c.n.toLowerCase().includes(q) || c.d.includes(q)));
      const key = { lastPurchase: c => pdate(c.last), ticket: c => c.ticket, frequency: c => c.freq ? -c.freq : -999, balance: c => c.cb, spend: c => c.total, purchases: c => c.buys }[CL.sort];
      list.sort((a, b) => key(b) - key(a));
      const pages = Math.max(1, Math.ceil(list.length / PAGE)); CL.page = Math.min(CL.page, pages);
      const rows = list.slice((CL.page - 1) * PAGE, CL.page * PAGE);
      $('clBody').innerHTML = rows.map(c => `<tr class="link" data-id="${c.id}"><td><a class="name" href="#clientes/${c.id}">${esc(c.n)}</a><small>****${c.d}</small></td><td>${c.last}</td><td class="num">${c.buys}</td><td class="num">${brl(c.ticket)}</td><td class="num">${brl(c.total)}</td><td class="num">${brl(c.cb)}</td><td>${c.freq ? num(c.freq, 1) + ' dias' : '—'}</td><td>${pill(...ST[c.st])}</td></tr>`).join('') || `<tr><td colspan="8"><p class="empty">${bird('procurando')}Nenhum cliente encontrado.</p></td></tr>`;
      $('clInfo').textContent = `Página ${CL.page} de ${pages} · ${list.length} ${list.length === 1 ? 'cliente' : 'clientes'}`;
      $('clPrev').disabled = CL.page <= 1; $('clNext').disabled = CL.page >= pages;
    };
    $('clQ').addEventListener('input', e => { CL.q = e.target.value; CL.page = 1; draw(); });
    $('clSt').addEventListener('change', e => { CL.st = e.target.value; CL.page = 1; draw(); });
    $('clSort').addEventListener('change', e => { CL.sort = e.target.value; draw(); });
    $('clPrev').addEventListener('click', () => { CL.page--; draw(); });
    $('clNext').addEventListener('click', () => { CL.page++; draw(); });
    $('clBody').addEventListener('click', e => { const tr = e.target.closest('tr[data-id]'); if (tr && !e.target.closest('a')) location.hash = 'clientes/' + tr.dataset.id; });
    draw();
  };

  // --- Cliente (detalhe) ---
  let CTAB = 'geral';
  const purchasesOf = c => {
    seed = c.id.charCodeAt(1) * 31;
    return Array.from({ length: c.buys }, (_, i) => {
      const d = addDays(pdate(c.last), -Math.round(i * (c.freq || 3)));
      const v = +(c.ticket * (.6 + rnd() * .8)).toFixed(2);
      return { d: fmtD(d), u: i % 3 === 2 ? unitName('u2') : unitName(c.u), nf: String(20000 + Math.round(rnd() * 9000)), v, cb: +(v * PROGRAM.pct / 100).toFixed(2) };
    });
  };
  V.cliente = id => {
    const c = CLIENTS.find(x => x.id === id);
    if (!c) return head('Cliente não encontrado', '') + '<a class="back-link" href="#clientes">' + icon('back') + 'Voltar para clientes</a>';
    const P = purchasesOf(c);
    const months = {}; P.forEach(p => { const m = p.d.slice(3); months[m] = (months[m] || { v: 0, n: 0 }); months[m].v += p.v; months[m].n++; });
    const mk = Object.keys(months).reverse();
    const daysSince = Math.max(0, Math.round((today - pdate(c.last)) / 864e5));
    const tabs = [['geral', 'Visão geral'], ['consumo', 'Consumo'], ['compras', 'Compras'], ['cashback', 'Cashback'], ['vouchers', 'Vouchers'], ['missoes', 'Missões']];
    let body = '';
    if (CTAB === 'geral') body = `<div class="kpi-row">
        <div class="kpi"><small>Frequência</small><strong>${c.freq ? '1 visita / ' + num(c.freq, 1) + ' dias' : '—'}</strong></div>
        <div class="kpi"><small>Dias desde a última compra</small><strong>${daysSince}</strong></div>
        <div class="kpi"><small>Primeira compra</small><strong>${c.first}</strong></div>
        <div class="kpi"><small>Cashback recebido</small><strong>${brl(c.cb + c.used)}</strong></div></div>
      <div class="grid-2" style="margin-top:16px">
        <div class="card"><div class="card-head"><div><h2>Histórico de consumo</h2><p>Valor verificado nesta empresa por mês.</p></div></div>${vbars(mk.map(m => [m, Math.round(months[m].v)]))}</div>
        <div class="card"><div class="card-head"><div><h2>Frequência de visitas</h2><p>Visitas por mês nesta empresa.</p></div></div>${vbars(mk.map(m => [m, months[m].n]))}</div>
      </div>
      <div class="card" style="margin-top:16px"><div class="card-head"><h2>Insights</h2></div><ul class="insights">
        ${c.freq ? `<li>${icon('bulb')}Visita em média a cada ${num(c.freq, 1)} dias nesta empresa.</li>` : ''}
        <li>${icon('bulb')}${daysSince ? `Não compra nesta empresa há ${daysSince} dias.` : 'Comprou hoje nesta empresa.'}</li>
        <li>${icon('bulb')}Produto mais consumido nesta empresa: ${esc(c.prod)}.</li>
        <li>${icon('bulb')}Costuma visitar esta empresa às ${c.day}s.</li></ul></div>`;
    if (CTAB === 'consumo') body = `<div class="card"><div class="card-head"><div><h2>O que mais consome</h2><p>Itens das NFC-e verificadas deste cliente.</p></div></div>${hbars([[c.prod, 6], ['Água sem gás', 4], ['Refrigerante lata', 3], ['Petit gâteau', 2], ['Salada da casa', 1]])}</div>`;
    if (CTAB === 'compras') body = `<div class="card"><div class="tbl-wrap"><table class="tbl"><thead><tr><th>Data</th><th>Unidade</th><th>NFC-e</th><th class="num">Valor</th><th class="num">Cashback</th></tr></thead><tbody>${P.map(p => `<tr><td>${p.d}</td><td>${p.u}</td><td>${p.nf}</td><td class="num">${brl(p.v)}</td><td class="num val-pos">+ ${brl(p.cb)}</td></tr>`).join('')}</tbody></table></div></div>`;
    if (CTAB === 'cashback') body = `<div class="kpi-row" style="margin-bottom:16px"><div class="kpi"><small>Disponível</small><strong>${brl(c.cb)}</strong></div><div class="kpi"><small>Utilizado</small><strong>${brl(c.used)}</strong></div><div class="kpi"><small>Validade</small><strong>${PROGRAM.days} dias</strong></div><div class="kpi"><small>Regra atual</small><strong>${PROGRAM.pct}%</strong></div></div>
      <div class="card"><div class="tbl-wrap"><table class="tbl"><thead><tr><th>Data</th><th>Descrição</th><th class="num">Valor</th><th>Status</th></tr></thead><tbody>${P.slice(0, 6).map(p => `<tr><td>${p.d}</td><td><b>Cashback</b><small>NFC-e ${p.nf}</small></td><td class="num val-pos">+ ${brl(p.cb)}</td><td>${pill('Confirmado', 'ok')}</td></tr>`).join('')}${c.used ? `<tr><td>${c.last}</td><td><b>Resgate no caixa</b></td><td class="num val-neg">${brl(-c.used)}</td><td>${pill('Confirmado', 'ok')}</td></tr>` : ''}</tbody></table></div></div>`;
    if (CTAB === 'vouchers') { const vs = VOUCHERS.filter(v => v.c === c.n); body = `<div class="card">${vs.length ? vs.map(v => `<div class="item"><span class="item-ic">${icon('ticket')}</span><div class="item-body"><b>${v.code} · ${brl(v.v)}</b><p>${unitName(v.u)} · ${v.dt}</p></div>${pill(v.st, v.st === 'Usado' ? 'ok' : v.st === 'Reservado' ? 'info' : '')}</div>`).join('') : '<p class="empty">Nenhum voucher deste cliente.</p>'}</div>`; }
    if (CTAB === 'missoes') body = `<div class="card">${c.buys >= 3 ? `<div class="item"><span class="item-ic">${icon('target')}</span><div class="item-body"><b>Volte 3x no mês</b><p>Concluída · + ${brl(5)}</p></div>${pill('Concluída', 'ok')}</div>` : '<p class="empty">Nenhuma missão concluída por este cliente.</p>'}</div>`;
    return `<a class="back-link" href="#clientes">${icon('back')}Clientes</a>
      <div class="page-head"><div class="hero-c"><span class="big-av">${initials(c.n)}</span><div><h1>${esc(c.n)}</h1><p>${pill(...ST[c.st])} <span class="muted">· ****${c.d} · Perfil nesta empresa. Não há visão entre empresas.</span></p></div></div></div>
      <div class="kpis" style="grid-template-columns:repeat(auto-fit,minmax(150px,1fr))">
        ${[['Última visita', c.last], ['Compras', c.buys], ['Ticket médio', brl(c.ticket)], ['Total consumido', brl(c.total)], ['Cashback disponível', brl(c.cb)], ['Cashback utilizado', brl(c.used)], ['Tempo como cliente', c.since + ' dias']].map(([l, v]) => `<div class="kpi"><small>${l}</small><strong style="font-size:20px">${v}</strong></div>`).join('')}
      </div>
      <div class="tabs" role="tablist" style="margin-top:18px">${tabs.map(([k, t]) => `<button role="tab" data-ctab="${k}" aria-selected="${CTAB === k}">${t}</button>`).join('')}</div>
      ${body}`;
  };
  V.cliente.bind = () => document.querySelectorAll('[data-ctab]').forEach(b => b.addEventListener('click', () => { CTAB = b.dataset.ctab; render(); }));

  // --- Uso de cashback/voucher: base do relatório e da coluna Mesa em Transações ---
  const tsOf = s => { const m = String(s).match(/(\d{2})\/(\d{2})\/(\d{4}),?\s*(\d{2}):(\d{2})/); return m ? new Date(+m[3], +m[2] - 1, +m[1], +m[4], +m[5]).getTime() : 0; };
  const r2 = n => Math.round(n * 100) / 100;
  // exemplos anteriores (demonstração) + as baixas feitas de verdade neste navegador
  const SEED_USO = [
    { at: tsOf('16/10/2026, 20:14'), cliente: 'Bruno Martins', mesa: '12', unidade: 'u1', compra: 175.40, cb: 0, vch: 0, gerado: 17.54 },
    { at: tsOf('14/10/2026, 21:40'), cliente: 'Rafael Souza', mesa: '5', unidade: 'u2', compra: 98.50, cb: 22.00, vch: 0, gerado: 9.85 },
    { at: tsOf('13/10/2026, 19:22'), cliente: 'Fernanda Lima', mesa: '7', unidade: 'u1', compra: 133.70, cb: 12.50, vch: 0, gerado: 13.37 },
    { at: tsOf('12/10/2026, 12:51'), cliente: 'Pedro Henrique', mesa: '8', unidade: 'u3', compra: 142.30, cb: 0, vch: 50.00, gerado: 14.23 },
    { at: tsOf('11/10/2026, 20:05'), cliente: 'Larissa Melo', mesa: '9', unidade: 'u3', compra: 130.00, cb: 0, vch: 0, gerado: 13.00 },
    { at: tsOf('10/10/2026, 20:11'), cliente: 'Bruno Martins', mesa: '3', unidade: 'u1', compra: 140.00, cb: 35.00, vch: 0, gerado: 14.00 }
  ];
  const usoRows = () => {
    const live = fila.all().filter(r => r.st === 'aprovado').map(r => ({
      at: r.decidedAt || r.at, cliente: r.cliente, mesa: r.mesa || '', unidade: r.unidade, compra: r.compra || 0,
      cb: r.fonte === 'voucher' ? 0 : r.aprovado, vch: r.fonte === 'voucher' ? r.aprovado : 0, gerado: r.compra ? r2(r.compra * PROGRAM.pct / 100) : 0, live: true
    }));
    return live.concat(SEED_USO).sort((a, z) => z.at - a.at);
  };

  // --- Transações (com a coluna Mesa) ---
  V.transacoes = () => {
    const live = fila.all().filter(r => r.st === 'aprovado').map(r => ({ ts: r.decidedAt || r.at, dt: new Date(r.decidedAt || r.at).toLocaleString('pt-BR').slice(0, 17), c: r.cliente, u: r.unidade, desc: r.fonte === 'voucher' ? 'Voucher usado na mesa' : 'Cashback usado na mesa', nf: null, v: -r.aprovado, st: 'Confirmado', mesa: r.mesa }));
    const rows = live.concat(TX.map(t => ({ ...t, ts: tsOf(t.dt) }))).sort((a, z) => z.ts - a.ts);
    return head('Transações', 'Livro-razão da empresa. CPF e chave completa da NFC-e não aparecem aqui.', `<a class="btn btn-ghost" href="#relatorio">${icon('file')}Relatório do caixa</a>`) + `
    <div class="card"><div class="tbl-wrap"><table class="tbl"><thead><tr><th>Data</th><th>Cliente</th><th>Mesa</th><th>Descrição</th><th class="num">Valor</th><th>Status</th></tr></thead><tbody>
    ${rows.map(t => `<tr><td>${t.dt}</td><td><b>${esc(t.c)}</b><small>${unitName(t.u)}</small></td><td>${t.mesa ? 'Mesa ' + esc(t.mesa) : '—'}</td><td>${t.desc}${t.nf ? `<small>NFC-e ${t.nf}</small>` : ''}</td><td class="num ${t.v < 0 ? 'val-neg' : 'val-pos'}">${t.v < 0 ? '' : '+ '}${brl(t.v)}</td><td>${pill(t.st, t.st === 'Confirmado' ? 'ok' : 'warn')}</td></tr>`).join('')}
    </tbody></table></div></div>`;
  };

  // --- Relatório do caixa: filtro por dia, planilha e PDF, para o restaurante justificar o fluxo de caixa ---
  const dIso = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  const RP = { from: dIso(new Date()), to: dIso(new Date()) };
  const rpRows = () => {
    const a = new Date(RP.from + 'T00:00:00').getTime(), z = new Date(RP.to + 'T23:59:59').getTime();
    return usoRows().filter(r => r.at >= a && r.at <= z);
  };
  const rpTotals = rows => rows.reduce((t, r) => ({ compra: t.compra + r.compra, cb: t.cb + r.cb, gerado: t.gerado + r.gerado, vch: t.vch + r.vch }), { compra: 0, cb: 0, gerado: 0, vch: 0 });
  const rpPeriod = () => RP.from === RP.to ? new Date(RP.from + 'T12:00:00').toLocaleDateString('pt-BR') : new Date(RP.from + 'T12:00:00').toLocaleDateString('pt-BR') + ' a ' + new Date(RP.to + 'T12:00:00').toLocaleDateString('pt-BR');
  V.relatorio = () => {
    const rows = rpRows(), t = rpTotals(rows), dash = v => v ? brl(v) : '—';
    return head('Relatório do caixa', 'Uso de cashback e voucher por mesa. Serve para justificar o fluxo de caixa.', `<button class="btn btn-ghost" data-go="rpCsv">${icon('file')}Baixar planilha</button><button class="btn btn-primary" data-go="rpPdf">${icon('file')}Baixar PDF</button>`) + `
    <div class="card rp-filter no-print"><label class="field"><span>De</span><input class="ctl" type="date" id="rpFrom" value="${RP.from}"></label><label class="field"><span>Até</span><input class="ctl" type="date" id="rpTo" value="${RP.to}"></label>
      <div class="rp-quick"><button class="btn btn-ghost btn-sm" data-rp="0">Hoje</button><button class="btn btn-ghost btn-sm" data-rp="7">7 dias</button><button class="btn btn-ghost btn-sm" data-rp="30">30 dias</button><button class="btn btn-ghost btn-sm" data-rp="90">90 dias</button></div></div>
    <p class="rp-title print-only"><b>${esc(COMPANY.fant)}</b> · Relatório do caixa · ${rpPeriod()}</p>
    <div class="kpi-row ap-kpis">
      <div class="kpi"><small>Valor das compras</small><strong>${brl(t.compra)}</strong></div>
      <div class="kpi"><small>Cashback usado</small><strong>${brl(t.cb)}</strong></div>
      <div class="kpi"><small>Voucher usado</small><strong>${brl(t.vch)}</strong></div>
      <div class="kpi"><small>Cashback gerado</small><strong>${brl(t.gerado)}</strong></div>
    </div>
    <div class="card" style="margin-top:14px">${rows.length ? `<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Data</th><th>Cliente</th><th>Mesa</th><th class="num">Compra</th><th class="num">Cashback usado</th><th class="num">Cashback gerado</th><th class="num">Voucher usado</th></tr></thead><tbody>
      ${rows.map(r => `<tr><td>${new Date(r.at).toLocaleString('pt-BR').slice(0, 17)}</td><td><b>${esc(r.cliente)}</b><small>${unitName(r.unidade)}</small></td><td>${r.mesa ? 'Mesa ' + esc(r.mesa) : '—'}</td><td class="num">${dash(r.compra)}</td><td class="num">${dash(r.cb)}</td><td class="num">${dash(r.gerado)}</td><td class="num">${dash(r.vch)}</td></tr>`).join('')}
      <tr class="rp-tot"><td colspan="3"><b>Total (${rows.length} ${rows.length === 1 ? 'uso' : 'usos'})</b></td><td class="num"><b>${brl(t.compra)}</b></td><td class="num"><b>${brl(t.cb)}</b></td><td class="num"><b>${brl(t.gerado)}</b></td><td class="num"><b>${brl(t.vch)}</b></td></tr>
      </tbody></table></div><p class="muted" style="margin:12px 4px 2px;font-size:13px">Cashback gerado = valor da compra × ${PROGRAM.pct}% (regra atual do programa). A compra só aparece quando o caixa informa o valor na baixa.</p>` : '<p class="empty">' + bird('procurando') + 'Nenhum uso de cashback ou voucher neste período.</p>'}</div>`;
  };
  V.relatorio.bind = () => {
    const set = (a, z) => { RP.from = a; RP.to = z; if (RP.from > RP.to) RP.to = RP.from; render(true); };
    $('rpFrom').addEventListener('change', e => e.target.value && set(e.target.value, RP.to));
    $('rpTo').addEventListener('change', e => e.target.value && set(RP.from, e.target.value));
    document.querySelectorAll('[data-rp]').forEach(b => b.addEventListener('click', () => { const n = +b.dataset.rp, z = new Date(), a = new Date(); a.setDate(a.getDate() - n); set(dIso(a), dIso(z)); }));
  };
  const rpCsv = () => {
    const rows = rpRows(), t = rpTotals(rows), n = v => v ? v.toFixed(2).replace('.', ',') : '0,00';
    const lines = [['Data', 'Hora', 'Cliente', 'Mesa', 'Unidade', 'Valor da compra', 'Cashback usado', 'Cashback gerado', 'Voucher usado']].concat(
      rows.map(r => { const d = new Date(r.at); return [d.toLocaleDateString('pt-BR'), d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }), r.cliente, r.mesa || '', unitName(r.unidade), n(r.compra), n(r.cb), n(r.gerado), n(r.vch)]; }),
      [['Total', '', '', '', '', n(t.compra), n(t.cb), n(t.gerado), n(t.vch)]]);
    const csv = '﻿' + lines.map(l => l.map(c => '"' + String(c).replace(/"/g, '""') + '"').join(';')).join('\r\n');
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    a.download = 'relatorio-caixa-' + RP.from + (RP.from === RP.to ? '' : '_a_' + RP.to) + '.csv'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    toast('Planilha baixada.');
  };
  const rpPdf = () => {
    document.body.classList.add('print-report');
    const old = document.title; document.title = 'Relatório do caixa ' + rpPeriod();
    const done = () => { document.body.classList.remove('print-report'); document.title = old; removeEventListener('afterprint', done); };
    addEventListener('afterprint', done); setTimeout(() => window.print(), 50);
    toast('Na janela de impressão, escolha “Salvar como PDF”.');
  };

  // --- Vouchers (crédito que a empresa dá ao cliente dentro do app) ---
  const vcSt = v => MMW.status(v), vcPill = s => pill(s, s === 'Ativo' ? 'ok' : s === 'Usado' ? 'info' : (s === 'Aguardando cadastro' || s === 'Aguardando resgate') ? 'warn' : 'err');
  V.vouchers = () => {
    MMW.runDue();
    const L = MMW.all(), ativos = L.filter(v => vcSt(v) === 'Ativo'), rec = MMW.recs().filter(r => r.ativo);
    return head('Vouchers', 'Crédito que você dá ao cliente dentro do app. Cai direto na conta dele, com número de série único.', GARCOM ? '' : `<a class="btn btn-ghost" href="#caixa">${icon('scan')}Validar no caixa</a><button class="btn btn-primary" data-go="vcNew">${icon('plus')}Criar voucher</button>`) + `
    <div class="kpi-row ap-kpis">
      <div class="kpi"><small>Emitidos</small><strong>${L.length}</strong></div>
      <div class="kpi"><small>Saldo ativo</small><strong>${brl(ativos.reduce((a, v) => a + v.saldo, 0))}</strong></div>
      <div class="kpi"><small>Envios automáticos</small><strong>${rec.length}</strong></div>
    </div>
    ${rec.length ? `<h2 class="ap-sec">Envios automáticos</h2><div class="card">${rec.map(r => `<div class="item"><span class="item-ic">${icon('refresh')}</span><div class="item-body"><b>${brl(r.valor)} para ${esc(MMW.userName(r.owner))}</b><p>Todo dia ${r.dia} · validade de ${r.meses} meses · ${r.lojas.includes('todas') ? 'todas as lojas' : r.lojas.map(MMW.storeName).join(', ')} · próximo envio em ${MMW.fmt(r.proxima)}</p></div>${CAIXA || GARCOM ? '' : `<button class="btn btn-ghost btn-sm" data-go="vcStop" data-id="${r.id}">Parar</button>`}</div>`).join('')}</div>` : ''}
    <h2 class="ap-sec">Vouchers emitidos</h2>
    <div class="card">${L.length ? `<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Série</th><th>Quem recebeu</th><th>Lojas</th><th class="num">Valor</th><th class="num">Saldo</th><th>Validade</th><th>Status</th></tr></thead><tbody>
    ${L.map(v => `<tr><td><b>${v.serial}</b><small>${v.origem === 'transferencia' ? 'Transferido por ' + esc(v.de || '') : v.origem === 'recorrencia' ? 'Envio automático' : 'Criado pela empresa'}</small></td><td><b style="font-weight:600">${v.owner ? esc(MMW.userName(v.owner)) : (v.pendCode ? 'Enviado por QR / código' : 'Ainda sem conta')}</b><small>${esc(v.owner ? MMW.userEmail(v.owner) : (v.pendCode ? v.pendCode : v.pendEmail))}</small></td><td>${esc(MMW.lojasTxt(v))}</td><td class="num">${brl(v.valor)}</td><td class="num">${brl(v.saldo)}</td><td>${MMW.fmt(v.validade)}</td><td>${vcPill(vcSt(v))}</td></tr>`).join('')}
    </tbody></table></div>` : '<p class="empty">' + bird('oi') + 'Nenhum voucher ainda. Toque em Criar voucher.</p>'}</div>
    <h2 class="ap-sec">Leituras de cashback no caixa</h2>
    <div class="card">${VOUCHERS.length ? `<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Código</th><th>Cliente</th><th>Unidade</th><th class="num">Valor</th><th>Status</th><th>Data</th></tr></thead><tbody>${VOUCHERS.map(v => `<tr><td><b>${v.code}</b></td><td>${esc(v.c)}</td><td>${unitName(v.u)}</td><td class="num">${brl(v.v)}</td><td>${pill(v.st, v.st === 'Usado' ? 'ok' : v.st === 'Reservado' ? 'info' : '')}</td><td>${v.dt}</td></tr>`).join('')}</tbody></table></div>` : '<p class="empty">Nenhuma leitura ainda.</p>'}</div>`;
  };
  // janela "Criar voucher": dono (entre quem tem cadastro), valor, validade (padrão 3 meses), lojas e recorrência
  const vcNewSheet = () => {
    const val = MMW.iso(MMW.addMonths(new Date(), 3));
    openSheet('ok', sheetHead('ok', 'ticket', 'Novo voucher', 'Dar crédito a um cliente', 'O valor cai direto na conta dele, sem código solto.') + `
      <label class="field"><span>E-mail de quem recebe (só quem tem cadastro)</span><input class="ctl" id="vcOwner" type="email" list="vcUsers" autocomplete="off" inputmode="email" placeholder="nome@email.com"><small id="vcWho">O voucher cai direto na conta ligada a este e-mail.</small></label>
      <datalist id="vcUsers">${MMW.USERS.map(u => `<option value="${esc(u.email)}">${esc(u.n)}</option>`).join('')}</datalist>
      <div class="grid-2" style="gap:12px"><label class="field"><span>Valor</span><input class="ctl" id="vcVal" inputmode="decimal" autocomplete="off" placeholder="R$ 0,00"></label>
      <label class="field"><span>Vale até</span><input class="ctl" id="vcDate" type="date" value="${val}"><small>Padrão: 3 meses.</small></label></div>
      <div class="field"><span>Onde vale</span>
        <label class="ap-mot"><input type="radio" name="vcLoja" value="todas" checked><span>Todas as lojas</span></label>
        <label class="ap-mot"><input type="radio" name="vcLoja" value="algumas"><span>Só algumas lojas</span></label>
        <div id="vcLojas" hidden style="display:grid;gap:6px;margin:6px 0 0 6px">${MMW.STORES.map(s => `<label class="ap-mot"><input type="checkbox" name="vcLojaId" value="${s.id}"><span>${s.n}</span></label>`).join('')}</div></div>
      <label class="ap-mot"><input type="checkbox" id="vcRec"><span>Repetir todo mês (o sistema gera sozinho)</span></label>
      <label class="field" id="vcDiaW" hidden><span>Enviar todo dia</span><input class="ctl" id="vcDia" type="number" min="1" max="28" value="28"><small>De 1 a 28, para valer em todos os meses.</small></label>
      <div class="sh-actions"><button class="btn btn-primary" data-go="vcCreate">Criar voucher</button><button class="btn btn-ghost" data-go="close">Cancelar</button></div>`);
    $('vcLojas').hidden = true;
    $('shBody').querySelectorAll('[name="vcLoja"]').forEach(r => r.addEventListener('change', () => { $('vcLojas').hidden = (document.querySelector('[name="vcLoja"]:checked') || {}).value !== 'algumas'; }));
    $('vcRec').addEventListener('change', e => { $('vcDiaW').hidden = !e.target.checked; });
    $('vcOwner').addEventListener('input', e => { const u = MMW.byEmail(e.target.value); e.target.classList.remove('err'); $('vcWho').textContent = u ? 'Vai para ' + u.n + '.' : e.target.value.includes('@') ? 'Ainda sem cadastro com este e-mail.' : 'O voucher cai direto na conta ligada a este e-mail.'; });
  };

  // --- Cupons fiscais ---
  V.cupons = () => head('Cupons fiscais', 'Documentos identificados e o estado da validação.') + `
    <div class="card" style="margin-bottom:16px">
      <label class="field"><span>Documento fiscal autorizado da unidade</span><textarea class="ctl" id="cpDoc" placeholder="Cole aqui a chave de acesso (44 números) ou o link do QR Code da NFC-e"></textarea><small>A consulta à SEFAZ usa o certificado A1 da unidade.</small></label>
      <button class="btn btn-primary" id="cpGo" style="margin-top:12px">${icon('check')}Validar documento</button>
    </div>
    <div class="card"><div class="tbl-wrap"><table class="tbl"><thead><tr><th>Unidade</th><th>Situação</th><th class="num">Valor</th><th>Chave</th><th>Status</th><th>Consulta SEFAZ</th></tr></thead><tbody>
    ${CUPONS.map(c => `<tr><td><b>${unitName(c.u)}</b></td><td>${pill(c.sit, c.sit === 'VALIDADO' ? 'ok' : c.sit === 'PENDENTE' ? 'warn' : 'err')}</td><td class="num">${brl(c.v)}</td><td>****${c.key}</td><td><div class="meta" style="margin:0">${c.tags.map(([t, k]) => pill(t, k)).join('')}</div></td><td style="min-width:220px">${c.sefaz}<small>Última tentativa ${c.at}</small></td></tr>`).join('')}
    </tbody></table></div></div>`;
  V.cupons.bind = () => $('cpGo').addEventListener('click', () => {
    const t = $('cpDoc').value.replace(/\s/g, ''), digits = t.replace(/\D/g, '');
    if (digits.length < 44 && !/^https?:/.test(t)) { $('cpDoc').classList.add('err'); toast('Cole a chave de 44 números ou o link do QR Code.'); $('cpDoc').focus(); return; }
    const row = { u: 'u1', sit: 'PENDENTE', v: 0, key: (digits || '0000').slice(-4), tags: [['Consultando SEFAZ', 'warn']], sefaz: 'Consulta em andamento…', at: new Date().toLocaleString('pt-BR').slice(0, 17) };
    CUPONS.unshift(row); render(); toast('Documento enviado para validação.');
    setTimeout(() => { Object.assign(row, { sit: 'VALIDADO', v: 156.9, tags: [['Confirmado', 'ok'], ['Cashback gerado', 'ok']], sefaz: 'Consulta à SEFAZ concluída. Cupom confirmado.' }); if (route.name === 'cupons') render(); toast('Cupom confirmado pela SEFAZ.'); }, 1800);
  });

  // --- Análise de risco ---
  let RF = 'open';
  const RST = { open: ['Aberto', 'warn'], review: ['Em revisão', 'info'], approved: ['Aprovado', 'ok'], confirmed: ['Risco confirmado', 'err'] };
  V.risco = () => {
    const list = RISKS.filter(r => RF === 'open' ? (r.st === 'open' || r.st === 'review') : (r.st === 'approved' || r.st === 'confirmed'));
    return head('Análise de risco', 'Motor determinístico, sem IA. Uma regra isolada não desativa o usuário; toda decisão manual vai para a auditoria.') + `
      <div class="seg" role="group" aria-label="Filtrar" style="margin-bottom:16px"><button data-rf="open" aria-pressed="${RF === 'open'}">Pendentes (${RISKS.filter(r => r.st === 'open' || r.st === 'review').length})</button><button data-rf="done" aria-pressed="${RF === 'done'}">Resolvidos (${RISKS.filter(r => r.st === 'approved' || r.st === 'confirmed').length})</button></div>
      ${list.map(r => `<div class="item${RF === 'done' ? ' done' : ''}" data-r="${r.id}">
        <span class="risk-score ${r.lvl === 'HIGH' ? 'high' : r.lvl === 'LOW' ? 'low' : ''}">${r.score}</span>
        <div class="item-body"><b>${esc(r.n)} <span class="muted" style="font-weight:500">(${r.uid})</span></b>
          <p>${COMPANY.fant} · ${r.rule} · ${r.at}</p>
          <div class="meta">${pill(...RST[r.st])}${pill(r.lvl === 'HIGH' ? 'Alto' : r.lvl === 'LOW' ? 'Baixo' : 'Médio', r.lvl === 'HIGH' ? 'err' : r.lvl === 'LOW' ? 'ok' : 'warn')}${pill('Documento ****' + r.doc)}${pill('Sugestão: revisar', 'info')}</div>
          <p style="margin-top:8px;color:var(--ink-deep);font-weight:600">${r.ruleTxt}</p>
          ${RF === 'open' ? `<label class="field risk-note"><span>Nota (obrigatória para confirmar risco)</span><input class="ctl" data-note="${r.id}" value="${esc(r.note)}" placeholder="Explique a decisão"></label>
          <div class="item-acts"><button class="btn btn-primary btn-sm" data-ract="approved">Aprovar</button><button class="btn btn-ghost btn-sm" data-ract="review">Manter em revisão</button><button class="btn btn-err btn-sm" data-ract="confirmed">Confirmar risco</button></div>` : (r.note ? `<p style="margin-top:6px">Nota: ${esc(r.note)}</p>` : '')}
        </div></div>`).join('') || `<div class="card"><p class="empty">${bird(RF === 'open' ? 'joinha' : 'relax')}${RF === 'open' ? 'Nenhum alerta pendente.' : 'Nenhum alerta resolvido ainda.'}</p></div>`}`;
  };
  V.risco.bind = () => {
    document.querySelectorAll('[data-rf]').forEach(b => b.addEventListener('click', () => { RF = b.dataset.rf; render(); }));
    if (!V.risco.wired) {   // o container é fixo: liga o ouvinte uma vez só
      V.risco.wired = true;
      $('view').addEventListener('input', e => { const id = e.target.dataset.note; if (id) { RISKS.find(r => r.id === id).note = e.target.value; e.target.classList.remove('err'); } });
    }
    document.querySelectorAll('[data-ract]').forEach(b => b.addEventListener('click', () => {
      const r = RISKS.find(x => x.id === b.closest('[data-r]').dataset.r), a = b.dataset.ract;
      if (a === 'confirmed' && !r.note.trim()) { const inp = document.querySelector(`[data-note="${r.id}"]`); inp.classList.add('err'); inp.focus(); toast('Escreva uma nota para confirmar o risco.'); return; }
      r.st = a; render(); updateRiskCount();
      toast({ approved: 'Alerta aprovado.', review: 'Mantido em revisão.', confirmed: 'Risco confirmado e registrado na auditoria.' }[a]);
    }));
  };
  const updateRiskCount = () => { const n = RISKS.filter(r => r.st === 'open').length; $('riskCount').textContent = n; $('riskCount').hidden = !n; $('topDot').hidden = !n; document.querySelectorAll('[data-risk]').forEach(e => { e.textContent = n; e.hidden = !n; }); };
  $('topSearch').addEventListener('submit', e => { e.preventDefault(); CL.q = $('topQ').value.trim(); CL.page = 1; if (location.hash === '#clientes') render(); else location.hash = '#clientes'; });

  // --- Cashback ---
  V.cashback = () => {
    const p = PROGRAM, f = (id, label, v, extra = '') => `<label class="field"><span>${label}</span><input class="ctl" id="${id}" value="${v}" inputmode="decimal" ${extra}></label>`;
    return head('Cashback', 'Regras do programa. Versões novas não reescrevem transações antigas.') + `
      <div class="program"><span class="pg-ic">${icon('percent')}</span><div><b>${esc(p.name)}</b><small>${p.on ? 'Ativo' : 'Desativado'} · versão ${p.v} · ${p.pct}% de volta</small></div><button class="btn btn-ghost btn-sm" id="cbToggle">${p.on ? 'Desativar' : 'Ativar'}</button></div>
      <div class="layout lay-cb">
        <div class="card"><div class="card-head"><div><h2>Regras</h2><p>Ao publicar, as regras valem para as próximas compras.</p></div></div>
          <div class="form-grid">
            <label class="field full"><span>Nome</span><input class="ctl" id="cbName" value="${esc(p.name)}"></label>
            ${f('cbPct', 'Percentual de cashback (%)', p.pct)}${f('cbMin', 'Compra mínima (R$)', p.min.toFixed(2))}
            ${f('cbCap', 'Cashback máximo por compra (R$)', p.cap.toFixed(2))}${f('cbDays', 'Validade (dias)', p.days, 'type="number"')}
            ${f('cbHours', 'Cadastrar NFC-e em até (horas)', p.hours, 'type="number"')}${f('cbRedeem', 'Resgate mínimo (R$)', p.minRedeem.toFixed(2))}
            ${f('cbMaxRedeem', 'Limite de gasto por compra (R$)', p.maxRedeem.toFixed(2))}${f('cbUse', 'Uso máximo (% da nova compra)', p.maxUse)}
            <p class="muted" style="grid-column:1/-1;font-size:13px;margin-top:-4px">O cliente escolhe no app quanto quer gastar, até o limite de gasto por compra. O caixa ainda aplica o uso máximo (%) da compra.</p>
            <label class="field"><span>Permitir dividir cashback</span><select class="ctl" id="cbSplit"><option value="1" ${p.split ? 'selected' : ''}>Sim</option><option value="0" ${p.split ? '' : 'selected'}>Não</option></select></label>
            ${f('cbPeople', 'Máximo de pessoas na mesa', p.people, 'type="number"')}
            <div class="field full"><span>Unidades participantes</span><small>Nenhuma marcada = todas as unidades.</small>
              <div class="checks-row">${UNITS.map(u => `<label class="chk"><input type="checkbox" value="${u.id}" ${p.units.includes(u.id) ? 'checked' : ''}>${u.n}</label>`).join('')}</div></div>
          </div>
          <button class="btn btn-primary" id="cbPublish" style="margin-top:18px">${icon('check')}Publicar nova versão</button>
        </div>
        <div class="stack">
          <div class="card"><div class="card-head"><div><h2>Simular</h2><p>Veja quanto o cliente ganha e pode usar.</p></div></div>
            <div class="form-grid">${f('smBuy', 'Compra (R$)', '30,00')}${f('smBal', 'Saldo disponível (R$)', '50,00')}</div>
            <button class="btn btn-ghost" id="smGo" style="margin-top:12px;width:100%">${icon('play')}Simular</button>
            <div class="sim-out" id="smOut"></div></div>
          <div class="card"><div class="card-head"><h2>Histórico de versões</h2></div>
            <ul class="versions">${VERSIONS.map((v, i) => `<li class="${i === 0 ? 'cur' : ''}"><b>v${v.v}</b><div>${v.pct}% · mín. ${brl(v.min)} · teto ${brl(v.cap)} · validade ${v.days}d</div>${pill(i === 0 ? 'Atual' : 'Substituída', i === 0 ? 'ok' : '')}</li>`).join('')}</ul></div>
        </div>
      </div>`;
  };
  const pnum = v => { v = String(v).trim(); if (v.includes(',')) v = v.replace(/\./g, '').replace(',', '.'); const n = parseFloat(v); return isNaN(n) ? NaN : n; };
  V.cashback.bind = () => {
    const sim = () => {
      const buy = pnum($('smBuy').value), bal = pnum($('smBal').value), pct = pnum($('cbPct').value), min = pnum($('cbMin').value), cap = pnum($('cbCap').value), use = pnum($('cbUse').value), lim = pnum($('cbMaxRedeem').value);
      if ([buy, bal].some(isNaN)) { $('smOut').innerHTML = '<p class="muted" style="grid-column:1/-1">Preencha compra e saldo.</p>'; return; }
      const gen = buy >= min ? Math.min(buy * pct / 100, cap) : 0, canUse = Math.min(bal, buy * use / 100, lim > 0 ? lim : Infinity);
      $('smOut').innerHTML = `<div class="ok"><small>Cashback gerado</small><b>${brl(gen)}</b></div><div><small>Pode usar nesta compra</small><b>${brl(canUse)}</b></div>
        <div><small>Cliente paga</small><b>${brl(buy - canUse)}</b></div><div><small>Observação</small><b style="font-size:13.5px;letter-spacing:0">${buy < min ? 'Abaixo da compra mínima' : gen >= cap ? 'Chegou ao teto' : 'Dentro das regras'}</b></div>`;
    };
    $('smGo').addEventListener('click', sim); sim();
    $('cbToggle').addEventListener('click', () => {
      if (!PROGRAM.on) { PROGRAM.on = true; render(); toast('Programa ativado.'); return; }
      openSheet('warn', sheetHead('warn', 'alert', 'Desativar programa', 'Desativar o cashback?', 'As próximas compras deixam de gerar cashback. O saldo que os clientes já têm continua valendo.') +
        `<div class="sh-actions"><button class="btn btn-ghost" data-go="close">Manter ativo</button><button class="btn btn-warn" data-go="cbOff">Desativar</button></div>`);
    });
    $('cbPublish').addEventListener('click', () => {
      const pct = pnum($('cbPct').value), min = pnum($('cbMin').value), cap = pnum($('cbCap').value), days = pnum($('cbDays').value);
      const minRedeem = pnum($('cbRedeem').value) || 0, maxRedeem = pnum($('cbMaxRedeem').value);
      const bad = [['cbPct', pct > 0 && pct <= 100], ['cbMin', min >= 0], ['cbCap', cap > 0], ['cbDays', days >= 1], ['cbMaxRedeem', maxRedeem > 0 && maxRedeem >= minRedeem]].filter(([, ok]) => !ok);
      document.querySelectorAll('.form-grid .ctl').forEach(i => i.classList.remove('err'));
      if (bad.length) { bad.forEach(([id]) => $(id).classList.add('err')); $(bad[0][0]).focus(); toast('Confira os campos marcados.'); return; }
      Object.assign(PROGRAM, { name: $('cbName').value.trim() || 'Programa padrão', pct, min, cap, days, hours: pnum($('cbHours').value) || 48, minRedeem, maxRedeem, maxUse: pnum($('cbUse').value) || 30, split: $('cbSplit').value === '1', people: pnum($('cbPeople').value) || 1, units: [...document.querySelectorAll('.checks-row input:checked')].map(i => i.value), v: PROGRAM.v + 1 });
      VERSIONS.unshift({ v: PROGRAM.v, pct, min, cap, days });
      saveDemoLimit();
      render(); toast('Versão ' + PROGRAM.v + ' publicada.');
    });
  };

  // --- Missões ---
  V.missoes = () => head('Missões', 'Campanhas desta empresa. Um cliente só recebe cada missão uma vez.', `<button class="btn btn-primary" id="msNew">${icon('plus')}Nova missão</button>`) + `
    <div class="grid-2">${MISSIONS.map(m => `<div class="item" style="margin:0" data-m="${m.id}"><span class="item-ic">${icon('target')}</span><div class="item-body"><b>${esc(m.n)}</b><p>${esc(m.d)}</p>
      <div class="meta">${pill(m.st, m.st === 'Ativa' ? 'ok' : m.st === 'Rascunho' ? 'info' : '')}${pill(m.kind === 'pct' ? '+' + m.val + '% de cashback' : '+' + brl(m.val))}${pill(m.from + ' a ' + m.to)}</div>
      ${m.st !== 'Rascunho' ? `<p style="margin-top:8px">${m.done} conclusões · extra ${brl(m.extra)} · vendas ${brl(m.sales)}</p>` : ''}
      <div class="item-acts">${m.st === 'Rascunho' ? `<button class="btn btn-primary btn-sm" data-mact="pub">Publicar</button><button class="btn btn-ghost btn-sm" data-mact="del">Excluir rascunho</button>` : m.st === 'Ativa' ? '<button class="btn btn-ghost btn-sm" data-mact="end">Encerrar</button>' : ''}</div></div></div>`).join('')}</div>
    <div class="card" id="msForm" style="margin-top:16px" hidden>
      <div class="card-head"><div><h2>Nova missão</h2><p>Salve como rascunho e publique quando estiver pronta.</p></div></div>
      <div class="form-grid">
        <label class="field full"><span>Nome</span><input class="ctl" id="msName" placeholder="Prove um prato do novo menu"></label>
        <label class="field full"><span>Descrição</span><textarea class="ctl" id="msDesc" placeholder="Ganhe cashback extra ao experimentar o novo menu."></textarea></label>
        <label class="field"><span>Início</span><input class="ctl" id="msFrom" type="date"></label>
        <label class="field"><span>Fim</span><input class="ctl" id="msTo" type="date"></label>
        <label class="field"><span>Tipo de recompensa</span><select class="ctl" id="msKind"><option value="pct">% adicional</option><option value="fix">Valor fixo</option></select></label>
        <label class="field"><span id="msValL">Percentual (%)</span><input class="ctl" id="msVal" inputmode="decimal" placeholder="3"></label>
        <label class="field"><span>Aplicar em</span><select class="ctl" id="msApply"><option>Somente itens elegíveis</option><option>Compra inteira</option></select></label>
        <label class="field"><span>Limite máximo por cliente (R$)</span><input class="ctl" id="msLimit" inputmode="decimal" placeholder="Sem limite"></label>
        <label class="field"><span>Quando o cliente consumir</span><select class="ctl" id="msWhen"><option>Texto do item</option><option>Produto específico</option><option>Categoria</option><option>Tag de produto</option><option>Critério inteligente</option></select></label>
        <label class="field"><span>Texto do critério</span><input class="ctl" id="msCrit" placeholder="Um prato do novo menu"></label>
        <label class="chk full" style="justify-self:start"><input type="checkbox" id="msCombo" checked>Pode combinar com outra missão na mesma compra</label>
      </div>
      <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:18px"><button class="btn btn-primary" id="msSave">Salvar rascunho</button><button class="btn btn-ghost" id="msCancel">Cancelar</button></div>
    </div>`;
  V.missoes.bind = () => {
    const form = $('msForm');
    $('msNew').addEventListener('click', () => { form.hidden = false; $('msFrom').value = today.toISOString().slice(0, 10); $('msTo').value = addDays(today, 30).toISOString().slice(0, 10); form.scrollIntoView({ behavior: 'smooth', block: 'start' }); setTimeout(() => $('msName')?.focus(), 400); });
    $('msCancel').addEventListener('click', () => { form.hidden = true; });
    $('msKind').addEventListener('change', e => { $('msValL').textContent = e.target.value === 'pct' ? 'Percentual (%)' : 'Valor (R$)'; });
    $('msSave').addEventListener('click', () => {
      const n = $('msName').value.trim(), val = pnum($('msVal').value);
      document.querySelectorAll('#msForm .ctl').forEach(i => i.classList.remove('err'));
      if (!n) { $('msName').classList.add('err'); $('msName').focus(); toast('Dê um nome para a missão.'); return; }
      if (!(val > 0)) { $('msVal').classList.add('err'); $('msVal').focus(); toast('Informe o valor da recompensa.'); return; }
      if ($('msTo').value < $('msFrom').value) { $('msTo').classList.add('err'); toast('O fim precisa ser depois do início.'); return; }
      const br = s => s.split('-').reverse().join('/');
      MISSIONS.unshift({ id: 'm' + Date.now(), n, d: $('msDesc').value.trim() || 'Sem descrição.', from: br($('msFrom').value), to: br($('msTo').value), kind: $('msKind').value, val, st: 'Rascunho', done: 0, extra: 0, sales: 0 });
      render(); toast('Rascunho salvo.');
    });
    document.querySelectorAll('[data-mact]').forEach(b => b.addEventListener('click', () => {
      const m = MISSIONS.find(x => x.id === b.closest('[data-m]').dataset.m), a = b.dataset.mact;
      if (a === 'pub') { m.st = 'Ativa'; toast('Missão publicada.'); }
      if (a === 'end') { m.st = 'Encerrada'; toast('Missão encerrada.'); }
      if (a === 'del') { MISSIONS.splice(MISSIONS.indexOf(m), 1); toast('Rascunho excluído.'); }
      render();
    }));
  };

  // --- Funcionários ---
  const ROLES = [['Garçom', 'Digita a mesa, lê o QR do cliente e dá baixa no voucher.'], ['Caixa', 'Lê vouchers, dá baixa e confere as baixas do dia.'], ['Gerente', 'Vê e configura tudo, menos o plano.'], ['Analista', 'Vê os números e os clientes.']];
  const roleHelp = r => (ROLES.find(x => x[0] === r) || [])[1] || '';

  V.funcionarios = () => head('Funcionários', 'Crie o acesso do caixa, dos garçons e de quem mais usa o painel.', `<button class="btn btn-primary" id="stNew">${icon('plus')}Criar conta</button>`) + `
    <div class="card">${STAFF.map((s, i) => `<div class="item st-item" data-s="${i}"><span class="av" style="width:42px;height:42px">${initials(s.n)}</span><div class="item-body"><b>${esc(s.n)}</b><p>${esc(s.e)}</p>
      <div class="meta">${pill(s.r, s.owner ? 'dark' : '')}${pill(s.st === 'ACTIVE' ? 'Ativo' : 'Convite enviado', s.st === 'ACTIVE' ? 'ok' : 'warn')}</div></div>
      ${s.owner ? '' : `<div class="item-acts">${s.st === 'INVITED' ? '<button class="btn btn-ghost btn-sm" data-sact="resend">Reenviar</button>' : '<button class="btn btn-ghost btn-sm" data-sact="pass">Nova senha</button>'}<button class="btn btn-danger btn-sm" data-sact="rm">Remover</button></div>`}</div>`).join('')}</div>`;
  // senha definida pelo administrador (com mostrar/esconder e gerar)
  const PASS_MIN = 8;
  const passField = (label = 'Senha') => `<label class="field"><span>${label}</span><div class="pw-row"><input class="ctl" id="stPass" type="password" autocomplete="new-password" maxlength="64" placeholder="Mínimo de ${PASS_MIN} caracteres">
      <button type="button" class="btn btn-ghost btn-sm" id="stPassEye" aria-pressed="false">Mostrar</button><button type="button" class="btn btn-ghost btn-sm" id="stPassNew">Gerar</button></div>
      <small>Use pelo menos ${PASS_MIN} caracteres. A pessoa entra com essa senha.</small></label>`;
  const bindPassField = () => {
    const show = on => { $('stPass').type = on ? 'text' : 'password'; $('stPassEye').textContent = on ? 'Esconder' : 'Mostrar'; $('stPassEye').setAttribute('aria-pressed', on); };
    $('stPassEye').addEventListener('click', () => show($('stPass').type === 'password'));
    $('stPassNew').addEventListener('click', () => { $('stPass').value = newPass(); $('stPass').classList.remove('err'); show(true); });
    $('stPass').addEventListener('input', () => $('stPass').classList.remove('err'));
  };
  const checkPass = () => { const v = $('stPass').value; if (v.length >= PASS_MIN) return v; $('stPass').classList.add('err'); $('stPass').focus(); toast(`A senha precisa de pelo menos ${PASS_MIN} caracteres.`); return null; };
  // hash da senha para o teste (o login em entrar.html confere com o mesmo cálculo)
  const hashPass = async (email, pass) => {
    const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('mm-demo:' + email.toLowerCase() + ':' + pass));
    return [...new Uint8Array(buf)].map(x => x.toString(16).padStart(2, '0')).join('');
  };
  // janela de criar conta
  const openNewStaff = () => {
    openSheet('ok', sheetHead('ok', 'plus', 'Equipe', 'Criar conta', 'A pessoa entra com o email e a senha que você definir.') + `
      <div class="sh-form">
        <div class="field"><span>Papel</span><div class="role-pick" role="radiogroup" aria-label="Papel">${ROLES.map(([r], i) => `<label class="role-opt"><input type="radio" name="stRole" value="${r}" ${i ? '' : 'checked'}><span>${r}</span></label>`).join('')}</div><small id="stRoleHelp">${roleHelp('Garçom')}</small></div>
        <label class="field"><span>Nome</span><input class="ctl" id="stName" autocomplete="off" maxlength="60"></label>
        <label class="field"><span>Email (login)</span><input class="ctl" id="stMail" type="email" autocomplete="off" maxlength="80"></label>
        ${passField()}
      </div>
      <div class="sh-actions"><button class="btn btn-primary" data-go="stCreate">Criar conta</button><button class="btn btn-ghost" data-go="close">Cancelar</button></div>`);
    $('stName').focus();
    bindPassField();
    document.querySelectorAll('[name="stRole"]').forEach(x => x.addEventListener('change', () => { $('stRoleHelp').textContent = roleHelp(x.value); }));
  };
  // acesso pronto para mandar para a pessoa
  const accessSheet = (s, pass, title) => {
    const link = new URL('entrar.html?tipo=loja', location.href).href;
    const txt = `Seu acesso ao Trokado (${COMPANY.fant})\nEntrar: ${link}\nLogin: ${s.e}\nSenha: ${pass}`;
    openSheet('ok', sheetHead('ok', 'check', 'Equipe', title, `${esc(s.n)} · ${s.r}`) + `
      <div class="sh-box"><div class="line"><span>Entrar em</span><b>entrar.html</b></div><div class="line"><span>Login</span><b>${esc(s.e)}</b></div><div class="line"><span>Senha</span><b class="pw" id="accPass">${esc(pass)}</b></div></div>
      <p class="sh-note">${icon('info')}<span>Mande o acesso para a pessoa. A senha aparece só agora.</span></p>
      <div class="sh-actions"><button class="btn btn-primary" id="accCopy">${icon('copy')}Copiar acesso</button><button class="btn btn-ghost" data-go="close">Pronto</button></div>`);
    $('accCopy').addEventListener('click', () => (navigator.clipboard ? navigator.clipboard.writeText(txt) : Promise.reject()).then(() => toast('Acesso copiado.'), () => toast('Selecione e copie o acesso.')));
  };
  V.funcionarios.bind = () => {
    $('stNew').addEventListener('click', openNewStaff);
    document.querySelectorAll('[data-sact]').forEach(b => b.addEventListener('click', () => {
      const s = STAFF[+b.closest('[data-s]').dataset.s];
      if (b.dataset.sact === 'pass') {
        openSheet('ok', sheetHead('ok', 'lock', 'Equipe', 'Trocar senha', `${esc(s.n)} · ${esc(s.e)}`) + `<div class="sh-form">${passField('Nova senha')}</div>
          <div class="sh-actions"><button class="btn btn-primary" data-go="stPassSave" data-e="${esc(s.e)}">Salvar senha</button><button class="btn btn-ghost" data-go="close">Cancelar</button></div>`);
        $('stPass').focus(); bindPassField(); return;
      }
      if (b.dataset.sact === 'resend') return toast('Convite reenviado para ' + s.e + '.');
      openSheet('err', sheetHead('err', 'alert', 'Equipe', 'Remover ' + esc(s.n) + '?', 'A pessoa perde o acesso ao painel e ao caixa na hora.') + `<div class="sh-actions"><button class="btn btn-ghost" data-go="close">Cancelar</button><button class="btn btn-err" data-go="rmStaff" data-i="${STAFF.indexOf(s)}">Remover</button></div>`);
    }));
  };

  // --- Unidades ---
  V.unidades = () => head('Unidades', 'Depois que o certificado A1 da unidade (ou do CNPJ compartilhado) estiver cadastrado, o Trokado consulta a SEFAZ para confirmar o cupom.', `<button class="btn btn-primary" id="unNew">${icon('plus')}Nova unidade</button>`) + `
    <div class="grid-2">${UNITS.map(u => `<div class="item" style="margin:0" data-u="${u.id}"><span class="item-ic">${icon('store')}</span><div class="item-body"><b>${esc(u.n)}</b><p>${esc(u.rs)} · ${u.cnpj} · ${esc(u.city)}</p>
      <div class="meta">${pill(u.on ? 'Ativa' : 'Desativada', u.on ? 'ok' : '')}${u.a1 ? pill('A1 válido até ' + u.a1, 'info') : pill('Sem certificado A1', 'warn')}</div>
      <p style="margin-top:8px">${u.on ? (u.a1 ? 'Cashback ativo.' : 'Cashback ativo, mas os cupons ficam pendentes até o certificado ser cadastrado.') : 'Cupons desta unidade não geram cashback.'}</p>
      <div class="item-acts"><button class="btn btn-primary btn-sm" data-uact="a1">${icon('file')}Configurar certificado A1</button><button class="btn btn-ghost btn-sm" data-uact="edit">Editar</button><button class="btn ${u.on ? 'btn-danger' : 'btn-ghost'} btn-sm" data-uact="toggle">${u.on ? 'Desativar' : 'Ativar'}</button></div></div></div>`).join('')}</div>`;
  const unitForm = (u = {}) => `<div class="sh-form"><label class="field"><span>Nome da unidade</span><input class="ctl" id="unN" value="${esc(u.n || '')}"></label>
      <label class="field"><span>Razão social</span><input class="ctl" id="unRs" value="${esc(u.rs || '')}"></label>
      <label class="field"><span>CNPJ</span><input class="ctl" id="unCnpj" inputmode="numeric" value="${esc(u.cnpj || '')}" placeholder="00.000.000/0000-00"></label>
      <label class="field"><span>Cidade/UF</span><input class="ctl" id="unCity" value="${esc(u.city || '')}" placeholder="Fortaleza/CE"></label></div>`;
  V.unidades.bind = () => {
    $('unNew').addEventListener('click', () => openSheet('ok', sheetHead('ok', 'store', 'Unidades', 'Nova unidade', 'Depois cadastre o certificado A1 para validar os cupons.') + unitForm() + `<div class="sh-actions"><button class="btn btn-primary" data-go="unSave">Salvar unidade</button></div>`));
    document.querySelectorAll('[data-uact]').forEach(b => b.addEventListener('click', () => {
      const u = UNITS.find(x => x.id === b.closest('[data-u]').dataset.u), a = b.dataset.uact;
      if (a === 'edit') openSheet('ok', sheetHead('ok', 'store', 'Unidades', 'Editar ' + esc(u.n)) + unitForm(u) + `<div class="sh-actions"><button class="btn btn-primary" data-go="unSave" data-id="${u.id}">Salvar</button></div>`);
      if (a === 'a1') openSheet('info', sheetHead('info', 'file', 'Certificado A1', esc(u.n), 'Envie o arquivo .pfx do certificado e a senha dele. Ele é usado só para consultar a SEFAZ.') + `
        <div class="sh-form"><label class="field"><span>Arquivo do certificado (.pfx)</span><input class="ctl" id="a1File" type="file" accept=".pfx,.p12" style="padding-top:9px"></label>
        <label class="field"><span>Senha do certificado</span><input class="ctl" id="a1Pass" type="password" autocomplete="off"></label></div>
        <p class="sh-note">${icon('lock')}<span>O arquivo fica criptografado. Nem a equipe do Trokado vê a senha.</span></p>
        <div class="sh-actions"><button class="btn btn-primary" data-go="a1Save" data-id="${u.id}">Enviar certificado</button></div>`);
      if (a === 'toggle') { if (u.on) openSheet('warn', sheetHead('warn', 'alert', 'Unidades', 'Desativar ' + esc(u.n) + '?', 'Os cupons desta unidade deixam de gerar cashback.') + `<div class="sh-actions"><button class="btn btn-ghost" data-go="close">Cancelar</button><button class="btn btn-warn" data-go="unOff" data-id="${u.id}">Desativar</button></div>`); else { u.on = true; render(); toast(u.n + ' ativada.'); } }
    }));
  };

  // --- Chaves de API ---
  const newKey = () => 'opi_live_' + Array.from({ length: 32 }, () => 'abcdefghijkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789'[Math.floor(Math.random() * 56)]).join('');
  const showKey = k => openSheet('ok', sheetHead('ok', 'key', 'Chave de API', 'Copie a chave agora', 'Por segurança ela só aparece uma vez. Cole no OPIINA para vincular esta conta.') +
    `<div class="key-box" style="margin-top:16px"><span id="keyTxt">${k}</span><button data-go="copyKey">Copiar</button></div><div class="sh-actions"><button class="btn btn-primary" data-go="close">Já copiei</button></div>`);
  V.chaves = () => head('Chaves de API · OPIINA', 'Use no OPIINA para vincular esta conta. A chave aparece só uma vez.', `<button class="btn btn-primary" id="kyNew">${icon('plus')}Gerar chave</button>`) + `
    <div class="card"><div class="card-head"><h2>Chaves ativas</h2></div>${KEYS.map(k => `<div class="item" data-k="${k.id}"><span class="item-ic">${icon('key')}</span><div class="item-body"><b>Chave · opi_…${k.tail}</b><p>Criada em ${k.at}</p></div>
      <div class="item-acts" style="margin:0"><button class="btn btn-ghost btn-sm" data-kact="rot">${icon('refresh')}Rotacionar</button><button class="btn btn-danger btn-sm" data-kact="rev">Revogar</button></div></div>`).join('') || '<p class="empty">Nenhuma chave ativa.</p>'}</div>`;
  V.chaves.bind = () => {
    $('kyNew').addEventListener('click', () => { const k = newKey(); KEYS.unshift({ id: 'k' + Date.now(), tail: k.slice(-4), at: today.toLocaleDateString('pt-BR', { day: 'numeric', month: 'short', year: 'numeric' }).replace('.', '') }); render(); showKey(k); });
    document.querySelectorAll('[data-kact]').forEach(b => b.addEventListener('click', () => {
      const k = KEYS.find(x => x.id === b.closest('[data-k]').dataset.k);
      if (b.dataset.kact === 'rot') { const nk = newKey(); k.tail = nk.slice(-4); render(); showKey(nk); toast('Chave antiga desativada.'); }
      else openSheet('err', sheetHead('err', 'alert', 'Chave de API', 'Revogar esta chave?', 'O OPIINA para de funcionar com ela na hora.') + `<div class="sh-actions"><button class="btn btn-ghost" data-go="close">Cancelar</button><button class="btn btn-err" data-go="revoke" data-id="${k.id}">Revogar</button></div>`);
    }));
  };

  // --- Configurações ---
  V.configuracoes = () => head('Configurações', 'Dados cadastrais da empresa.') + `
    <div class="card" style="max-width:720px"><div class="form-grid">
      <label class="field full"><span>Razão social</span><input class="ctl" id="cfRs" value="${esc(COMPANY.rs)}"></label>
      <label class="field full"><span>Nome fantasia</span><input class="ctl" id="cfFant" value="${esc(COMPANY.fant)}"></label></div>
      <p class="muted" style="margin-top:14px;font-size:14px">Status: ${pill('Ativa', 'ok')} · <a class="back-link" style="margin:0" href="#configuracoes/plano">Plano e cobrança</a> · <a class="back-link" style="margin:0" href="#chaves">Chaves de API</a></p>
      <button class="btn btn-primary" id="cfSave" style="margin-top:16px">Salvar</button></div>`;
  V.configuracoes.bind = () => $('cfSave').addEventListener('click', () => {
    if (!$('cfFant').value.trim()) { $('cfFant').classList.add('err'); $('cfFant').focus(); toast('Informe o nome fantasia.'); return; }
    COMPANY.rs = $('cfRs').value.trim(); COMPANY.fant = $('cfFant').value.trim(); $('coName').textContent = COMPANY.fant; toast('Dados salvos.');
  });

  // --- Plano e cobrança ---
  const pUnits = () => PLANS[PLAN.pick].multi ? PLAN.units : 1;
  V.plano = () => {
    const cur = PLAN.current, p = PLANS[PLAN.pick], n = pUnits(), same = cur === PLAN.pick;
    return head('Plano e cobrança', 'Contrate, troque ou regularize sua assinatura. Os preços não são alterados pela empresa.') + `
      <div class="layout"><div class="stack">
        <div class="current"><span class="pg-ic">${icon('crown')}</span>
          <div class="cur-txt"><small>${cur ? 'Plano atual' : 'Status'}</small><b>${cur ? PLANS[cur].name : 'Sem plano'}</b><p>${cur ? 'Cobrança mensal pela plataforma de pagamento.' : 'Escolha um plano para liberar os recursos.'}</p></div>
          ${cur ? `<div class="cur-meta"><span>Valor mensal<strong>${brl(PLANS[cur].price * (PLANS[cur].multi ? PLAN.curUnits : 1))}/mês</strong></span></div>` : ''}</div>
        <div class="card"><div class="card-head"><div><h2>Planos</h2><p>Valores por unidade, cobrados todo mês.</p></div><a class="pill ok" href="planos.html#comparar">Comparar planos</a></div>
          <div class="plans-pick">${Object.entries(PLANS).map(([k, pl]) => `<label class="pk"><input type="radio" name="plano" value="${k}" ${PLAN.pick === k ? 'checked' : ''}><span class="pk-ok">${icon('check')}</span>
            ${k === cur ? pill('Plano atual', 'dark') : k === PLAN.landing ? pill('Selecionado na landing', 'ok') : pill(k === 'redes' ? 'Redes e franquias' : k === 'profissional' ? 'Mais completo' : 'Para começar')}
            <b>${pl.name}</b><span class="pk-price"><strong>${brl(pl.price).replace(',00', '')}</strong>/mês</span>
            <ul>${pl.feats.map(f => `<li>${icon('check')}${f}</li>`).join('')}</ul></label>`).join('')}</div></div>
        ${p.multi ? `<div class="card"><div class="card-head"><div><h2>Unidades</h2><p>No plano Redes cada unidade é cobrada separadamente. Você tem ${UNITS.length} cadastradas.</p></div></div>
          <div class="stepper"><button type="button" data-step="-1" aria-label="Menos uma" ${PLAN.units <= 2 ? 'disabled' : ''}>−</button><input id="plUnits" type="number" min="2" value="${PLAN.units}" aria-label="Unidades"><button type="button" data-step="1" aria-label="Mais uma">+</button></div></div>` : ''}
        ${cur ? `<div class="card" style="display:flex;justify-content:space-between;gap:16px;flex-wrap:wrap;align-items:center"><div><b style="color:var(--ink-deep)">Cancelar assinatura</b><p class="muted" style="font-size:14px">Os recursos param de funcionar no fim do período já pago.</p></div><button class="btn btn-danger" id="plCancel">Cancelar assinatura</button></div>` : ''}
      </div>
      <aside class="card summary"><div class="card-head" style="margin-bottom:12px"><h2>Resumo</h2>${pill(same ? 'Ativo' : cur ? 'Troca' : 'Novo plano', same ? 'ok' : 'warn')}</div>
        <div class="line"><span>Plano</span><b>${p.name}</b></div>
        <div class="line"><span>${brl(p.price)} × ${n} ${n > 1 ? 'unidades' : 'unidade'}</span><b>${brl(p.price * n)}/mês</b></div>
        <div class="total"><span>Valor mensal</span><strong>${brl(p.price * n)}<small>/mês</small></strong></div>
        <button class="btn btn-primary" id="plGo" style="width:100%;height:52px;margin-top:16px" ${same ? 'disabled' : ''}>${same ? 'Plano atual' : cur ? 'Trocar para o ' + p.name : 'Contratar ' + p.name}</button>
        <p class="muted" style="margin-top:10px;font-size:12.5px;text-align:center">${icon('lock', 'width:13px;height:13px;vertical-align:-2px')} Cancele quando quiser</p></aside>
      </div>`;
  };
  V.plano.bind = () => {
    document.querySelectorAll('input[name="plano"]').forEach(r => r.addEventListener('change', () => { PLAN.pick = r.value; qs.set('plano', r.value); history.replaceState(null, '', location.pathname + '?' + qs + location.hash); render(true); }));
    document.querySelectorAll('[data-step]').forEach(b => b.addEventListener('click', () => { PLAN.units = Math.max(2, PLAN.units + +b.dataset.step); render(true); }));
    const ui = $('plUnits'); if (ui) ui.addEventListener('change', () => { PLAN.units = Math.max(2, parseInt(ui.value, 10) || 2); render(true); });
    $('plGo').addEventListener('click', () => {
      const p = PLANS[PLAN.pick], n = pUnits();
      openSheet('ok', sheetHead('ok', 'crown', PLAN.current ? 'Trocar plano' : 'Novo plano', (PLAN.current ? 'Trocar para o ' : 'Contratar o ') + p.name + '?', PLAN.current ? 'O novo plano vale na hora.' : 'Os recursos são liberados assim que o plano for ativado.') +
        `<div class="sh-box"><div class="line"><span>Plano</span><b>${p.name}</b></div><div class="line"><span>Valor mensal</span><b>${brl(p.price * n)}/mês</b></div></div><div class="sh-actions"><button class="btn btn-primary" data-go="planGo">Confirmar</button><button class="btn btn-ghost" data-go="close">Voltar</button></div>`);
    });
    const c = $('plCancel'); if (c) c.addEventListener('click', () => openSheet('err', sheetHead('err', 'alert', 'Assinatura', 'Cancelar a assinatura?', 'O cashback para de funcionar no fim do período já pago.') + `<div class="sh-actions"><button class="btn btn-ghost" data-go="close">Manter</button><button class="btn btn-err" data-go="planCancel">Cancelar assinatura</button></div>`));
  };

  // --- Baixas do dia (histórico: quem lê o QR já dá a baixa na hora) ---
  V.baixas = () => {
    const lista = fila.all().filter(r => r.st === 'aprovado' && isToday(r.decidedAt)).reverse();
    const total = lista.reduce((a, r) => a + r.aprovado, 0), mesas = new Set(lista.filter(r => r.mesa).map(r => r.mesa)).size;
    return head('Baixas do dia', 'Cada voucher lido pelo garçom ou aqui no caixa já fica com baixa na hora. Aqui você confere o que foi usado hoje.', `<a class="btn btn-primary" href="#caixa">${icon('scan')}Ler QR aqui no caixa</a>`) + `
      <div class="kpi-row ap-kpis">
        <div class="kpi"><small>Baixas hoje</small><strong>${lista.length}</strong></div>
        <div class="kpi"><small>Cashback usado hoje</small><strong>${brl(total)}</strong></div>
        <div class="kpi"><small>Mesas atendidas</small><strong>${mesas}</strong></div>
      </div>
      <h2 class="ap-sec">Baixas de hoje</h2>
      <div class="card">${lista.length ? `<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Hora</th><th>Cliente</th><th>Mesa / quem deu baixa</th><th class="num">Cashback usado</th><th>Status</th></tr></thead><tbody>
        ${lista.map(r => `<tr><td>${hm(r.decidedAt)}</td><td><b>${esc(r.cliente)}</b><small>${r.code}</small></td><td>${r.mesa ? 'Mesa ' + esc(r.mesa) : '—'}<small>${esc(r.garcom)}</small></td><td class="num">${brl(r.aprovado)}</td><td>${pill('Usado', 'ok')}</td></tr>`).join('')}
        </tbody></table></div>` : '<p class="empty">' + bird('relax') + 'Nenhuma baixa hoje ainda.<br>Quando um voucher for lido, ele aparece aqui na hora.</p>'}</div>`;
  };

  // demonstração: o "leitor" pega o último QR gerado no app do cliente neste navegador (cliente.html → Usar cashback)
  const demoVoucher = () => {
    try { const v = JSON.parse(localStorage.getItem('mm-demo-ultimo-voucher')); if (v && Date.now() - v.at < 15 * 60000) return v; } catch (e) {}
    return { payload: 'MMV1:VCH-9R4D:c1:37.40', nome: CLIENTS[0].n };
  };

  // --- Validar no caixa ---
  V.caixa = () => `<div class="caixa-wrap"><div class="caixa-hero">${pill(GARCOM ? 'Garçom' : 'Caixa', 'dark')}<h1 style="font-size:clamp(28px,4vw,38px);font-weight:800;letter-spacing:-.04em;color:var(--ink-deep)">${GARCOM ? 'Usar cashback ou voucher na mesa' : 'Validar cashback ou voucher'}</h1>
      <p class="muted">Informe a mesa, leia o QR do cliente e dê a baixa. Todo uso fica ligado a uma mesa.</p></div>
    <div class="card stack">
      ${GARCOM
        // garçom: número da mesa + leitor. A unidade vem do cadastro dele (TODO: vir da autenticação).
        ? '<input type="hidden" id="cxUnit" value="u1"><input type="hidden" id="cxCode"><button id="cxGo" hidden></button>'
        : sel('cxUnit', 'Unidade deste caixa', UNITS.filter(u => u.on).map(u => [u.id, u.n]), 'u1')}
      <label class="field gm-mesa"><span>1. Número da mesa</span><input class="ctl" id="cxMesa" inputmode="text" maxlength="8" autocomplete="off" placeholder="Ex.: 12"></label>
      <div id="mpanel"></div>
      <p class="gm-step">2. Leia o QR Code de cada pessoa da mesa, um por vez</p>
      <div class="scan-box" id="cxScan"><span class="frame"></span><span class="line"></span><p id="cxHint">Toque em “Ler QR Code” e aponte para o celular do cliente</p></div>
      <button class="btn btn-primary" id="cxRead" style="height:${GARCOM ? 60 : 52}px">${icon('scan')}Ler QR Code</button>
      ${GARCOM ? '' : `<label class="field"><span>Conteúdo do QR (voucher ou cashback)</span><textarea class="ctl" id="cxCode" placeholder="Ou cole aqui o conteúdo lido pelo leitor do caixa"></textarea></label>
      <button class="btn btn-ghost" id="cxGo" style="height:52px">Ler voucher</button>`}
    </div></div>`;
  V.caixa.bind = () => {
    mesaPanelBind();
    $('cxMesa').addEventListener('input', e => { e.target.value = e.target.value.toUpperCase().replace(/[^A-Z0-9ÀÁÂÃÇÉÊÍÓÔÕÚ ]/g, ''); e.target.classList.remove('err'); });
    const needMesa = () => { if ($('cxMesa').value.trim()) return false; $('cxMesa').classList.add('err'); $('cxMesa').focus(); toast('Digite o número da mesa antes de ler o QR.'); return true; };
    $('cxRead').addEventListener('click', () => {
      if (needMesa()) return;
      $('cxHint').textContent = 'Lendo QR Code…';
      setTimeout(() => { $('cxCode').value = demoVoucher().payload; $('cxHint').textContent = 'QR Code lido'; $('cxGo').click(); }, 1200);
    });
    $('cxGo').addEventListener('click', () => {
      const raw = $('cxCode').value.trim(), m = raw.match(/VCH-[A-Z0-9]{4}/);
      if (needMesa()) return;
      const fail = (t, s) => openSheet('err', sheetHead('err', 'x', 'Não deu para dar baixa', t, s) + `<div class="sh-actions"><button class="btn btn-err" data-go="close">Entendi</button></div>`);
      if (!m) return fail('Voucher não encontrado', 'O conteúdo lido não é um voucher do Trokado.');
      const used = VOUCHERS.find(v => v.code === m[0]);
      if (used) { openSheet('warn', sheetHead('warn', 'alert', 'Aviso', 'Voucher já ' + used.st.toLowerCase(), `${used.code} · ${esc(used.c)} · ${brl(used.v)}`) + `<div class="sh-actions"><button class="btn btn-warn" data-go="close">Entendi</button></div>`); return; }
      // QR do cliente: MMV1:VCH-XXXX:cliente:valor[:vs=SERIE:un=LOJA] — com "vs" o pagamento é com voucher da carteira
      const parts = raw.split(':'), qv = parseFloat(parts[3]), vsM = raw.match(/:vs=(MM-[A-Z0-9]{8})/), unit = $('cxUnit').value;
      const mesa = $('cxMesa').value.trim();
      const dv = demoVoucher(), nome = dv.payload && dv.payload.includes(m[0]) ? dv.nome : CLIENTS[0].n;
      const val = qv > 0 ? qv : 37.40;
      const compra = compraField(mesa);
      if (vsM) return fail('Este QR é de um voucher', 'Voucher é validado em outra tela. Abra “Validar voucher” no menu.');
      const ap = mesaAPagar(mesa);
      if (ap === 0) return fail('A conta desta mesa já está coberta', 'Não falta nada para pagar, então não dá para usar mais cashback.');
      // o restaurante aceita até PROGRAM.maxRedeem de cashback por conta (soma de todos da mesa)
      // regras do programa na baixa (como no app real): mínimo, limite em R$ por conta e % da compra (precisa do consumo da mesa)
      const usado = cbUsadoMesa(mesa), base = consumoAll()[mesaKey(mesa)] || 0, resta = Math.max(0, r2(PROGRAM.maxRedeem - usado));
      if (val < PROGRAM.minRedeem) return fail('Abaixo do mínimo', `O mínimo para usar cashback aqui é ${brl(PROGRAM.minRedeem)}.`);
      if (PROGRAM.maxUse < 100 && !base) return fail('Falta o consumo da mesa', `Este restaurante deixa usar até ${PROGRAM.maxUse}% da compra em cashback. Digite o consumo da mesa e leia o QR de novo.`);
      const byPct = base ? Math.max(0, r2(Math.floor(base * PROGRAM.maxUse) / 100 - usado)) : Infinity;
      const caps = [{ v: resta, why: 'limite de cashback por conta' }, { v: byPct, why: `o restaurante aceita até ${PROGRAM.maxUse}% da compra` }, { v: ap, why: 'é o que falta pagar na mesa' }];
      const tight = caps.reduce((a, c) => (c.v < a.v ? c : a)), pode = r2(tight.v);
      if (pode < PROGRAM.minRedeem) return fail('Limite de cashback da mesa atingido', `Não dá para usar mais cashback nesta mesa: ${tight.why}${usado ? ' e já foram usados ' + brl(usado) : ''}.`);
      // acima do que o restaurante aceita (limite por conta ou o que falta pagar): não aceita, o cliente gera outro QR com o valor certo
      if (val > pode + 0.004) return fail('Valor acima do que o restaurante aceita', `O cliente pediu ${brl(val)}, mas o máximo agora é ${brl(pode)} (${tight.why}). Peça para ele gerar outro QR com até ${brl(pode)}.`);
      const uso = r2(val);
      openSheet('ok', sheetHead('ok', 'check', 'Cashback válido', esc(nome), `${m[0]} · ${unitName(unit)}`) + `
        <div class="sh-box"><div class="line"><span>Mesa</span><b class="ap-mesa">${esc(mesa)}</b></div><div class="line"><span>Valor que o cliente quer usar</span><b>${brl(val)}</b></div><div class="line"><span>Cashback que o restaurante aceita por conta</span><b>${brl(PROGRAM.maxRedeem)}</b></div>${PROGRAM.maxUse < 100 && base ? `<div class="line"><span>Limite pelo % da compra (${PROGRAM.maxUse}%)</span><b>${brl(Math.floor(base * PROGRAM.maxUse) / 100)}</b></div>` : ''}${usado ? `<div class="line"><span>Já usado nesta mesa</span><b>${brl(usado)}</b></div>` : ''}<div class="line"><span>Ainda pode usar nesta conta</span><b>${brl(pode)}</b></div>${mesaLines(mesa, uso)}</div>
        ${compra}
        <p class="sh-note">${icon('info')}<span>A baixa é feita na hora e o valor sai do saldo do cliente.</span></p>
        <div class="sh-actions"><button class="btn btn-primary" data-go="baixa" data-fonte="cashback" data-code="${m[0]}" data-v="${uso}" data-n="${esc(nome)}" data-mesa="${esc(mesa)}">${icon('check')}Dar baixa de ${brl(uso)}</button><button class="btn btn-ghost" data-go="close">Cancelar</button></div>`);
    });
  };

  // --- Validar voucher (tela própria: não se mistura com a leitura de cashback) ---
  // Aqui o voucher é conferido pelo QR do app ou pelo número de série, e o sistema checa validade, loja e saldo.
  V.voucher = () => `<div class="caixa-wrap"><div class="caixa-hero">${pill(GARCOM ? 'Garçom' : 'Caixa', 'dark')}<h1 style="font-size:clamp(28px,4vw,38px);font-weight:800;letter-spacing:-.04em;color:var(--ink-deep)">Validar voucher</h1>
      <p class="muted">Crédito que a empresa deu ao cliente. Leia o QR (ou digite o número de série), confira e dê a baixa. Cashback fica em “Validar cashback”.</p></div>
    <div class="card stack">
      ${GARCOM ? '<input type="hidden" id="cxUnit" value="u1">' : sel('cxUnit', 'Unidade deste caixa', UNITS.filter(u => u.on).map(u => [u.id, u.n]), 'u1')}
      <label class="field gm-mesa"><span>Mesa <em style="font-weight:400;color:var(--ink-3)">(opcional, para aparecer na conta da mesa)</em></span><input class="ctl" id="cxMesa" maxlength="8" autocomplete="off" placeholder="Ex.: 12"></label>
      <div id="mpanel"></div>
      <p class="gm-step">Leia o QR do voucher no celular do cliente</p>
      <div class="scan-box" id="cxScan"><span class="frame"></span><span class="line"></span><p id="cxHint">Toque em “Ler QR do voucher” e aponte para o celular do cliente</p></div>
      <button class="btn btn-primary" id="vcRead" style="height:${GARCOM ? 60 : 52}px">${icon('scan')}Ler QR do voucher</button>
      <p class="vc-or"><span>ou confira pelo número de série</span></p>
      <div class="grid-2" style="gap:12px"><label class="field"><span>Número de série</span><input class="ctl" id="vcSerial" autocomplete="off" maxlength="11" placeholder="MM-XXXXXXXX"></label>
      <label class="field"><span>Valor a usar</span><input class="ctl" id="vcValor" inputmode="decimal" autocomplete="off" placeholder="R$ 0,00"></label></div>
      <button class="btn btn-ghost" id="vcFind" style="height:52px">Buscar voucher</button>
    </div></div>`;
  V.voucher.bind = () => {
    mesaPanelBind();
    $('cxMesa').addEventListener('input', e => { e.target.value = e.target.value.toUpperCase().replace(/[^A-Z0-9ÀÁÂÃÇÉÊÍÓÔÕÚ ]/g, ''); });
    $('vcSerial').addEventListener('input', e => { e.target.value = e.target.value.toUpperCase().replace(/[^A-Z0-9-]/g, ''); e.target.classList.remove('err'); });
    const fail = (t, s) => openSheet('err', sheetHead('err', 'x', 'Não deu para dar baixa', t, s) + `<div class="sh-actions"><button class="btn btn-err" data-go="close">Entendi</button></div>`);
    // confere o voucher e abre a janela com os dados e o botão de baixa
    const show = (serial, val, token, nome) => {
      const unit = $('cxUnit').value, mesa = ($('cxMesa').value || '').trim(), ck = MMW.check(serial, null, val, unit);
      if (!ck.ok) return fail('Voucher não pode ser usado', ck.err);
      const v = ck.v, dono = MMW.userName(v.owner);
      const ap = mesa ? mesaAPagar(mesa) : Infinity;
      if (ap === 0) return fail('A conta desta mesa já está coberta', 'Não falta nada para pagar, então não dá para usar o voucher.');
      const pedido = val; val = r2(Math.min(val, ap));
      openSheet('ok', sheetHead('ok', 'check', 'Voucher válido', esc(dono), `${v.serial} · ${unitName(unit)}`) + `
        <div class="sh-box">${mesa ? `<div class="line"><span>Mesa</span><b class="ap-mesa">${esc(mesa)}</b></div>` : ''}<div class="line"><span>Saldo do voucher</span><b>${brl(v.saldo)}</b></div><div class="line"><span>Vale em</span><b>${esc(MMW.lojasTxt(v))}</b></div><div class="line"><span>Vence em</span><b>${MMW.fmt(v.validade)}</b></div><div class="line"><span>Valor a usar</span><b>${brl(val)}</b></div><div class="line"><span>Fica no voucher</span><b>${brl(v.saldo - val)}</b></div>${mesa ? mesaLines(mesa, val) : ''}</div>
        ${val < pedido ? `<p class="sh-note">${icon('alert')}<span>O cliente pediu ${brl(pedido)}, mas só ${brl(val)} será usado (é o que falta pagar na mesa).</span></p>` : ''}
        ${compraField(mesa)}
        <p class="sh-note">${icon('info')}<span>A baixa é feita na hora e o valor sai do saldo do voucher.</span></p>
        <div class="sh-actions"><button class="btn btn-primary" data-go="baixa" data-fonte="voucher" data-vs="${v.serial}" data-code="${token || v.serial}" data-v="${val}" data-n="${esc(dono)}" data-mesa="${esc(mesa)}">${icon('check')}Dar baixa de ${brl(val)}</button><button class="btn btn-ghost" data-go="close">Cancelar</button></div>`);
    };
    $('vcRead').addEventListener('click', () => {
      $('cxHint').textContent = 'Lendo QR Code…';
      setTimeout(() => {
        $('cxHint').textContent = 'QR Code lido';
        const raw = demoVoucher().payload, sm = raw.match(/:vs=(MM-[A-Z0-9]{8})/), tk = raw.match(/VCH-[A-Z0-9]{4}/);
        if (!sm) return fail('Este QR não é de voucher', 'É um QR de cashback. Abra “Validar cashback” no menu.');
        if (tk && VOUCHERS.find(v => v.code === tk[0])) return fail('Este QR já foi usado', 'Peça ao cliente para gerar um novo código no app.');
        const val = parseFloat(raw.split(':')[3]);
        show(sm[1], val > 0 ? val : 0, tk ? tk[0] : '');
      }, 1200);
    });
    $('vcFind').addEventListener('click', () => {
      const s = $('vcSerial').value.trim(), val = parseMoney($('vcValor').value);
      if (!/^MM-[A-Z0-9]{8}$/.test(s)) { $('vcSerial').classList.add('err'); $('vcSerial').focus(); toast('Digite o número de série completo (MM- e 8 letras ou números).'); return; }
      if (!(val > 0)) { $('vcValor').classList.add('err'); $('vcValor').focus(); toast('Digite o valor que o cliente quer usar.'); return; }
      show(s, val, '');
    });
  };

  // --- Resumo da mesa dentro dos leitores de QR: consumo, descontos já aplicados e quanto falta pagar ---
  let mpRefresh = null;
  // valor da compra para o relatório: se a mesa já tem consumo informado, usa ele e não pergunta de novo
  const compraField = m => { const c = m ? (consumoAll()[mesaKey(m)] || 0) : 0; return c > 0 ? `<p class="sh-note">${icon('info')}<span>Valor da compra no relatório: <b>${brl(c)}</b> (consumo da mesa).</span></p>` : `<label class="field"><span>Valor da compra (para o relatório)</span><input class="ctl" id="bxCompra" inputmode="decimal" autocomplete="off" placeholder="R$ 0,00"></label>`; };
  const cbUsadoMesa = m => r2(mesaUsos(m).filter(r => r.fonte !== 'voucher').reduce((a, r) => a + r.aprovado, 0));
  const mesaDesc = m => mesaUsos(m).reduce((a, r) => a + r.aprovado, 0);
  const mesaAPagar = m => { const c = consumoAll()[mesaKey(m)] || 0; return c > 0 ? Math.max(0, r2(c - mesaDesc(m))) : Infinity; };
  const mesaResumo = m => {
    const usos = mesaUsos(m), cons = consumoAll()[mesaKey(m)] || 0, desc = r2(mesaDesc(m)), pagar = Math.max(0, r2(cons - desc));
    return `<div class="mp-box"><div class="mp-h"><b>Mesa ${esc(mesaKey(m))}</b>${cons ? pill(pagar === 0 ? 'Conta coberta' : 'A pagar ' + brl(pagar), pagar === 0 ? 'ok' : 'warn') : pill('Informe o consumo', 'info')}</div>
      <label class="field"><span>Total consumido na mesa</span><input class="ctl" id="mpCons" inputmode="decimal" autocomplete="off" placeholder="R$ 0,00" value="${cons ? String(cons.toFixed(2)).replace('.', ',') : ''}"></label>
      <div class="sh-box mp-lines"><div class="line"><span>Consumido</span><b>${cons ? brl(cons) : '—'}</b></div>
        <div class="line"><span>Cashback já usado</span><b>− ${brl(usos.filter(r => r.fonte !== 'voucher').reduce((a, r) => a + r.aprovado, 0))}</b></div>
        <div class="line"><span>Voucher já usado</span><b>− ${brl(usos.filter(r => r.fonte === 'voucher').reduce((a, r) => a + r.aprovado, 0))}</b></div>
        <div class="line cm-total"><span>Falta pagar</span><b>${cons ? brl(pagar) : '—'}</b></div></div>
      <button type="button" class="btn btn-ghost btn-sm" data-fechar="${esc(mesaKey(m))}">Fechar conta da mesa ${esc(mesaKey(m))}</button><small class="muted">Feche quando o cliente pagar, para a próxima pessoa nessa mesa começar do zero.</small></div>`;
  };
  // liga o painel ao campo da mesa: aparece e atualiza quando a mesa muda ou depois de cada baixa
  const mesaPanelBind = () => {
    const box = $('mpanel'), inp = $('cxMesa'); if (!box || !inp) return;
    const render = () => {
      const m = inp.value.trim(); if (!m) { box.innerHTML = ''; return; }
      box.innerHTML = mesaResumo(m);
      const c = $('mpCons'); if (!c) return;
      c.addEventListener('input', () => { const all = consumoAll(), v = parseMoney(c.value); if (v > 0) all[mesaKey(m)] = v; else delete all[mesaKey(m)]; localStorage.setItem(CONSUMO_K, JSON.stringify(all)); const keep = c.value, p = box.querySelector('.mp-h'), l = box.querySelector('.mp-lines'); const t = document.createElement('div'); t.innerHTML = mesaResumo(m); p.innerHTML = t.querySelector('.mp-h').innerHTML; l.innerHTML = t.querySelector('.mp-lines').innerHTML; c.value = keep; });
    };
    box.addEventListener('click', e => { const b = e.target.closest('[data-fechar]'); if (!b) return; askFechar(b.dataset.fechar, render); });
    inp.addEventListener('input', render); mpRefresh = render; render();
  };
  // linhas extras nas janelas de baixa: consumo da mesa e quanto fica a pagar
  const mesaLines = (m, uso) => { const c = consumoAll()[mesaKey(m)] || 0; if (!m || !(c > 0)) return ''; const ap = mesaAPagar(m); return `<div class="line"><span>Consumo da mesa</span><b>${brl(c)}</b></div><div class="line"><span>Falta pagar agora</span><b>${brl(ap)}</b></div><div class="line"><span>Depois desta baixa</span><b>${brl(Math.max(0, r2(ap - uso)))}</b></div>`; };

  // --- Conta da mesa: quanto foi consumido, quanto saiu em cashback/voucher e quanto falta pagar ---
  // TODO(API): o consumo vem do PDV/comanda; aqui o garçom digita o total da mesa.
  const CONSUMO_K = 'mm-mesa-consumo';
  const consumoAll = () => { try { return JSON.parse(localStorage.getItem(CONSUMO_K)) || {}; } catch (e) { return {}; } };
  const mesaKey = m => String(m || '').trim().toUpperCase();
  // conta fechada: depois de fechar, a mesa começa do zero (outro cliente pode sentar na mesma mesa no mesmo dia)
  const CLOSE_K = 'mm-mesa-fechada';
  const fechadas = () => { try { return JSON.parse(localStorage.getItem(CLOSE_K)) || {}; } catch (e) { return {}; } };
  const fecharMesa = m => { const f = fechadas(), c = consumoAll(); f[mesaKey(m)] = Date.now(); localStorage.setItem(CLOSE_K, JSON.stringify(f)); delete c[mesaKey(m)]; localStorage.setItem(CONSUMO_K, JSON.stringify(c)); };
  const mesaUsos = m => fila.all().filter(r => r.st === 'aprovado' && isToday(r.decidedAt) && mesaKey(r.mesa) === mesaKey(m) && r.decidedAt > (fechadas()[mesaKey(m)] || 0));
  // fechar a conta da mesa: confirma com o resumo e, depois de fechar, diz quanto cobrar (igual ao app real)
  let afterFechar = null;
  const billBox = m => {
    const usos = mesaUsos(m), cons = consumoAll()[mesaKey(m)] || 0, cb = usos.filter(r => r.fonte !== 'voucher').reduce((a, r) => a + r.aprovado, 0), vc = usos.filter(r => r.fonte === 'voucher').reduce((a, r) => a + r.aprovado, 0);
    return { cons, cb, vc, pagar: cons > 0 ? Math.max(0, r2(cons - cb - vc)) : null, html: `<div class="sh-box"><div class="line"><span>Mesa</span><b class="ap-mesa">${esc(mesaKey(m))}</b></div><div class="line"><span>Consumido</span><b>${cons ? brl(cons) : '—'}</b></div><div class="line"><span>Cashback usado</span><b>− ${brl(cb)}</b></div><div class="line"><span>Voucher usado</span><b>− ${brl(vc)}</b></div><div class="line cm-total"><span>Cobrar do cliente</span><b>${cons ? brl(Math.max(0, r2(cons - cb - vc))) : '—'}</b></div></div>` };
  };
  const askFechar = (m, cb) => {
    afterFechar = cb || null; const b = billBox(m);
    openSheet('info', sheetHead('info', 'check', 'Mesa ' + esc(mesaKey(m)), 'Fechar a conta da mesa?', 'Confira o resumo. Depois de fechar, a mesa fica livre e a próxima leitura nela abre uma conta nova.') + b.html +
      `<div class="sh-actions"><button class="btn btn-primary" data-go="fecharok" data-mesa="${esc(mesaKey(m))}">Fechar conta</button><button class="btn btn-ghost" data-go="close">Voltar e ler mais QR</button></div>`);
  };
  const doFechar = m => {
    const b = billBox(m); fecharMesa(m);
    openSheet('ok', sheetHead('ok', 'check', 'Conta fechada', 'Mesa ' + esc(mesaKey(m)) + ' fechada', b.pagar !== null ? 'Cobre ' + brl(b.pagar) + ' do cliente na maquininha ou no caixa.' : 'Pronto. A mesa está livre para a próxima conta.', 'joinha') + b.html + '<div class="sh-actions"><button class="btn btn-primary" data-go="close">Ok</button></div>');
    if (afterFechar) afterFechar();
  };
  let contaMesa = '';
  const contaCard = m => {
    const usos = mesaUsos(m), cons = consumoAll()[mesaKey(m)] || 0;
    const cb = usos.filter(r => r.fonte !== 'voucher'), vc = usos.filter(r => r.fonte === 'voucher');
    const tcb = cb.reduce((a, r) => a + r.aprovado, 0), tvc = vc.reduce((a, r) => a + r.aprovado, 0), desc = r2(tcb + tvc);
    const pagar = Math.max(0, r2(cons - desc)), sobra = r2(desc - cons);
    const linhas = (l, tipo) => l.map(r => `<div class="line"><span>${tipo} · ${esc(r.cliente)} <small>${new Date(r.decidedAt).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}</small></span><b>− ${brl(r.aprovado)}</b></div>`).join('');
    return `<div class="card stack cm-card">
      <div class="cm-top"><div><small>Mesa</small><h2>${esc(mesaKey(m))}</h2></div>${cons ? pill(pagar === 0 ? 'Conta coberta' : 'A pagar', pagar === 0 ? 'ok' : 'warn') : pill('Informe o consumo', 'info')}</div>
      <label class="field"><span>Total consumido na mesa</span><input class="ctl" id="cmCons" inputmode="decimal" autocomplete="off" placeholder="R$ 0,00" value="${cons ? String(cons.toFixed(2)).replace('.', ',') : ''}"></label>
      <div class="sh-box cm-box">
        <div class="line"><span>Consumido</span><b>${cons ? brl(cons) : '—'}</b></div>
        ${linhas(cb, 'Cashback')}${linhas(vc, 'Voucher')}
        ${usos.length ? '' : '<div class="line"><span>Nenhum cashback ou voucher usado nesta mesa</span><b>—</b></div>'}
        <div class="line"><span>Total de desconto</span><b>− ${brl(desc)}</b></div>
        <div class="line cm-total"><span>Valor a pagar</span><b>${cons ? brl(pagar) : '—'}</b></div>
      </div>
      ${cons && sobra > 0.004 ? `<p class="sh-note">${icon('info')}<span>O desconto (${brl(desc)}) é maior que o consumo. Confira o total digitado.</span></p>` : ''}
      <p class="muted" style="font-size:13px;margin:0">Cashback e voucher saem do saldo do cliente na hora da baixa. O valor a pagar é o que o restaurante cobra do cliente.</p>
      <button type="button" class="btn btn-ghost" data-fechar="${esc(mesaKey(m))}">Fechar conta da mesa ${esc(mesaKey(m))}</button>
    </div>`;
  };
  V.conta = () => {
    const abertas = [...new Set(fila.all().filter(r => r.st === 'aprovado' && isToday(r.decidedAt) && r.mesa).map(r => mesaKey(r.mesa)))].filter(m => mesaUsos(m).length);
    return `<div class="caixa-wrap"><div class="caixa-hero">${pill(GARCOM ? 'Garçom' : 'Caixa', 'dark')}<h1 style="font-size:clamp(28px,4vw,38px);font-weight:800;letter-spacing:-.04em;color:var(--ink-deep)">Conta da mesa</h1>
      <p class="muted">Veja quanto a mesa consumiu, quanto saiu em cashback ou voucher e quanto falta pagar.</p></div>
      <div class="card stack"><label class="field gm-mesa"><span>Número da mesa</span><input class="ctl" id="cmMesa" maxlength="8" autocomplete="off" placeholder="Ex.: 12" value="${esc(contaMesa)}"></label>
      ${abertas.length ? `<div class="cm-chips"><small>Mesas com desconto hoje:</small>${abertas.map(m => `<button type="button" class="btn btn-ghost btn-sm" data-cm="${esc(m)}">Mesa ${esc(m)}</button>`).join('')}</div>` : ''}
      <button class="btn btn-primary" id="cmOpen" style="height:${GARCOM ? 56 : 48}px">Ver conta</button></div>
      <div id="cmOut">${contaMesa ? contaCard(contaMesa) : ''}</div></div>`;
  };
  V.conta.bind = () => {
    const show = m => {
      m = mesaKey(m); if (!m) { $('cmMesa').classList.add('err'); toast('Digite o número da mesa.'); return; }
      contaMesa = m; $('cmMesa').value = m; $('cmOut').innerHTML = contaCard(m); bindCons();
    };
    const bindCons = () => {
      const i = $('cmCons'); if (!i) return;
      i.addEventListener('input', () => { const all = consumoAll(), v = parseMoney(i.value); if (v > 0) all[mesaKey(contaMesa)] = v; else delete all[mesaKey(contaMesa)]; localStorage.setItem(CONSUMO_K, JSON.stringify(all)); const keep = i.value; $('cmOut').innerHTML = contaCard(contaMesa); const n = $('cmCons'); n.value = keep; n.focus(); n.setSelectionRange(keep.length, keep.length); bindCons(); });
    };
    $('cmOut').addEventListener('click', e => { const b = e.target.closest('[data-fechar]'); if (!b) return; askFechar(b.dataset.fechar, () => show(b.dataset.fechar)); });
    $('cmOpen').addEventListener('click', () => show($('cmMesa').value));
    $('cmMesa').addEventListener('keydown', e => { if (e.key === 'Enter') show($('cmMesa').value); });
    document.querySelectorAll('[data-cm]').forEach(b => b.addEventListener('click', () => show(b.dataset.cm)));
    bindCons();
  };

  // ================= ações das janelas =================
  // botões de ação que ficam na própria tela (Criar voucher, Baixar PDF…) usam o mesmo tratamento das janelas
  $('view').addEventListener('click', e => { const b = e.target.closest('[data-go]'); if (b && !b.disabled) onGo(e); });
  $('shBody').addEventListener('click', e => onGo(e));
  function onGo(e) {
    const b = e.target.closest('[data-go]'); if (!b) return;
    const go = b.dataset.go, id = b.dataset.id;
    const req = ids => { let ok = true; ids.forEach(i => { const el = $(i); const bad = !el.value.trim() || (el.type === 'email' && !/^\S+@\S+\.\S+$/.test(el.value)); el.classList.toggle('err', bad); if (bad && ok) { el.focus(); ok = false; } }); return ok; };
    if (go === 'fecharok') return doFechar(b.dataset.mesa);
    if (go === 'close') return closeSheet();
    if (go === 'copyKey') { navigator.clipboard?.writeText($('keyTxt').textContent).then(() => toast('Chave copiada.'), () => toast('Selecione e copie a chave.')); return; }
    if (go === 'invite') { if (!req(['inName', 'inMail'])) return; STAFF.push({ n: $('inName').value.trim(), e: $('inMail').value.trim(), r: $('inRole').value, st: 'INVITED' }); closeSheet(); render(); toast('Convite enviado.'); }
    if (go === 'rmStaff') { const s = STAFF.splice(+b.dataset.i, 1)[0]; saveStaff(); closeSheet(); render(true); toast(s.n + ' removido(a).'); }
    if (go === 'stCreate') {
      const r = (document.querySelector('[name="stRole"]:checked') || {}).value || 'Garçom';
      if (!req(['stName', 'stMail'])) return;
      const e = $('stMail').value.trim().toLowerCase();
      if (STAFF.some(x => x.e.toLowerCase() === e)) { $('stMail').classList.add('err'); $('stMail').focus(); toast('Já existe uma conta com esse email.'); return; }
      const pass = checkPass(); if (!pass) return;
      const s = { n: $('stName').value.trim().replace(/\s+/g, ' '), e, r, st: 'ACTIVE' };
      b.disabled = true;
      hashPass(e, pass).then(ph => { s.ph = ph; STAFF.push(s); saveStaff(); render(true); accessSheet(s, pass, 'Conta criada!'); }, () => { b.disabled = false; toast('Não deu para salvar a senha neste navegador.'); });
    }
    if (go === 'stPassSave') {
      const s = STAFF.find(x => x.e === b.dataset.e); if (!s) return;
      const pass = checkPass(); if (!pass) return;
      b.disabled = true;
      hashPass(s.e, pass).then(ph => { s.ph = ph; s.st = 'ACTIVE'; saveStaff(); render(true); accessSheet(s, pass, 'Senha trocada!'); }, () => { b.disabled = false; toast('Não deu para salvar a senha neste navegador.'); });
    }
    if (go === 'unSave') {
      if (!req(['unN', 'unRs', 'unCnpj', 'unCity'])) return;
      const data = { n: $('unN').value.trim().toUpperCase(), rs: $('unRs').value.trim().toUpperCase(), cnpj: $('unCnpj').value.trim(), city: $('unCity').value.trim() };
      if (id) Object.assign(UNITS.find(u => u.id === id), data); else UNITS.push({ id: 'u' + Date.now(), on: true, a1: null, ...data });
      closeSheet(); render(); toast(id ? 'Unidade atualizada.' : 'Unidade criada. Agora cadastre o certificado A1.');
    }
    if (go === 'a1Save') {
      if (!$('a1File').files.length) { $('a1File').classList.add('err'); toast('Escolha o arquivo .pfx do certificado.'); return; }
      if (!req(['a1Pass'])) return;
      UNITS.find(u => u.id === id).a1 = fmtD(addDays(today, 365)); closeSheet(); render(); toast('Certificado enviado e validado.');
    }
    if (go === 'unOff') { UNITS.find(u => u.id === id).on = false; closeSheet(); render(); toast('Unidade desativada.'); }
    if (go === 'revoke') { KEYS.splice(KEYS.findIndex(k => k.id === id), 1); closeSheet(); render(); toast('Chave revogada.'); }
    if (go === 'cbOff') { PROGRAM.on = false; closeSheet(); render(); toast('Programa desativado.'); }
    if (go === 'planGo') {
      const p = PLANS[PLAN.pick];
      PLAN.current = PLAN.pick; PLAN.curUnits = pUnits();
      $('sidePlan').textContent = 'Plano ' + p.name;
      render(true);
      openSheet('ok', sheetHead('ok', 'check', 'Tudo certo', 'Plano ' + p.name + ' ativo!', 'Os recursos já estão liberados.', 'festa') + `<div class="sh-actions"><button class="btn btn-primary" data-go="close">Fechar</button></div>`);
    }
    if (go === 'planCancel') { PLAN.current = null; $('sidePlan').textContent = 'Sem plano'; closeSheet(); render(true); toast('Assinatura cancelada.'); }
    if (go === 'rpCsv') return rpCsv();
    if (go === 'rpPdf') return rpPdf();
    if (go === 'vcNew') return vcNewSheet();
    if (go === 'vcStop') { MMW.stopRecorrencia(id); render(true); toast('Envio automático parado.'); return; }
    if (go === 'vcCreate') {
      const user = MMW.byEmail($('vcOwner').value), valor = parseMoney($('vcVal').value), data = $('vcDate').value;
      const bad = (el, m) => { $(el).classList.add('err'); $(el).focus(); toast(m); };
      if (!user) return bad('vcOwner', 'Esse e-mail não tem cadastro no Trokado.');
      if (!(valor > 0)) return bad('vcVal', 'Digite o valor do voucher.');
      if (!data || MMW.daysUntil(data) < 0) return bad('vcDate', 'A validade precisa ser de hoje em diante.');
      const alg = (document.querySelector('[name="vcLoja"]:checked') || {}).value === 'algumas';
      const lojas = alg ? [...document.querySelectorAll('[name="vcLojaId"]:checked')].map(x => x.value) : ['todas'];
      if (alg && !lojas.length) return toast('Marque pelo menos uma loja.');
      if ($('vcRec').checked) {
        const dia = parseInt($('vcDia').value, 10); if (!(dia >= 1 && dia <= 28)) return bad('vcDia', 'Escolha um dia entre 1 e 28.');
        MMW.addRecorrencia({ owner: user.id, valor, dia, meses: 3, lojas });
      }
      MMW.create({ owner: user.id, valor, validade: data, lojas });
      closeSheet(); render(true); toast(brl(valor) + ' enviados para ' + user.n + '.'); return;
    }
    if (go === 'baixa') {
      setTimeout(() => mpRefresh && mpRefresh(), 60);
      const v = +b.dataset.v || 37.40, code = b.dataset.code, nome = b.dataset.n, mesa = b.dataset.mesa || '', un = $('cxUnit').value;
      const fonte = b.dataset.fonte === 'voucher' ? 'voucher' : 'cashback', compra = $('bxCompra') ? parseMoney($('bxCompra').value || '') : (mesaUsos(mesa).length ? 0 : (consumoAll()[mesaKey(mesa)] || 0));   // consumo da mesa entra só na 1ª baixa da conta, para o relatório não somar a mesma compra duas vezes
      if (fonte === 'voucher') {
        const r = MMW.spend(b.dataset.vs, v, un);   // valida validade, loja e saldo e já desconta
        if (!r.ok) { openSheet('err', sheetHead('err', 'x', 'Não deu para dar baixa', 'Voucher não pode ser usado', r.err) + `<div class="sh-actions"><button class="btn btn-err" data-go="close">Entendi</button></div>`); return; }
      }
      VOUCHERS.unshift({ code, c: nome, v, u: un, st: 'Usado', dt: new Date().toLocaleString('pt-BR').slice(0, 17) });
      // grava a baixa (o app do cliente fica sabendo) e mostra no histórico e no relatório do dia
      fila.add({ id: 'ap' + Date.now(), code, cliente: nome, valor: v, mesa, garcom: GARCOM ? ME : 'No caixa', unidade: un, at: Date.now(), st: 'aprovado', aprovado: v, by: ME, decidedAt: Date.now(), fonte, voucher: fonte === 'voucher' ? b.dataset.vs : null, compra });
      if ($('cxCode')) $('cxCode').value = ''; $('cxHint').textContent = 'Toque em “Ler QR Code” e aponte para o celular do cliente';
      openSheet('ok', sheetHead('ok', 'check', 'Baixa feita', brl(v) + (fonte === 'voucher' ? ' de voucher' : ' de cashback'), `${esc(nome)}${mesa ? ' · Mesa ' + esc(mesa) : ''} · ${code}`, 'joinha') + `<div class="sh-actions"><button class="btn btn-primary" data-go="close">Ok</button></div>`);
    }
  }

  // ================= rotas =================
  const ROUTES = {
    painel: ['Operação', 'Dashboard'], clientes: ['Operação', 'Clientes'], cliente: ['Clientes', 'Cliente'], transacoes: ['Operação', 'Transações'], vouchers: ['Operação', 'Vouchers'],
    cupons: ['Operação', 'Cupons fiscais'], risco: ['Operação', 'Análise de risco'], cashback: ['Programa', 'Cashback'], missoes: ['Programa', 'Missões'],
    funcionarios: ['Equipe', 'Funcionários'], unidades: ['Equipe', 'Unidades'], chaves: ['Equipe', 'Chaves de API'], configuracoes: ['Equipe', 'Configurações'],
    plano: ['Configurações', 'Plano e cobrança'], caixa: ['Caixa', 'Validar no caixa'], baixas: ['Caixa', 'Baixas do dia'], relatorio: ['Operação', 'Relatório do caixa'], voucher: ['Caixa', 'Validar voucher'], conta: ['Caixa', 'Conta da mesa']
  };
  const route = { name: 'painel', param: null };
  const parse = () => {
    const h = location.hash.slice(1);
    if (h === 'configuracoes/plano') return GARCOM ? ['caixa', null] : CAIXA ? ['baixas', null] : ['plano', null];
    if (h.startsWith('clientes/')) return ['cliente', h.split('/')[1]];
    const name = ROUTES[h] && h !== 'cliente' && h !== 'plano' ? h : 'painel';
    if (GARCOM && !GARCOM_ROUTES.includes(name)) return ['caixa', null];
    if (CAIXA && !CAIXA_ROUTES.includes(name)) return ['baixas', null];
    return [name, null];
  };
  function render(keepScroll) {
    const y = scrollY;
    syncTop();
    $('view').innerHTML = `<section class="view on">${V[route.name](route.param)}</section>`;
    if (V[route.name].bind) V[route.name].bind(route.param);
    if (keepScroll) { $('view').firstElementChild.style.animation = 'none'; scrollTo(0, y); }
  }
  const go = () => {
    const [name, param] = parse();
    const changed = name !== route.name || param !== route.param;
    if (name === 'cliente' && param !== route.param) CTAB = 'geral';
    route.name = name; route.param = param;
    const [grp, title] = ROUTES[name];
    $('crumbGrp').textContent = grp; $('crumb').textContent = name === 'cliente' ? (CLIENTS.find(c => c.id === param) || {}).n || 'Cliente' : title;
    document.title = $('crumb').textContent + ' — Trokado';
    const navKey = name === 'cliente' ? 'clientes' : name === 'plano' ? 'configuracoes/plano' : name;
    document.querySelectorAll('[data-nav]').forEach(a => { if (a.dataset.nav === navKey) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    document.querySelectorAll('.dd > button').forEach(b => { if (b.parentElement.querySelector('.dd-m [aria-current]')) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); });
    openDd(null);
    $('topCaixa').hidden = name === 'caixa';
    closeSheet(); setMenu(false);
    render();
    if (changed) scrollTo(0, 0);
  };
  addEventListener('hashchange', go);

  // menu do topo (computador): montado a partir do menu lateral, com os mesmos links e permissões
  const MENU = [['Vendas', ['clientes', 'transacoes', 'relatorio', 'vouchers', 'cupons', 'risco']], ['Programa', ['cashback', 'missoes']], ['Caixa', ['caixa', 'baixas', 'conta', 'voucher']], ['Equipe', ['funcionarios', 'unidades']]];
  const pode = a => GARCOM ? a.matches('.caixa, .vnav') : CAIXA ? a.matches('.caixa, [data-g], [data-c]') : true;
  const lnk = k => { const a = document.querySelector(`.side-nav [data-nav="${k}"]`); return a && pode(a) ? a : null; };
  const item = a => { const c = a.cloneNode(true); c.className = ''; c.querySelectorAll('[id]').forEach(e => { e.removeAttribute('id'); e.dataset.risk = ''; }); c.removeAttribute('id'); return c.outerHTML; };
  const flat = (a, t) => `<a class="tn" href="${a.getAttribute('href')}" data-nav="${a.dataset.nav}">${t || a.textContent.trim()}</a>`;
  const equipe = GARCOM || CAIXA;
  $('tnav').innerHTML = (lnk('painel') ? flat(lnk('painel')) : '') + (equipe ? MENU.slice().sort((a, b) => (b[0] === 'Caixa') - (a[0] === 'Caixa')) : MENU).map(([t, ks]) => {
    const as = ks.map(lnk).filter(Boolean);
    return !as.length ? '' : equipe && t === 'Caixa' ? as.map(a => flat(a)).join('') : `<div class="dd"><button type="button" class="tn" aria-expanded="false">${t}${icon('chev')}</button><div class="dd-m" hidden>${as.map(item).join('')}</div></div>`;
  }).join('');
  if (!equipe) $('me').insertAdjacentHTML('beforebegin', `<div class="dd"><button type="button" class="top-ic" aria-expanded="false" aria-label="Ajustes">${icon('gear')}</button><div class="dd-m r" hidden>${['configuracoes', 'configuracoes/plano', 'chaves'].map(k => item(lnk(k))).join('')}${item($('navSuporte'))}</div></div>`);
  $('me').innerHTML = `<button type="button" class="me-b" aria-expanded="false" aria-label="Minha conta"><span class="me-av"></span><span><b></b><small></small></span></button><div class="dd-m r" hidden><a href="index.html" target="_blank" rel="noopener">${icon('ext')}Ver o site</a><a href="entrar.html?tipo=loja">${icon('logout')}Sair</a></div>`;
  function syncTop() { const m = $('me'); m.querySelector('.me-av').textContent = $('userAv').textContent; m.querySelector('b').textContent = $('userName').textContent; m.querySelector('small').textContent = equipe ? $('userRole').textContent : COMPANY.fant; }
  function openDd(d) { document.querySelectorAll('.dd').forEach(x => { const on = x === d; x.querySelector('.dd-m').hidden = !on; x.querySelector('button').setAttribute('aria-expanded', on); }); }
  document.querySelectorAll('.dd > button').forEach(b => b.addEventListener('click', () => openDd(b.getAttribute('aria-expanded') === 'true' ? null : b.parentElement)));
  document.addEventListener('click', e => { if (!e.target.closest('.dd') || e.target.closest('.dd-m a')) openDd(null); });
  document.addEventListener('keydown', e => { const b = e.key === 'Escape' && document.querySelector('.dd > button[aria-expanded="true"]'); if (b) { openDd(null); b.focus(); } });

  // menu no celular
  const setMenu = on => { document.body.classList.toggle('menu-open', on); $('menuBtn').setAttribute('aria-expanded', on); };
  $('menuBtn').addEventListener('click', () => setMenu(!document.body.classList.contains('menu-open')));
  $('scrim').addEventListener('click', () => setMenu(false));

  if (GARCOM) {
    document.body.classList.add('perfil-garcom');
    const g = meStaff || { n: 'Garçom' };
    $('userName').textContent = g.n; $('userRole').textContent = 'Garçom'; $('userAv').textContent = initials(g.n);
    if (parse()[0] === 'caixa' && location.hash !== '#caixa') history.replaceState(null, '', location.pathname + location.search + '#caixa');
  }
  if (CAIXA) {
    document.body.classList.add('perfil-caixa');
    const s = meStaff || { n: 'Caixa' };
    $('userName').textContent = s.n; $('userRole').textContent = 'Caixa'; $('userAv').textContent = initials(s.n);
    if (!location.hash || location.hash === '#painel') history.replaceState(null, '', location.pathname + location.search + '#baixas');
  }
  if (PLAN.current) $('sidePlan').textContent = 'Plano ' + PLANS[PLAN.current].name;
  updateRiskCount();
  go();
})();
