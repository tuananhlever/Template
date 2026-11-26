import type { PaymentProvider } from "@/lib/payments/types";

/** Default provider. Confirms the order without calling a gateway. */
export const mockProvider: PaymentProvider = {
  id: "mock",
  async createPayment(input) {
    const providerRef = `mock_${crypto.randomUUID().slice(0, 10)}`;
    if (input.settlement === "pending") {
      return { status: "pending", providerRef };
    }
    return { status: "paid", providerRef };
  },
};
