import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { CAKE_FLAVORS, findProduct, packages } from "../data/products";
import { useCatalogVersion } from "../hooks/useCatalog";

const CartContext = createContext(null);
const STORAGE_KEY = "docevida_cart_v1";
export const MAX_QTY = 99;
const clampQty = (n) => Math.min(MAX_QTY, Math.max(1, Math.floor(Number(n)) || 1));
const makeKey = (id, customization) => customization?.length ? `${id}::${customization.map((x) => `${x.id}-${x.qty}`).sort().join("_")}` : id;

export function CartProvider({ children }) {
    const catalogVersion = useCatalogVersion();
    const [items, setItems] = useState(() => {
        try {
            const raw = localStorage.getItem(STORAGE_KEY);
            const parsed = raw ? JSON.parse(raw) : [];
            return Array.isArray(parsed) ? parsed.filter((i) => i && findProduct(i.id)?.available).map((i) => ({
                id: i.id, qty: clampQty(i.qty), customization: Array.isArray(i.customization) ? i.customization : [],
                cartKey: i.cartKey || makeKey(i.id, i.customization || []),
            })) : [];
        } catch { return []; }
    });
    useEffect(() => { try { localStorage.setItem(STORAGE_KEY, JSON.stringify(items)); } catch { /* segue em memória */ } }, [items]);

    const add = (id, qty = 1, customization = []) => {
        if (!findProduct(id)?.available) return;
        const clean = customization.map(({ id: productId, qty: amount }) => ({ id: productId, qty: clampQty(amount) })).filter((x) => x.qty > 0);
        const cartKey = makeKey(id, clean);
        setItems((prev) => {
            const existing = prev.find((i) => i.cartKey === cartKey);
            if (existing) return prev.map((i) => i.cartKey === cartKey ? { ...i, qty: clampQty(i.qty + qty) } : i);
            return [...prev, { id, qty: clampQty(qty), customization: clean, cartKey }];
        });
    };
    const setQty = (key, qty) => setItems((prev) => qty <= 0 ? prev.filter((i) => (i.cartKey || i.id) !== key) : prev.map((i) => (i.cartKey || i.id) === key ? { ...i, qty: clampQty(qty) } : i));
    const remove = (key) => setItems((prev) => prev.filter((i) => (i.cartKey || i.id) !== key));
    const clear = () => setItems([]);
    const detailed = useMemo(() => items.map((i) => {
        const product = findProduct(i.id);
        if (!product?.available) return null;
        // Bolo: mostra a foto do sabor escolhido, não a do sabor padrão.
        const flavorId = (i.customization || []).find((c) => String(c.id).startsWith("sabor-"))?.id;
        // Usa a lista de sabores do próprio pacote: no Pedaço de Bolo a foto é a da fatia.
        const pkg = packages.find((p) => p.id === product.packageId);
        const flavor = flavorId ? (pkg?.flavors || CAKE_FLAVORS).find((f) => f.id === flavorId) : null;
        return {
            ...product,
            ...(flavor ? { image: flavor.image, imageSrcSet: flavor.imageSrcSet, imageAlt: flavor.imageAlt } : {}),
            qty: i.qty,
            customization: i.customization || [],
            cartKey: i.cartKey || i.id,
        };
    }).filter(Boolean), [items, catalogVersion]);
    const count = items.reduce((sum, i) => sum + i.qty, 0);
    const subtotal = detailed.reduce((sum, p) => sum + (p.price != null ? p.price * p.qty : 0), 0);
    const hasPrices = detailed.some((p) => p.price != null);
    const value = useMemo(() => ({ items: detailed, add, setQty, remove, clear, count, subtotal, hasPrices }), [detailed, count, subtotal, hasPrices]);
    return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}
export const useCart = () => useContext(CartContext);
