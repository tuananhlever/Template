/**
 * Demo rates keyed by country code. Replace quoteOrder() with a tax service
 * (Stripe Tax, a local VAT API) when the rate depends on the full address.
 * Rates are decimals: 0.08 is 8%. Unknown countries use `default`.
 */
export const taxRates: Record<string, number> = {
  default: 0,
  US: 0.08,
  VN: 0.08,
  SG: 0.09,
  GB: 0.2,
  AU: 0.1,
  JP: 0.1,
};
