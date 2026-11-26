"use client";

import { useLayoutEffect, useMemo, useRef, useState } from "react";
import { CheckoutPage } from "@/components/checkout/CheckoutPage";
import { StoreFooter, StoreHeader } from "@/components/checkout/Chrome";
import { useQuote } from "@/components/checkout/useQuote";
import { CheckoutModal, closeCheckoutDialog } from "@/components/shop/CheckoutModal";
import { ProductPhoto } from "@/components/shop/ProductPhoto";
import { Reveal } from "@/components/shop/Reveal";
import { catalog } from "@/config/catalog";
import { checkoutDefaults, checkoutFields } from "@/config/checkout";
import { copy } from "@/config/copy";
import { store } from "@/config/store";
import { SHOP_RESET_KEY } from "@/lib/checkout/storage";
import type { LineInput, Quote } from "@/lib/checkout/types";
import { formatMoney, toMinor } from "@/lib/money";

function sameLines(quote: Quote, items: LineInput[]) {
  if (quote.items.length !== items.length) return false;
  return items.every((line) =>
    quote.items.some((item) => item.sku === line.sku && item.quantity === line.quantity),
  );
}

export function Storefront({ initialQuote }: { initialQuote: Quote }) {
  const [quantities, setQuantities] = useState<Record<string, number>>({});
  const [open, setOpen] = useState(false);

  const items = useMemo(
    () =>
      catalog
        .map((product) => ({
          sku: product.sku,
          quantity: quantities[product.sku] ?? 0,
        }))
        .filter((line) => line.quantity > 0),
    [quantities],
  );

  const { quote } = useQuote(
    {
      items,
      shippingMethodId: checkoutDefaults.shippingMethodId,
      promoCode: "",
      country: checkoutDefaults.country,
    },
    initialQuote,
  );

  const count = items.reduce((sum, line) => sum + line.quantity, 0);
  const quoteReady = count > 0 && sameLines(quote, items);
  const matchedQuote = useRef<Quote | null>(null);
  if (quoteReady) matchedQuote.current = quote;

  function clearShop() {
    closeCheckoutDialog();
    setOpen(false);
    setQuantities({});
  }

  useLayoutEffect(() => {
    function applyReset() {
      if (sessionStorage.getItem(SHOP_RESET_KEY) !== "1") return;
      sessionStorage.removeItem(SHOP_RESET_KEY);
      clearShop();
    }

    applyReset();
    function onPageShow(event: PageTransitionEvent) {
      if (event.persisted) applyReset();
    }
    window.addEventListener("pageshow", onPageShow);
    return () => window.removeEventListener("pageshow", onPageShow);
  }, []);

  function finishOrder() {
    sessionStorage.setItem(SHOP_RESET_KEY, "1");
    clearShop();
  }

  function setQuantity(sku: string, quantity: number) {
    const next = Math.max(0, Math.min(checkoutFields.maxQuantity, quantity));
    setQuantities((current) => ({ ...current, [sku]: next }));
  }

  function onItemsChange(next: LineInput[]) {
    const map: Record<string, number> = {};
    for (const line of next) map[line.sku] = line.quantity;
    setQuantities(map);
    if (next.length === 0) setOpen(false);
  }

  return (
    <div className={`min-h-full bg-background text-foreground ${count > 0 ? "pb-28" : ""}`}>
      <StoreHeader
        action={
          <button
            type="button"
            disabled={count === 0}
            onClick={() => setOpen(true)}
            className="inline-flex h-10 items-center gap-2 rounded-sm bg-accent px-4 text-sm font-semibold text-accent-foreground disabled:cursor-not-allowed disabled:opacity-40"
          >
            {copy.cart}
            <span className="grid min-w-5 place-items-center rounded-sm bg-accent-foreground/15 px-1.5 text-xs tabular-nums">
              {count}
            </span>
          </button>
        }
      />

      <main className="mx-auto max-w-6xl px-5 py-12 lg:py-16">
        <Reveal>
          <p className="text-sm text-muted">{copy.shopEyebrow}</p>
          <h1 className="mt-2 max-w-xl text-3xl font-semibold tracking-tight text-balance">
            {copy.shopTitle}
          </h1>
          <p className="mt-4 max-w-lg text-base leading-relaxed text-muted">{copy.shopLead}</p>
        </Reveal>

        <div data-edit="catalog" className="mt-12 grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {catalog.map((product, index) => {
            const quantity = quantities[product.sku] ?? 0;
            const selected = quantity > 0;
            return (
              <Reveal
                key={product.sku}
                delay={index * 70}
                className={`product-card flex flex-col rounded-sm border bg-white ${
                  selected ? "border-accent" : "border-line"
                }`}
              >
                <div id={product.sku} className="scroll-mt-24">
                  <ProductPhoto product={product} />
                </div>
                <div className="mt-4 flex items-start justify-between gap-4 px-6 pb-6">
                  <div>
                    <h2 className="text-lg font-semibold">{product.name}</h2>
                    <p className="mt-1 text-sm text-muted">{product.variant}</p>
                  </div>
                  <p className="text-sm tabular-nums">
                    {formatMoney(toMinor(product.price, store.currency), store.currency)}
                  </p>
                </div>
                <div className="px-6 pb-5">
                  {quantity === 0 ? (
                    <button
                      type="button"
                      onClick={() => setQuantity(product.sku, 1)}
                      className="h-10 w-full rounded-sm bg-accent text-sm font-semibold tracking-wide text-accent-foreground uppercase hover:bg-[#122820]"
                    >
                      {copy.add}
                    </button>
                  ) : (
                    <div className="flex h-10 items-center justify-between rounded-sm border border-line bg-white px-2">
                      <button
                        type="button"
                        aria-label={copy.decrease}
                        onClick={() => setQuantity(product.sku, quantity - 1)}
                        className="grid size-9 place-items-center text-lg"
                      >
                        –
                      </button>
                      <span className="text-sm tabular-nums">
                        {quantity} · {copy.inCart}
                      </span>
                      <button
                        type="button"
                        aria-label={copy.increase}
                        disabled={quantity >= checkoutFields.maxQuantity}
                        onClick={() => setQuantity(product.sku, quantity + 1)}
                        className="grid size-9 place-items-center text-lg disabled:opacity-30"
                      >
                        +
                      </button>
                    </div>
                  )}
                </div>
              </Reveal>
            );
          })}
        </div>
      </main>

      <StoreFooter />

      {count > 0 && !open ? (
        <div className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-surface/95 backdrop-blur-md">
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-4">
            <div>
              <p className="text-sm text-muted">{copy.pieces.replace("{count}", String(count))}</p>
              <p className={`text-xl font-semibold tabular-nums ${quoteReady ? "" : "text-muted"}`}>
                {quoteReady ? formatMoney(quote.total, quote.currency) : copy.updatingTotal}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setOpen(true)}
              className="h-11 rounded-sm bg-accent px-6 text-sm font-semibold tracking-wide text-accent-foreground uppercase hover:bg-[#122820]"
            >
              {copy.checkout}
            </button>
          </div>
        </div>
      ) : null}

      {open && count > 0 ? (
        <CheckoutModal onClose={() => setOpen(false)}>
          {matchedQuote.current ? (
            <CheckoutPage
              initialQuote={matchedQuote.current}
              items={items}
              onItemsChange={onItemsChange}
              onComplete={finishOrder}
            />
          ) : (
            <p className="px-8 py-16 text-center text-sm text-muted">{copy.updatingTotal}</p>
          )}
        </CheckoutModal>
      ) : null}
    </div>
  );
}
