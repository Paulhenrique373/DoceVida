# Base de receitas — DoceVida

A base está em `src/data/recipes.js` e contém os 11 produtos do catálogo.

## Separação obrigatória

- `suggested`: formulações sugeridas para testes internos. Não são receitas originais confirmadas.
- `official`: começa como `null` em todos os produtos. Só preencher depois que a produção confirmar a ficha técnica real.
- `getSuggestedRecipe(productId)`: consulta interna da formulação sugerida.
- `getOfficialRecipe(productId)`: retorna somente receitas com `status: "confirmed"`.

O modal público de produtos consulta exclusivamente `getOfficialRecipe`. Portanto, enquanto não houver ficha oficial confirmada, o site mostra que os ingredientes oficiais estão em atualização e não publica os ingredientes das sugestões.

## Como cadastrar uma receita oficial

Depois de confirmar com a produção, substitua `official: null` do produto correspondente por uma estrutura como esta (use os dados reais, sem copiar os valores deste exemplo):

```js
official: {
  status: "confirmed",
  confirmedAt: "AAAA-MM-DD",
  yield: "rendimento real confirmado",
  ingredients: [
    { name: "ingrediente real", quantity: 0, unit: "g" }
  ],
  allergens: ["alergênico confirmado"],
  preparation: ["etapa real do preparo"]
}
```

Se a avaliação técnica confirmar que não há alergênicos a declarar, `allergens` pode ser `[]`. Não use lista vazia por falta de informação. Não preencha `official` com uma receita sugerida sem validação.

## Atenção às alegações

Os produtos chamados zero açúcar ou proteicos precisam de validação da composição e dos critérios legais antes de usar essas alegações como informação nutricional. A base não calcula tabela nutricional, validade ou conservação.
