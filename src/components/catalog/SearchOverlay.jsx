import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Search, X } from "lucide-react";
import { useUI } from "@/context/UIContext";
import { priceLabel, searchCatalog } from "@/data/products";
import { useCatalogVersion } from "@/hooks/useCatalog";
import useDialog from "@/hooks/useDialog";
import ProductImage from "./ProductImage";

const GROUPS = [
    { kind: "caixa", label: "Caixas" },
    { kind: "bolo", label: "Bolos" },
    { kind: "sabor", label: "Sabores de bolo" },
    { kind: "doce", label: "Doces" },
];

const SUGGESTIONS = ["Ninho", "Zero açúcar", "Brownie", "Caixa", "Bolo de chocolate"];

export default function SearchOverlay() {
    useCatalogVersion();
    const { searchOpen, setSearchOpen, openProduct, openBox } = useUI();
    const [query, setQuery] = useState("");
    const [active, setActive] = useState(0);
    const navigate = useNavigate();
    const inputRef = useRef(null);
    const dialogRef = useDialog({ open: searchOpen, onClose: () => setSearchOpen(false), lockScroll: false });

    useEffect(() => {
        if (searchOpen) {
            setQuery("");
            setActive(0);
        }
    }, [searchOpen]);

    const results = useMemo(() => searchCatalog(query), [query]);
    const grouped = useMemo(
        () => GROUPS.map((g) => ({ ...g, items: results.filter((r) => r.kind === g.kind) })).filter((g) => g.items.length > 0),
        [results],
    );
    // Lista achatada na mesma ordem exibida: as setas percorrem exatamente o que está na tela.
    const flat = useMemo(() => grouped.flatMap((g) => g.items), [grouped]);

    useEffect(() => {
        setActive(0);
    }, [query]);

    const pick = (entry) => {
        setSearchOpen(false);
        if (entry.kind === "doce") {
            openProduct(entry.product);
            return;
        }
        if (entry.pkg) {
            navigate("/produtos");
            openBox(entry.pkg, entry.flavor ? { flavor: entry.id } : null);
        }
    };

    const onKeyDown = (e) => {
        if (e.key === "ArrowDown") {
            e.preventDefault();
            setActive((i) => Math.min(flat.length - 1, i + 1));
        } else if (e.key === "ArrowUp") {
            e.preventDefault();
            setActive((i) => Math.max(0, i - 1));
        } else if (e.key === "Enter" && flat[active]) {
            e.preventDefault();
            pick(flat[active]);
        }
    };

    const priceFor = (entry) => {
        if (entry.kind === "sabor") return "Escolher este sabor";
        if (entry.kind === "doce") return entry.product?.price != null ? priceLabel(entry.product) : "Disponível nas caixas";
        return "Ver opções e preços";
    };

    let cursor = -1;

    return (
        <AnimatePresence>
            {searchOpen && (
                <motion.div
                    ref={dialogRef}
                    role="dialog"
                    aria-modal="true"
                    aria-label="Pesquisar no cardápio"
                    tabIndex={-1}
                    data-testid="search-overlay"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.25 }}
                    className="fixed inset-0 z-[85] flex flex-col bg-cream outline-none"
                >
                    <div className="mx-auto flex w-full max-w-3xl items-center gap-4 px-5 pt-[max(1.25rem,env(safe-area-inset-top))] sm:px-8 sm:pt-24">
                        <Search size={24} className="shrink-0 text-gold" aria-hidden="true" />
                        <input
                            ref={inputRef}
                            type="search"
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                            onKeyDown={onKeyDown}
                            placeholder="Buscar doce, caixa ou sabor…"
                            data-testid="search-input"
                            aria-label="Buscar no cardápio"
                            aria-controls="search-results-list"
                            className="w-full border-b border-chocolate/15 bg-transparent pb-4 font-serif text-2xl text-chocolate placeholder:text-taupe/50 focus:border-gold focus:outline-none sm:text-3xl"
                        />
                        <button
                            type="button"
                            onClick={() => setSearchOpen(false)}
                            data-testid="search-close-btn"
                            aria-label="Fechar pesquisa"
                            className="grid h-11 w-11 shrink-0 place-items-center rounded-full text-chocolate transition-colors hover:bg-oat"
                        >
                            <X size={22} />
                        </button>
                    </div>

                    <div className="mx-auto w-full max-w-3xl flex-1 overflow-y-auto px-5 py-7 sm:px-8" data-lenis-prevent data-testid="search-results">
                        <p className="text-xs font-semibold uppercase tracking-[0.25em] text-gold">
                            {query.trim() ? `${results.length} ${results.length === 1 ? "resultado" : "resultados"}` : "Explore o cardápio"}
                        </p>

                        {!query.trim() && (
                            <div className="mt-4 flex flex-wrap gap-2">
                                {SUGGESTIONS.map((s) => (
                                    <button
                                        key={s}
                                        type="button"
                                        onClick={() => setQuery(s)}
                                        className="rounded-full border border-chocolate/15 bg-white px-3.5 py-1.5 text-xs font-medium text-chocolate transition-colors hover:border-chocolate hover:bg-oat"
                                    >
                                        {s}
                                    </button>
                                ))}
                            </div>
                        )}

                        <div id="search-results-list" className="mt-5 space-y-6">
                            {grouped.map((group) => (
                                <section key={group.kind} aria-label={group.label}>
                                    <h2 className="text-[10px] font-semibold uppercase tracking-[0.25em] text-taupe">{group.label}</h2>
                                    <ul className="mt-2 space-y-1">
                                        {group.items.map((entry) => {
                                            cursor += 1;
                                            const index = cursor;
                                            const isActive = index === active;
                                            return (
                                                <li key={`${entry.kind}-${entry.id}`}>
                                                    <button
                                                        type="button"
                                                        onClick={() => pick(entry)}
                                                        onMouseEnter={() => setActive(index)}
                                                        data-testid={`search-result-${entry.id}`}
                                                        className={`flex w-full items-center gap-3.5 rounded-2xl p-3 text-left transition-colors ${isActive ? "bg-oat" : "hover:bg-oat/60"}`}
                                                    >
                                                        {entry.product?.image ? (
                                                            <ProductImage product={entry.product} sizes="72px" className="h-16 w-16 shrink-0 rounded-xl object-cover" />
                                                        ) : (
                                                            <span className="grid h-16 w-16 shrink-0 place-items-center rounded-xl bg-oat text-caramel">
                                                                <Search size={20} aria-hidden="true" />
                                                            </span>
                                                        )}
                                                        <span className="min-w-0 flex-1">
                                                            <span className="block font-serif text-base leading-snug text-chocolate sm:text-lg">{entry.name}</span>
                                                            <span className="mt-0.5 line-clamp-2 block text-xs leading-relaxed text-taupe">{entry.description}</span>
                                                            <span className="mt-1 block text-sm font-semibold text-caramel">{priceFor(entry)}</span>
                                                        </span>
                                                        <ArrowRight size={16} className={`shrink-0 ${isActive ? "text-chocolate" : "text-taupe/50"}`} aria-hidden="true" />
                                                    </button>
                                                </li>
                                            );
                                        })}
                                    </ul>
                                </section>
                            ))}
                        </div>

                        {query.trim() && results.length === 0 && (
                            <div className="py-12 text-center" data-testid="search-empty-state">
                                <p className="font-serif text-xl text-chocolate">Nenhum doce encontrado para “{query}”.</p>
                                <p className="mx-auto mt-2 max-w-sm text-sm text-taupe">Tente buscar por “Ninho”, “caixa”, “bolo” ou “zero açúcar”.</p>
                                <button
                                    type="button"
                                    onClick={() => setQuery("")}
                                    className="mt-5 rounded-full bg-chocolate px-6 py-3 text-xs font-semibold tracking-[0.15em] text-cream hover:bg-caramel"
                                >
                                    VER TODO O CARDÁPIO
                                </button>
                            </div>
                        )}
                    </div>

                    <p className="hidden border-t border-chocolate/10 px-6 py-3 text-center text-[11px] text-taupe sm:block">
                        Use ↑ ↓ para navegar e Enter para abrir · Esc para fechar
                    </p>
                </motion.div>
            )}
        </AnimatePresence>
    );
}
