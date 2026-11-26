"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { copy } from "@/config/copy";
import { paymentMethods } from "@/config/payments";
import { store } from "@/config/store";
import { StoreFooter, StoreHeader } from "@/components/checkout/Chrome";
import { ORDER_STORAGE_KEY } from "@/lib/checkout/storage";
import type { Order } from "@/lib/checkout/types";
import { formatMoney } from "@/lib/money";

export function Confirmation() {
  const params = useSearchParams();
  const orderId = params.get("order");
  const status = params.get("status");
  const demo = params.get("demo") === "1";
  const redirectStatus = params.get("redirect_status");
  const [order, setOrder] = useState<Order | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let ignore = false;

    queueMicrotask(() => {
      if (ignore) return;
      try {
        const raw = sessionStorage.getItem(ORDER_STORAGE_KEY);
        if (raw) {
          const stored = JSON.parse(raw) as Order;
          if (!orderId || stored.id === orderId) setOrder(stored);
        }
      } catch {
        setOrder(null);
      }
      setReady(true);

      if (!orderId) return;
      fetch(`/api/orders/${orderId}`)
        .then(async (response) => {
          if (!response.ok) return;
          const data = (await response.json()) as { order: Order };
          if (!ignore) setOrder(data.order);
        })
        .catch(() => undefined);
    });

    return () => {
      ignore = true;
    };
  }, [orderId]);

  const failed = redirectStatus === "failed" || status === "failed";
  const paid =
    !failed &&
    (order?.status === "paid" || status === "paid" || redirectStatus === "succeeded");
  const method = paymentMethods.find((entry) => entry.id === order?.paymentMethodId);

  return (
    <div className="flex min-h-full flex-col bg-background text-foreground">
      <StoreHeader secure />
      <main className="mx-auto flex w-full max-w-lg flex-1 flex-col px-5 py-16">
        {!ready ? null : failed ? (
          <>
            <p className="text-sm font-medium text-danger">{copy.failedEyebrow}</p>
            <h1 className="mt-2 text-3xl font-semibold tracking-tight">{copy.paymentFailed}</h1>
            <p className="mt-4 text-sm leading-6 text-muted">{copy.failedDetail}</p>
            <a
              href={store.shopUrl}
              className="mt-8 inline-flex h-11 items-center justify-center rounded-sm bg-accent px-6 text-sm font-semibold tracking-wide text-accent-foreground uppercase"
            >
              {copy.backToCheckout}
            </a>
          </>
        ) : !order ? (
          <>
            <h1 className="text-3xl font-semibold tracking-tight">{copy.missingOrder}</h1>
            <a href={store.shopUrl} className="mt-8 text-sm font-medium text-accent underline">
              {copy.backToCheckout}
            </a>
          </>
        ) : (
          <>
            <p className="text-sm font-medium text-brass">{copy.confirmationEyebrow}</p>
            <h1 className="mt-2 text-3xl font-semibold tracking-tight">
              {order.customer.firstName
                ? copy.thankYouName.replace("{name}", order.customer.firstName)
                : copy.thankYou}
            </h1>
            <p className="mt-4 text-sm leading-6 text-muted">
              {paid
                ? copy.paidDetail.replace("{email}", order.customer.email)
                : copy.pendingDetail}
            </p>
            <p className="mt-6 text-sm text-muted">
              {copy.orderNumber}{" "}
              <span className="font-medium text-foreground">{order.id}</span>
              {method ? ` · ${method.label}` : ""}
            </p>
            {demo ? (
              <p className="mt-4 rounded-sm border border-accent/20 bg-accent/5 px-4 py-3 text-sm leading-6 text-accent">
                {copy.demoRedirect}
              </p>
            ) : null}

            <ul className="mt-8 divide-y divide-line border-y border-line">
              {order.quote.items.map((item) => (
                <li key={item.sku} className="flex items-center justify-between gap-4 py-3 text-sm">
                  <span>
                    {item.name}
                    <span className="text-muted"> × {item.quantity}</span>
                  </span>
                  <span className="tabular-nums">
                    {formatMoney(item.lineTotal, order.quote.currency)}
                  </span>
                </li>
              ))}
            </ul>
            <p className="mt-4 flex items-baseline justify-between">
              <span className="text-sm font-medium">{copy.total}</span>
              <span className="text-xl font-semibold tabular-nums">
                {formatMoney(order.quote.total, order.quote.currency)}
              </span>
            </p>
            <a href={store.shopUrl} className="mt-8 text-sm font-medium text-accent underline">
              {copy.continueShopping}
            </a>
          </>
        )}
      </main>
      <StoreFooter />
    </div>
  );
}
