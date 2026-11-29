import { useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { Candy, MessageCircle, Minus, Plus, ShieldCheck, Trash2, X } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { useUI } from "@/context/UIContext";
import { choiceLabel, formatPrice, priceLabel } from "@/data/products";
import ProductImage from "@/components/catalog/ProductImage";
import { useCatalogVersion } from "@/hooks/useCatalog";
import useDialog from "@/hooks/useDialog";
import { isWhatsAppConfigured, whatsappUrl } from "@/config/site";

export default function CartDrawer() {
    useCatalogVersion();
    const { cartOpen, setCartOpen, setOrderOpen } = useUI();
    const { items, setQty, remove, count, subtotal, hasPrices } = useCart();
    const navigate = useNavigate();
    const drawerRef = useDialog({ open: cartOpen, onClose: () => setCartOpen(false), lockScroll: false });

    const goTo = (path) => {
        setCartOpen(false);
        navigate(path);
    };

    return (
        <AnimatePresence>
            {cartOpen && (
                <div className="fixed inset-0 z-[80]">
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.25 }}
                        onClick={() => setCartOpen(false)}
                        className="absolute inset-0 bg-cocoa/70 backdrop-blur-sm"
                        data-testid="cart-backdrop"
                    />
                    <motion.aside
                        ref={drawerRef}
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="cart-title"
                        tabIndex={-1}
                        data-testid="cart-drawer"
                        initial={{ x: "100%" }}
                        animate={{ x: 0 }}
                        exit={{ x: "100%" }}
                        transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                        className="absolute right-0 top-0 flex h-[100dvh] w-full max-w-md flex-col bg-cream shadow-2xl outline-none"
                    >
                        <div className="flex items-center justify-between border-b border-chocolate/10 px-6 py-5">
                            <h2 id="cart-title" className="font-serif text-2xl text-chocolate">
                                Seu carrinho
                                {count > 0 && (
                                    <span className="ml-2 text-sm font-sans text-taupe">
                                        ({count} {count === 1 ? "item" : "itens"})
                                    </span>
                                )}
                            </h2>
                            <button
                                type="button"
                                onClick={() => setCartOpen(false)}
                                data-testid="cart-close-btn"
                                aria-label="Fechar carrinho"
                                className="grid h-11 w-11 place-items-center rounded-full text-chocolate transition-colors hover:bg-oat"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        {items.length === 0 ? (
                            <div className="flex flex-1 flex-col items-center justify-center gap-4 px-8 text-center" data-testid="cart-empty-state">
                                <span className="grid h-16 w-16 place-items-center rounded-full bg-oat text-caramel">
                                    <Candy size={28} strokeWidth={1.5} />
                                </span>
                                <p className="font-serif text-2xl text-chocolate">Seu carrinho está vazio</p>
                                <p className="text-sm text-taupe">Que tal adoçar o seu dia? Monte uma caixa ou escolha um doce do cardápio.</p>
                                <button
                                    type="button"
                                    onClick={() => goTo("/produtos#caixas")}
                                    data-testid="cart-empty-cta"
                                    className="mt-2 rounded-full bg-chocolate px-7 py-3.5 text-sm font-semibold tracking-[0.15em] text-cream transition-colors hover:bg-caramel"
                                >
                                    MONTAR MINHA CAIXA
                                </button>
                                <button type="button" onClick={() => goTo("/produtos#doces")} className="text-sm font-semibold text-caramel underline decoration-gold underline-offset-4">
                                    Ver todos os doces
                                </button>
                            </div>
                        ) : (
                            <>
                                <ul className="flex-1 space-y-4 overflow-y-auto px-5 py-5 sm:px-6" data-lenis-prevent data-testid="cart-items">
                                    {items.map((item) => (
                                        <li
                                            key={item.cartKey || item.id}
                                            className="flex gap-4 rounded-2xl border border-chocolate/10 bg-white/60 p-3"
                                            data-testid={`cart-item-${item.id}`}
                                        >
                                            <ProductImage product={item} sizes="96px" className="h-24 w-20 shrink-0 rounded-xl object-cover" />
                                            <div className="flex min-w-0 flex-1 flex-col">
                                                <div className="flex items-start justify-between gap-2">
                                                    <p className="font-serif text-base leading-tight text-chocolate">{item.name}</p>
                                                    <button
                                                        type="button"
                                                        onClick={() => remove(item.cartKey || item.id)}
                                                        data-testid={`cart-remove-${item.id}-btn`}
                                                        aria-label={`Remover ${item.name} do carrinho`}
                                                        className="grid h-8 w-8 shrink-0 place-items-center rounded-full text-taupe transition-colors hover:bg-oat hover:text-caramel"
                                                    >
                                                        <Trash2 size={15} />
                                                    </button>
                                                </div>
                                                {item.customization?.length > 0 && (
                                                    <div className="mt-1 space-y-0.5 text-[11px] leading-snug text-taupe">
                                                        {item.customization.map((choice) => (
                                                            <p key={choice.id}>{choiceLabel(choice)}</p>
                                                        ))}
                                                    </div>
                                                )}
                                                <div className="mt-auto flex items-end justify-between gap-2 pt-2">
                                                    <div className="flex items-center rounded-full border border-chocolate/15 bg-cream">
                                                        <button
                                                            type="button"
                                                            onClick={() => setQty(item.cartKey || item.id, item.qty - 1)}
                                                            data-testid={`cart-dec-${item.id}-btn`}
                                                            aria-label={`Diminuir quantidade de ${item.name}`}
                                                            className="grid h-8 w-8 place-items-center rounded-full transition-colors hover:bg-oat"
                                                        >
                                                            <Minus size={13} />
                                                        </button>
                                                        <span className="w-7 text-center text-sm font-semibold tabular-nums" data-testid={`cart-qty-${item.id}`} aria-live="polite">
                                                            {item.qty}
                                                        </span>
                                                        <button
                                                            type="button"
                                                            onClick={() => setQty(item.cartKey || item.id, item.qty + 1)}
                                                            data-testid={`cart-inc-${item.id}-btn`}
                                                            aria-label={`Aumentar quantidade de ${item.name}`}
                                                            className="grid h-8 w-8 place-items-center rounded-full transition-colors hover:bg-oat"
                                                        >
                                                            <Plus size={13} />
                                                        </button>
                                                    </div>
                                                    <p className="text-right text-sm font-semibold text-caramel">
                                                        {item.price != null ? formatPrice(item.price * item.qty) : priceLabel(item)}
                                                    </p>
                                                </div>
                                            </div>
                                        </li>
                                    ))}
                                </ul>

                                <div className="border-t border-chocolate/10 px-5 py-5 sm:px-6">
                                    <div className="flex items-center justify-between text-sm text-taupe">
                                        <span>Subtotal</span>
                                        <span data-testid="cart-subtotal">{hasPrices ? formatPrice(subtotal) : "—"}</span>
                                    </div>
                                    <div className="mt-2 flex items-baseline justify-between">
                                        <span className="font-serif text-xl text-chocolate">Total</span>
                                        <span className="font-serif text-2xl text-chocolate" data-testid="cart-total">
                                            {hasPrices ? formatPrice(subtotal) : "Valor a confirmar"}
                                        </span>
                                    </div>
                                    <p className="mt-1.5 flex items-start gap-1.5 text-xs leading-relaxed text-taupe" data-testid="cart-total-note">
                                        <ShieldCheck size={13} className="mt-0.5 shrink-0 text-moss" aria-hidden="true" />
                                        Taxa de entrega e valor final são confirmados pela loja no atendimento.
                                    </p>
                                    <div className="mt-5 flex flex-col gap-2.5">
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setCartOpen(false);
                                                setOrderOpen(true);
                                            }}
                                            data-testid="cart-checkout-btn"
                                            className="w-full rounded-full bg-chocolate py-4 text-sm font-semibold tracking-[0.15em] text-cream transition-all duration-300 hover:-translate-y-0.5 hover:bg-caramel"
                                        >
                                            FINALIZAR PEDIDO
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => setCartOpen(false)}
                                            data-testid="cart-continue-btn"
                                            className="w-full rounded-full border border-chocolate/25 py-3.5 text-sm font-semibold tracking-[0.15em] text-chocolate transition-colors hover:border-chocolate hover:bg-oat"
                                        >
                                            CONTINUAR COMPRANDO
                                        </button>
                                        {isWhatsAppConfigured() && (
                                            <a
                                                href={whatsappUrl(`Olá, DoceVida! Quero tirar uma dúvida sobre meu pedido: ${items.map((i) => `${i.qty}x ${i.name}`).join(", ")}`)}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="inline-flex items-center justify-center gap-2 py-2 text-xs font-semibold text-moss transition-colors hover:text-moss-dark"
                                            >
                                                <MessageCircle size={14} aria-hidden="true" /> Prefere pedir pelo WhatsApp?
                                            </a>
                                        )}
                                    </div>
                                </div>
                            </>
                        )}
                    </motion.aside>
                </div>
            )}
        </AnimatePresence>
    );
}
