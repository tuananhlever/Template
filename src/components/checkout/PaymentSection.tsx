"use client";

import type { RefObject } from "react";
import { copy } from "@/config/copy";
import { paymentMethods } from "@/config/payments";
import {
  formatCardNumber,
  formatExpiry,
  type CardDraft,
} from "@/lib/checkout/card";
import type { FieldErrors, Quote } from "@/lib/checkout/types";
import { TextField, Choice } from "@/components/checkout/ui";
import { walletMark } from "@/components/checkout/WalletMarks";
import { StripePayment, type StripeHandle } from "@/components/checkout/StripePayment";

export function PaymentSection({
  methodId,
  quote,
  card,
  errors,
  stripeRef,
  onMethod,
  onCard,
}: {
  methodId: string;
  quote: Quote;
  card: CardDraft;
  errors: FieldErrors;
  stripeRef: RefObject<StripeHandle | null>;
  onMethod: (id: string) => void;
  onCard: (card: CardDraft) => void;
}) {
  const selected = paymentMethods.find((method) => method.id === methodId && method.enabled);
  const listed = paymentMethods.filter((method) => method.enabled && method.listed);
  const showDemoCard = selected?.kind === "card" && selected.provider !== "stripe";
  const showStripe = selected?.provider === "stripe" && quote.total > 0;

  return (
    <div className="grid gap-4">
      {selected && !selected.listed ? (
        <p className="text-sm text-muted">
          {copy.payingWith.replace("{method}", selected.label)}
        </p>
      ) : null}

      <fieldset id="paymentMethodId" tabIndex={-1} className="grid gap-2">
        <legend className="sr-only">{copy.payment}</legend>
        {listed.map((method) => (
          <Choice
            key={method.id}
            id={`pay-${method.id}`}
            name="paymentMethod"
            checked={methodId === method.id}
            onSelect={() => onMethod(method.id)}
            title={method.label}
            detail={method.description}
            mark={walletMark(method.id)}
          />
        ))}
        {errors.paymentMethodId ? (
          <p className="text-sm text-danger">{errors.paymentMethodId}</p>
        ) : null}
      </fieldset>

      {showDemoCard ? (
        <div data-edit="card-form" className="grid gap-4">
          <TextField
            id="cardName"
            label={copy.cardName}
            autoComplete="cc-name"
            value={card.name}
            onChange={(value) => onCard({ ...card, name: value })}
            error={errors.cardName}
          />
          <TextField
            id="cardNumber"
            label={copy.cardNumber}
            inputMode="numeric"
            autoComplete="cc-number"
            placeholder="4242 4242 4242 4242"
            value={card.number}
            onChange={(value) => onCard({ ...card, number: formatCardNumber(value) })}
            error={errors.cardNumber}
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <TextField
              id="cardExpiry"
              label={copy.cardExpiry}
              inputMode="numeric"
              autoComplete="cc-exp"
              placeholder="MM/YY"
              value={card.expiry}
              onChange={(value) => onCard({ ...card, expiry: formatExpiry(value) })}
              error={errors.cardExpiry}
            />
            <TextField
              id="cardCvc"
              label={copy.cardCvc}
              inputMode="numeric"
              autoComplete="cc-csc"
              value={card.cvc}
              onChange={(value) =>
                onCard({ ...card, cvc: value.replace(/\D/g, "").slice(0, 4) })
              }
              error={errors.cardCvc}
            />
          </div>
          <p className="text-sm leading-6 text-muted">{copy.cardDemo}</p>
        </div>
      ) : null}

      {showStripe ? (
        <StripePayment ref={stripeRef} amount={quote.total} currency={quote.currency} />
      ) : null}

      {selected?.kind === "redirect" ? (
        <p className="text-sm leading-6 text-muted">{copy.redirectHint}</p>
      ) : null}
    </div>
  );
}
