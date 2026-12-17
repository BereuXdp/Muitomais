# Deploy do site Muito Mais

Guia para publicar a pasta `site/` em https://muitomais.app. A pasta é um site estático (HTML, CSS e JS), sem build.

## 1. O que publicar

Publicar **todo o conteúdo de `site/`** na raiz do domínio. Não publicar `DEPLOY.md` nem a pasta `Referencias/`.

Hoje o muitomais.app responde com uma versão antiga. Só estes arquivos soltos já estão certos no ar: `robots.txt`, `sitemap.xml`, `llms.txt` e `google281948e899e50158.html`. Todas as páginas abaixo precisam subir:

`index.html`, `para-clientes.html`, `planos.html`, `assinar.html`, `entrar.html`, `ajuda-restaurantes.html`, `ajuda-clientes.html`, `privacidade.html`, `termos.html`, `404.html`, mais as pastas `assets/` e `brand/`.

As rotas do sistema (`/api`, `/app`, `/empresa`, `/admin`) não fazem parte desta pasta. Se continuarem no mesmo domínio, mantenha essas rotas apontando para o sistema atual.

## 2. Configuração do servidor (nginx)

Hoje, qualquer endereço que não existe devolve a home com status 200. Isso gera páginas duplicadas no Google. Sugestão para o bloco do site estático:

```nginx
root /caminho/para/site;
index index.html;

# endereços sem .html (links antigos e digitados à mão)
location = /planos    { return 301 /planos.html; }
location = /entrar    { return 301 /entrar.html; }
location = /assinar   { return 301 /assinar.html; }

# o que não existe vira 404 de verdade
error_page 404 /404.html;
location / { try_files $uri $uri/ =404; }

# compressão
gzip on;
gzip_types text/css application/javascript image/svg+xml application/xml text/plain;

# cache
location ~* \.(webp|png|svg|woff2)$ { expires 30d; add_header Cache-Control "public"; }
location ~* \.(css|js)$            { expires 1h; }
```

Observações:
- O `/app` do sistema antigo não deve ser capturado por este bloco. Ajuste conforme a sua configuração atual.
- Há um Caddy na frente do nginx. Confira se ele repassa o status 404 sem trocá-lo por 200.

## 3. Ativar o que depende de configuração

| O que | Onde | Como |
|---|---|---|
| WhatsApp no formulário "Fale com a gente" | `assets/contato.js`, constante `whatsapp` | Número só com dígitos, com DDI e DDD (ex.: `5585999999999`). Vazio = a mensagem sai por e-mail. |
| Medição de visitas (Google Analytics 4) | `assets/analytics.js`, constante `GA_ID` | **Já configurado** com o ID `G-N6KRQW6X1M` (propriedade "Muito Mais"). A medição só começa depois que a pessoa aceita o aviso de cookies. |
| Validação de NFC-e no plano Essencial | Sistema (backend) | O site e a lista de recursos do painel (`assets/empresa.js`) já dizem que o Essencial inclui. Falta liberar o recurso para esse plano no sistema. |

Eventos medidos quando a pessoa aceita os cookies: `clique_cadastro` (com o plano), `clique_planos`, `clique_ajuda`, `troca_publico`, `clique_contato` e `contato_enviado`.

## 4. Conferir depois do deploy

1. `https://muitomais.app/` mostra "Cashback direto no cupom do seu restaurante", com as seções "O problema" e "Fale com a gente".
2. Cada página acima abre (status 200) e uma página inexistente, como `/qualquer-coisa`, mostra a 404 com status **404**.
3. `view-source` da home tem `rel="canonical"`, `og:image` e os blocos `application/ld+json`.
4. `https://muitomais.app/brand/og.png` abre a imagem de compartilhamento.
5. Colar o link da home no WhatsApp mostra a prévia com a imagem.
6. `https://muitomais.app/sitemap.xml` lista todas as páginas, incluindo `privacidade.html` e `termos.html`.
7. Search Console: reenviar o sitemap e testar a verificação.
8. No celular, a home não rola para o lado e o formulário abre o e-mail (ou o WhatsApp, se ativado).

## Vouchers, carteira e transferências (o que o back-end precisa fazer)

Hoje tudo isso roda no navegador (arquivo `site/assets/wallet.js`, dados em `localStorage`). Para valer de verdade, o servidor precisa:

- **Voucher:** cada um com **número de série único no banco** (`MM-XXXXXXXX`), dono, valor, saldo, validade (padrão 3 meses), lojas onde vale e origem (empresa, recorrência ou transferência). Voucher vencido não pode ser usado nem transferido.
- **Criação pelo admin:** o dono é buscado pelo **e-mail** entre quem tem cadastro. Recorrência ("todo dia 30") precisa de um job diário que gera o voucher na data (dia limitado a 1–28).
- **Transferência:** valor parcial (abate do voucher original e cria um novo, com a mesma validade e lojas). Cashback **não** transfere. Registrar quem mandou, quem recebeu, valor e data.
- **Transferir para qualquer pessoa:** se o e-mail ainda não tem conta, o novo voucher fica **reservado** (status "Aguardando cadastro", não pode ser usado) e passa para a conta quando a pessoa se cadastra com o mesmo e-mail. Quem mandou pode **desfazer** o envio enquanto estiver reservado (o valor volta ao voucher de origem). Sugestão: avisar o destinatário por e-mail e definir um prazo para reservas não resgatadas. Vale pensar em limite de transferências por mês/valor contra comércio paralelo.
- **Transferir por QR Code / código:** o valor sai do voucher e vira um voucher reservado com um código `TR-XXXXXX` (status "Aguardando resgate", sem dono e sem poder ser usado). O QR leva ao link `/cliente.html?resgatar=TR-XXXXXX`. O primeiro que resgatar fica com ele, e o código só vale uma vez. Quem gerou pode desfazer enquanto ninguém resgatou (resgatar o próprio código também desfaz). No servidor: código único e imprevisível, resgate atômico (sem dupla resgate), limite de tentativas por usuário para evitar adivinhação e registro de quem enviou e quem recebeu.
- **Baixa:** na tela "Validar voucher" (sem mesa) e, para cashback, em "Validar no caixa" (com mesa obrigatória). A baixa marca o voucher como usado no servidor e valida validade, loja e saldo.
- **Relatório do caixa:** filtro por dia, planilha e PDF, com cliente, mesa, valor da compra, cashback usado, cashback gerado e voucher usado.
- **Conta da mesa** (garçom e caixa): consumo da mesa, cashback e voucher usados e valor a pagar. Hoje o garçom digita o total consumido; no sistema real ele deve vir do PDV/comanda. O voucher só entra na conta da mesa se a mesa for informada na baixa (campo opcional).
- **Regras de cashback na mesa:** o restaurante aceita até um valor de cashback **por conta** (soma de todos os clientes da mesa); acima disso, ou acima do que falta pagar, a baixa é **recusada** (o cliente gera outro QR com o valor certo). "Fechar conta da mesa" reinicia a mesa; no sistema real isso deve vir da comanda do PDV. O valor da compra do relatório usa o consumo da mesa (só na 1ª baixa da conta, para não somar duas vezes).
