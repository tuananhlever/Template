export type LineInput = {
  sku: string;
  quantity: number;
};

export type Customer = {
  email: string;
  phone: string;
  firstName: string;
  lastName: string;
  address1: string;
  address2: string;
  city: string;
  region: string;
  postalCode: string;
  country: string;
};

export type BillingAddress = {
  address1: string;
  address2: string;
  city: string;
  region: string;
  postalCode: string;
  country: string;
};

export type QuoteInput = {
  items: LineInput[];
  shippingMethodId: string;
  promoCode: string;
  country: string;
};

export type QuoteItem = {
  sku: string;
  name: string;
  variant: string;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
  swatch: string;
};

export type Quote = {
  currency: string;
  items: QuoteItem[];
  subtotal: number;
  discount: number;
  discountLabel: string | null;
  shipping: number;
  shippingLabel: string;
  tax: number;
  taxRate: number;
  total: number;
  promo: {
    code: string;
    applied: boolean;
    freeShipping: boolean;
    message: string | null;
  };
};

export type CheckoutPayload = {
  items: LineInput[];
  customer: Customer;
  billingSame: boolean;
  billing: BillingAddress;
  shippingMethodId: string;
  paymentMethodId: string;
  promoCode: string;
  notes: string;
};

export type OrderStatus = "paid" | "pending";

export type Order = {
  id: string;
  createdAt: string;
  status: OrderStatus;
  provider: string;
  providerRef: string;
  paymentMethodId: string;
  shippingMethodId: string;
  customer: Customer;
  billing: BillingAddress;
  notes: string;
  quote: Quote;
};

export type FieldErrors = Record<string, string>;
