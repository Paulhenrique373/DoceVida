import { useEffect, useRef } from "react";

const FOCUSABLE =
    'a[href],button:not([disabled]),input:not([disabled]),textarea:not([disabled]),select:not([disabled]),[tabindex]:not([tabindex="-1"])';

// Comportamento comum a diálogos: trava o scroll do fundo, prende o foco (Tab/Shift+Tab),
// fecha com Esc e devolve o foco ao elemento que abriu.
// O scroll é controlado aqui somente quando o diálogo não pertence ao UIContext.
export default function useDialog({ open, onClose, lockScroll = true }) {
    const ref = useRef(null);
    const lastFocus = useRef(null);

    useEffect(() => {
        if (!open) return undefined;
        lastFocus.current = document.activeElement;
        const node = ref.current;
        const previousOverflow = document.body.style.overflow;
        if (lockScroll) document.body.style.overflow = "hidden";

        // Foca o primeiro elemento útil (ou o próprio diálogo) sem provocar rolagem.
        const first = node?.querySelector(FOCUSABLE);
        (first || node)?.focus?.({ preventScroll: true });

        const onKey = (e) => {
            if (e.key === "Escape") {
                e.stopPropagation();
                onClose?.();
                return;
            }
            if (e.key !== "Tab" || !node) return;
            const items = [...node.querySelectorAll(FOCUSABLE)].filter((el) => el.offsetParent !== null || el === document.activeElement);
            if (!items.length) return;
            const firstEl = items[0];
            const lastEl = items[items.length - 1];
            if (e.shiftKey && document.activeElement === firstEl) {
                e.preventDefault();
                lastEl.focus();
            } else if (!e.shiftKey && document.activeElement === lastEl) {
                e.preventDefault();
                firstEl.focus();
            }
        };

        document.addEventListener("keydown", onKey);
        return () => {
            document.removeEventListener("keydown", onKey);
            if (lockScroll) document.body.style.overflow = previousOverflow;
            lastFocus.current?.focus?.({ preventScroll: true });
        };
    }, [open, onClose, lockScroll]);

    return ref;
}
