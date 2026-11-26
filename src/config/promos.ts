export type Promo =
  | { code: string; label: string; type: "percent"; amount: number }
  | { code: string; label: string; type: "fixed"; amount: number }
  | { code: string; label: string; type: "free_shipping"; amount: 0 };

/** Codes are matched case-insensitively. `amount` is a percent, or major units for fixed discounts. */
export const promos: Promo[] = [
  { code: "WELCOME10", label: "Welcome 10%", type: "percent", amount: 10 },
  { code: "SAVE20", label: "20 off", type: "fixed", amount: 20 },
  { code: "FREESHIP", label: "Free shipping", type: "free_shipping", amount: 0 },
];
