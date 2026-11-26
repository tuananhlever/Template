export const checkoutDefaults = {
  country: "US",
  shippingMethodId: "standard",
  paymentMethodId: "card",
  items: [
    { sku: "print-shirt", quantity: 1 },
    { sku: "rose-trouser", quantity: 1 },
  ],
};

export const countries: { code: string; name: string }[] = [
  { code: "US", name: "United States" },
  { code: "VN", name: "Vietnam" },
  { code: "SG", name: "Singapore" },
  { code: "GB", name: "United Kingdom" },
  { code: "AU", name: "Australia" },
  { code: "JP", name: "Japan" },
];

/** Postal code is required for these country codes. */
export const postalRequired = ["US", "GB", "SG", "AU", "JP"];

export const checkoutFields = {
  phoneRequired: false,
  noteMaxLength: 280,
  maxQuantity: 10,
};
