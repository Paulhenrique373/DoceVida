/**
 * Base de fichas técnicas da DoceVida.
 *
 * IMPORTANTE:
 * - `suggested` contém somente formulações de referência para testes internos.
 * - `official` só pode ser preenchida após confirmação da receita realmente usada na produção.
 * - O site público deve consultar APENAS `official` (getOfficialRecipe).
 * - Não usar receitas sugeridas para declarar ingredientes, alergênicos, zero açúcar,
 *   teor proteico, informação nutricional, validade ou conservação ao consumidor.
 */
const rawRecords = [
  {
    productId: "doce-de-ninho",
    productName: "Doce de Ninho",
    suggested: {
      status: "suggested_not_verified",
      yield: "Aproximadamente 25 unidades",
      ingredients: [
        { name: "Leite condensado", quantity: 395, unit: "g" },
        { name: "Leite em pó integral", quantity: 100, unit: "g" },
        { name: "Manteiga sem sal", quantity: 20, unit: "g" },
        { name: "Leite em pó para cobertura", quantity: 30, unit: "g" },
      ],
      preparation: [
        "Misture o leite condensado, o leite em pó e a manteiga.",
        "Cozinhe em fogo baixo, mexendo até desgrudar do fundo da panela.",
        "Deixe esfriar, modele e passe no leite em pó.",
      ],
    },
    official: null,
  },
  {
    productId: "docinho-cacau-coco",
    productName: "Docinho de Cacau com Coco",
    suggested: {
      status: "suggested_not_verified",
      yield: "Aproximadamente 25 unidades",
      ingredients: [
        { name: "Leite condensado", quantity: 395, unit: "g" },
        { name: "Cacau em pó", quantity: 25, unit: "g" },
        { name: "Coco ralado", quantity: 50, unit: "g" },
        { name: "Manteiga sem sal", quantity: 20, unit: "g" },
        { name: "Coco ralado para cobertura", quantity: 30, unit: "g" },
      ],
      preparation: [
        "Misture o leite condensado e o cacau.",
        "Acrescente a manteiga e o coco ralado.",
        "Cozinhe até atingir ponto de enrolar.",
        "Deixe esfriar, modele e finalize com coco ralado.",
      ],
    },
    official: null,
  },
  {
    productId: "brigadeiro-morango-ninho",
    productName: "Brigadeiro de Morango com Ninho Desnatado",
    suggested: {
      status: "suggested_not_verified",
      yield: "Aproximadamente 25 unidades",
      ingredients: [
        { name: "Leite condensado", quantity: 395, unit: "g" },
        { name: "Leite em pó desnatado", quantity: 60, unit: "g" },
        { name: "Preparado de morango para uso culinário", quantity: 30, unit: "g" },
        { name: "Manteiga sem sal", quantity: 20, unit: "g" },
        { name: "Chocolate branco para cobertura", quantity: 50, unit: "g" },
      ],
      preparation: [
        "Misture o leite condensado e o leite em pó.",
        "Acrescente o preparado de morango e a manteiga.",
        "Cozinhe até desgrudar da panela.",
        "Deixe esfriar, modele e finalize com chocolate branco.",
      ],
      validationNotes: ["O tipo e a composição do preparado de morango precisam ser definidos e validados."],
    },
    official: null,
  },
  {
    productId: "brigadeiro-banana-zero",
    productName: "Brigadeiro de Banana Zero Açúcar",
    suggested: {
      status: "suggested_not_verified",
      yield: "Aproximadamente 20 unidades",
      ingredients: [
        { name: "Banana madura", quantity: 200, unit: "g" },
        { name: "Leite em pó desnatado", quantity: 60, unit: "g" },
        { name: "Cacau em pó 100%", quantity: 15, unit: "g" },
        { name: "Adoçante culinário", quantity: 20, unit: "g" },
        { name: "Farinha de aveia", quantity: 30, unit: "g" },
      ],
      preparation: [
        "Amasse as bananas.",
        "Misture os demais ingredientes.",
        "Leve ao fogo baixo, mexendo até engrossar.",
        "Deixe esfriar, modele e finalize com farinha de aveia tostada.",
      ],
      validationNotes: ["A alegação zero açúcar exige análise da composição final e atendimento aos critérios legais; esta formulação não está validada."],
    },
    official: null,
  },
  {
    productId: "beijinho-morango-zero",
    productName: "Beijinho de Morango Zero Açúcar",
    suggested: {
      status: "suggested_not_verified",
      yield: "Aproximadamente 20 unidades",
      ingredients: [
        { name: "Coco ralado sem açúcar", quantity: 150, unit: "g" },
        { name: "Morangos", quantity: 100, unit: "g" },
        { name: "Leite em pó desnatado", quantity: 100, unit: "g" },
        { name: "Adoçante culinário", quantity: 25, unit: "g" },
        { name: "Leite de coco", quantity: 50, unit: "ml" },
      ],
      preparation: [
        "Higienize e triture os morangos.",
        "Leve os morangos ao fogo para reduzir a umidade.",
        "Acrescente o coco, o leite em pó, o adoçante e o leite de coco.",
        "Mexa até obter consistência para modelar.",
        "Deixe esfriar e modele.",
      ],
      validationNotes: ["A alegação zero açúcar exige análise da composição final e atendimento aos critérios legais; esta formulação não está validada."],
    },
    official: null,
  },
  {
    productId: "brownie-proteico",
    productName: "Brownie Proteico",
    suggested: {
      status: "suggested_not_verified",
      yield: "Aproximadamente 12 pedaços",
      ingredients: [
        { name: "Ovos", quantity: 2, unit: "unidades" },
        { name: "Whey protein sabor chocolate", quantity: 60, unit: "g" },
        { name: "Cacau em pó 100%", quantity: 40, unit: "g" },
        { name: "Farinha de aveia", quantity: 80, unit: "g" },
        { name: "Banana amassada", quantity: 100, unit: "g" },
        { name: "Leite", quantity: 50, unit: "ml" },
        { name: "Chocolate meio amargo picado", quantity: 30, unit: "g" },
      ],
      preparation: [
        "Misture os ovos e a banana.",
        "Acrescente o leite.",
        "Incorpore a farinha, o cacau e o whey protein.",
        "Misture o chocolate picado.",
        "Coloque em uma forma e asse a 180 °C até o centro estar assado e úmido.",
      ],
      validationNotes: ["O teor de proteínas precisa ser calculado a partir das marcas e quantidades efetivamente utilizadas."],
    },
    official: null,
  },
  {
    productId: "muffin-banana-proteico",
    productName: "Muffin de Banana Proteico",
    suggested: {
      status: "suggested_not_verified",
      yield: "Aproximadamente 10 muffins",
      ingredients: [
        { name: "Bananas maduras", quantity: 200, unit: "g" },
        { name: "Ovos", quantity: 2, unit: "unidades" },
        { name: "Farinha de aveia", quantity: 100, unit: "g" },
        { name: "Whey protein", quantity: 50, unit: "g" },
        { name: "Leite", quantity: 100, unit: "ml" },
        { name: "Fermento químico", quantity: 10, unit: "g" },
        { name: "Canela em pó", quantity: 5, unit: "g" },
      ],
      preparation: [
        "Amasse as bananas.",
        "Misture os ovos e o leite.",
        "Acrescente a farinha, o whey e a canela.",
        "Incorpore o fermento.",
        "Distribua em forminhas e asse a 180 °C até dourar e passar no teste do palito.",
      ],
      validationNotes: ["O teor de proteínas precisa ser calculado a partir das marcas e quantidades efetivamente utilizadas."],
    },
    official: null,
  },
  {
    productId: "muffin-abacaxi",
    productName: "Muffin de Abacaxi",
    suggested: {
      status: "suggested_not_verified",
      yield: "Aproximadamente 10 muffins",
      ingredients: [
        { name: "Ovos", quantity: 2, unit: "unidades" },
        { name: "Farinha de trigo", quantity: 150, unit: "g" },
        { name: "Abacaxi picado", quantity: 100, unit: "g" },
        { name: "Açúcar", quantity: 100, unit: "g" },
        { name: "Leite", quantity: 80, unit: "ml" },
        { name: "Óleo", quantity: 40, unit: "ml" },
        { name: "Fermento químico", quantity: 10, unit: "g" },
      ],
      preparation: [
        "Misture os ovos, o açúcar, o leite e o óleo.",
        "Acrescente a farinha.",
        "Incorpore o abacaxi picado.",
        "Adicione o fermento.",
        "Distribua em forminhas e asse a 180 °C até dourar.",
      ],
    },
    official: null,
  },
  {
    productId: "biscoito-maca-canela",
    productName: "Biscoito de Maçã e Canela",
    suggested: {
      status: "suggested_not_verified",
      yield: "Aproximadamente 20 biscoitos",
      ingredients: [
        { name: "Farinha de aveia", quantity: 150, unit: "g" },
        { name: "Maçã ralada", quantity: 100, unit: "g" },
        { name: "Ovo", quantity: 1, unit: "unidade" },
        { name: "Açúcar mascavo", quantity: 50, unit: "g" },
        { name: "Manteiga", quantity: 30, unit: "g" },
        { name: "Canela em pó", quantity: 5, unit: "g" },
        { name: "Fermento químico", quantity: 5, unit: "g" },
      ],
      preparation: [
        "Misture a manteiga e o açúcar.",
        "Acrescente o ovo e a maçã.",
        "Incorpore a farinha, a canela e o fermento.",
        "Modele os biscoitos e asse a 180 °C até dourar.",
      ],
    },
    official: null,
  },
  {
    productId: "biscoito-coco-banana",
    productName: "Biscoito de Coco com Banana",
    suggested: {
      status: "suggested_not_verified",
      yield: "Aproximadamente 18 biscoitos",
      ingredients: [
        { name: "Bananas maduras", quantity: 200, unit: "g" },
        { name: "Coco ralado", quantity: 100, unit: "g" },
        { name: "Farinha de aveia", quantity: 100, unit: "g" },
        { name: "Ovo", quantity: 1, unit: "unidade" },
        { name: "Fermento químico", quantity: 5, unit: "g" },
      ],
      preparation: [
        "Amasse as bananas.",
        "Acrescente o ovo.",
        "Misture o coco e a farinha.",
        "Incorpore o fermento.",
        "Modele os biscoitos e asse a 180 °C até dourar.",
      ],
    },
    official: null,
  },
  {
    productId: "cookie-caseiro",
    productName: "Cookie Caseiro",
    suggested: {
      status: "suggested_not_verified",
      yield: "Aproximadamente 15 cookies",
      ingredients: [
        { name: "Farinha de trigo", quantity: 150, unit: "g" },
        { name: "Manteiga", quantity: 100, unit: "g" },
        { name: "Açúcar mascavo", quantity: 80, unit: "g" },
        { name: "Açúcar refinado", quantity: 50, unit: "g" },
        { name: "Ovo", quantity: 1, unit: "unidade" },
        { name: "Gotas de chocolate", quantity: 100, unit: "g" },
        { name: "Fermento químico", quantity: 5, unit: "g" },
        { name: "Essência de baunilha", quantity: 5, unit: "ml" },
      ],
      preparation: [
        "Misture a manteiga com os açúcares.",
        "Acrescente o ovo e a baunilha.",
        "Adicione a farinha e o fermento.",
        "Misture as gotas de chocolate.",
        "Modele e asse a 180 °C até as bordas dourarem.",
      ],
    },
    official: null,
  },
];

// Receitas confirmadas pela DoceVida (Livro de Receitas — lista de ingredientes).
// O site público mostra só os nomes dos ingredientes; quantidades e preparo ficam internos.
// Alergênicos declarados a partir dos ingredientes confirmados (leite, trigo/glúten, aveia e ovos).
const deriveAllergens = (ingredients) => {
  const names = ingredients.map(({ name }) => name.toLowerCase());
  const has = (re) => names.some((n) => re.test(n));
  const found = [];
  if (has(/leite(?! de coco)|manteiga|whey|chocolate branco/)) found.push("leite");
  if (has(/farinha de trigo/)) found.push("trigo (glúten)");
  if (has(/farinha de aveia/)) found.push("aveia");
  if (has(/\bovos?\b/)) found.push("ovos");
  return found;
};

const recipeRecords = rawRecords.map((record) => ({
  ...record,
  official: {
    status: "confirmed",
    yield: record.suggested.yield,
    ingredients: record.suggested.ingredients.map(({ name }) => ({ name })),
    allergens: deriveAllergens(record.suggested.ingredients),
  },
}));

export const recipeCatalog = recipeRecords;
export const getRecipeRecord = (productId) => recipeRecords.find((item) => item.productId === productId) || null;
export const getSuggestedRecipe = (productId) => getRecipeRecord(productId)?.suggested || null;

// Retorna somente uma ficha oficial explicitamente confirmada.
// O catálogo público exibe apenas fichas com status "confirmed".
export const getOfficialRecipe = (productId) => {
  const official = getRecipeRecord(productId)?.official;
  return official?.status === "confirmed" ? official : null;
};

export const recipeCatalogStats = {
  totalProducts: recipeRecords.length,
  suggestedRecipes: recipeRecords.filter((item) => item.suggested).length,
  confirmedOfficialRecipes: recipeRecords.filter((item) => item.official?.status === "confirmed").length,
  pendingOfficialRecipes: recipeRecords.filter((item) => !item.official || item.official.status !== "confirmed").length,
};
