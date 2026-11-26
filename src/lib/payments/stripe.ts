import Stripe from "stripe";
import type { PaymentProvider } from "@/lib/payments/types";

/**
 * Stripe PaymentIntents + Payment Element.
 * The browser confirms the card. This server only creates the intent for the
 * amount quoteOrder() already computed.
 */
export const stripeProvider: PaymentProvider = {
  id: "stripe",
  async createPayment(input) {
    const key = process.env.STRIPE_SECRET_KEY;
    if (!key) {
      return {
        status: "failed",
        message: "Missing STRIPE_SECRET_KEY. Add it to .env.local.",
      };
    }

    const stripe = new Stripe(key);
    const intent = await stripe.paymentIntents.create({
      amount: input.amount,
      currency: input.currency.toLowerCase(),
      automatic_payment_methods: { enabled: true },
      receipt_email: input.customer.email,
      description: input.orderId,
      metadata: {
        orderId: input.orderId,
        methodId: input.methodId,
      },
    });

    if (!intent.client_secret) {
      return {
        status: "failed",
        message: "Stripe did not return a client secret.",
      };
    }

    return {
      status: "stripe",
      providerRef: intent.id,
      clientSecret: intent.client_secret,
    };
  },
};
