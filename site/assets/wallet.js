/* Muito Mais — vouchers da carteira (painel da empresa + app do cliente).
   PROTÓTIPO: os dados ficam no localStorage deste navegador, para o painel e o app conversarem.
   TODO(API): tudo isto vira tabela no banco. O voucher cai direto na conta do usuário, com número de série único,
   e a baixa/transferência são feitas no servidor (nunca no aparelho). */
(function () {
  var K = { v: 'mm-w-vouchers', r: 'mm-w-recorr', t: 'mm-w-transf', s: 'mm-w-seed2' };
  var rd = function (k, d) { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } };
  var wr = function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  var r2 = function (n) { return Math.round(n * 100) / 100; };
  var money = function (n) { return 'R$ ' + n.toFixed(2).replace('.', ',').replace(/\B(?=(\d{3})+(?!\d))/g, '.'); };

  // quem tem cadastro (mesmas pessoas do painel) e as lojas da empresa
  var USERS = [
    { id: 'c1', n: 'Mariana Costa', email: 'mariana.costa@email.com' }, { id: 'c2', n: 'Rafael Souza', email: 'rafael.souza@email.com' }, { id: 'c3', n: 'Juliana Alves', email: 'juliana.alves@email.com' },
    { id: 'c4', n: 'Pedro Henrique', email: 'pedro.henrique@email.com' }, { id: 'c5', n: 'Camila Rocha', email: 'camila.rocha@email.com' }, { id: 'c6', n: 'Bruno Martins', email: 'bruno.martins@email.com' },
    { id: 'c7', n: 'Larissa Melo', email: 'larissa.melo@email.com' }, { id: 'c8', n: 'Thiago Nunes', email: 'thiago.nunes@email.com' }, { id: 'c9', n: 'Fernanda Lima', email: 'fernanda.lima@email.com' }
  ];
  rd('mm-w-users', []).forEach(function (u) { if (!USERS.some(function (x) { return x.id === u.id; })) USERS.push(u); });
  var STORES = [{ id: 'u1', n: 'BELLA CENTRO' }, { id: 'u2', n: 'BELLA JARDINS' }, { id: 'u3', n: 'BELLA SHOPPING' }];
  var ME = 'c1';   // TODO: vir da conta logada
  var byEmail = function (e) { e = String(e || '').trim().toLowerCase(); return USERS.filter(function (u) { return u.email === e; })[0] || null; };
  var userEmail = function (id) { return (USERS.filter(function (u) { return u.id === id; })[0] || { email: '' }).email; };
  var userName = function (id) { return (USERS.filter(function (u) { return u.id === id; })[0] || { n: String(id || '').indexOf('@') >= 0 ? id : '—' }).n; };
  var storeName = function (id) { return (STORES.filter(function (u) { return u.id === id; })[0] || { n: '—' }).n; };

  var iso = function (d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); };
  var parse = function (s) { var p = String(s).split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); };
  var startOfDay = function (d) { var x = new Date(d); x.setHours(0, 0, 0, 0); return x; };
  var addMonths = function (d, n) {
    var x = new Date(d.getFullYear(), d.getMonth() + n, 1), last = new Date(x.getFullYear(), x.getMonth() + 1, 0).getDate();
    x.setDate(Math.min(d.getDate(), last)); return x;
  };
  var fmt = function (s) { return parse(s).toLocaleDateString('pt-BR'); };
  var daysUntil = function (s) { return Math.round((startOfDay(parse(s)) - startOfDay(new Date())) / 864e5); };

  var all = function () { return rd(K.v, []); };
  var save = function (l) { wr(K.v, l); };
  var recs = function () { return rd(K.r, []); };
  var transfers = function () { return rd(K.t, []); };

  var serial = function (list) {
    var A = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', s;
    do { s = 'MM-' + Array.apply(null, Array(8)).map(function () { return A[Math.floor(Math.random() * A.length)]; }).join(''); }
    while (list.some(function (v) { return v.serial === s; }));
    return s;
  };

  // Ativo / Usado (saldo zerado) / Vencido (passou da validade — não pode ser usado)
  var status = function (v) {
    if (v.saldo <= 0.004) return 'Usado';
    if (daysUntil(v.validade) < 0) return 'Vencido';
    if (v.pendCode) return 'Aguardando resgate';   // enviado por QR/código, ainda ninguém resgatou
    if (v.pendEmail) return 'Aguardando cadastro';   // enviado para um e-mail que ainda não tem conta
    return 'Ativo';
  };

  function create(o) {
    var l = all(), v = {
      serial: serial(l), owner: o.owner, valor: r2(o.valor), saldo: r2(o.valor), validade: o.validade,
      lojas: o.lojas && o.lojas.length ? o.lojas : ['todas'], origem: o.origem || 'empresa', de: o.de || null,
      criado: new Date().toISOString(), recorrencia: o.recorrencia || null
    };
    l.unshift(v); save(l); return v;
  }

  // recorrência: "enviar todo dia N" — o sistema gera o voucher sozinho na data
  function addRecorrencia(o) {
    var now = new Date(), day = Math.min(28, Math.max(1, o.dia | 0)), nxt;
    nxt = new Date(now.getFullYear(), now.getMonth(), day);
    if (startOfDay(nxt) < startOfDay(now)) nxt = addMonths(new Date(now.getFullYear(), now.getMonth(), day), 1);
    if (o.proxima) nxt = parse(o.proxima);
    var l = recs(), r = { id: 'rc' + Date.now().toString(36), owner: o.owner, valor: r2(o.valor), dia: o.dia, meses: o.meses || 3, lojas: o.lojas, proxima: iso(nxt), ativo: true };
    l.unshift(r); wr(K.r, l); return r;
  }
  function stopRecorrencia(id) { var l = recs(); l.forEach(function (r) { if (r.id === id) r.ativo = false; }); wr(K.r, l); }
  function runDue() {
    var l = recs(), n = 0, today = startOfDay(new Date());
    l.forEach(function (r) {
      var guard = 0;
      while (r.ativo && startOfDay(parse(r.proxima)) <= today && guard++ < 24) {
        create({ owner: r.owner, valor: r.valor, validade: iso(addMonths(parse(r.proxima), r.meses)), lojas: r.lojas, origem: 'recorrencia', recorrencia: r.id });
        var p = parse(r.proxima); r.proxima = iso(addMonths(new Date(p.getFullYear(), p.getMonth(), Math.min(r.dia, 28)), 1)); n++;
      }
    });
    if (n) wr(K.r, l); return n;
  }
  var scheduled = function (owner) {
    return recs().filter(function (r) { return r.ativo && r.owner === owner; }).sort(function (a, b) { return a.proxima < b.proxima ? -1 : 1; });
  };

  var mine = function (owner) { return all().filter(function (v) { return v.owner === owner; }); };
  var balance = function (owner) {
    return r2(mine(owner).filter(function (v) { return status(v) === 'Ativo'; }).reduce(function (a, v) { return a + v.saldo; }, 0));
  };
  var valeEm = function (v, unit) { return v.lojas.indexOf('todas') >= 0 || !unit || v.lojas.indexOf(unit) >= 0; };
  var lojasTxt = function (v) { return v.lojas.indexOf('todas') >= 0 ? 'Todas as lojas' : v.lojas.map(storeName).join(', '); };

  // transferência: só voucher (cashback nunca), só para quem tem cadastro, pode ser parcial
  function transfer(from, to, valor, ser) {
    var l = all(), v = l.filter(function (x) { return x.serial === ser && x.owner === from; })[0], dest = null, pend = null;
    valor = r2(valor);
    if (!v) return { ok: false, err: 'Voucher não encontrado.' };
    if (String(to).indexOf('@') >= 0) {
      dest = byEmail(to);
      if (!dest) { pend = String(to).trim().toLowerCase(); if (!/^\S+@\S+\.\S+$/.test(pend)) return { ok: false, err: 'Digite um e-mail válido.' }; }
    } else dest = USERS.filter(function (u) { return u.id === to; })[0] || null;
    if (!dest && !pend) return { ok: false, err: 'Digite um e-mail válido.' };
    if ((dest && dest.id === from) || (pend && pend === userEmail(from))) return { ok: false, err: 'Escolha outra pessoa.' };
    if (status(v) !== 'Ativo') return { ok: false, err: status(v) === 'Vencido' ? 'Voucher vencido não pode ser transferido.' : 'Este voucher já foi usado.' };
    if (!(valor > 0)) return { ok: false, err: 'Digite o valor.' };
    if (valor > v.saldo + 0.004) return { ok: false, err: 'Você tem só ' + money(v.saldo) + ' neste voucher.' };
    v.saldo = r2(v.saldo - valor); save(l);
    // quem ainda não tem conta recebe um voucher "reservado" no e-mail dele; cai na conta quando ele se cadastrar
    var nv = create({ owner: dest ? dest.id : null, valor: valor, validade: v.validade, lojas: v.lojas, origem: 'transferencia', de: userName(from) });
    var l2 = all(); l2.forEach(function (x) { if (x.serial === nv.serial) { x.deSerial = v.serial; x.deId = from; if (pend) x.pendEmail = pend; } }); save(l2);
    var t = transfers(); t.unshift({ at: Date.now(), de: from, para: dest ? dest.id : pend, valor: valor, origem: v.serial, destino: nv.serial, pendente: !!pend }); wr(K.t, t.slice(0, 300));
    return { ok: true, novo: nv, pendente: !!pend, para: dest ? dest.n : pend };
  }
  var pendingBy = function (from) { return all().filter(function (x) { return (x.pendEmail || x.pendCode) && x.deId === from && (status(x) === 'Aguardando cadastro' || status(x) === 'Aguardando resgate'); }); };
  // quem mandou pode desfazer enquanto a pessoa não criou a conta: o valor volta para o voucher de origem
  function cancelPending(from, ser) {
    var l = all(), p = l.filter(function (x) { return x.serial === ser && (x.pendEmail || x.pendCode) && x.deId === from; })[0];
    if (!p) return { ok: false, err: 'Este envio já foi recebido ou não existe.' };
    var src = l.filter(function (x) { return x.serial === p.deSerial; })[0];
    if (src) src.saldo = r2(src.saldo + p.saldo);
    save(l.filter(function (x) { return x.serial !== ser; }));
    var t = transfers(); t.unshift({ at: Date.now(), de: from, para: p.pendEmail || null, codigo: p.pendCode || null, valor: p.saldo, origem: p.deSerial, destino: ser, cancelado: true }); wr(K.t, t.slice(0, 300));
    return { ok: true, valor: p.saldo };
  }
  // quando alguém cria conta com um e-mail que tem voucher reservado, tudo cai na conta dele

  // transferência por QR Code / código: o valor sai do voucher e fica reservado num código; quem resgatar primeiro recebe
  function codeGen(l) {
    var A = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', c;
    do { c = 'TR-' + Array.apply(null, Array(6)).map(function () { return A[Math.floor(Math.random() * A.length)]; }).join(''); }
    while (l.some(function (x) { return x.pendCode === c; }));
    return c;
  }
  function gift(from, valor, ser) {
    var l = all(), v = l.filter(function (x) { return x.serial === ser && x.owner === from; })[0];
    valor = r2(valor);
    if (!v) return { ok: false, err: 'Voucher não encontrado.' };
    if (status(v) !== 'Ativo') return { ok: false, err: status(v) === 'Vencido' ? 'Voucher vencido não pode ser transferido.' : 'Este voucher já foi usado.' };
    if (!(valor > 0)) return { ok: false, err: 'Digite o valor.' };
    if (valor > v.saldo + 0.004) return { ok: false, err: 'Você tem só ' + money(v.saldo) + ' neste voucher.' };
    v.saldo = r2(v.saldo - valor); save(l);
    var nv = create({ owner: null, valor: valor, validade: v.validade, lojas: v.lojas, origem: 'transferencia', de: userName(from) });
    var code = codeGen(all()), l2 = all();
    l2.forEach(function (x) { if (x.serial === nv.serial) { x.deSerial = v.serial; x.deId = from; x.pendCode = code; } }); save(l2);
    return { ok: true, novo: nv, code: code };
  }
  function normCode(c) {
    c = String(c || '').toUpperCase(); var m = c.match(/TR-?([A-Z0-9]{6})/); return m ? 'TR-' + m[1] : (/^[A-Z0-9]{6}$/.test(c.trim()) ? 'TR-' + c.trim() : '');
  }
  function redeem(code, id) {
    var c = normCode(code); if (!c) return { ok: false, err: 'Código inválido. Ele tem o formato TR-XXXXXX.' };
    var l = all(), p = l.filter(function (x) { return x.pendCode === c; })[0];
    if (!p) return { ok: false, err: 'Código não encontrado ou já resgatado.' };
    if (status(Object.assign({}, p, { pendCode: null })) === 'Vencido') return { ok: false, err: 'Este voucher venceu em ' + fmt(p.validade) + '.' };
    var proprio = p.deId === id;
    if (proprio) {   // quem enviou resgatando o próprio código = desfazer o envio
      var r = cancelPending(id, p.serial); return r.ok ? { ok: true, proprio: true, valor: r.valor } : r;
    }
    var t = transfers(); t.unshift({ at: Date.now(), de: p.deId, para: id, valor: p.saldo, origem: p.deSerial, destino: p.serial, codigo: c });
    wr(K.t, t.slice(0, 300));
    l.forEach(function (x) { if (x.serial === p.serial) { x.owner = id; delete x.pendCode; delete x.deId; } }); save(l);
    return { ok: true, v: p, de: p.de };
  }
  function claimFor(email, id) {
    email = String(email || '').trim().toLowerCase(); var l = all(), n = 0;
    l.forEach(function (x) { if (x.pendEmail === email) { x.owner = id; delete x.pendEmail; delete x.deId; n++; } });
    if (n) save(l); return n;
  }
  function register(email, name) {
    email = String(email || '').trim().toLowerCase();
    var u = byEmail(email);
    if (!u) {
      u = { id: 'c' + Date.now().toString(36), n: name, email: email };
      var ex = rd('mm-w-users', []); ex.push(u); wr('mm-w-users', ex); USERS.push(u);
    }
    return { user: u, recebidos: claimFor(email, u.id) };
  }

  // checagem para usar no caixa/mesa (a regra de validade e de loja vive aqui)
  function check(ser, owner, valor, unit) {
    var v = all().filter(function (x) { return x.serial === ser; })[0];
    if (!v) return { ok: false, err: 'Voucher não encontrado.' };
    if (owner && v.owner !== owner) return { ok: false, err: 'Este voucher é de outra conta.' };
    var st = status(v);
    if (st === 'Vencido') return { ok: false, err: 'Voucher vencido desde ' + fmt(v.validade) + '. Não pode ser usado.' };
    if (st === 'Usado') return { ok: false, err: 'Este voucher já foi usado.' };
    if (st === 'Aguardando resgate') return { ok: false, err: 'Este voucher ainda não foi resgatado (o código de transferência não foi usado).' };
    if (st === 'Aguardando cadastro') return { ok: false, err: 'Este voucher ainda não foi recebido (a pessoa não criou a conta).' };
    if (!valeEm(v, unit)) return { ok: false, err: 'Este voucher não vale nesta loja (vale em: ' + lojasTxt(v) + ').' };
    if (valor > v.saldo + 0.004) return { ok: false, err: 'Saldo do voucher: ' + money(v.saldo) + '.' };
    return { ok: true, v: v };
  }
  function spend(ser, valor, unit) {
    var c = check(ser, null, valor, unit); if (!c.ok) return c;
    var l = all(); l.forEach(function (x) { if (x.serial === ser) x.saldo = r2(x.saldo - valor); }); save(l);
    return { ok: true, v: c.v };
  }

  // exemplo para a demonstração: a Mariana tem um voucher ativo, um vencido e um agendado
  function seed() {
    if (rd(K.s, 0)) return; wr(K.s, 1);
    var t = new Date();
    var a = create({ owner: 'c1', valor: 1500, validade: iso(addMonths(t, 3)), lojas: ['todas'], origem: 'empresa' });
    var venc = create({ owner: 'c1', valor: 200, validade: iso(new Date(t.getFullYear(), t.getMonth() - 1, 10)), lojas: ['u1'], origem: 'empresa' });
    create({ owner: 'c6', valor: 300, validade: iso(addMonths(t, 2)), lojas: ['u1', 'u2'], origem: 'empresa' });
    var d = new Date(t); d.setDate(d.getDate() + 2);
    addRecorrencia({ owner: 'c1', valor: 1000, dia: Math.min(28, d.getDate()), meses: 3, lojas: ['todas'], proxima: iso(d) });
  }
  seed(); runDue();

  window.MMW = {
    USERS: USERS, byEmail: byEmail, userEmail: userEmail, STORES: STORES, ME: ME, userName: userName, storeName: storeName,
    all: all, mine: mine, status: status, create: create, balance: balance, transfer: transfer, gift: gift, redeem: redeem, check: check, spend: spend,
    pendingBy: pendingBy, cancelPending: cancelPending, claimFor: claimFor, register: register, recs: recs, addRecorrencia: addRecorrencia, stopRecorrencia: stopRecorrencia, runDue: runDue, scheduled: scheduled, transfers: transfers,
    lojasTxt: lojasTxt, valeEm: valeEm, fmt: fmt, daysUntil: daysUntil, iso: iso, addMonths: addMonths, parse: parse
  };
})();
