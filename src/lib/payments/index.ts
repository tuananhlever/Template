import { paymentMethods, type PaymentProviderId } from "@/config/payments";
import { mockProvider } from "@/lib/payments/mock";
import { redirectProvider } from "@/lib/payments/redirect";
import { stripeProvider } from "@/lib/payments/stripe";
import type { PaymentProvider } from "@/lib/payments/types";

const providers: Record<PaymentProviderId, PaymentProvider> = {
  mock: mockProvider,
  redirect: redirectProvider,
  stripe: stripeProvider,
};

export function getPaymentMethod(id: string) {
  return paymentMethods.find((method) => method.id === id && method.enabled) ?? null;
}

export function getProvider(id: PaymentProviderId) {
  return providers[id];
}
