"use client";

import { forwardRef, useImperativeHandle, useRef } from "react";
import { Elements, PaymentElement, useElements, useStripe } from "@stripe/react-stripe-js";
import { loadStripe, type Appearance, type Stripe } from "@stripe/stripe-js";
import { copy } from "@/config/copy";

const appearance: Appearance = {
  theme: "stripe",
  variables: {
    colorPrimary: "#1e3a32",
    colorBackground: "#ffffff",
    colorText: "#1c1917",
    colorDanger: "#9f2d2d",
    borderRadius: "12px",
    fontFamily: "Geist, ui-sans-serif, system-ui, sans-serif",
  },
};

let stripePromise: Promise<Stripe | null> | null = null;

function load(key: string) {
  if (!stripePromise) stripePromise = loadStripe(key);
  return stripePromise;
}

export type StripeHandle = {
  submit: () => Promise<{ ok: true } | { ok: false; message: string }>;
  confirm: (
    clientSecret: string,
    returnUrl: string,
  ) => Promise<{ ok: true } | { ok: false; message: string }>;
};

const StripeFields = forwardRef<StripeHandle>(function StripeFields(_props, ref) {
  const stripe = useStripe();
  const elements = useElements();

  useImperativeHandle(ref, () => ({
    async submit() {
      if (!stripe || !elements) return { ok: false, message: copy.stripeNotReady };
      const { error } = await elements.submit();
      if (error) return { ok: false, message: error.message ?? copy.paymentFailed };
      return { ok: true };
    },
    async confirm(clientSecret: string, returnUrl: string) {
      if (!stripe || !elements) return { ok: false, message: copy.stripeNotReady };
      const { error } = await stripe.confirmPayment({
        elements,
        clientSecret,
        confirmParams: { return_url: returnUrl },
        redirect: "if_required",
      });
      if (error) return { ok: false, message: error.message ?? copy.paymentFailed };
      return { ok: true };
    },
  }));

  return <PaymentElement />;
});

export const StripePayment = forwardRef<
  StripeHandle,
  { amount: number; currency: string }
>(function StripePayment({ amount, currency }, ref) {
  const key = process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY ?? "";
  const bridge = useRef<StripeHandle>(null);

  useImperativeHandle(ref, () => ({
    async submit() {
      if (!key) return { ok: false, message: copy.stripeMissingKey };
      return (await bridge.current?.submit()) ?? { ok: false, message: copy.stripeNotReady };
    },
    async confirm(clientSecret: string, returnUrl: string) {
      if (!bridge.current) return { ok: false, message: copy.stripeNotReady };
      return bridge.current.confirm(clientSecret, returnUrl);
    },
  }));

  if (!key) {
    return (
      <p className="rounded-sm border border-dashed border-line bg-white px-4 py-3 text-sm leading-6 text-muted">
        {copy.stripeMissingKey}
      </p>
    );
  }

  if (amount < 1) return null;

  return (
    <Elements
      stripe={load(key)}
      options={{
        mode: "payment",
        amount,
        currency: currency.toLowerCase(),
        appearance,
      }}
    >
      <StripeFields ref={bridge} />
    </Elements>
  );
});
