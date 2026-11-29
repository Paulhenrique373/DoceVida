# DoceVida — execução local

## Iniciar no Termux

O projeto possui **dois processos**: o site React (porta 3000) e a API de pedidos (porta 4000). Para o calendário, a finalização e o registro dos pedidos funcionarem, os dois precisam ficar ativos.

Abra duas sessões/abas do Termux:

**Aba 1 — API e banco de pedidos**
```bash
cd ~/DoceVida/server
npm start
```

Aguarde a mensagem `DoceVida API em http://localhost:4000`.

**Aba 2 — site**
```bash
cd ~/DoceVida
npm start
```

Abra `http://localhost:3000`.

Se o projeto estiver em outra pasta, substitua `~/DoceVida` pelo caminho real. Não feche a sessão da API enquanto estiver testando compras.

## Se o `npm run install:all` mostrar erro no `better-sqlite3`

Pode ignorar. No Termux/Android esse pacote não compila, e o servidor já usa sozinho o SQLite que vem dentro do Node (Node 22.5 ou mais novo). Não precisa atualizar nem trocar o Node, só rodar `npm start` na pasta `server`. Um aviso "SQLite is an experimental feature" é normal.

## Verificar a API

Com os dois processos ativos, abra `http://localhost:4000/api/health`. A resposta esperada é:
```json
{"ok":true}
```

O catálogo, a agenda e os pedidos usam a API na porta 4000. Se ela estiver desligada, o site pode aparecer normalmente, mas não conseguirá carregar datas nem registrar compras.

## Preços e ingredientes

Os preços das caixas e dos bolos estão cadastrados no catálogo do servidor. Os preços individuais dos doces e a composição completa dos ingredientes/alergênicos não estão preenchidos para todos os produtos no arquivo recebido; não foram inventados. Cadastre esses dados no painel administrativo/servidor antes de divulgá-los como valores ou informações confirmadas.
