import { Cake } from "lucide-react";
import { PHOTO_HEIGHT, PHOTO_WIDTH } from "@/data/products";

// Foto de produto: WebP responsivo, proporção 3:2 preservada, dimensões fixas contra layout shift.
// priority = true só para a imagem visível ao abrir a página (sem lazy loading).
export default function ProductImage({ product, sizes = "(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw", priority = false, className = "", ...rest }) {
    const alt = product.imageAlt || `${product.name} — doce artesanal DoceVida`;
    // Produto sem foto cadastrada: mostra um marcador da marca em vez de imagem quebrada.
    if (!product.image) {
        return (
            <div role="img" aria-label={alt} className={`grid place-items-center bg-oat text-caramel/70 ${className}`} {...rest}>
                <Cake size={26} strokeWidth={1.5} aria-hidden="true" />
            </div>
        );
    }
    return (
        <img
            src={product.image}
            srcSet={product.imageSrcSet}
            sizes={sizes}
            width={PHOTO_WIDTH}
            height={PHOTO_HEIGHT}
            alt={alt}
            loading={priority ? "eager" : "lazy"}
            fetchPriority={priority ? "high" : "auto"}
            decoding="async"
            className={className}
            {...rest}
        />
    );
}
