# DoceVida — o que foi melhorado

Resumo das mudanças feitas nesta revisão, sem remover produtos, ingredientes, imagens ou funcionalidades existentes.

## Experiência de compra
- **Catálogo mais direto**: busca no cardápio, ordenação (destaques, novidades, A–Z) e atalhos “Caixas e bolos” / “Doces avulsos”. Os resultados são agrupados e há estado vazio com sugestões.
- **Cards de caixa e bolo** compactos: foto, tamanhos, “a partir de”, preço por unidade e CTA que abre a montagem.
- **Montagem da caixa/bolo** em modal: tamanho, sabor, ingredientes (expansíveis), seleção de doces com contador, barra de progresso, preço atualizado e inclusão no carrinho com a personalização.
- **Ficha do doce**: ingredientes, alergênicos, disponibilidade, em quais caixas entra e atalho para montar a caixa com aquele doce.
- **Busca global**: doces, caixas, bolos e sabores; uma entrada por produto (não por tamanho), navegação por setas/Enter e abertura da caixa com o sabor escolhido.
- **Carrinho lateral**: quantidades, subtotal, aviso de que taxa/valor final são confirmados no atendimento e CTA para o checkout.
- **Checkout em 3 etapas** (dados → revisão → pronto) com indicador de progresso, validação, links legais e código de acompanhamento.

## Navegação e conteúdo
- Menu desktop enxuto com grupo “A DoceVida” e menu mobile em seções, com contatos e CTAs.
- Rodapé em 4 colunas (marca, Loja, A DoceVida, Atendimento), com endereço, e-mail, horário, FAQ e documentos legais.
- Nova página **/perguntas-frequentes** com respostas reais sobre pedido, pagamento, valores, retirada/entrega, prazo, restrições, acompanhamento e cupom.
- Home reorganizada: hero com selos de confiança, favoritos reais do cardápio, “Como pedir” em 3 passos, história, sustentabilidade, qualidade, feedback honesto e cardápio com atalhos.
- Rodapé e páginas institucionais mantidos; nenhum produto ou imagem removida.

## Performance, imagens e SEO
- Fotos institucionais baixadas do host externo e convertidas para **WebP local** (480/800/1200) em `public/images/institucional`; herói e textura do Doce de Ninho com recortes limpos, sem selo cortado.
- `srcset`/`sizes`, `loading="lazy"`, dimensões fixas e `fetchPriority` no herói.
- CSP do servidor sem host externo de imagens (`'self'`, `data:`, `blob:`).
- `usePageMeta` agora atualiza título, descrição, canônica, Open Graph e Twitter por rota; 404 com `noindex`; JSON-LD de padaria e site no `index.html`.

## Acessibilidade e detalhes
- Diálogos com foco preso, Esc, retorno de foco e bloqueio de rolagem.
- Botões e links com rótulos; ícones decorativos com `aria-hidden`; formulários com labels.
- Botão flutuante do WhatsApp escondido quando há menu, carrinho, busca ou ficha aberta (não cobre mais CTAs).
- Ajustes de alinhamento dos cards, do rodapé e do menu mobile; “x” nativo do campo de busca removido.

## Verificação
- `npm test`: 33 testes passando.
- `npm run server:test`: 31 testes passando.
- `npm run build`: compilação de produção sem erros.
- Auditoria em 390 px, 834 px e 1440 px nas 12 rotas: sem rolagem horizontal, imagens quebradas ou erros de console.
- Build de produção servido pela API testado (rotas SPA, CSP e API).

## Observações
- Preços de doces individuais, taxa de entrega e horário continuam dependendo da configuração da loja; o site não inventa valores.
- Para trocar fotos institucionais, mantenha os nomes `<chave>-480/800/1200.webp` em `public/images/institucional`.
