import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Search, SlidersHorizontal, X } from "lucide-react";
import usePageMeta from "../hooks/usePageMeta";
import Reveal from "@/components/layout/Reveal";
import ProductCard from "@/components/catalog/ProductCard";
import PackageCard from "@/components/catalog/PackageCard";
import { products, upcomingProducts, packages } from "../data/products";
import { useCatalogVersion } from "../hooks/useCatalog";

const FILTERS = [
    { id: "todos", label: "Todos" },
    { id: "novidades", label: "Novidades" },
    { id: "zero-acucar", label: "Zero açúcar" },
    { id: "proteico", label: "Proteicos" },
];

const SORTS = [
    { id: "destaques", label: "Destaques" },
    { id: "novidades", label: "Novidades primeiro" },
    { id: "az", label: "Nome (A–Z)" },
];

const normalize = (s) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
const matches = (text, q) => !q || normalize(text).includes(normalize(q));

export default function Produtos() {
    useCatalogVersion();
    usePageMeta({
        title: "Produtos — DoceVida",
        description: "Cardápio DoceVida: caixas de brigadeiros, bolos, biscoitos, brownie, muffins e cookies, todos feitos com carinho.",
    });

    const [filter, setFilter] = useState("todos");
    const [sort, setSort] = useState("destaques");
    const [query, setQuery] = useState("");

    const TAG = { "zero-acucar": "Zero açúcar", proteico: "Proteico" };

    const searchedPackages = useMemo(
        () => packages.filter((pkg) => matches(`${pkg.title} ${pkg.description} ${(pkg.flavors || []).map((f) => f.name).join(" ")}`, query)),
        [query],
    );

    const available = useMemo(() => {
        const base =
            filter === "todos"
                ? products
                : filter === "novidades"
                  ? products.filter((p) => p.isNew)
                  : products.filter((p) => p.tags?.includes(TAG[filter]));
        const withQuery = base.filter((p) => matches(`${p.name} ${p.description} ${p.tags?.join(" ") || ""}`, query));
        if (sort === "az") return [...withQuery].sort((a, b) => a.name.localeCompare(b.name, "pt-BR"));
        if (sort === "novidades") return [...withQuery].sort((a, b) => Number(b.isNew) - Number(a.isNew));
        return withQuery;
    }, [filter, query, sort]);

    const upcoming = (filter === "todos" || filter === "novidades") && !query ? upcomingProducts : [];
    const searching = query.trim().length > 0;
    const resultsCount = searchedPackages.length + available.length;
    const isEmpty = available.length === 0 && searchedPackages.length === 0 && upcoming.length === 0;

    const clearSearch = () => setQuery("");

    return (
        <div className="pt-32 sm:pt-36">
            <header className="mx-auto max-w-7xl px-5 sm:px-8">
                <motion.p
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6 }}
                    className="text-[11px] font-semibold uppercase tracking-[0.35em] text-gold"
                >
                    Catálogo
                </motion.p>
                <div className="mt-4 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
                    <div>
                        <motion.h1
                            initial={{ opacity: 0, y: 18 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.7, delay: 0.08 }}
                            className="font-serif text-5xl leading-[1.05] text-chocolate sm:text-6xl"
                            data-testid="produtos-title"
                        >
                            Feitos para <em className="italic text-caramel">você</em>
                        </motion.h1>
                        <motion.p
                            initial={{ opacity: 0, y: 18 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.7, delay: 0.16 }}
                            className="mt-4 max-w-xl leading-relaxed text-taupe"
                        >
                            Caixas de brigadeiros, bolos de 1 a 3 kg, biscoitos, brownie, muffins e cookies — nada de máquina, tudo no capricho e feito com carinho.
                        </motion.p>
                    </div>
                    <nav aria-label="Atalhos do catálogo" className="flex flex-wrap gap-2 text-sm">
                        <a href="#caixas" className="rounded-full border border-chocolate/15 bg-white/70 px-4 py-2 font-medium text-chocolate transition-colors hover:border-chocolate">
                            Caixas e bolos
                        </a>
                        <a href="#doces" className="rounded-full border border-chocolate/15 bg-white/70 px-4 py-2 font-medium text-chocolate transition-colors hover:border-chocolate">
                            Doces avulsos
                        </a>
                    </nav>
                </div>

                <div className="mt-9 flex flex-col gap-3 rounded-2xl border border-chocolate/10 bg-white/60 p-3 sm:flex-row sm:items-center">
                    <label className="relative flex flex-1 items-center">
                        <Search size={18} className="pointer-events-none absolute left-4 text-taupe" aria-hidden="true" />
                        <span className="sr-only">Buscar no cardápio</span>
                        <input
                            type="search"
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                            placeholder="Buscar por doce, caixa ou sabor…"
                            data-testid="produtos-search"
                            className="w-full rounded-xl border border-transparent bg-oat/60 py-3 pl-11 pr-10 text-sm text-chocolate placeholder:text-taupe/70 focus:border-gold focus:bg-white"
                        />
                        {query && (
                            <button
                                type="button"
                                onClick={clearSearch}
                                aria-label="Limpar busca"
                                className="absolute right-2 grid h-8 w-8 place-items-center rounded-full text-taupe hover:bg-white hover:text-chocolate"
                            >
                                <X size={16} />
                            </button>
                        )}
                    </label>
                    <div className="flex items-center gap-2">
                        <SlidersHorizontal size={16} className="text-taupe" aria-hidden="true" />
                        <label htmlFor="produtos-sort" className="sr-only">
                            Ordenar produtos
                        </label>
                        <select
                            id="produtos-sort"
                            value={sort}
                            onChange={(e) => setSort(e.target.value)}
                            data-testid="produtos-sort"
                            className="min-h-[44px] rounded-xl border border-chocolate/15 bg-white px-3 text-sm text-chocolate focus:border-gold"
                        >
                            {SORTS.map((s) => (
                                <option key={s.id} value={s.id}>
                                    {s.label}
                                </option>
                            ))}
                        </select>
                    </div>
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-2" role="group" aria-label="Filtrar produtos" data-testid="produtos-filters">
                    {FILTERS.map((f) => (
                        <button
                            key={f.id}
                            type="button"
                            onClick={() => setFilter(f.id)}
                            data-testid={`filter-chip-${f.id}`}
                            aria-pressed={filter === f.id}
                            className={`min-h-[44px] rounded-full border px-5 py-2 text-sm font-medium transition-all duration-300 ${
                                filter === f.id
                                    ? "border-chocolate bg-chocolate text-cream"
                                    : "border-chocolate/20 text-taupe hover:border-chocolate hover:text-chocolate"
                            }`}
                        >
                            {f.label}
                        </button>
                    ))}
                    <p className="ml-auto text-xs text-taupe" aria-live="polite" data-testid="produtos-count">
                        {searching ? `${resultsCount} ${resultsCount === 1 ? "resultado" : "resultados"} para “${query.trim()}”` : `${products.length} doces · ${packages.length} caixas e bolos`}
                    </p>
                </div>
            </header>

            {searching ? (
                <section aria-label="Resultados da busca" className="mx-auto max-w-7xl px-5 pb-24 pt-12 sm:px-8 lg:pb-32">
                    {isEmpty ? (
                        <div className="rounded-3xl border border-dashed border-gold/50 bg-gold/5 px-6 py-16 text-center" data-testid="produtos-empty">
                            <p className="font-serif text-2xl text-chocolate">Nenhum doce encontrado para “{query.trim()}”.</p>
                            <p className="mx-auto mt-2 max-w-md text-sm text-taupe">Tente buscar por “Ninho”, “caixa” ou “chocolate”.</p>
                            <button
                                type="button"
                                onClick={clearSearch}
                                className="mt-6 rounded-full bg-chocolate px-7 py-3.5 text-sm font-semibold tracking-[0.15em] text-cream transition-colors hover:bg-caramel"
                            >
                                LIMPAR BUSCA
                            </button>
                        </div>
                    ) : (
                        <>
                            {searchedPackages.length > 0 && (
                                <div className="mb-14">
                                    <h2 className="font-serif text-3xl text-chocolate">Caixas e bolos</h2>
                                    <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                                        {searchedPackages.map((pkg) => (
                                            <PackageCard key={pkg.id} pkg={pkg} />
                                        ))}
                                    </div>
                                </div>
                            )}
                            {available.length > 0 && (
                                <div>
                                    <h2 className="font-serif text-3xl text-chocolate">Doces</h2>
                                    <div className="mt-6 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3" data-testid="produtos-grid">
                                        {available.map((p, i) => (
                                            <Reveal key={p.id} delay={i * 0.05} className="h-full">
                                                <ProductCard product={p} />
                                            </Reveal>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </>
                    )}
                </section>
            ) : (
                <>
                    {filter === "todos" && (
                        <section id="caixas" aria-labelledby="caixas-title" className="mx-auto max-w-7xl scroll-mt-28 px-5 pt-12 sm:px-8" data-testid="caixas-section">
                            <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
                                <div>
                                    <h2 id="caixas-title" className="font-serif text-3xl text-chocolate sm:text-4xl">
                                        Caixas e bolos
                                    </h2>
                                    <p className="mt-2 max-w-xl text-taupe">
                                        Escolha o tamanho, monte a sua caixa e adicione ao carrinho em poucos toques.
                                    </p>
                                </div>
                                <p className="text-xs uppercase tracking-[0.15em] text-taupe">Preços por tamanho</p>
                            </div>
                            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                                {packages.map((pkg) => (
                                    <PackageCard key={pkg.id} pkg={pkg} />
                                ))}
                            </div>
                        </section>
                    )}

                    <section id="doces" aria-label="Lista de produtos" className="mx-auto max-w-7xl scroll-mt-28 px-5 pb-24 pt-16 sm:px-8 lg:pb-32">
                        <div className="mb-8 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
                            <div>
                                <h2 className="font-serif text-3xl text-chocolate sm:text-4xl">Conheça nossos doces</h2>
                                <p className="mt-2 max-w-xl text-taupe">
                                    Toque em um doce para ver ingredientes, alergênicos e as caixas em que ele entra.
                                </p>
                            </div>
                        </div>
                        {available.length === 0 && upcoming.length === 0 ? (
                            <p className="py-16 text-center text-taupe">Nenhum produto nesta categoria ainda — novos sabores chegam em breve.</p>
                        ) : (
                            <>
                                <div className="grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3" data-testid="produtos-grid">
                                    {available.map((p, i) => (
                                        <Reveal key={p.id} delay={i * 0.06} className="h-full">
                                            <ProductCard product={p} />
                                        </Reveal>
                                    ))}
                                </div>

                                {upcoming.length > 0 && (
                                    <div className="mt-16">
                                        <Reveal>
                                            <h2 className="font-serif text-3xl text-chocolate sm:text-4xl">Vem coisa boa por aí...</h2>
                                            <p className="mt-2 text-sm text-taupe">Próximas variações previstas no projeto — não disponíveis para compra.</p>
                                        </Reveal>
                                        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                                            {upcoming.map((p, i) => (
                                                <Reveal key={p.id} delay={i * 0.06}>
                                                    <article className="overflow-hidden rounded-3xl border border-chocolate/10 bg-cream" data-testid={`upcoming-card-${p.id}`}>
                                                        <div className="relative aspect-[4/3] overflow-hidden bg-oat">
                                                            <img
                                                                src={p.image}
                                                                alt={`${p.name}`}
                                                                loading="lazy"
                                                                className="h-full w-full object-cover"
                                                            />
                                                            <span className="absolute left-4 top-4 rounded-full bg-cocoa/85 px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-gold backdrop-blur">
                                                                EM DESENVOLVIMENTO
                                                            </span>
                                                        </div>
                                                        <div className="p-6">
                                                            <h3 className="font-serif text-xl text-chocolate">{p.name}</h3>
                                                            <p className="mt-1.5 text-sm text-taupe">{p.description}</p>
                                                            <button
                                                                type="button"
                                                                disabled
                                                                aria-disabled="true"
                                                                data-testid={`upcoming-btn-${p.id}`}
                                                                className="mt-4 w-full cursor-not-allowed rounded-full bg-chocolate/10 py-3 text-xs font-semibold tracking-[0.2em] text-chocolate/50"
                                                            >
                                                                DISPONÍVEL EM BREVE
                                                            </button>
                                                        </div>
                                                    </article>
                                                </Reveal>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </>
                        )}
                    </section>
                </>
            )}

            <section aria-hidden="true" className="mx-auto max-w-7xl px-5 pb-24 sm:px-8">
                <Reveal>
                    <img
                        src="/images/produtos/doce-de-ninho-hero-1200.webp"
                        srcSet="/images/produtos/doce-de-ninho-hero-800.webp 800w, /images/produtos/doce-de-ninho-hero-1200.webp 1200w"
                        sizes="100vw"
                        alt=""
                        width={1200}
                        height={560}
                        loading="lazy"
                        decoding="async"
                        className="aspect-[21/9] w-full rounded-3xl object-cover opacity-90"
                    />
                </Reveal>
            </section>
        </div>
    );
}
