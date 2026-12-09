/* Formulário "Fale com a gente".
   Para ativar o WhatsApp, coloque o número só com dígitos, com DDI e DDD, em `whatsapp`
   (ex.: '5585999999999'). Enquanto estiver vazio, a mensagem sai por e-mail.
   Usa delegação de evento porque a home remonta as seções com Vue. */
(function () {
  var CONTATO = { whatsapp: '', email: 'atendimento@devmais.com' };

  function rotular() {
    document.querySelectorAll('[data-ct-label]').forEach(function (el) {
      el.textContent = CONTATO.whatsapp ? 'Falar pelo WhatsApp' : 'Enviar mensagem';
    });
  }
  rotular();
  document.addEventListener('DOMContentLoaded', rotular);
  window.addEventListener('load', function () { rotular(); setTimeout(rotular, 1500); });

  document.addEventListener('submit', function (e) {
    var form = e.target;
    if (!form || !form.matches || !form.matches('[data-contato-form]')) return;
    e.preventDefault();
    var f = new FormData(form);
    var nome = (f.get('nome') || '').toString().trim();
    var rest = (f.get('restaurante') || '').toString().trim();
    if (!nome || !rest) { (form.elements[nome ? 'restaurante' : 'nome']).focus(); return; }
    var texto = [
      'Olá! Quero conhecer o Muito Mais para o meu restaurante.',
      '',
      'Nome: ' + nome,
      'Restaurante: ' + rest,
      'Unidades: ' + f.get('unidades'),
      'Plano de interesse: ' + f.get('plano')
    ].join('\n');
    if (CONTATO.whatsapp) {
      window.open('https://wa.me/' + CONTATO.whatsapp + '?text=' + encodeURIComponent(texto), '_blank', 'noopener');
    } else {
      location.href = 'mailto:' + CONTATO.email + '?subject=' + encodeURIComponent('Quero conhecer o Muito Mais') + '&body=' + encodeURIComponent(texto);
    }
  });
})();
