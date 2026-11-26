import { catalog } from "@/config/catalog";
import { copy } from "@/config/copy";
import { promos } from "@/config/promos";
import { shippingMethods, type ShippingMethod } from "@/config/shipping";
import { store } from "@/config/store";
import { taxRates } from "@/config/tax";
import { toMinor } from "@/lib/money";
import type { Quote, QuoteInput } from "@/lib/checkout/types";

export function shippingAmount(
  method: ShippingMethod,
  subtotalMinor: number,
  promoFreeShipping: boolean,
) {
  if (method.price === 0 || promoFreeShipping) return 0;
  if (method.freeWithThreshold && store.freeShippingOver != null) {
    const threshold = toMinor(store.freeShippingOver, store.currency);
    if (subtotalMinor >= threshold) return 0;
  }
  return toMinor(method.price, store.currency);
}

export function quoteOrder(
  input: QuoteInput,
): { ok: true; quote: Quote } | { ok: false; message: string } {
  if (input.items.length === 0) {
    return { ok: false, message: copy.errors.empty };
  }

  const items: Quote["items"] = [];
  for (const line of input.items) {
    const product = catalog.find((entry) => entry.sku === line.sku);
    if (!product) {
      return { ok: false, message: copy.errors.unknownProduct };
    }
    if (
      !Number.isInteger(line.quantity) ||
      line.quantity < 1 ||
      line.quantity > 10
    ) {
      return { ok: false, message: copy.errors.quantity };
    }
    const unitPrice = toMinor(product.price, store.currency);
    items.push({
      sku: product.sku,
      name: product.name,
      variant: product.variant,
      unitPrice,
      quantity: line.quantity,
      lineTotal: unitPrice * line.quantity,
      swatch: product.swatch,
    });
  }

  const subtotal = items.reduce((sum, item) => sum + item.lineTotal, 0);
  const code = input.promoCode.trim().toUpperCase();
  let discount = 0;
  let discountLabel: string | null = null;
  let freeShipping = false;
  let promoMessage: string | null = null;
  let promoApplied = false;

  if (code) {
    const promo = promos.find((entry) => entry.code === code);
    if (!promo) {
      promoMessage = copy.promoInvalid;
    } else {
      promoApplied = true;
      discountLabel = promo.label;
      if (promo.type === "percent") {
        discount = Math.min(subtotal, Math.round((subtotal * promo.amount) / 100));
      } else if (promo.type === "fixed") {
        discount = Math.min(subtotal, toMinor(promo.amount, store.currency));
      } else {
        freeShipping = true;
      }
    }
  }

  const method = shippingMethods.find(
    (entry) => entry.id === input.shippingMethodId && entry.enabled,
  );
  if (!method) {
    return { ok: false, message: copy.errors.shippingMethod };
  }

  const shipping = shippingAmount(method, subtotal, freeShipping);
  const country = input.country.toUpperCase();
  const taxRate = taxRates[country] ?? taxRates.default ?? 0;
  const tax = Math.round((subtotal - discount) * taxRate);
  const total = subtotal - discount + shipping + tax;

  return {
    ok: true,
    quote: {
      currency: store.currency,
      items,
      subtotal,
      discount,
      discountLabel,
      shipping,
      shippingLabel: method.label,
      tax,
      taxRate,
      total,
      promo: {
        code,
        applied: promoApplied,
        freeShipping,
        message: promoMessage,
      },
    },
  };
}
