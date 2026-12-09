/* Medição de audiência do site (Google Analytics 4) com aviso de cookies.
   COMO ATIVAR: coloque o ID de medição (ex.: 'G-XXXXXXXXXX') em GA_ID.
   Enquanto GA_ID estiver vazio, nada é carregado e o aviso de cookies não aparece.
   Nada é medido antes de a pessoa clicar em "Aceitar". */
(function () {
  var GA_ID = 'G-N6KRQW6X1M';
  if (!GA_ID) return;

  var KEY = 'mm-cookies', state = null;
  try { state = localStorage.getItem(KEY); } catch (e) {}

  window.dataLayer = window.dataLayer || [];
  function gtag() { dataLayer.push(arguments); }
  window.gtag = gtag;
  gtag('consent', 'default', { analytics_storage: 'denied', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' });

  var loaded = false;
  function carregar() {
    if (loaded) return; loaded = true;
    gtag('consent', 'update', { analytics_storage: 'granted' });
    var s = document.createElement('script');
    s.async = true; s.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA_ID;
    document.head.appendChild(s);
    gtag('js', new Date());
    gtag('config', GA_ID, { anonymize_ip: true });
  }
  function evento(nome, dados) { if (loaded) gtag('event', nome, dados || {}); }

  // Eventos que importam para vender: cliques no cadastro, contato enviado, ajuda, troca de público
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a) return;
    var h = a.getAttribute('href') || '';
    if (h.indexOf('assinar.html') === 0) {
      var m = h.match(/plano=([a-z]+)/);
      evento('clique_cadastro', { plano: m ? m[1] : 'sem_plano', pagina: location.pathname });
    } else if (h.indexOf('planos.html') === 0) evento('clique_planos', { pagina: location.pathname });
    else if (h.indexOf('ajuda-') === 0) evento('clique_ajuda', { destino: h });
    else if (h.indexOf('para-clientes.html') === 0 || h === 'index.html') evento('troca_publico', { destino: h });
    else if (h.indexOf('mailto:') === 0 || h.indexOf('wa.me') > -1) evento('clique_contato', { destino: h.slice(0, 30) });
  });
  document.addEventListener('submit', function (e) {
    if (e.target && e.target.matches && e.target.matches('[data-contato-form]')) evento('contato_enviado', { pagina: location.pathname });
  }, true);

  function salvar(v) { try { localStorage.setItem(KEY, v); } catch (e) {} }
  function aviso() {
    var b = document.createElement('div');
    b.className = 'ck'; b.setAttribute('role', 'dialog'); b.setAttribute('aria-label', 'Aviso de cookies');
    b.innerHTML = '<p>Usamos cookies para medir as visitas e melhorar o site. <a href="privacidade.html#cookies">Política de privacidade</a></p>' +
      '<div><button type="button" data-ck="no">Recusar</button><button type="button" data-ck="yes">Aceitar</button></div>';
    b.addEventListener('click', function (e) {
      var v = e.target.getAttribute && e.target.getAttribute('data-ck');
      if (!v) return;
      salvar(v); b.remove(); if (v === 'yes') carregar();
    });
    document.body.appendChild(b);
  }

  if (state === 'yes') carregar();
  else if (state !== 'no') {
    if (document.body) aviso(); else document.addEventListener('DOMContentLoaded', aviso);
  }
})();
