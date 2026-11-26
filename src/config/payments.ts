export type PaymentProviderId = "mock" | "stripe" | "redirect";

export type PaymentKind = "card" | "wallet" | "redirect" | "manual";

export type PaymentMethodConfig = {
  id: string;
  label: string;
  description: string;
  /**
   * Server adapter in src/lib/payments.
   * "mock" accepts the order locally.
   * "stripe" creates a PaymentIntent.
   * "redirect" sends the shopper to PAYMENT_GATEWAY_URL.
   */
  provider: PaymentProviderId;
  kind: PaymentKind;
  /** Dark / light / gold styles the express button row. Ignored for listed methods. */
  tone: "dark" | "light" | "gold";
  express: boolean;
  listed: boolean;
  enabled: boolean;
  /** "pending" is for cash on delivery or anything captured off-session. */
  settlement: "paid" | "pending";
};

export const paymentMethods: PaymentMethodConfig[] = [
  {
    id: "apple_pay",
    label: "Apple Pay",
    description: "Pay with Apple Pay",
    provider: "mock",
    kind: "wallet",
    tone: "dark",
    express: true,
    listed: false,
    enabled: true,
    settlement: "paid",
  },
  {
    id: "google_pay",
    label: "Google Pay",
    description: "Pay with Google Pay",
    provider: "mock",
    kind: "wallet",
    tone: "light",
    express: true,
    listed: false,
    enabled: true,
    settlement: "paid",
  },
  {
    id: "card",
    label: "Credit or debit card",
    description: "Visa, Mastercard, American Express",
    provider: "mock",
    kind: "card",
    tone: "light",
    express: false,
    listed: true,
    enabled: true,
    settlement: "paid",
  },
  {
    id: "paypal",
    label: "PayPal",
    description: "Continue to PayPal to finish paying.",
    provider: "redirect",
    kind: "redirect",
    tone: "gold",
    express: true,
    listed: true,
    enabled: true,
    settlement: "pending",
  },
  {
    id: "cod",
    label: "Cash on delivery",
    description: "Pay the courier when your order arrives.",
    provider: "mock",
    kind: "manual",
    tone: "light",
    express: false,
    listed: true,
    enabled: true,
    settlement: "pending",
  },
  {
    id: "bank",
    label: "Bank transfer",
    description: "We'll email transfer details after you place the order.",
    provider: "mock",
    kind: "manual",
    tone: "light",
    express: false,
    listed: true,
    enabled: false,
    settlement: "pending",
  },
];
