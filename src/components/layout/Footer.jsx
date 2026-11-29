import { Link } from "react-router-dom";
import { Clock, Instagram, Mail, MapPin, MessageCircle, PackageSearch, ShieldCheck } from "lucide-react";
import Logo from "./Logo";
import { ABOUT_LINKS, PRIMARY_LINKS, SITE, isWhatsAppConfigured } from "@/config/site";

const slug = (label) => label.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/\s+/g, "-");

export default function Footer() {
    const year = new Date().getFullYear();
    const { contact } = SITE;

    return (
        <footer className="grain bg-cocoa text-cream">
            <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 lg:py-20">
                <div className="grid gap-12 md:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1.2fr]">
                    <div>
                        <Logo light />
                        <p className="mt-6 max-w-xs text-sm leading-relaxed text-cream/70">
                            Nada de máquina: é tudo no capricho, feito com carinho. O chocolate mais amado de Cidade Tiradentes.
                        </p>
                        <div className="mt-6 flex items-center gap-3">
                            {contact.instagram && (
                                <a
                                    href={contact.instagram}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    aria-label={`Instagram da DoceVida ${contact.instagramHandle || ""}`}
                                    className="grid h-10 w-10 place-items-center rounded-full border border-cream/15 text-cream/80 transition-colors hover:border-gold hover:text-gold"
                                >
                                    <Instagram size={17} aria-hidden="true" />
                                </a>
                            )}
                            {isWhatsAppConfigured() && (
                                <a
                                    href={`https://wa.me/${contact.whatsapp}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    aria-label="WhatsApp da DoceVida"
                                    className="grid h-10 w-10 place-items-center rounded-full border border-cream/15 text-cream/80 transition-colors hover:border-gold hover:text-gold"
                                >
                                    <MessageCircle size={17} aria-hidden="true" />
                                </a>
                            )}
                            {contact.email && (
                                <a
                                    href={`mailto:${contact.email}`}
                                    aria-label="Enviar e-mail para a DoceVida"
                                    className="grid h-10 w-10 place-items-center rounded-full border border-cream/15 text-cream/80 transition-colors hover:border-gold hover:text-gold"
                                >
                                    <Mail size={17} aria-hidden="true" />
                                </a>
                            )}
                        </div>
                    </div>

                    <nav aria-label="Loja">
                        <h2 className="text-xs font-semibold uppercase tracking-[0.28em] text-gold">Loja</h2>
                        <ul className="mt-5 space-y-3">
                            {PRIMARY_LINKS.map((link) => (
                                <li key={link.to}>
                                    <Link to={link.to} data-testid={`footer-link-${slug(link.label)}`} className="text-sm text-cream/75 transition-colors hover:text-gold">
                                        {link.label}
                                    </Link>
                                </li>
                            ))}
                            <li>
                                <Link to="/acompanhar" data-testid="footer-link-acompanhar" className="text-sm text-cream/75 transition-colors hover:text-gold">
                                    Acompanhar pedido
                                </Link>
                            </li>
                        </ul>
                    </nav>

                    <nav aria-label="A DoceVida">
                        <h2 className="text-xs font-semibold uppercase tracking-[0.28em] text-gold">A DoceVida</h2>
                        <ul className="mt-5 space-y-3">
                            {ABOUT_LINKS.map((link) => (
                                <li key={link.to}>
                                    <Link to={link.to} data-testid={`footer-link-${slug(link.label)}`} className="text-sm text-cream/75 transition-colors hover:text-gold">
                                        {link.label}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </nav>

                    <div>
                        <h2 className="text-xs font-semibold uppercase tracking-[0.28em] text-gold">Atendimento</h2>
                        <ul className="mt-5 space-y-3 text-sm text-cream/75">
                            <li className="flex items-center gap-3" data-testid="footer-whatsapp">
                                <MessageCircle size={16} className="shrink-0 text-gold" aria-hidden="true" />
                                {isWhatsAppConfigured() ? (
                                    <a href={`https://wa.me/${contact.whatsapp}`} target="_blank" rel="noopener noreferrer" className="transition-colors hover:text-gold">
                                        {contact.whatsappDisplay || "WhatsApp"}
                                    </a>
                                ) : (
                                    <span>
                                        WhatsApp <span className="text-cream/40">— em configuração</span>
                                    </span>
                                )}
                            </li>
                            <li className="flex items-center gap-3" data-testid="footer-instagram">
                                <Instagram size={16} className="shrink-0 text-gold" aria-hidden="true" />
                                {contact.instagram ? (
                                    <a href={contact.instagram} target="_blank" rel="noopener noreferrer" className="transition-colors hover:text-gold">
                                        {contact.instagramHandle || "Instagram"}
                                    </a>
                                ) : (
                                    <span>
                                        Instagram <span className="text-cream/40">— em breve</span>
                                    </span>
                                )}
                            </li>
                            {contact.email && (
                                <li className="flex items-center gap-3" data-testid="footer-email">
                                    <Mail size={16} className="shrink-0 text-gold" aria-hidden="true" />
                                    <a href={`mailto:${contact.email}`} className="break-all transition-colors hover:text-gold">
                                        {contact.email}
                                    </a>
                                </li>
                            )}
                            {contact.hours && (
                                <li className="flex items-center gap-3" data-testid="footer-hours">
                                    <Clock size={16} className="shrink-0 text-gold" aria-hidden="true" />
                                    {contact.hours}
                                </li>
                            )}
                            <li className="flex items-start gap-3">
                                <MapPin size={16} className="mt-0.5 shrink-0 text-gold" aria-hidden="true" />
                                Cidade Tiradentes, São Paulo — SP
                            </li>
                        </ul>

                        <div className="mt-5 flex flex-col gap-2">
                            <Link
                                to="/acompanhar"
                                className="inline-flex items-center gap-2 text-sm font-semibold text-gold-soft transition-colors hover:text-gold"
                            >
                                <PackageSearch size={15} aria-hidden="true" /> Acompanhar meu pedido
                            </Link>
                            <p className="flex items-start gap-2 text-xs leading-relaxed text-cream/55">
                                <ShieldCheck size={14} className="mt-0.5 shrink-0" aria-hidden="true" /> Pedido registrado no site, valores confirmados no atendimento.
                            </p>
                        </div>
                    </div>
                </div>

                <div className="mt-14 flex flex-col items-center justify-between gap-4 border-t border-cream/10 pt-8 text-xs text-cream/50 sm:flex-row">
                    <p>© {year} DoceVida — Chocolates Artesanais.</p>
                    <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2" data-testid="footer-docs">
                        <Link to="/perguntas-frequentes" className="transition-colors hover:text-gold">
                            Perguntas frequentes
                        </Link>
                        <Link to="/privacidade" className="transition-colors hover:text-gold">
                            Política de Privacidade
                        </Link>
                        <Link to="/termos" className="transition-colors hover:text-gold">
                            Termos de Uso
                        </Link>
                    </div>
                </div>
            </div>
        </footer>
    );
}
