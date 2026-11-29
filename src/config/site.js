// Configuração central da DoceVida — atualize a loja por aqui, sem mexer na interface.

export const SITE = {
    brand: {
        name: "DOCEVIDA",
        tagline: "Chocolates Artesanais",
    },
    contact: {
        whatsapp: "5511957589116", // DDI + DDD + número, apenas dígitos
        whatsappDisplay: "(11) 95758-9116",
        instagram: "https://www.instagram.com/docevidaoficiall",
        instagramHandle: "@docevidaoficiall",
        email: "adocevidaoficial@gmail.com",
        formUrl: "https://docs.google.com/forms/d/e/1FAIpQLSe8tBWQko0k7tWW9-F00OSEL1TUxqGgY55IFKf7BZkD_fKxLg/viewform",
        hours: "Segunda a sexta, das 9h às 18h",
        // Usado só para avisar o cliente quando o pedido é feito fora do atendimento.
        businessHours: { days: [1, 2, 3, 4, 5], open: 9, close: 18, timeZone: "America/Sao_Paulo" },
        otherNetworks: [],
    },
    // Modalidades de atendimento. ⚠️ Confirmar com a loja (não há taxa/área de entrega cadastrada: fee null = "a combinar").
    fulfillment: {
        retirada: { enabled: true, label: "Retirada", note: "O local e o horário de retirada são combinados no atendimento." },
        entrega: { enabled: true, label: "Entrega", fee: null, note: "A taxa e o horário de entrega são informados no atendimento." },
    },
    orderMessage: {
        greeting: "Olá, DoceVida! Gostaria de fazer um pedido:",
        totalPending: "Total: valor a confirmar",
    },
    meta: {
        title: "DoceVida — Chocolates Artesanais",
        description:
            "Chocolates e doces artesanais, enrolados à mão e feitos com carinho. O chocolate mais amado de Cidade Tiradentes.",
    },
};

export const fulfillmentOptions = () =>
    Object.entries(SITE.fulfillment)
        .filter(([, v]) => v.enabled)
        .map(([id, v]) => ({ id, ...v }));

export const isWhatsAppConfigured = () => Boolean(SITE.contact.whatsapp);

export const whatsappUrl = (message) =>
    `https://wa.me/${SITE.contact.whatsapp}?text=${encodeURIComponent(message)}`;

// Navegação principal (desktop e mobile). Os links institucionais ficam agrupados em "A DoceVida"
// para o menu não ficar apertado, mas continuam acessíveis em um toque.
export const PRIMARY_LINKS = [
    { to: "/", label: "Início", end: true },
    { to: "/produtos", label: "Produtos" },
    { to: "/jogos/doces-match", label: "Doces Match" },
];

export const ABOUT_LINKS = [
    { to: "/historia", label: "Nossa História" },
    { to: "/qualidade", label: "Qualidade" },
    { to: "/sustentabilidade", label: "Sustentabilidade" },
    { to: "/doacoes", label: "Doações" },
    { to: "/perguntas-frequentes", label: "Perguntas frequentes" },
];

export const HELP_LINKS = [
    { to: "/acompanhar", label: "Acompanhar pedido" },
    { to: "/perguntas-frequentes", label: "Perguntas frequentes" },
    { to: "/contato", label: "Contato" },
];

export const NAV_LINKS = [
    { to: "/", label: "Início" },
    { to: "/produtos", label: "Produtos" },
    { to: "/jogos/doces-match", label: "Doces Match" },
    { to: "/historia", label: "Nossa História" },
    { to: "/sustentabilidade", label: "Sustentabilidade" },
    { to: "/doacoes", label: "Doações" },
    { to: "/qualidade", label: "Qualidade" },
    { to: "/perguntas-frequentes", label: "Perguntas frequentes" },
    { to: "/contato", label: "Contato" },
];
