import type { Customer } from "@/lib/checkout/types";

export type CreatePaymentInput = {
  orderId: string;
  /** Minor units, already priced on the server. */
  amount: number;
  currency: string;
  methodId: string;
  settlement: "paid" | "pending";
  customer: Customer;
  returnUrl: string;
  origin: string;
};

export type ProviderResult =
  | { status: "paid"; providerRef: string }
  | { status: "pending"; providerRef: string }
  | { status: "redirect"; providerRef: string; redirectUrl: string }
  | { status: "stripe"; providerRef: string; clientSecret: string }
  | { status: "failed"; message: string };

/**
 * One method, every gateway. Add a file next to mock.ts, then register it
 * in src/lib/payments/index.ts and point a method's `provider` at that id.
 */
export interface PaymentProvider {
  id: string;
  createPayment(input: CreatePaymentInput): Promise<ProviderResult>;
}
