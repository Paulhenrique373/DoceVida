import { ArrowUpRight } from "lucide-react";
import ProductImage from "./ProductImage";
import { useUI } from "@/context/UIContext";
import { priceLabel } from "@/data/products";
import { useCatalogVersion } from "@/hooks/useCatalog";

// Cartão do doce: abre a ficha completa (ingredientes, alergênicos e em quais caixas entra).
export default function ProductCard({ product, priority = false }) {
    useCatalogVersion();
    const { openProduct } = useUI();

    return (
        <article className="group flex h-full flex-col" data-testid={`product-card-${product.id}`}>
            <button
                type="button"
                onClick={() => openProduct(product)}
                data-testid={`product-image-${product.id}`}
                aria-label={`Ver detalhes de ${product.name}`}
                className="relative block aspect-[4/3] w-full overflow-hidden rounded-3xl bg-oat text-left"
            >
                <ProductImage
                    product={product}
                    priority={priority}
                    className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                />
                {!product.available && (
                    <span
                        className="absolute inset-0 grid place-items-center bg-cocoa/55 text-sm font-semibold uppercase tracking-[0.2em] text-cream"
                        data-testid={`unavailable-${product.id}`}
                    >
                        Indisponível
                    </span>
                )}
                {product.isNew && (
                    <span className="absolute right-4 top-4 rounded-full bg-chocolate px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-gold">
                        Novo
                    </span>
                )}
                <span className="pointer-events-none absolute inset-0 rounded-3xl ring-1 ring-inset ring-chocolate/10" />
                <span className="pointer-events-none absolute inset-x-3 bottom-3 flex translate-y-2 items-center justify-center gap-1.5 rounded-full bg-cream/95 py-2.5 text-[11px] font-semibold uppercase tracking-[0.15em] text-chocolate opacity-0 shadow-lg backdrop-blur transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100 group-focus-within:translate-y-0 group-focus-within:opacity-100">
                    Ver detalhes <ArrowUpRight size={14} aria-hidden="true" />
                </span>
            </button>

            <div className="mt-5 flex flex-1 flex-col">
                <h3 className="font-serif text-xl leading-snug text-chocolate">
                    <button type="button" onClick={() => openProduct(product)} className="text-left transition-colors hover:text-caramel">
                        {product.name}
                    </button>
                </h3>
                <p className="mt-1.5 line-clamp-3 text-sm leading-relaxed text-taupe">{product.description}</p>
                {product.tags?.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-2">
                        {product.tags.map((t) => (
                            <span key={t} className="rounded-full bg-moss-light px-3 py-1 text-xs font-semibold text-moss-dark">
                                {t}
                            </span>
                        ))}
                    </div>
                )}

                <div className="mt-auto flex items-end justify-between gap-3 pt-4">
                    <p className="text-sm text-taupe">
                        <span className="block text-[10px] uppercase tracking-[0.15em] text-chocolate/45">{product.price != null ? "Valor" : "Vendido em"}</span>
                        <span className="font-serif text-lg text-chocolate">{product.price != null ? priceLabel(product) : "Caixas"}</span>
                    </p>
                    <button
                        type="button"
                        onClick={() => openProduct(product)}
                        className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-chocolate/20 px-4 text-xs font-semibold uppercase tracking-[0.12em] text-chocolate transition-colors hover:border-chocolate hover:bg-oat"
                    >
                        Detalhes
                    </button>
                </div>
            </div>
        </article>
    );
}
