import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, ChevronRight, Info, Minus, Plus, ShoppingBag, X } from "lucide-react";
import { toast } from "sonner";
import { useCart } from "@/context/CartContext";
import { useUI } from "@/context/UIContext";
import { optionQuantity, priceLabel, unitPriceLabel } from "@/data/products";
import ProductImage from "@/components/catalog/ProductImage";
import useDialog from "@/hooks/useDialog";
import { useCatalogVersion } from "@/hooks/useCatalog";

const chip = (active) =>
    `min-h-[44px] rounded-full px-4 py-2 text-sm font-semibold transition-all duration-200 ${
        active ? "bg-chocolate text-cream shadow-sm" : "bg-white text-chocolate ring-1 ring-chocolate/10 hover:ring-chocolate/30"
    }`;

// Montagem da caixa / escolha do bolo em um diálogo dedicado.
// Mantém o cartão do catálogo compacto e deixa a personalização com espaço para respirar.
export default function BoxBuilder() {
    useCatalogVersion();
    const { boxPkg: pkg, boxInitial, closeBox, openProduct } = useUI();
    const { add } = useCart();
    const [sel, setSel] = useState(0);
    const [selection, setSelection] = useState({});
    const [flavor, setFlavor] = useState(null);
    const [showIngredients, setShowIngredients] = useState(false);
    const dialogRef = useDialog({ open: Boolean(pkg), onClose: closeBox, lockScroll: false });

    const items = pkg?.items || [];
    const flavors = pkg?.flavors || [];
    const hasFlavors = flavors.length > 0;
    const isCustom = Boolean(pkg?.allowedProductIds?.length);
    const item = items[sel] || items[0];
    const target = optionQuantity(item);
    const choices = (pkg?.choices || []).filter((p) => p.available);
    const selectedTotal = useMemo(() => Object.values(selection).reduce((sum, qty) => sum + qty, 0), [selection]);
    const remaining = target - selectedTotal;
    const chosenFlavor = flavors.find((f) => f.id === flavor) || null;

    // Cada abertura começa limpa (sem herdar a escolha da caixa anterior).
    useEffect(() => {
        if (!pkg) return;
        setSel(0);
        setSelection({});
        setFlavor(boxInitial?.flavor || null);
        setShowIngredients(false);
    }, [pkg, boxInitial]);

    if (!pkg) return null;

    const changeQty = (id, delta) =>
        setSelection((prev) => {
            const others = Object.entries(prev).reduce((sum, [key, amount]) => sum + (key === id ? 0 : amount), 0);
            return { ...prev, [id]: Math.max(0, Math.min((prev[id] || 0) + delta, target - others)) };
        });

    const complete = (!isCustom || (selectedTotal === target && choices.length > 0)) && (!hasFlavors || Boolean(flavor));
    const blockedReason = isCustom && selectedTotal !== target
        ? `Escolha mais ${remaining} ${remaining === 1 ? "unidade" : "unidades"}`
        : hasFlavors && !flavor
          ? "Escolha o sabor do bolo"
          : null;

    const submit = () => {
        if (!complete || !item) return;
        const customization = [
            ...Object.entries(selection).filter(([, qty]) => qty > 0).map(([id, qty]) => ({ id, qty })),
            ...(hasFlavors && flavor ? [{ id: flavor, qty: 1 }] : []),
        ];
        add(item.id, 1, customization);
        toast.success(`${item.name}${chosenFlavor ? ` (${chosenFlavor.name})` : ""} adicionado ao carrinho`);
        closeBox();
    };

    const unit = unitPriceLabel(item);

    return (
        <AnimatePresence>
            <div className="fixed inset-0 z-[75] flex items-end justify-center sm:items-center sm:p-6">
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.25 }}
                    onClick={closeBox}
                    className="absolute inset-0 bg-cocoa/70 backdrop-blur-sm"
                    data-testid="box-builder-backdrop"
                />
                <motion.div
                    ref={dialogRef}
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="box-builder-title"
                    tabIndex={-1}
                    data-testid="box-builder"
                    initial={{ opacity: 0, y: 48, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 32, scale: 0.98 }}
                    transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                    className="relative flex max-h-[92dvh] w-full max-w-2xl flex-col overflow-hidden rounded-t-3xl bg-cream shadow-2xl outline-none sm:rounded-3xl"
                >
                    <header className="flex items-start justify-between gap-4 border-b border-chocolate/10 px-5 py-4 sm:px-7 sm:py-5">
                        <div className="min-w-0">
                            <p className="text-[11px] font-semibold uppercase tracking-[0.25em] text-gold">Monte do seu jeito</p>
                            <h2 id="box-builder-title" className="mt-1 font-serif text-2xl leading-tight text-chocolate sm:text-3xl">
                                {pkg.title}
                            </h2>
                            <p className="mt-1 text-sm text-taupe">{pkg.description}</p>
                        </div>
                        <button
                            type="button"
                            onClick={closeBox}
                            data-testid="box-builder-close-btn"
                            aria-label="Fechar montagem"
                            className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-cream text-chocolate ring-1 ring-chocolate/10 transition-colors hover:bg-oat"
                        >
                            <X size={20} />
                        </button>
                    </header>

                    <div className="flex-1 overflow-y-auto px-5 py-5 sm:px-7" data-lenis-prevent>
                        {items.length > 1 && (
                            <section aria-labelledby="box-size-title">
                                <h3 id="box-size-title" className="text-xs font-semibold uppercase tracking-[0.2em] text-chocolate/70">
                                    Tamanho
                                </h3>
                                <div role="radiogroup" aria-label={`Tamanho — ${pkg.title}`} className="mt-3 flex flex-wrap gap-2">
                                    {items.map((it, i) => (
                                        <button
                                            key={it.id}
                                            type="button"
                                            role="radio"
                                            aria-checked={sel === i}
                                            disabled={!it.available}
                                            onClick={() => {
                                                setSel(i);
                                                setSelection({});
                                            }}
                                            data-testid={`size-${it.id}`}
                                            className={`${chip(sel === i)} disabled:cursor-not-allowed disabled:opacity-40`}
                                        >
                                            {it.optionLabel}
                                        </button>
                                    ))}
                                </div>
                            </section>
                        )}

                        {hasFlavors && (
                            <section className="mt-6" aria-labelledby="box-flavor-title">
                                <h3 id="box-flavor-title" className="text-xs font-semibold uppercase tracking-[0.2em] text-chocolate/70">
                                    Sabor do bolo
                                </h3>
                                <div role="radiogroup" aria-label="Sabor do bolo" className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
                                    {flavors.map((f) => (
                                        <button
                                            key={f.id}
                                            type="button"
                                            role="radio"
                                            aria-checked={flavor === f.id}
                                            onClick={() => setFlavor(f.id)}
                                            data-testid={`flavor-${f.id}-${pkg.id}`}
                                            className={`group relative overflow-hidden rounded-2xl bg-white text-left transition-all duration-200 ${
                                                flavor === f.id ? "ring-2 ring-chocolate shadow-md" : "ring-1 ring-chocolate/10 hover:ring-chocolate/40"
                                            }`}
                                        >
                                            <ProductImage
                                                product={f}
                                                sizes="(min-width: 640px) 200px, 45vw"
                                                className="aspect-[4/3] w-full object-cover"
                                            />
                                            <span className="flex items-center justify-between gap-2 px-3 py-2.5 text-sm font-semibold text-chocolate">
                                                {f.name}
                                                {flavor === f.id && (
                                                    <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-chocolate text-cream" aria-hidden="true">
                                                        <Check size={12} />
                                                    </span>
                                                )}
                                            </span>
                                        </button>
                                    ))}
                                </div>

                                {chosenFlavor && (
                                    <div className="mt-4 rounded-2xl bg-white/80 p-4 ring-1 ring-chocolate/10" data-testid={`flavor-details-${chosenFlavor.id}`} aria-live="polite">
                                        <div className="flex items-start justify-between gap-3">
                                            <div>
                                                <p className="font-serif text-lg text-chocolate">Bolo de {chosenFlavor.name}</p>
                                                <p className="mt-1 text-sm leading-relaxed text-taupe">{chosenFlavor.description}</p>
                                            </div>
                                            <button
                                                type="button"
                                                onClick={() => setShowIngredients((v) => !v)}
                                                aria-expanded={showIngredients}
                                                className="shrink-0 rounded-full border border-chocolate/20 px-3 py-1.5 text-xs font-semibold text-chocolate hover:bg-oat"
                                            >
                                                {showIngredients ? "Ocultar" : "Ingredientes"}
                                            </button>
                                        </div>
                                        {showIngredients && (
                                            <div className="mt-3 border-t border-chocolate/10 pt-3">
                                                {chosenFlavor.ingredients?.length > 0 ? (
                                                    <ul className="flex flex-wrap gap-1.5">
                                                        {chosenFlavor.ingredients.map((ing) => (
                                                            <li key={ing} className="rounded-full bg-oat px-3 py-1 text-xs text-chocolate/80">
                                                                {ing}
                                                            </li>
                                                        ))}
                                                    </ul>
                                                ) : (
                                                    <p className="pending-chip">
                                                        <Info size={13} aria-hidden="true" /> Ingredientes oficiais em atualização
                                                    </p>
                                                )}
                                                {chosenFlavor.allergens?.length > 0 && (
                                                    <p className="mt-3 text-sm leading-relaxed text-taupe">
                                                        <span className="font-semibold text-chocolate">Contém:</span> {chosenFlavor.allergens.join(", ")}.
                                                    </p>
                                                )}
                                                <p className="mt-2 text-xs leading-relaxed text-taupe">
                                                    Tem alguma restrição alimentar? Confirme os alergênicos com a loja antes de comprar.
                                                </p>
                                            </div>
                                        )}
                                    </div>
                                )}
                            </section>
                        )}

                        {isCustom && (
                            <section className="mt-6" aria-labelledby="box-choose-title">
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                    <h3 id="box-choose-title" className="font-serif text-xl text-chocolate">
                                        Escolha os doces
                                    </h3>
                                    <span
                                        className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold tabular-nums ${
                                            remaining === 0 ? "bg-moss-light text-moss-dark" : "bg-oat text-taupe"
                                        }`}
                                    >
                                        {selectedTotal}/{target} unidades
                                    </span>
                                </div>
                                <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-chocolate/10" aria-hidden="true">
                                    <div
                                        className={`h-full rounded-full transition-all duration-300 ${remaining === 0 ? "bg-moss" : "bg-caramel"}`}
                                        style={{ width: `${Math.min(100, (selectedTotal / target) * 100)}%` }}
                                    />
                                </div>
                                <p className="mt-2 text-xs text-taupe" aria-live="polite">
                                    {remaining > 0
                                        ? `Escolha mais ${remaining} ${remaining === 1 ? "unidade" : "unidades"}.`
                                        : "Quantidade completa! Sua combinação está pronta."}
                                </p>

                                <ul className="mt-4 space-y-3">
                                    {choices.map((product) => {
                                        const qty = selection[product.id] || 0;
                                        return (
                                            <li
                                                key={product.id}
                                                className={`rounded-2xl border p-3 transition-all duration-200 ${
                                                    qty > 0 ? "border-caramel/60 bg-white shadow-sm ring-1 ring-caramel/20" : "border-chocolate/10 bg-white/70"
                                                }`}
                                                data-testid={`custom-choice-${product.id}`}
                                            >
                                                <div className="flex items-center gap-3.5">
                                                    <button
                                                        type="button"
                                                        onClick={() => openProduct(product, "box")}
                                                        aria-label={`Ver ingredientes e detalhes de ${product.name}`}
                                                        className="relative shrink-0 overflow-hidden rounded-xl"
                                                    >
                                                        <img
                                                            src={product.image}
                                                            alt={product.imageAlt || product.name}
                                                            className="h-[72px] w-[72px] object-cover"
                                                            loading="lazy"
                                                            decoding="async"
                                                        />
                                                        {qty > 0 && (
                                                            <span className="absolute right-1 top-1 grid h-6 min-w-6 place-items-center rounded-full bg-chocolate px-1 text-xs font-bold tabular-nums text-cream shadow">
                                                                {qty}
                                                            </span>
                                                        )}
                                                    </button>
                                                    <div className="min-w-0 flex-1">
                                                        <p className="font-serif text-[17px] leading-snug text-chocolate">{product.name}</p>
                                                        {product.tags?.length > 0 && (
                                                            <div className="mt-1.5 flex flex-wrap gap-1.5">
                                                                {product.tags.map((tag) => (
                                                                    <span key={tag} className="rounded-full bg-moss-light px-2 py-0.5 text-[11px] font-semibold text-moss-dark">
                                                                        {tag}
                                                                    </span>
                                                                ))}
                                                            </div>
                                                        )}
                                                    </div>
                                                </div>
                                                <div className="mt-3 flex items-center justify-between gap-3 border-t border-chocolate/10 pt-3">
                                                    <button
                                                        type="button"
                                                        onClick={() => openProduct(product, "box")}
                                                        data-testid={`ingredients-${product.id}`}
                                                        className="inline-flex min-h-11 items-center gap-0.5 text-[13px] font-semibold text-caramel transition-colors hover:text-chocolate"
                                                    >
                                                        Ver ingredientes <ChevronRight size={16} aria-hidden="true" />
                                                    </button>
                                                    <div className="inline-flex shrink-0 items-center rounded-full bg-oat p-1" role="group" aria-label={`Quantidade de ${product.name}`}>
                                                        <button
                                                            type="button"
                                                            onClick={() => changeQty(product.id, -1)}
                                                            disabled={qty === 0}
                                                            aria-label={`Diminuir ${product.name}`}
                                                            data-testid={`qty-minus-${product.id}`}
                                                            className="grid h-10 w-10 place-items-center rounded-full bg-white text-chocolate shadow-sm transition active:scale-90 disabled:opacity-30"
                                                        >
                                                            <Minus size={16} aria-hidden="true" />
                                                        </button>
                                                        <span className="w-9 text-center text-base font-semibold tabular-nums text-chocolate" aria-live="polite" data-testid={`qty-${product.id}`}>
                                                            {qty}
                                                        </span>
                                                        <button
                                                            type="button"
                                                            onClick={() => changeQty(product.id, 1)}
                                                            disabled={remaining <= 0}
                                                            aria-label={`Aumentar ${product.name}`}
                                                            data-testid={`qty-plus-${product.id}`}
                                                            className="grid h-10 w-10 place-items-center rounded-full bg-chocolate text-cream shadow-sm transition active:scale-90 disabled:opacity-30"
                                                        >
                                                            <Plus size={16} aria-hidden="true" />
                                                        </button>
                                                    </div>
                                                </div>
                                            </li>
                                        );
                                    })}
                                </ul>
                            </section>
                        )}

                        {!isCustom && !hasFlavors && (
                            <p className="mt-6 flex items-start gap-2 rounded-2xl bg-oat px-4 py-3 text-sm text-taupe">
                                <Info size={16} className="mt-0.5 shrink-0 text-caramel" aria-hidden="true" />
                                Este item é preparado na hora do pedido. A loja confirma os detalhes no atendimento.
                            </p>
                        )}
                    </div>

                    <footer className="border-t border-chocolate/10 bg-cream px-5 py-4 sm:px-7">
                        <div className="flex items-end justify-between gap-3">
                            <div>
                                <p className="text-xs uppercase tracking-[0.15em] text-chocolate/60">{item?.optionLabel}</p>
                                <p className="font-serif text-2xl text-chocolate" aria-live="polite" data-testid={`price-${item?.id}`}>
                                    {priceLabel(item)}
                                    {unit && <span className="ml-2 font-sans text-xs font-medium text-taupe">{unit}/un.</span>}
                                </p>
                            </div>
                            <p className="max-w-[45%] text-right text-xs leading-snug text-taupe">
                                {blockedReason || "Tudo certo para adicionar"}
                            </p>
                        </div>
                        <button
                            type="button"
                            onClick={submit}
                            disabled={!complete || !item?.available}
                            data-testid={`add-to-cart-${item?.id}-btn`}
                            className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-full bg-chocolate py-4 text-sm font-semibold tracking-[0.15em] text-cream transition-all duration-300 hover:-translate-y-0.5 hover:bg-caramel disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0"
                        >
                            {complete ? <Check size={16} aria-hidden="true" /> : <ShoppingBag size={16} aria-hidden="true" />}
                            {!item?.available ? "INDISPONÍVEL" : complete ? "ADICIONAR AO CARRINHO" : blockedReason?.toUpperCase()}
                        </button>
                    </footer>
                </motion.div>
            </div>
        </AnimatePresence>
    );
}
