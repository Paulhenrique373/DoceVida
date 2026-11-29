import { useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ChevronDown, MessageCircle, PackageSearch } from "lucide-react";
import usePageMeta from "@/hooks/usePageMeta";
import { SITE, isWhatsAppConfigured, whatsappUrl } from "@/config/site";

// Respostas baseadas apenas no que a loja já pratica hoje (pedido pelo site, valores confirmados no
// atendimento, retirada/entrega combinadas). Nada de prazos, taxas ou políticas inventadas.
const FAQ = [
    {
        q: "Como faço um pedido pelo site?",
        a: "Escolha os doces, caixas ou bolos no cardápio, ajuste as quantidades no carrinho e toque em “Finalizar pedido”. Você informa nome, telefone e como prefere receber. Ao enviar, recebe um código de pedido e uma chave de acompanhamento — guarde os dois para consultar o status.",
    },
    {
        q: "Preciso pagar pelo site?",
        a: "Não. O site registra o seu pedido, mas não processa pagamentos. O valor final, a taxa de entrega e a forma de pagamento são combinados diretamente com a DoceVida no atendimento, antes da confirmação.",
    },
    {
        q: "Como funcionam os valores?",
        a: "As caixas e os bolos têm preço por tamanho, e o total aparece no carrinho. Os doces são vendidos dentro das caixas. A taxa de entrega, quando houver, é confirmada pela loja no atendimento, antes da confirmação do pedido.",
    },
    {
        q: "É possível retirar ou receber em casa?",
        a: "Sim, as duas modalidades estão disponíveis. O local e o horário de retirada, assim como a taxa e o horário de entrega, são combinados no atendimento. Escolha a opção no formulário do pedido e informe o endereço se preferir entrega.",
    },
    {
        q: "Qual é o prazo de preparo?",
        a: "O prazo depende da quantidade e do tipo de doce escolhido. Como tudo é feito à mão, a data é combinada com você no atendimento, logo depois do envio do pedido.",
    },
    {
        q: "Preciso informar alguma restrição alimentar?",
        a: "Sim, sempre. Cada doce tem sua ficha com ingredientes e alergênicos (leite, ovos, trigo/glúten, entre outros). Se você tem alergia ou restrição, confirme com a loja antes de comprar e use o campo de observações do pedido para avisar.",
    },
    {
        q: "Como acompanho o status do meu pedido?",
        a: "Acesse “Acompanhar pedido” no menu ou no rodapé e informe o código e a chave recebidos ao finalizar. Você vê o histórico (Recebido, Confirmado, Em preparação, Concluído) e os itens do pedido. Os últimos pedidos ficam salvos neste aparelho.",
    },
    {
        q: "Como funciona o cupom do Doces Match?",
        a: "Ao concluir uma fase do jogo você pode ganhar um cupom de desconto ou um brinde. O código fica salvo neste aparelho e aparece como sugestão no campo de cupom do pedido. A loja valida o benefício ao confirmar.",
    },
    {
        q: "Vocês fazem encomendas para festas?",
        a: "Sim. As caixas vão de 10 a 50 unidades e os bolos de 1 a 3 kg, com sabores de chocolate, laranja, abacaxi, limão, cenoura e banana. Para quantidades maiores ou combinações específicas, fale com a gente pelos canais de contato.",
    },
];

export default function PerguntasFrequentes() {
    usePageMeta({
        title: "Perguntas frequentes — DoceVida",
        description: "Como pedir, valores, retirada e entrega, alergênicos e acompanhamento do pedido na DoceVida.",
    });
    const [open, setOpen] = useState(0);

    return (
        <div className="pt-32 sm:pt-36">
            <header className="mx-auto max-w-7xl px-5 sm:px-8">
                <motion.p
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6 }}
                    className="text-[11px] font-semibold uppercase tracking-[0.35em] text-gold"
                >
                    Ajuda
                </motion.p>
                <motion.h1
                    initial={{ opacity: 0, y: 18 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.7, delay: 0.08 }}
                    className="mt-4 max-w-3xl font-serif text-5xl leading-tight text-chocolate sm:text-6xl"
                    data-testid="faq-title"
                >
                    Perguntas <em className="italic text-caramel">frequentes</em>
                </motion.h1>
                <p className="mt-4 max-w-xl leading-relaxed text-taupe">
                    Tudo o que você precisa saber antes de pedir. Se ficar alguma dúvida, é só chamar a gente.
                </p>
            </header>

            <section className="mx-auto grid max-w-7xl gap-10 px-5 py-14 sm:px-8 lg:grid-cols-[minmax(0,1fr)_320px] lg:py-20">
                <div className="divide-y divide-chocolate/10 border-y border-chocolate/10">
                    {FAQ.map((item, i) => {
                        const expanded = open === i;
                        return (
                            <div key={item.q} data-testid={`faq-item-${i}`}>
                                <h2>
                                    <button
                                        type="button"
                                        onClick={() => setOpen(expanded ? -1 : i)}
                                        aria-expanded={expanded}
                                        aria-controls={`faq-panel-${i}`}
                                        className="flex w-full items-center justify-between gap-4 py-5 text-left"
                                    >
                                        <span className="font-serif text-xl leading-snug text-chocolate">{item.q}</span>
                                        <ChevronDown
                                            size={20}
                                            aria-hidden="true"
                                            className={`shrink-0 text-caramel transition-transform duration-300 ${expanded ? "rotate-180" : ""}`}
                                        />
                                    </button>
                                </h2>
                                <div
                                    id={`faq-panel-${i}`}
                                    hidden={!expanded}
                                    className="pb-6 pr-8 text-sm leading-relaxed text-taupe sm:text-base"
                                >
                                    {item.a}
                                </div>
                            </div>
                        );
                    })}
                </div>

                <aside className="h-fit rounded-3xl bg-oat p-7 lg:sticky lg:top-28">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.25em] text-gold">Atendimento</p>
                    <h2 className="mt-3 font-serif text-2xl text-chocolate">Ainda com dúvida?</h2>
                    <p className="mt-2 text-sm leading-relaxed text-taupe">
                        {SITE.contact.hours ? `Atendemos ${SITE.contact.hours.toLowerCase()}.` : "Fale com a gente pelo canal que preferir."}
                    </p>
                    <div className="mt-5 flex flex-col gap-2">
                        {isWhatsAppConfigured() && (
                            <a
                                href={whatsappUrl("Olá, DoceVida! Tenho uma dúvida sobre o site.")}
                                target="_blank"
                                rel="noopener noreferrer"
                                data-testid="faq-whatsapp"
                                className="inline-flex items-center justify-center gap-2 rounded-full bg-moss py-3.5 text-sm font-semibold tracking-[0.12em] text-cream transition-colors hover:bg-moss-dark"
                            >
                                <MessageCircle size={16} aria-hidden="true" /> WHATSAPP
                            </a>
                        )}
                        <Link
                            to="/acompanhar"
                            className="inline-flex items-center justify-center gap-2 rounded-full border border-chocolate/25 py-3.5 text-sm font-semibold tracking-[0.12em] text-chocolate transition-colors hover:border-chocolate hover:bg-cream"
                        >
                            <PackageSearch size={16} aria-hidden="true" /> ACOMPANHAR PEDIDO
                        </Link>
                        <Link to="/contato" className="py-2 text-center text-sm font-semibold text-caramel underline decoration-gold underline-offset-4">
                            Ver todos os canais de contato
                        </Link>
                    </div>
                </aside>
            </section>
        </div>
    );
}
