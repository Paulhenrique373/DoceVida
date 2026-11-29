import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown, Instagram, Menu, MessageCircle, Search, ShoppingBag, X } from "lucide-react";
import Logo from "./Logo";
import { ABOUT_LINKS, PRIMARY_LINKS, SITE, isWhatsAppConfigured, whatsappUrl } from "@/config/site";
import { useCart } from "@/context/CartContext";
import { useUI } from "@/context/UIContext";

const slug = (label) => label.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/\s+/g, "-");

const linkCls = ({ isActive }) =>
    `relative py-2 text-sm font-medium tracking-wide transition-colors duration-300 after:absolute after:bottom-0 after:left-0 after:h-px after:w-full after:origin-left after:bg-gold after:transition-transform after:duration-300 hover:after:scale-x-100 ${
        isActive ? "text-chocolate after:scale-x-100" : "text-taupe hover:text-chocolate"
    }`;

export default function Navbar() {
    const [scrolled, setScrolled] = useState(false);
    const [aboutOpen, setAboutOpen] = useState(false);
    const { count } = useCart();
    const { setCartOpen, setSearchOpen, setOrderOpen, menuOpen, setMenuOpen } = useUI();
    const location = useLocation();
    const aboutRef = useRef(null);

    useEffect(() => {
        const onScroll = () => setScrolled(window.scrollY > 24);
        onScroll();
        window.addEventListener("scroll", onScroll, { passive: true });
        return () => window.removeEventListener("scroll", onScroll);
    }, []);

    useEffect(() => {
        setMenuOpen(false);
        setAboutOpen(false);
    }, [location.pathname]);

    // Fecha o menu "A DoceVida" ao clicar fora ou apertar Esc.
    useEffect(() => {
        if (!aboutOpen) return undefined;
        const onDown = (e) => {
            if (aboutRef.current && !aboutRef.current.contains(e.target)) setAboutOpen(false);
        };
        const onKey = (e) => e.key === "Escape" && setAboutOpen(false);
        document.addEventListener("mousedown", onDown);
        document.addEventListener("keydown", onKey);
        return () => {
            document.removeEventListener("mousedown", onDown);
            document.removeEventListener("keydown", onKey);
        };
    }, [aboutOpen]);

    const solid = scrolled || menuOpen;

    return (
        <>
            <header
                className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ${
                    solid ? "border-b border-chocolate/10 bg-cream/92 shadow-sm shadow-chocolate/5 backdrop-blur-md" : "border-b border-transparent bg-transparent"
                }`}
            >
                <div className={`mx-auto flex max-w-7xl items-center justify-between px-4 transition-all duration-300 min-[400px]:px-5 sm:px-8 ${scrolled ? "h-[68px]" : "h-[76px]"}`}>
                    <Link to="/" data-testid="logo-link" aria-label="DoceVida — início" className="shrink-0">
                        <Logo navbar />
                    </Link>

                    <nav aria-label="Navegação principal" className="hidden items-center gap-7 lg:flex">
                        {PRIMARY_LINKS.map((link) => (
                            <NavLink key={link.to} to={link.to} end={link.end} data-testid={`nav-link-${slug(link.label)}`} className={linkCls}>
                                {link.label}
                            </NavLink>
                        ))}

                        <div className="relative" ref={aboutRef}>
                            <button
                                type="button"
                                onClick={() => setAboutOpen((v) => !v)}
                                aria-expanded={aboutOpen}
                                aria-haspopup="true"
                                aria-controls="about-menu"
                                data-testid="nav-about-btn"
                                className={`flex items-center gap-1 py-2 text-sm font-medium tracking-wide transition-colors ${
                                    aboutOpen ? "text-chocolate" : "text-taupe hover:text-chocolate"
                                }`}
                            >
                                A DoceVida
                                <ChevronDown size={15} aria-hidden="true" className={`transition-transform duration-300 ${aboutOpen ? "rotate-180" : ""}`} />
                            </button>
                            <AnimatePresence>
                                {aboutOpen && (
                                    <motion.div
                                        id="about-menu"
                                        initial={{ opacity: 0, y: 8 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, y: 6 }}
                                        transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                                        className="absolute left-1/2 top-full mt-3 w-64 -translate-x-1/2 overflow-hidden rounded-2xl border border-chocolate/10 bg-cream p-2 shadow-2xl shadow-chocolate/15"
                                    >
                                        {ABOUT_LINKS.map((link) => (
                                            <NavLink
                                                key={link.to}
                                                to={link.to}
                                                data-testid={`nav-link-${slug(link.label)}`}
                                                className={({ isActive }) =>
                                                    `block rounded-xl px-4 py-2.5 text-sm transition-colors ${
                                                        isActive ? "bg-oat font-semibold text-chocolate" : "text-taupe hover:bg-oat hover:text-chocolate"
                                                    }`
                                                }
                                            >
                                                {link.label}
                                            </NavLink>
                                        ))}
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>

                        <NavLink to="/contato" data-testid="nav-link-contato" className={linkCls}>
                            Contato
                        </NavLink>
                    </nav>

                    <div className="flex items-center gap-1 min-[400px]:gap-1.5 sm:gap-2">
                        <button
                            type="button"
                            onClick={() => setSearchOpen(true)}
                            data-testid="search-open-btn"
                            aria-label="Pesquisar"
                            className="grid h-10 w-10 place-items-center rounded-full text-chocolate transition-colors hover:bg-oat min-[360px]:h-11 min-[360px]:w-11"
                        >
                            <Search size={20} strokeWidth={1.8} />
                        </button>
                        <button
                            type="button"
                            onClick={() => setCartOpen(true)}
                            data-testid="cart-open-btn"
                            aria-label={`Abrir carrinho${count ? `, ${count} itens` : ""}`}
                            className="relative grid h-10 w-10 place-items-center rounded-full text-chocolate transition-colors hover:bg-oat min-[360px]:h-11 min-[360px]:w-11"
                        >
                            <ShoppingBag size={20} strokeWidth={1.8} />
                            {count > 0 && (
                                <span
                                    data-testid="cart-badge"
                                    className="absolute right-0.5 top-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-caramel px-1 text-[10px] font-bold text-cream"
                                >
                                    {count}
                                </span>
                            )}
                        </button>
                        <button
                            type="button"
                            onClick={() => setOrderOpen(true)}
                            data-testid="pedir-agora-btn"
                            className="ml-1 hidden rounded-full bg-chocolate px-5 py-2.5 text-sm font-semibold tracking-wide text-cream transition-all duration-300 hover:-translate-y-0.5 hover:bg-caramel sm:inline-flex"
                        >
                            Pedir agora
                        </button>
                        <button
                            type="button"
                            onClick={() => setMenuOpen((v) => !v)}
                            data-testid="mobile-menu-btn"
                            aria-label={menuOpen ? "Fechar menu" : "Abrir menu"}
                            aria-expanded={menuOpen}
                            className="grid h-10 w-10 place-items-center rounded-full text-chocolate transition-colors hover:bg-oat min-[360px]:h-11 min-[360px]:w-11 lg:hidden"
                        >
                            {menuOpen ? <X size={22} /> : <Menu size={22} />}
                        </button>
                    </div>
                </div>
            </header>

            <AnimatePresence>
                {menuOpen && (
                    <motion.div
                        data-testid="mobile-nav"
                        initial={{ opacity: 0, y: -12 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -12 }}
                        transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                        className="fixed inset-0 z-40 flex flex-col overflow-y-auto bg-cream px-6 pb-8 pt-24 lg:hidden"
                    >
                        <nav aria-label="Menu mobile" className="flex-1">
                            <p className="text-[10px] font-semibold uppercase tracking-[0.3em] text-gold">Loja</p>
                            <div className="mt-2">
                                {[...PRIMARY_LINKS, { to: "/acompanhar", label: "Acompanhar pedido" }].map((link, i) => (
                                    <motion.div
                                        key={link.to}
                                        initial={{ opacity: 0, x: -16 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        transition={{ delay: 0.05 + i * 0.04, duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                                    >
                                        <NavLink
                                            to={link.to}
                                            end={link.end}
                                            data-testid={`mobile-nav-link-${slug(link.label)}`}
                                            className={({ isActive }) =>
                                                `block border-b border-chocolate/10 py-3 font-serif text-[1.35rem] transition-colors ${isActive ? "text-caramel" : "text-chocolate"}`
                                            }
                                        >
                                            {link.label}
                                        </NavLink>
                                    </motion.div>
                                ))}
                            </div>

                            <p className="mt-5 text-[10px] font-semibold uppercase tracking-[0.3em] text-gold">A DoceVida</p>
                            <div className="mt-2 grid grid-cols-1 gap-x-6 sm:grid-cols-2">
                                {ABOUT_LINKS.map((link, i) => (
                                    <motion.div
                                        key={link.to}
                                        initial={{ opacity: 0, x: -16 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        transition={{ delay: 0.2 + i * 0.03, duration: 0.35 }}
                                    >
                                        <NavLink
                                            to={link.to}
                                            data-testid={`mobile-nav-link-${slug(link.label)}`}
                                            className={({ isActive }) =>
                                                `block border-b border-chocolate/10 py-2.5 text-[0.95rem] transition-colors ${isActive ? "text-caramel" : "text-chocolate"}`
                                            }
                                        >
                                            {link.label}
                                        </NavLink>
                                    </motion.div>
                                ))}
                            </div>

                            <div className="mt-5 flex flex-wrap gap-2">
                                {isWhatsAppConfigured() && (
                                    <a
                                        href={whatsappUrl("Olá, DoceVida! Gostaria de fazer um pedido.")}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex items-center gap-2 rounded-full border border-chocolate/15 px-4 py-2 text-sm text-chocolate"
                                    >
                                        <MessageCircle size={15} aria-hidden="true" /> WhatsApp
                                    </a>
                                )}
                                {SITE.contact.instagram && (
                                    <a
                                        href={SITE.contact.instagram}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex items-center gap-2 rounded-full border border-chocolate/15 px-4 py-2 text-sm text-chocolate"
                                    >
                                        <Instagram size={15} aria-hidden="true" /> Instagram
                                    </a>
                                )}
                            </div>
                        </nav>

                        <motion.div
                            initial={{ opacity: 0, y: 16 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.35, duration: 0.4 }}
                            className="mt-6 flex flex-col gap-3"
                        >
                            <button
                                type="button"
                                onClick={() => {
                                    setMenuOpen(false);
                                    setOrderOpen(true);
                                }}
                                data-testid="mobile-pedir-agora-btn"
                                className="w-full rounded-full bg-chocolate py-4 text-sm font-semibold tracking-wide text-cream transition-colors hover:bg-caramel"
                            >
                                PEDIR AGORA
                            </button>
                            <button
                                type="button"
                                onClick={() => {
                                    setMenuOpen(false);
                                    setCartOpen(true);
                                }}
                                data-testid="mobile-cart-btn"
                                className="flex w-full items-center justify-center gap-2 rounded-full border border-chocolate/25 py-4 text-sm font-semibold tracking-wide text-chocolate transition-colors hover:border-chocolate"
                            >
                                <ShoppingBag size={18} /> Ver carrinho {count > 0 && `(${count})`}
                            </button>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </>
    );
}
