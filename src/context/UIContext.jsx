import { createContext, useContext, useEffect, useState } from "react";

const UIContext = createContext(null);

export function UIProvider({ children }) {
    const [cartOpen, setCartOpen] = useState(false);
    const [searchOpen, setSearchOpen] = useState(false);
    const [orderOpen, setOrderOpen] = useState(false);
    const [menuOpen, setMenuOpen] = useState(false);
    const [activeProduct, setActiveProduct] = useState(null);
    const [productSource, setProductSource] = useState(null); // ex.: "box" quando aberto pela montagem da caixa
    const [boxPkg, setBoxPkg] = useState(null); // caixa em montagem (null = fechado)
    const [boxInitial, setBoxInitial] = useState(null); // ex.: { flavor: "sabor-chocolate" } ao vir de uma busca

    const anyOverlay = cartOpen || searchOpen || orderOpen || menuOpen || Boolean(activeProduct) || Boolean(boxPkg);

    useEffect(() => {
        document.body.style.overflow = anyOverlay ? "hidden" : "";
        return () => {
            document.body.style.overflow = "";
        };
    }, [anyOverlay]);

    const value = {
        cartOpen,
        setCartOpen,
        searchOpen,
        setSearchOpen,
        orderOpen,
        setOrderOpen,
        menuOpen,
        setMenuOpen,
        anyOverlay,
        activeProduct,
        productSource,
        openProduct: (product, source = null) => { setProductSource(source); setActiveProduct(product); },
        closeProduct: () => setActiveProduct(null),
        boxPkg,
        boxInitial,
        openBox: (pkg, initial = null) => { setBoxInitial(initial); setBoxPkg(pkg); },
        closeBox: () => setBoxPkg(null),
    };

    return <UIContext.Provider value={value}>{children}</UIContext.Provider>;
}

export const useUI = () => useContext(UIContext);
