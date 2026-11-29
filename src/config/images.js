// Imagens institucionais da DoceVida.
// Todas ficam no próprio site (public/images) em WebP responsivo — nada de depender de host externo.
// Para trocar uma foto, substitua os arquivos <chave>-480/800/1200.webp em public/images/institucional.
const DIR = "/images/institucional";

// Chaves que possuem versão 1200px (as demais foram geradas em 480/800).
const WIDE = new Set(["handsArtisan", "ingredientsFlatlay", "storyKitchen", "sustainabilityNature"]);

export const IMG = {
    // Recorte sem o selo de marca grande no topo (a foto original mantém o selo pequeno nos cards).
    heroNinho: "/images/produtos/doce-de-ninho-hero-1200.webp",
    textureNinho: "/images/produtos/doce-de-ninho-textura-800.webp",
    handsArtisan: `${DIR}/handsArtisan-800.webp`,
    ingredientsFlatlay: `${DIR}/ingredientsFlatlay-800.webp`,
    packagingForms: `${DIR}/packagingForms-800.webp`,
    upcomingNutella: `${DIR}/upcomingNutella-800.webp`,
    upcomingRecheado: `${DIR}/upcomingRecheado-800.webp`,
    storyKitchen: `${DIR}/storyKitchen-800.webp`,
    sustainabilityNature: `${DIR}/sustainabilityNature-800.webp`,
};

// srcSet das imagens institucionais (serve a menor versão possível em cada tela).
export function imgSrcSet(key) {
    const widths = WIDE.has(key) ? [480, 800, 1200] : [480, 800];
    return widths.map((w) => `${DIR}/${key}-${w}.webp ${w}w`).join(", ");
}

// Props prontas para <img>: dimensões fixas contra layout shift, lazy por padrão e alt obrigatório.
export function imgProps(key, { alt, sizes = "(min-width: 1024px) 50vw, 100vw", priority = false, className = "" } = {}) {
    return {
        src: IMG[key],
        srcSet: imgSrcSet(key),
        sizes,
        alt,
        loading: priority ? "eager" : "lazy",
        decoding: "async",
        ...(priority ? { fetchPriority: "high" } : {}),
        className,
    };
}
