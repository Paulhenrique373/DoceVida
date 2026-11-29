# Como colocar a DoceVida no ar (Render)

O site e o servidor de pedidos sobem juntos, em um único serviço. Os pedidos ficam num banco (SQLite) guardado em um **disco permanente**: sem ele, os pedidos somem a cada atualização.

## Antes de começar
- Uma conta no **GitHub** e uma conta na **Render** (render.com).
- A pasta do projeto, **sem** a pasta `node_modules`.
- A Render cobra pelo plano que permite disco permanente. Confira o valor atual no site deles.

## Passo a passo
1. No GitHub, crie um repositório **privado** e envie os arquivos do projeto (o arquivo `render.yaml` precisa estar na raiz).
2. Na Render: **New → Blueprint** e escolha o repositório. Ela lê o `render.yaml` sozinha.
3. Quando pedir, preencha:
   - `ADMIN_BOOTSTRAP_USERNAME`: o usuário do painel da loja (ex.: `docevida`).
   - `ADMIN_BOOTSTRAP_PASSWORD`: uma senha longa (mínimo 10 caracteres).
   - `DELIVERY_FEE_CENTS` (opcional): taxa de entrega em centavos. Vazio = "a combinar".
4. Clique em **Apply** e espere o primeiro deploy terminar (alguns minutos).
5. Abra o endereço que a Render mostrar. Confira `endereço/api/health`: deve responder "ok".
6. Entre no painel da loja em `endereço/admin` com o usuário e a senha do passo 3.
7. Depois de entrar, **apague** `ADMIN_BOOTSTRAP_PASSWORD` nas variáveis da Render.

## Preços e disponibilidade
Os preços dos produtos ficam no painel da loja. Os doces são vendidos dentro das caixas e dos bolos, que já têm preço por tamanho.

## Cupons do jogo
As regras ficam em `server/src/rewards.js` (fase 5, 10%, 7 dias). Mudou? Altere lá e faça um novo deploy.

## Endereço próprio (opcional)
Na Render: **Settings → Custom Domains** e siga as instruções para apontar seu domínio.

## Backup
O banco fica em `/var/data/docevida.db`. Ative os backups de disco da Render ou baixe uma cópia de tempos em tempos.
