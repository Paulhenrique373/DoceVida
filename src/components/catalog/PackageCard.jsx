import { ArrowRight, CakeSlice, Gift, Info } from "lucide-react";
import { useUI } from "@/context/UIContext";
import { formatPrice, packageFromPrice, unitPriceLabel } from "@/data/products";
import { useCatalogVersion } from "@/hooks/useCatalog";

// Cartão compacto da caixa/bolo: mostra o essencial e abre a montagem em um diálogo.
// A seleção de doces e sabores vive no BoxBuilder, para o catálogo não virar uma parede de opções.
export default function PackageCard({ pkg }) {
    useCatalogVersion();
    const { openBox } = useUI();
    const from = packageFromPrice(pkg);
    const first = pkg.items.find((i) => i.available) || pkg.items[0];
    const isCake = Boolean(pkg.flavors);
    const sizes = pkg.items.length;
    const unit = unitPriceLabel(first);
    const soldOut = pkg.items.every((i) => !i.available);

    return (
        <article
            className="group flex flex-col overflow-hidden rounded-3xl border border-chocolate/10 bg-white/70 shadow-[0_1px_0_rgba(42,24,16,0.04)] transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-chocolate/10"
            data-testid={`package-${pkg.id}`}
        >
            <button
                type="button"
                onClick={() => openBox(pkg)}
                className="relative block aspect-[4/3] w-full overflow-hidden bg-[#FBF3DE] text-left"
                aria-label={`Montar ${pkg.title}`}
                tabIndex={-1}
            >
                {pkg.image ? (
                    <img
                        src={pkg.image}
                        srcSet={pkg.imageSrcSet}
                        sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                        width={1200}
                        height={800}
                        alt={pkg.imageAlt || `${pkg.title} — DoceVida`}
                        loading="lazy"
                        decoding="async"
                        className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                    />
                ) : (
                    <img src="/logo.png" alt="" aria-hidden="true" loading="lazy" className="h-full w-full object-contain p-6" />
                )}
                <span className="absolute right-4 top-4 inline-flex items-center gap-1.5 rounded-full bg-chocolate/90 px-3.5 py-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-gold backdrop-blur">
                    {isCake ? <CakeSlice size={13} aria-hidden="true" /> : <Gift size={13} aria-hidden="true" />}
                    {isCake ? "Bolos" : "Caixa"}
                </span>
                {soldOut && (
                    <span className="absolute inset-0 grid place-items-center bg-cocoa/55 text-sm font-semibold uppercase tracking-[0.2em] text-cream">
                        Indisponível
                    </span>
                )}
            </button>

            <div className="flex flex-1 flex-col p-5 sm:p-6">
                <h3 className="font-serif text-xl leading-snug text-chocolate">{pkg.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-taupe">{pkg.description}</p>

                <ul className="mt-4 space-y-1.5 text-[13px] text-chocolate/80">
                    <li className="flex items-center gap-2">
                        <span className="h-1 w-1 rounded-full bg-gold" aria-hidden="true" />
                        {isCake
                            ? `${pkg.flavors.length} sabores · ${sizes > 1 ? `${pkg.items[0].optionLabel} a ${pkg.items[pkg.items.length - 1].optionLabel}` : pkg.items[0].optionLabel}`
                            : `${pkg.items[0].optionLabel} a ${pkg.items[pkg.items.length - 1].optionLabel}`}
                    </li>
                    <li className="flex items-center gap-2">
                        <span className="h-1 w-1 rounded-full bg-gold" aria-hidden="true" />
                        {isCake ? "Escolha o sabor e o tamanho" : `Monte com ${pkg.choices?.length || 0} doces do cardápio`}
                    </li>
                </ul>

                <div className="mt-auto pt-5">
                    {from != null && (
                        <p className="flex items-baseline gap-2">
                            <span className="text-[11px] uppercase tracking-[0.15em] text-chocolate/50">a partir de</span>
                            <span className="font-serif text-2xl text-chocolate" data-testid={`price-${first.id}`}>
                                {formatPrice(from)}
                            </span>
                        </p>
                    )}
                    {unit && <p className="mt-0.5 text-xs text-taupe">{unit} por unidade no menor tamanho</p>}

                    <button
                        type="button"
                        onClick={() => openBox(pkg)}
                        disabled={soldOut}
                        data-testid={`add-to-cart-${first.id}-btn`}
                        className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-full bg-chocolate px-5 py-3.5 text-sm font-semibold tracking-[0.12em] text-cream transition-all duration-300 hover:bg-caramel disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        {isCake ? "ESCOLHER SABOR" : "MONTAR MINHA CAIXA"}
                        <ArrowRight size={16} aria-hidden="true" />
                    </button>
                    <p className="mt-2 flex items-center justify-center gap-1.5 text-[11px] text-taupe">
                        <Info size={12} aria-hidden="true" /> Personalize em poucos toques
                    </p>
                </div>
            </div>
        </article>
    );
}
