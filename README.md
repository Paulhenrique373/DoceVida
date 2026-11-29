# DoceVida — loja + API de pedidos

Frontend React (CRA/craco + Tailwind) e backend Node/Express com SQLite. O servidor valida e calcula tudo (preços, entrega, total); o navegador nunca é fonte de verdade.

## Como rodar

```bash
npm run install:all              # frontend + backend
cp server/.env.example server/.env   # ajuste os valores (nunca versione o .env)

# desenvolvimento: um comando liga API (4000) + site (3000)
npm run dev
# versão RÁPIDA (compilada, igual à do site no ar) em http://localhost:4000 — use para testar o jogo no celular
npm run prod
# (ou em 2 terminais: npm run server  /  npm start — sem a API ligada o pedido dá erro)

# produção (um só processo: API + site)
npm run build
NODE_ENV=production ORDER_TOKEN_SECRET=<32+ chars> npm run server
```

## Variáveis de ambiente (`server/.env.example`)
`NODE_ENV`, `PORT`, `DATABASE_PATH` (use disco persistente), `ORDER_TOKEN_SECRET` (**obrigatória em produção**, 32+ caracteres),
`CORS_ORIGINS`, `DELIVERY_FEE_CENTS` (vazio = "a combinar"), `SESSION_TTL_HOURS`, `TRUST_PROXY` (1 atrás de proxy/HTTPS).
No frontend, opcional: `REACT_APP_API_URL` (só se a API ficar em outro domínio).

## Área administrativa
1. Crie o primeiro usuário: `ADMIN_USERNAME=dono ADMIN_PASSWORD='senha-longa' ADMIN_ROLE=owner npm --prefix server run admin:create` (senha ≥ 10 caracteres; não há usuário padrão).
2. Acesse `/admin`. Perfis: `owner` (pedidos + preços/disponibilidade) e `staff` (pedidos).
3. Fluxo: pedidos novos chegam como **Recebido** → defina o total (se estiver "a confirmar") → **Confirmado** → **Em preparação** → **Concluído** (ou **Cancelado** até antes de concluir).

## Agenda de retirada/entrega
O site **não pede mais data nem horário** ao cliente: retirada e entrega são combinadas no atendimento. O servidor continua aceitando um agendamento **opcional** (`schedule` no pedido); quando enviado, ele é validado e a contagem do limite diário acontece dentro da mesma transação do pedido.
Regras **padrão assumidas** (ajuste em Admin → Agenda; só o perfil `owner` edita, `staff` consulta):
- antecedência mínima de **2 dias**; agendamento até **30 dias** à frente;
- atendimento de **segunda a sábado**; faixas **09h–12h** e **13h–17h**;
- limite de **10 pedidos por dia** (pedidos cancelados liberam a vaga); datas fechadas (feriados/folgas) editáveis;
- fuso `America/Sao_Paulo`.
Dias lotados aparecem como "agenda completa" para o cliente. O painel permite filtrar e ordenar pedidos pela data agendada.
Bancos criados antes da agenda são migrados automaticamente na inicialização (pedidos antigos ficam "sem data agendada").

## Experiência de compra (frontend)
- **Catálogo** (`/produtos`): busca instantânea no cardápio, ordenação, atalhos `#caixas` e `#doces`, cards de caixa/bolo com "a partir de" e preço por unidade, e fichas de doce com ingredientes, alergênicos e em quais caixas entram.
- **Montagem da caixa/bolo**: modal com tamanho, sabor, ingredientes e seleção de doces com contador e barra de progresso; o preço acompanha a escolha e o item entra no carrinho já personalizado.
- **Busca global**: procura por doces, caixas, bolos e sabores; navegação por teclado (↑/↓/Enter) e atalho para abrir a caixa com o sabor escolhido.
- **Carrinho e pedido**: carrinho lateral com quantidades e subtotal; checkout em três etapas (dados → revisão → pronto) com validação, código de acompanhamento e envio pelo WhatsApp da loja.
- **Conteúdo**: `/perguntas-frequentes` reúne as dúvidas reais (prazos, valores, entrega, ingredientes) e o rodapé organiza loja, institucional, atendimento e documentos legais.

## Imagens
Todas as fotos ficam em `public/images` (produtos em WebP 480/800/1200 e institucionais em `public/images/institucional`), servidas pelo próprio site com `srcset`/`sizes`, `loading="lazy"` e dimensões fixas para evitar layout shift. Não há dependência de host externo de imagens (a CSP só permite `'self'`, `data:` e `blob:`).

## Preços e entrega
O catálogo original não tem preços e o código avisa para não inventá-los. Por isso, pedidos com item sem preço (ou entrega sem taxa) ficam com total **"a confirmar"**; a loja define o total no painel antes de confirmar.
Cadastre os preços em Admin → Produtos (owner) e a taxa em `DELIVERY_FEE_CENTS`; a partir daí o total é calculado automaticamente no servidor.

## Endpoints
Públicos: `GET /api/catalog`, `GET /api/schedule`, `POST /api/orders` (cabeçalho `Idempotency-Key`), `GET /api/orders/:code` (cabeçalho `X-Order-Token`), `GET /api/health`.
Admin (cookie HttpOnly + `X-CSRF-Token`): `POST /api/admin/login|logout`, `GET /api/admin/me`, `GET /api/admin/orders`, `GET /api/admin/orders/:code`,
`PATCH /api/admin/orders/:code/status`, `PUT /api/admin/orders/:code/total`, `GET /api/admin/products`, `PATCH /api/admin/products/:id`, `GET|PUT /api/admin/schedule` (PUT: só `owner`).

## Armazenamento
SQLite (`better-sqlite3`, WAL): `products`, `settings` (regras da agenda), `orders` (com `scheduled_date`/`scheduled_slot`), `order_items` (preço congelado no momento da compra), `order_events` (histórico com data e administrador), `admins` (senha scrypt), `sessions`.
Faça backup periódico do arquivo em `DATABASE_PATH`.

## Testes
```bash
npm run server:test      # backend (31 testes)
npm test                 # frontend (33 testes)
npm run build            # build de produção
```

## Pendências que dependem de configuração externa
- Preços dos 11 doces individuais, taxa de entrega, e-mail e horário de atendimento (`src/config/site.js`). O WhatsApp já está configurado; e-mail e horário ficam ocultos no site até serem preenchidos.
- Fotos institucionais: substitua os arquivos em `public/images/institucional` mantendo os nomes `<chave>-480/800/1200.webp` (as chaves ficam em `src/config/images.js`).
- Pagamento online **não existe** (nenhum provedor integrado); o site não declara pagamentos.
- Estoque numérico não existe no catálogo; há apenas disponível/indisponível.
- Em produção use HTTPS (o cookie de sessão é `Secure`).
