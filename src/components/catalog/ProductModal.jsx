import { useMemo } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight, Gift, Info, X } from "lucide-react";
import { useUI } from "@/context/UIContext";
import { useCatalogVersion } from "@/hooks/useCatalog";
import useDialog from "@/hooks/useDialog";
import ProductImage from "./ProductImage";
import { getOfficialRecipe } from "@/data/recipes";
import { formatPrice, packagesForProduct } from "@/data/products";

export default function ProductModal() {
    useCatalogVersion();
    const { activeProduct, closeProduct, productSource, openBox } = useUI();
    const fromBox = productSource === "box";
    const product = activeProduct;
    const dialogRef = useDialog({ open: Boolean(product), onClose: closeProduct, lockScroll: false });

    const officialRecipe = product ? getOfficialRecipe(product.id) : null;
    const officialIngredients = officialRecipe?.ingredients || [];
    const officialAllergens = officialRecipe?.allergens || [];
    const boxes = useMemo(() => (product ? packagesForProduct(product.id) : []), [product]);

    const openBoxWithProduct = () => {
        const pkg = boxes[0];
        if (!pkg) return;
        closeProduct();
        openBox(pkg);
    };

    return (
        <AnimatePresence>
            {product && (
                <div className="fixed inset-0 z-[80] flex items-end justify-center sm:items-center sm:p-6">
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.25 }}
                        onClick={closeProduct}
                        className="absolute inset-0 bg-cocoa/70 backdrop-blur-sm"
                        data-testid="product-modal-backdrop"
                    />
                    <motion.div
                        ref={dialogRef}
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="product-modal-title"
                        tabIndex={-1}
                        data-testid="product-modal"
                        initial={{ opacity: 0, y: 48, scale: 0.98 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 32, scale: 0.98 }}
                        transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                        className="relative grid max-h-[92dvh] w-full max-w-4xl grid-rows-[auto_1fr] overflow-hidden rounded-t-3xl bg-cream shadow-2xl outline-none md:grid-cols-2 md:grid-rows-1 md:rounded-3xl"
                    >
                        <div className="relative aspect-[3/2] max-h-[36vh] bg-oat md:aspect-auto md:max-h-none md:h-full md:min-h-[560px]">
                            <ProductImage product={product} priority sizes="(min-width: 768px) 50vw, 100vw" className="h-full w-full object-cover object-[72%_center]" />
                            <span className="absolute left-4 top-4 rounded-full bg-chocolate/85 px-3.5 py-1.5 text-[10px] font-semibold uppercase tracking-[0.2em] text-gold backdrop-blur">
                                Feito à mão
                            </span>
                        </div>

                        <div className="relative flex flex-col overflow-hidden">
                            <button
                                type="button"
                                onClick={closeProduct}
                                data-testid="product-modal-close-btn"
                                aria-label="Fechar detalhes do produto"
                                className="absolute right-4 top-4 z-10 grid h-11 w-11 place-items-center rounded-full bg-cream/95 text-chocolate shadow-sm ring-1 ring-chocolate/10 transition-colors hover:bg-oat"
                            >
                                <X size={20} />
                            </button>

                            <div className="flex-1 overflow-y-auto p-6 pb-8 sm:p-9 sm:pb-8" data-lenis-prevent>
                                <p className="text-[11px] font-semibold uppercase tracking-[0.3em] text-gold">Chocolates Artesanais</p>
                                <h2 id="product-modal-title" className="mt-2 pr-12 font-serif text-3xl text-chocolate sm:text-4xl" data-testid="product-modal-name">
                                    {product.name}
                                </h2>
                                <p className="mt-3 leading-relaxed text-taupe">{product.description}</p>

                                <div className="mt-4 flex flex-wrap items-center gap-2">
                                    {product.price != null && (
                                        <span className="rounded-full bg-oat px-3 py-1 text-xs font-semibold text-chocolate">{formatPrice(product.price)}</span>
                                    )}
                                    {product.tags?.map((tag) => (
                                        <span key={tag} className="rounded-full bg-moss-light px-3 py-1 text-xs font-semibold text-moss-dark">
                                            {tag}
                                        </span>
                                    ))}
                                    <span
                                        className={`rounded-full px-3 py-1 text-xs font-semibold ${
                                            product.available ? "bg-moss-light text-moss-dark" : "bg-[#F6DEDA] text-[#7A1F14]"
                                        }`}
                                    >
                                        {product.available ? "Disponível" : "Indisponível"}
                                    </span>
                                </div>

                                <div className="mt-6">
                                    <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-chocolate/70">Ingredientes</h3>
                                    {officialIngredients.length ? (
                                        <ul className="mt-2 flex flex-wrap gap-2">
                                            {officialIngredients.map((ing, index) => (
                                                <li key={`${ing.name}-${index}`} className="rounded-full bg-oat px-3 py-1 text-xs text-chocolate/80">
                                                    {ing.name}
                                                    {ing.quantity != null ? ` — ${ing.quantity} ${ing.unit || ""}`.trim() : ""}
                                                </li>
                                            ))}
                                        </ul>
                                    ) : (
                                        <p className="pending-chip mt-2" data-testid="product-modal-ingredients-pending">
                                            <Info size={13} aria-hidden="true" /> Ingredientes oficiais em atualização
                                        </p>
                                    )}
                                </div>

                                <div className="mt-5">
                                    <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-chocolate/70">Alergênicos</h3>
                                    {officialRecipe && Array.isArray(officialRecipe.allergens) ? (
                                        officialAllergens.length ? (
                                            <p className="mt-2 text-sm leading-relaxed text-taupe">{officialAllergens.join(", ")}</p>
                                        ) : (
                                            <p className="mt-2 text-sm leading-relaxed text-taupe">
                                                Nenhuma informação de alergênicos foi cadastrada nesta ficha oficial.
                                            </p>
                                        )
                                    ) : (
                                        <p className="mt-2 text-sm leading-relaxed text-taupe">
                                            Informação oficial ainda não cadastrada. Confirme com a loja antes de comprar se tiver alguma restrição alimentar.
                                        </p>
                                    )}
                                </div>

                                {boxes.length > 0 && (
                                    <div className="mt-5">
                                        <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-chocolate/70">Disponível nas caixas</h3>
                                        <ul className="mt-2 space-y-1.5">
                                            {boxes.map((pkg) => (
                                                <li key={pkg.id} className="flex items-center gap-2 text-sm text-chocolate/85">
                                                    <Gift size={14} className="shrink-0 text-caramel" aria-hidden="true" /> {pkg.title}
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                )}
                            </div>

                            <div className="border-t border-chocolate/10 bg-cream px-6 py-4 sm:px-9">
                                {fromBox ? (
                                    <button
                                        type="button"
                                        onClick={closeProduct}
                                        data-testid="product-modal-back-to-box-btn"
                                        className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-chocolate py-4 text-sm font-semibold tracking-[0.15em] text-cream transition-colors hover:bg-caramel"
                                    >
                                        <ArrowLeft size={16} aria-hidden="true" /> VOLTAR PARA A MINHA CAIXA
                                    </button>
                                ) : boxes.length > 0 ? (
                                    <>
                                        <button
                                            type="button"
                                            onClick={openBoxWithProduct}
                                            data-testid="product-modal-boxes-btn"
                                            className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-chocolate py-4 text-sm font-semibold tracking-[0.15em] text-cream transition-colors hover:bg-caramel"
                                        >
                                            MONTAR CAIXA COM ESTE DOCE <ArrowRight size={16} aria-hidden="true" />
                                        </button>
                                        <p className="mt-2 text-center text-xs leading-relaxed text-taupe" data-testid="product-modal-boxes-note">
                                            Escolha o tamanho da caixa e a quantidade de cada sabor na montagem.
                                        </p>
                                    </>
                                ) : (
                                    <>
                                        <p className="text-center text-sm leading-relaxed text-taupe" data-testid="product-modal-boxes-note">
                                            Este doce faz parte do cardápio e pode ser encomendado pelo atendimento.
                                        </p>
                                        <Link
                                            to="/produtos"
                                            onClick={closeProduct}
                                            data-testid="product-modal-boxes-link"
                                            className="mt-3 inline-flex w-full items-center justify-center rounded-full bg-chocolate py-4 text-sm font-semibold tracking-[0.15em] text-cream transition-colors hover:bg-caramel"
                                        >
                                            VER CAIXAS E BOLOS
                                        </Link>
                                    </>
                                )}
                            </div>
                        </div>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
}
