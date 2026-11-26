"use client";

import { catalog } from "@/config/catalog";
import { copy } from "@/config/copy";
import { store } from "@/config/store";
import { formatMoney, formatRate, toMinor } from "@/lib/money";
import type { LineInput, Quote } from "@/lib/checkout/types";

export function OrderSummary({
  items,
  quote,
  cartEmpty,
  loading,
  promoInput,
  open,
  onToggle,
  onPromoInput,
  onApply,
  onClear,
  onQuantity,
}: {
  items: LineInput[];
  quote: Quote;
  cartEmpty: boolean;
  loading: boolean;
  promoInput: string;
  open: boolean;
  onToggle: () => void;
  onPromoInput: (value: string) => void;
  onApply: () => void;
  onClear: () => void;
  onQuantity: (sku: string, quantity: number) => void;
}) {
  const threshold =
    store.freeShippingOver == null ? null : toMinor(store.freeShippingOver, quote.currency);
  const remaining = threshold == null ? 0 : threshold - quote.subtotal;

  return (
    <div data-edit="summary">
      <button
        type="button"
        className="flex w-full items-center justify-between lg:hidden"
        aria-expanded={open}
        onClick={onToggle}
      >
        <span className="text-sm font-medium text-accent">
          {open ? copy.hideSummary : copy.showSummary}
        </span>
        <span className="text-lg font-semibold tabular-nums">{formatMoney(quote.total, quote.currency)}</span>
      </button>

      <div className={`${open ? "mt-5" : "hidden"} lg:mt-0 lg:block`}>
        <h2 className="hidden text-base font-semibold lg:block">{copy.orderSummary}</h2>

        {cartEmpty ? (
          <p className="py-8 text-sm text-muted">{copy.emptyCart}</p>
        ) : (
          <ul className="mt-0 flex flex-col gap-5 lg:mt-6">
            {items.map((line) => {
              const priced = quote.items.find((item) => item.sku === line.sku);
              const name = priced?.name ?? line.sku;
              const variant = priced?.variant ?? "";
              const swatch = priced?.swatch ?? "#e7e0d4";
              const image = catalog.find((entry) => entry.sku === line.sku)?.image;
              const lineTotal = (priced?.unitPrice ?? 0) * line.quantity;
              return (
              <li key={line.sku} className="flex gap-3">
                {image ? (
                  <img
                    src={image}
                    alt=""
                    className="size-16 shrink-0 rounded-sm object-cover"
                  />
                ) : (
                  <span
                    className="grid size-16 shrink-0 place-items-center rounded-sm text-lg font-semibold text-foreground/70"
                    style={{ backgroundColor: swatch }}
                    aria-hidden="true"
                  >
                    {name.slice(0, 1)}
                  </span>
                )}
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-sm font-medium">{name}</p>
                      <p className="text-sm text-muted">{variant}</p>
                    </div>
                    <p className="text-sm tabular-nums">{formatMoney(lineTotal, quote.currency)}</p>
                  </div>
                  <div className="mt-2 flex items-center gap-3">
                    <div className="inline-flex items-center rounded-sm border border-line bg-white">
                      <button
                        type="button"
                        aria-label={copy.decrease}
                        onClick={() => onQuantity(line.sku, line.quantity - 1)}
                        className="grid size-8 place-items-center text-base"
                      >
                        –
                      </button>
                      <span className="w-5 text-center text-sm tabular-nums">{line.quantity}</span>
                      <button
                        type="button"
                        aria-label={copy.increase}
                        disabled={line.quantity >= 10}
                        onClick={() => onQuantity(line.sku, line.quantity + 1)}
                        className="grid size-8 place-items-center text-base disabled:opacity-30"
                      >
                        +
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => onQuantity(line.sku, 0)}
                      className="text-sm text-muted underline-offset-2 hover:underline"
                    >
                      {copy.removeItem}
                    </button>
                  </div>
                </div>
              </li>
              );
            })}
          </ul>
        )}

        {cartEmpty ? null : (
          <>
            {remaining > 0 ? (
              <p className="mt-5 rounded-sm border border-accent/15 bg-accent/5 px-3 py-2 text-sm text-accent">
                {copy.freeShippingNudge.replace("{amount}", formatMoney(remaining, quote.currency))}
              </p>
            ) : null}

            <div className="mt-5 flex gap-2">
              <label className="sr-only" htmlFor="promoCode">
                {copy.promo}
              </label>
              <input
                id="promoCode"
                value={promoInput}
                onChange={(event) => onPromoInput(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter") {
                    event.preventDefault();
                    onApply();
                  }
                }}
                placeholder={copy.promoPlaceholder}
                className="h-10 min-w-0 flex-1 rounded-sm border border-line bg-white px-3 text-sm outline-none focus:border-accent focus:ring-1 focus:ring-accent/20"
              />
              <button
                type="button"
                onClick={onApply}
                className="h-10 shrink-0 rounded-sm bg-accent px-4 text-sm font-semibold text-accent-foreground hover:bg-[#122820]"
              >
                {copy.apply}
              </button>
            </div>
            {quote.promo.message ? (
              <p className="mt-2 text-sm text-danger">{quote.promo.message}</p>
            ) : null}
            {quote.promo.applied ? (
              <p className="mt-2 flex items-center justify-between text-sm">
                <span>
                  {quote.promo.code}
                  {quote.discountLabel ? ` · ${quote.discountLabel}` : ""}
                </span>
                <button type="button" onClick={onClear} className="text-muted underline">
                  {copy.remove}
                </button>
              </p>
            ) : null}

            <dl className={`mt-5 space-y-2 text-sm ${loading ? "opacity-60" : ""}`}>
              <div className="flex justify-between">
                <dt className="text-muted">{copy.subtotal}</dt>
                <dd className="tabular-nums">{formatMoney(quote.subtotal, quote.currency)}</dd>
              </div>
              {quote.discount > 0 ? (
                <div className="flex justify-between">
                  <dt className="text-muted">{quote.discountLabel ?? copy.discount}</dt>
                  <dd className="tabular-nums">−{formatMoney(quote.discount, quote.currency)}</dd>
                </div>
              ) : null}
              <div className="flex justify-between">
                <dt className="text-muted">{copy.shipping}</dt>
                <dd className="tabular-nums">
                  {quote.shipping === 0 ? copy.free : formatMoney(quote.shipping, quote.currency)}
                </dd>
              </div>
              {quote.taxRate > 0 ? (
                <div className="flex justify-between">
                  <dt className="text-muted">
                    {copy.tax} ({formatRate(quote.taxRate)}%)
                  </dt>
                  <dd className="tabular-nums">{formatMoney(quote.tax, quote.currency)}</dd>
                </div>
              ) : null}
              <div className="flex items-baseline justify-between border-t border-line pt-3">
                <dt className="font-medium">{copy.total}</dt>
                <dd className="text-xl font-semibold tabular-nums">
                  {formatMoney(quote.total, quote.currency)}
                </dd>
              </div>
            </dl>
          </>
        )}
      </div>
    </div>
  );
}
