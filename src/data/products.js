// Cardápio da DoceVida — baseado nos destaques "Sobremesas" do Instagram @docevidaoficiall.
// Preços, ingredientes, pesos e alergênicos seguem pendentes até serem confirmados (não inventar).
// Fotos: public/images/produtos/<slug>-{480,800,1200}.webp (proporção original 3:2, 1536x1024).
const IMG_DIR = "/images/produtos";
export const PHOTO_WIDTH = 1200;
export const PHOTO_HEIGHT = 800;
const photo = (slug, alt) => ({
    image: `${IMG_DIR}/${slug}-800.webp`,
    imageSrcSet: [480, 800, 1200].map((w) => `${IMG_DIR}/${slug}-${w}.webp ${w}w`).join(", "),
    imageAlt: alt,
});
const base = { price: null, category: null, ingredients: [], allergens: [], sizes: [], available: true, featured: false, tags: [], isNew: false };

export const products = [
    {
        ...base,
        id: "doce-de-ninho",
        ...photo("doce-de-ninho", "Quatro brigadeiros de Ninho cobertos de leite em pó em forminhas marrons, um deles mordido mostrando o recheio cremoso, sobre uma tábua de madeira"),
        name: "Doce de Ninho",
        description: "Brigadeiro de Ninho artesanal, cremoso e com o sabor marcante do leite em pó. O queridinho da DoceVida.",
        featured: true,
    },
    {
        ...base,
        id: "docinho-cacau-coco",
        ...photo("docinho-cacau-coco", "Quatro docinhos de chocolate com coco ralado por cima em forminhas marrons, um deles mordido, ao lado de um coco aberto"),
        name: "Docinho de Cacau com Coco",
        description: "Um dos queridinhos do público: docinho de cacau com coco, enrolado à mão.",
    },
    {
        ...base,
        id: "brigadeiro-morango-ninho",
        ...photo("brigadeiro-morango-ninho", "Brigadeiros rosados cobertos com chocolate branco e morango desidratado, um mordido mostrando o recheio de morango, com morangos frescos ao redor"),
        name: "Brigadeiro de Morango com Ninho Desnatado",
        description: "Brigadeiro de morango feito com ninho desnatado, enrolado à mão.",
    },
    {
        ...base,
        id: "brigadeiro-banana-zero",
        ...photo("brigadeiro-banana-zero", "Brigadeiros de banana cobertos com farelo crocante dourado, um mordido mostrando o recheio cremoso, com bananas e rodelas de banana ao redor"),
        name: "Brigadeiro de Banana Zero Açúcar",
        description: "Os novos brigadeiros de banana, sem açúcar.",
        tags: ["Zero açúcar"],
        isNew: true,
    },
    {
        ...base,
        id: "beijinho-morango-zero",
        ...photo("beijinho-morango-zero", "Beijinhos de morango com coco ralado e um pedacinho de morango fresco no topo, um mordido mostrando o recheio rosado"),
        name: "Beijinho de Morango Zero Açúcar",
        description: "Beijinho de morango sem açúcar. Já encomendou o seu hoje?",
        tags: ["Zero açúcar"],
    },
    {
        ...base,
        id: "brownie-proteico",
        ...photo("brownie-proteico", "Três pedaços de brownie de chocolate com interior macio e cremoso, cercados de pedaços de chocolate e bananas ao fundo"),
        name: "Brownie Proteico",
        description: "Brownie proteico e delicioso, só aqui na DoceVida.",
        tags: ["Proteico"],
    },
    {
        ...base,
        id: "muffin-banana-proteico",
        ...photo("muffin-banana-proteico", "Muffins de banana com aveia e uma rodela de banana no topo, um deles partido mostrando a massa macia, com banana e aveia ao redor"),
        name: "Muffin de Banana Proteico",
        description: "Sobremesa de muffin com sabor novo: banana, bem proteico.",
        tags: ["Proteico"],
        isNew: true,
    },
    {
        ...base,
        id: "muffin-abacaxi",
        ...photo("muffin-abacaxi", "Muffins dourados com pedaços de abacaxi, um deles partido mostrando a massa macia, com abacaxi fresco ao fundo"),
        name: "Muffin de Abacaxi",
        description: "Para o café da tarde: muffin de abacaxi.",
    },
    {
        ...base,
        id: "biscoito-maca-canela",
        ...photo("biscoito-maca-canela", "Pilha de biscoitos de aveia com pedaços de maçã e canela, com maçã fatiada e canela em pau ao lado"),
        name: "Biscoito de Maçã e Canela",
        description: "Nosso biscoito delicioso de maçã e canela, o mais famoso entre a nossa região.",
    },
    {
        ...base,
        id: "biscoito-coco-banana",
        ...photo("biscoito-coco-banana", "Pilha de biscoitos dourados de coco com banana, com rodelas de banana e um coco aberto ao fundo"),
        name: "Biscoito de Coco com Banana",
        description: "Deu vontade de comer um biscoito? Aqui tem de coco com banana, feito para você.",
    },
    {
        ...base,
        id: "cookie-caseiro",
        ...photo("cookie-caseiro", "Pilha de cookies caseiros com pedaços de chocolate, sobre tábua de madeira com chocolate picado ao redor"),
        name: "Cookie Caseiro",
        description: "Aquele amor por cookie caseiro, com sabor de quero mais.",
    },
];

// Sem lançamentos confirmados no momento (os anteriores não constavam no Instagram).
export const upcomingProducts = [];

export const allCatalogItems = [...products, ...upcomingProducts];

// Caixas e bolos — tabela de preços da DoceVida. O servidor é a autoridade de preços;
// os valores abaixo são o ponto de partida e são sobrescritos pelo catálogo do servidor.
export const packages = [
    { id: "pkg-caixa-brigadeiros", title: "Caixa de Brigadeiros", description: "Escolha seus brigadeiros favoritos do catálogo DoceVida.", photoOf: "brigadeiro-morango-ninho", allowedProductIds: ["doce-de-ninho", "brigadeiro-morango-ninho", "brigadeiro-banana-zero"], options: [[10, "10 unidades", 35], [20, "20 unidades", 65], [30, "30 unidades", 90], [50, "50 unidades", 140]] },
    { id: "pkg-caixa-doces-variados", title: "Caixa de Doces Variados", description: "Monte sua seleção com os doces disponíveis no catálogo DoceVida.", photoOf: "docinho-cacau-coco", allowedProductIds: ["doce-de-ninho", "docinho-cacau-coco", "brigadeiro-morango-ninho", "brigadeiro-banana-zero", "beijinho-morango-zero", "brownie-proteico", "muffin-banana-proteico", "muffin-abacaxi"], options: [[10, "10 unidades", 38], [20, "20 unidades", 70], [30, "30 unidades", 98], [50, "50 unidades", 150]] },
    { id: "pkg-caixa-mista", title: "Caixa Mista — Brigadeiros + Doces", description: "Combine brigadeiros e outros doces que já fazem parte do nosso catálogo.", photoOf: "doce-de-ninho", allowedProductIds: ["doce-de-ninho", "docinho-cacau-coco", "brigadeiro-morango-ninho", "brigadeiro-banana-zero", "beijinho-morango-zero", "brownie-proteico", "muffin-banana-proteico", "muffin-abacaxi"], options: [[10, "10 unidades", 36], [20, "20 unidades", 68], [30, "30 unidades", 95], [50, "50 unidades", 145]] },
    { id: "pkg-caixa-biscoitos", title: "Caixa de Biscoitos", description: "Escolha seus biscoitos favoritos do catálogo DoceVida.", photoOf: "biscoito-maca-canela", allowedProductIds: ["biscoito-maca-canela", "biscoito-coco-banana", "cookie-caseiro"], options: [[10, "10 unidades", 28], [20, "20 unidades", 50], [30, "30 unidades", 72], [50, "50 unidades", 110]] },
    { id: "pkg-bolo-inteiro", title: "Bolo Inteiro", description: "Bolo inteiro da DoceVida, nos tamanhos de 1, 2 ou 3 kg. Escolha o sabor.", photoOf: null, options: [[1, "1 kg", 85], [2, "2 kg", 160], [3, "3 kg", 230]] },
    { id: "pkg-pedaco-bolo", title: "Pedaço de Bolo", description: "Uma fatia de bolo para matar a vontade. Escolha o sabor.", photoOf: null, options: [[1, "1 fatia", 12]] },
];

const photoOf = (id) => products.find((p) => p.id === id);
export const packageItems = packages.flatMap((pkg) => {
    const photo = pkg.photoOf ? photoOf(pkg.photoOf) : null;
    return pkg.options.map(([qty, optionLabel, price]) => ({
        ...base,
        id: `${pkg.id}-${qty}`,
        name: `${pkg.title} — ${optionLabel}`,
        description: pkg.description,
        price,
        packageId: pkg.id,
        optionLabel,
        image: photo?.image ?? null,
        imageSrcSet: photo?.imageSrcSet,
    }));
});
// Sabores dos bolos (Bolo Inteiro e Pedaço de Bolo). O sabor viaja na "customization" do item com id "sabor-*".
const CAKE_DIR = "/images/bolos";
const cakePhoto = (kind, slug, alt) => ({
    image: `${CAKE_DIR}/${kind}-${slug}-800.webp`,
    imageSrcSet: [480, 800, 1200].map((w) => `${CAKE_DIR}/${kind}-${slug}-${w}.webp ${w}w`).join(", "),
    imageAlt: alt,
});
export const CAKE_FLAVORS = [
    { id: "sabor-chocolate", description: "Massa macia e úmida, com sabor intenso de chocolate. Para quem ama chocolate de verdade.", ingredients: ["Farinha de trigo — 240 g", "Açúcar — 300 g", "Chocolate em pó 50% — 80 g", "Ovos — 3 unidades", "Leite — 240 ml", "Óleo — 120 ml", "Água quente — 200 ml", "Fermento químico — 12 g", "Sal — 1 pitada"], allergens: ["trigo (glúten)", "ovos", "leite"], name: "Chocolate", ...cakePhoto("bolo", "chocolate", "Bolo de chocolate fatiado sobre tábua de madeira, com chocolate picado ao fundo"), slice: cakePhoto("fatia", "chocolate", "Fatia de bolo de chocolate sobre tábua de madeira") },
    { id: "sabor-laranja", description: "Bolo fofinho com o frescor e o aroma da laranja, daqueles de comer com café.", ingredients: ["Farinha de trigo — 240 g", "Açúcar — 250 g", "Ovos — 3 unidades", "Suco de laranja natural — 200 ml", "Óleo — 120 ml", "Raspas de laranja — 1 unidade", "Fermento químico — 12 g", "Sal — 1 pitada"], allergens: ["trigo (glúten)", "ovos"], name: "Laranja", ...cakePhoto("bolo", "laranja", "Bolo de laranja fatiado sobre tábua de madeira, com laranjas ao fundo"), slice: cakePhoto("fatia", "laranja", "Fatia de bolo de laranja sobre tábua de madeira") },
    { id: "sabor-abacaxi", description: "Bolo macio com o sabor doce e levemente ácido do abacaxi, bem tropical.", ingredients: ["Farinha de trigo — 240 g", "Açúcar — 220 g", "Ovos — 3 unidades", "Leite — 180 ml", "Óleo — 100 ml", "Abacaxi picado — 150 g", "Fermento químico — 12 g", "Sal — 1 pitada"], allergens: ["trigo (glúten)", "ovos", "leite"], name: "Abacaxi", ...cakePhoto("bolo", "abacaxi", "Bolo de abacaxi fatiado sobre tábua de madeira, com pedaços de abacaxi ao fundo"), slice: cakePhoto("fatia", "abacaxi", "Fatia de bolo de abacaxi sobre tábua de madeira") },
    { id: "sabor-limao", description: "Bolo leve e aromático, com o toque refrescante do limão.", ingredients: ["Farinha de trigo — 240 g", "Açúcar — 250 g", "Ovos — 3 unidades", "Leite — 180 ml", "Óleo — 120 ml", "Suco de limão — 60 ml", "Raspas de limão — 2 unidades", "Fermento químico — 12 g", "Sal — 1 pitada"], allergens: ["trigo (glúten)", "ovos", "leite"], name: "Limão", ...cakePhoto("bolo", "limao", "Bolo de limão fatiado sobre tábua de madeira, com limões ao fundo"), slice: cakePhoto("fatia", "limao", "Fatia de bolo de limão sobre tábua de madeira") },
    { id: "sabor-cenoura", description: "O clássico bolo de cenoura, macio e dourado, com sabor de casa de vó.", ingredients: ["Farinha de trigo — 240 g", "Açúcar — 250 g", "Cenoura descascada — 250 g", "Ovos — 3 unidades", "Óleo — 180 ml", "Fermento químico — 12 g", "Sal — 1 pitada"], allergens: ["trigo (glúten)", "ovos"], name: "Cenoura", ...cakePhoto("bolo", "cenoura", "Bolo de cenoura fatiado sobre tábua de madeira, com cenouras ao fundo"), slice: cakePhoto("fatia", "cenoura", "Fatia de bolo de cenoura sobre tábua de madeira") },
    { id: "sabor-banana", description: "Bolo macio e aconchegante, com o sabor doce da banana.", ingredients: ["Farinha de trigo — 240 g", "Açúcar — 200 g", "Banana madura amassada — 300 g", "Ovos — 3 unidades", "Leite — 120 ml", "Óleo — 100 ml", "Canela em pó — 3 g", "Fermento químico — 12 g", "Sal — 1 pitada"], allergens: ["trigo (glúten)", "ovos", "leite"], name: "Banana", ...cakePhoto("bolo", "banana", "Bolo de banana fatiado sobre tábua de madeira, com bananas ao fundo"), slice: cakePhoto("fatia", "banana", "Fatia de bolo de banana sobre tábua de madeira") },
];
packages.forEach((pkg) => {
    if (pkg.id === "pkg-bolo-inteiro" || pkg.id === "pkg-pedaco-bolo") {
        // Bolo Inteiro mostra o bolo; Pedaço de Bolo mostra a fatia do sabor.
        const slice = pkg.id === "pkg-pedaco-bolo";
        pkg.flavors = CAKE_FLAVORS.map((f) => (slice ? { ...f, ...f.slice } : f));
        pkg.image = pkg.flavors[0].image;
        pkg.imageSrcSet = pkg.flavors[0].imageSrcSet;
    }
    pkg.choices = (pkg.allowedProductIds || []).map((id) => products.find((p) => p.id === id)).filter(Boolean);
    pkg.items = packageItems.filter((it) => it.packageId === pkg.id);
    // Tamanhos de bolo herdam a foto do sabor padrão (o carrinho troca pela foto do sabor escolhido).
    if (pkg.flavors && pkg.image) {
        pkg.items.forEach((it) => {
            if (!it.image) {
                it.image = pkg.image;
                it.imageSrcSet = pkg.imageSrcSet;
                it.imageAlt = pkg.flavors[0].imageAlt;
            }
        });
    }
    if (pkg.photoOf) {
        pkg.image = photoOf(pkg.photoOf)?.image;
        pkg.imageSrcSet = photoOf(pkg.photoOf)?.imageSrcSet;
    }
});

export const findProduct = (id) => products.find((p) => p.id === id) || packageItems.find((p) => p.id === id);

// Texto de uma escolha da personalização: "Sabor Chocolate" ou "3× Doce de Ninho".
export const choiceLabel = (choice) => {
    const flavor = CAKE_FLAVORS.find((f) => f.id === choice.id);
    if (flavor) return `Sabor ${flavor.name}`;
    return `${choice.qty}× ${findProduct(choice.id)?.name || "Doce"}`;
};

export const formatPrice = (value) =>
    value == null
        ? null
        : `R$ ${value.toFixed(2).replace(".", ",")}`;

export const priceLabel = (product) =>
    product?.price != null ? formatPrice(product.price) : "Valor a confirmar";

// ---- Sincronização com o catálogo oficial do servidor (preço e disponibilidade) ----
// O servidor é a autoridade de preços; aqui só espelhamos o que ele informa para exibição.
// Valores do navegador nunca são enviados como preço: o pedido leva apenas id + quantidade.
const listeners = new Set();
let catalogVersion = 0;
let fulfillmentInfo = { retirada: { enabled: true, feeCents: 0 }, entrega: { enabled: true, feeCents: null } };
let catalogLoaded = false;

export function applyServerCatalog(payload) {
    for (const sp of payload?.products || []) {
        const local = findProduct(sp.id);
        if (!local) continue;
        local.price = Number.isInteger(sp.priceCents) ? sp.priceCents / 100 : null;
        local.available = Boolean(sp.available);
    }
    if (payload?.fulfillment) fulfillmentInfo = payload.fulfillment;
    catalogLoaded = true;
    catalogVersion += 1;
    listeners.forEach((l) => l());
}
export const subscribeCatalog = (fn) => {
    listeners.add(fn);
    return () => listeners.delete(fn);
};
export const getCatalogVersion = () => catalogVersion;
export const getFulfillmentInfo = () => fulfillmentInfo;
export const isCatalogLoaded = () => catalogLoaded;
export const centsOf = (reais) => (reais == null ? null : Math.round(reais * 100));

// ---- Consultas do catálogo (usadas pela loja) ----
// Quantidade alvo de uma opção de caixa: "10 unidades" -> 10; bolo "1 kg" -> 1 (não é contagem de doces).
export const optionQuantity = (item) => Number(item?.optionLabel?.match(/\d+/)?.[0] || 1);

// Preço por unidade de uma caixa (só quando o preço é conhecido).
export const unitPriceLabel = (item) => {
    if (!item || item.price == null) return null;
    const qty = optionQuantity(item);
    if (qty < 2) return null;
    return formatPrice(item.price / qty);
};

// Menor preço disponível de um pacote ("a partir de").
export const packageFromPrice = (pkg) => {
    const prices = (pkg?.items || []).filter((i) => i.available && i.price != null).map((i) => i.price);
    return prices.length ? Math.min(...prices) : null;
};

// Caixas em que um doce pode ser escolhido (para mostrar no detalhe do produto).
export const packagesForProduct = (productId) =>
    packages.filter((pkg) => (pkg.allowedProductIds || []).includes(productId));

// Índice de busca: doces, caixas/tamanhos, bolos e sabores — tudo o que o cliente pode procurar.
export const searchIndex = [
    ...products.map((p) => ({ kind: "doce", id: p.id, name: p.name, description: p.description, keywords: [p.tags?.join(" "), p.category].filter(Boolean).join(" "), product: p })),
    // Uma entrada por caixa/bolo (e não por tamanho): a busca mostra o produto uma vez
    // e a montagem abre com todos os tamanhos disponíveis.
    ...packages.map((pkg) => ({
        kind: pkg.flavors ? "bolo" : "caixa",
        id: pkg.id,
        name: pkg.title || pkg.items[0]?.name,
        description: pkg.description,
        keywords: [pkg.title, ...pkg.items.map((item) => item.name), ...(pkg.flavors || []).map((f) => f.name)].join(" "),
        product: pkg.items[0],
        pkg,
    })),
    ...CAKE_FLAVORS.map((f) => {
        const pkg = packages.find((p) => (p.flavors || []).some((flavor) => flavor.id === f.id));
        return {
            kind: "sabor",
            id: f.id,
            name: `Bolo de ${f.name}`,
            description: f.description,
            keywords: "bolo sabor",
            product: { ...f, image: f.slice?.image || f.image, imageSrcSet: f.slice?.imageSrcSet || f.imageSrcSet },
            pkg,
            flavor: true,
        };
    }),
];

export const searchCatalog = (query) => {
    const q = query.trim().toLowerCase();
    if (!q) return searchIndex;
    const terms = q.split(/\s+/);
    return searchIndex.filter((entry) => {
        const haystack = `${entry.name} ${entry.description} ${entry.keywords}`.toLowerCase();
        return terms.every((t) => haystack.includes(t));
    });
};
