/**
 * Brand, currency, and the few shop-wide switches.
 * Change this file first when reusing the template for a new store.
 */
export const store: {
  name: string;
  supportEmail: string;
  /** ISO 4217. Zero-decimal currencies such as VND and JPY are handled in src/lib/money.ts. */
  currency: string;
  /** Passed to Intl.NumberFormat. Example: "vi-VN". */
  locale: string;
  /**
   * Free standard shipping once subtotal (before discount) reaches this amount,
   * in major units. null turns the threshold off.
   */
  freeShippingOver: number | null;
  /** Shows the "no real charge" line under the pay button. Turn off for a live gateway. */
  demoMode: boolean;
  shopUrl: string;
  copyrightYear: string;
  links: {
    privacy: string;
    terms: string;
    returns: string;
  };
} = {
  name: "Sable",
  supportEmail: "hello@sable.example",
  currency: "USD",
  locale: "en-US",
  freeShippingOver: 120,
  demoMode: true,
  shopUrl: "/shop",
  copyrightYear: "2026",
  links: {
    privacy: "#privacy",
    terms: "#terms",
    returns: "#returns",
  },
};
