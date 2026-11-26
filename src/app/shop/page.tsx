import type { Metadata } from "next";
import { Storefront } from "@/components/shop/Storefront";
import { catalog } from "@/config/catalog";
import { checkoutDefaults } from "@/config/checkout";
import { store } from "@/config/store";
import { quoteOrder } from "@/lib/checkout/quote";

export const metadata: Metadata = {
  title: `Shop · ${store.name}`,
};

export default function ShopPage() {
  const seed = catalog[0];
  const priced = quoteOrder({
    items: seed ? [{ sku: seed.sku, quantity: 1 }] : [],
    shippingMethodId: checkoutDefaults.shippingMethodId,
    promoCode: "",
    country: checkoutDefaults.country,
  });

  if (!priced.ok) {
    throw new Error(priced.message);
  }

  return <Storefront initialQuote={priced.quote} />;
}
