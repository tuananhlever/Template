export type ShippingMethod = {
  id: string;
  label: string;
  detail: string;
  /** Major units. 0 is always free (pickup). */
  price: number;
  /** Becomes free once store.freeShippingOver is reached. Express usually stays paid. */
  freeWithThreshold: boolean;
  enabled: boolean;
};

export const shippingMethods: ShippingMethod[] = [
  {
    id: "standard",
    label: "Standard",
    detail: "5–7 business days",
    price: 8,
    freeWithThreshold: true,
    enabled: true,
  },
  {
    id: "express",
    label: "Express",
    detail: "1–2 business days",
    price: 18,
    freeWithThreshold: false,
    enabled: true,
  },
  {
    id: "pickup",
    label: "Store pickup",
    detail: "Ready tomorrow at the atelier",
    price: 0,
    freeWithThreshold: false,
    enabled: true,
  },
];
