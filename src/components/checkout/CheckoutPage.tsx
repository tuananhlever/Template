"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { checkoutDefaults, checkoutFields } from "@/config/checkout";
import { copy } from "@/config/copy";
import { paymentMethods } from "@/config/payments";
import { store } from "@/config/store";
import { ContactSection } from "@/components/checkout/ContactSection";
import { ExpressCheckout } from "@/components/checkout/ExpressCheckout";
import { OrderSummary } from "@/components/checkout/OrderSummary";
import { PaymentSection } from "@/components/checkout/PaymentSection";
import { ShippingSection } from "@/components/checkout/ShippingSection";
import { type StripeHandle } from "@/components/checkout/StripePayment";
import { Section } from "@/components/checkout/ui";
import { useQuote } from "@/components/checkout/useQuote";
import { emptyCard, validateCard } from "@/lib/checkout/card";
import { ORDER_STORAGE_KEY } from "@/lib/checkout/storage";
import type {
  BillingAddress,
  CheckoutPayload,
  Customer,
  FieldErrors,
  LineInput,
  Order,
  Quote,
} from "@/lib/checkout/types";
import {
  emptyBilling,
  emptyCustomer,
  validateCheckout,
} from "@/lib/checkout/validate";
import { formatMoney } from "@/lib/money";

function focusError(errors: FieldErrors) {
  const key = Object.keys(errors)[0];
  if (!key) return;
  const node = document.getElementById(key);
  node?.focus();
  node?.scrollIntoView({ behavior: "smooth", block: "center" });
}

export function CheckoutPage({
  initialQuote,
  items,
  onItemsChange,
  onComplete,
}: {
  initialQuote: Quote;
  items: LineInput[];
  onItemsChange: (items: LineInput[]) => void;
  onComplete?: () => void;
}) {
  const router = useRouter();
  const stripeRef = useRef<StripeHandle>(null);
  const [customer, setCustomer] = useState<Customer>(
    emptyCustomer(checkoutDefaults.country),
  );
  const [billing, setBilling] = useState<BillingAddress>(
    emptyBilling(checkoutDefaults.country),
  );
  const [billingSame, setBillingSame] = useState(true);
  const [notes, setNotes] = useState("");
  const [shippingMethodId, setShippingMethodId] = useState(
    checkoutDefaults.shippingMethodId,
  );
  const [paymentMethodId, setPaymentMethodId] = useState(
    checkoutDefaults.paymentMethodId,
  );
  const [promoInput, setPromoInput] = useState("");
  const [promoCode, setPromoCode] = useState("");
  const [card, setCard] = useState(emptyCard);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [summaryOpen, setSummaryOpen] = useState(false);

  const { quote, loading, error: quoteError } = useQuote(
    {
      items,
      shippingMethodId,
      promoCode,
      country: customer.country,
    },
    initialQuote,
  );

  function clearError(key: string) {
    setErrors((current) => {
      if (!current[key]) return current;
      const next = { ...current };
      delete next[key];
      return next;
    });
  }

  function updateCustomer(field: keyof Customer, value: string) {
    setCustomer((current) => ({ ...current, [field]: value }));
    clearError(field);
  }

  function updateBilling(field: keyof BillingAddress, errorKey: string, value: string) {
    setBilling((current) => ({ ...current, [field]: value }));
    clearError(errorKey);
  }

  function onQuantity(sku: string, quantity: number) {
    onItemsChange(
      items.flatMap((item) => {
        if (item.sku !== sku) return [item];
        if (quantity < 1) return [];
        return [{ ...item, quantity: Math.min(checkoutFields.maxQuantity, quantity) }];
      }),
    );
  }

  async function placeOrder(methodId: string) {
    if (submitting) return;
    setPaymentMethodId(methodId);

    const method = paymentMethods.find((entry) => entry.id === methodId && entry.enabled);
    if (!method) {
      setFormError(copy.errors.paymentMethod);
      return;
    }
    if (items.length === 0) {
      setFormError(copy.errors.empty);
      return;
    }
    if (quoteError) {
      setFormError(quoteError);
      return;
    }

    const payload: CheckoutPayload = {
      items,
      customer,
      billingSame,
      billing,
      shippingMethodId,
      paymentMethodId: methodId,
      promoCode,
      notes,
    };
    const fieldErrors = validateCheckout(payload);
    if (method.kind === "card" && method.provider === "mock") {
      Object.assign(fieldErrors, validateCard(card));
    }
    if (Object.keys(fieldErrors).length > 0) {
      setErrors(fieldErrors);
      setFormError(copy.invalidRequest);
      focusError(fieldErrors);
      return;
    }

    if (method.provider === "stripe") {
      const ready = await stripeRef.current?.submit();
      if (!ready?.ok) {
        setFormError(ready?.message ?? copy.paymentFailed);
        return;
      }
    }

    setSubmitting(true);
    setFormError(null);

    try {
      const response = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await response.json()) as {
        message?: string;
        fieldErrors?: FieldErrors;
        order?: Order;
        next?: "success" | "redirect" | "stripe";
        redirectUrl?: string;
        clientSecret?: string;
      };

      if (!response.ok || !data.order) {
        setErrors(data.fieldErrors ?? {});
        setFormError(data.message ?? copy.paymentFailed);
        if (data.fieldErrors) focusError(data.fieldErrors);
        setSubmitting(false);
        return;
      }

      sessionStorage.setItem(ORDER_STORAGE_KEY, JSON.stringify(data.order));

      if (data.next === "redirect" && data.redirectUrl) {
        onComplete?.();
        window.location.assign(data.redirectUrl);
        return;
      }

      if (data.next === "stripe" && data.clientSecret) {
        const confirmed = await stripeRef.current?.confirm(
          data.clientSecret,
          `${window.location.origin}/order/confirmation?order=${data.order.id}`,
        );
        if (!confirmed?.ok) {
          setFormError(confirmed?.message ?? copy.paymentFailed);
          setSubmitting(false);
          return;
        }
        onComplete?.();
        router.push(`/order/confirmation?order=${data.order.id}&status=paid`);
        return;
      }

      onComplete?.();
      router.push(`/order/confirmation?order=${data.order.id}&status=${data.order.status}`);
    } catch {
      setFormError(copy.quoteFailed);
      setSubmitting(false);
    }
  }

  const selected = paymentMethods.find((method) => method.id === paymentMethodId);
  const cartEmpty = items.length === 0;
  const payLabel = labelFor(selected, quote);

  return (
    <div className="bg-background text-foreground">
      <main className="mx-auto grid max-w-6xl lg:grid-cols-[minmax(0,1fr)_400px] lg:items-start">
        <form
          className="order-2 px-5 py-8 lg:order-1 lg:px-10 lg:py-12"
          noValidate
          onSubmit={(event) => {
            event.preventDefault();
            void placeOrder(paymentMethodId);
          }}
        >
          <div className="mx-auto w-full max-w-xl">
            <h1 className="sr-only">{copy.secureCheckout}</h1>
            <ExpressCheckout onSelect={(methodId) => void placeOrder(methodId)} />

            <div className="flex flex-col gap-8">
              <Section id="contact" step="01" title={copy.contact} divided={false}>
                <ContactSection customer={customer} errors={errors} onChange={updateCustomer} />
              </Section>

              <Section id="delivery" step="02" title={copy.delivery}>
                <ShippingSection
                  customer={customer}
                  billing={billing}
                  billingSame={billingSame}
                  notes={notes}
                  shippingMethodId={shippingMethodId}
                  quote={quote}
                  errors={errors}
                  onCustomer={updateCustomer}
                  onBilling={updateBilling}
                  onBillingSame={setBillingSame}
                  onNotes={(value) => {
                    setNotes(value);
                    clearError("notes");
                  }}
                  onShippingMethod={(id) => {
                    setShippingMethodId(id);
                    clearError("shippingMethodId");
                  }}
                />
              </Section>

              <Section id="payment" step="03" title={copy.payment}>
                <PaymentSection
                  methodId={paymentMethodId}
                  quote={quote}
                  card={card}
                  errors={errors}
                  stripeRef={stripeRef}
                  onMethod={(id) => {
                    setPaymentMethodId(id);
                    clearError("paymentMethodId");
                  }}
                  onCard={(next) => {
                    setCard(next);
                    setErrors((current) => {
                      const cleared = { ...current };
                      delete cleared.cardName;
                      delete cleared.cardNumber;
                      delete cleared.cardExpiry;
                      delete cleared.cardCvc;
                      return cleared;
                    });
                  }}
                />
              </Section>
            </div>

            {formError ? (
              <p role="alert" className="mt-6 rounded-sm border border-danger/30 bg-danger/10 px-4 py-3 text-sm text-danger">
                {formError}
              </p>
            ) : null}

            <div data-edit="pay" className="mt-6">
              <button
                type="submit"
                disabled={submitting || cartEmpty || Boolean(quoteError)}
                className="flex h-12 w-full items-center justify-center rounded-sm bg-accent px-6 text-sm font-semibold tracking-wide text-accent-foreground uppercase transition hover:bg-[#122820] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {submitting ? copy.processing : payLabel}
              </button>
              <p className="mt-3 text-center text-sm text-muted">{copy.trust}</p>
              {store.demoMode ? (
                <p className="mt-1 text-center text-sm text-brass">{copy.demo}</p>
              ) : null}
            </div>
          </div>
        </form>

        <aside className="order-1 border-b border-line bg-surface px-5 py-5 lg:sticky lg:top-0 lg:order-2 lg:max-h-[calc(100dvh-7rem)] lg:self-start lg:overflow-auto lg:border-b-0 lg:border-l lg:px-8 lg:py-10">
          <OrderSummary
            items={items}
            quote={quote}
            cartEmpty={cartEmpty}
            loading={loading}
            promoInput={promoInput}
            open={summaryOpen}
            onToggle={() => setSummaryOpen((open) => !open)}
            onPromoInput={setPromoInput}
            onApply={() => setPromoCode(promoInput.trim())}
            onClear={() => {
              setPromoInput("");
              setPromoCode("");
            }}
            onQuantity={onQuantity}
          />
        </aside>
      </main>
    </div>
  );
}

function labelFor(
  method: (typeof paymentMethods)[number] | undefined,
  quote: Quote,
) {
  const total = formatMoney(quote.total, quote.currency);
  if (method?.kind === "redirect") {
    return copy.continueTo.replace("{method}", method.label);
  }
  if (method?.settlement === "pending") {
    return copy.placeOrder.replace("{total}", total);
  }
  return copy.pay.replace("{total}", total);
}
