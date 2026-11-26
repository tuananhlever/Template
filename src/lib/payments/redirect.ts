import type { PaymentProvider } from "@/lib/payments/types";

/**
 * Hosted gateways (VNPay, MoMo, ZaloPay, PayPal).
 * Build and sign the gateway URL in this function. The page only redirects.
 * With PAYMENT_GATEWAY_URL unset, the shopper is sent back to the confirmation
 * page so the template is clickable before a merchant account exists.
 */
export const redirectProvider: PaymentProvider = {
  id: "redirect",
  async createPayment(input) {
    const providerRef = `redir_${input.orderId}`;
    const configured = process.env.PAYMENT_GATEWAY_URL;

    if (!configured) {
      const demo = new URL("/order/confirmation", input.origin);
      demo.searchParams.set("order", input.orderId);
      demo.searchParams.set("status", "pending");
      demo.searchParams.set("demo", "1");
      return { status: "redirect", providerRef, redirectUrl: demo.toString() };
    }

    const url = new URL(configured);
    url.searchParams.set("orderId", input.orderId);
    url.searchParams.set("amount", String(input.amount));
    url.searchParams.set("currency", input.currency);
    url.searchParams.set("email", input.customer.email);
    url.searchParams.set("returnUrl", input.returnUrl);
    return { status: "redirect", providerRef, redirectUrl: url.toString() };
  },
};
