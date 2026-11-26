import type { Product } from "@/config/catalog";

export function ProductPhoto({ product }: { product: Product }) {
  return (
    <div className="product-photo aspect-[3/4]" style={{ backgroundColor: product.swatch }}>
      <img src={product.image} alt={product.name} className="size-full object-cover" />
    </div>
  );
}
