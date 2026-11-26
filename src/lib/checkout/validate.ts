import { checkoutFields, countries, postalRequired } from "@/config/checkout";
import { copy } from "@/config/copy";
import { paymentMethods } from "@/config/payments";
import { shippingMethods } from "@/config/shipping";
import type {
  BillingAddress,
  CheckoutPayload,
  Customer,
  FieldErrors,
  LineInput,
  QuoteInput,
} from "@/lib/checkout/types";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function asRecord(value: unknown) {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  return value as Record<string, unknown>;
}

function text(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}

function parseItems(value: unknown): { ok: true; items: LineInput[] } | { ok: false; message: string } {
  if (!Array.isArray(value) || value.length === 0) {
    return { ok: false, message: copy.errors.empty };
  }
  const merged = new Map<string, number>();
  for (const entry of value) {
    const record = asRecord(entry);
    if (!record) return { ok: false, message: copy.errors.unknownProduct };
    const sku = text(record.sku);
    const quantity = record.quantity;
    if (!sku || typeof quantity !== "number") {
      return { ok: false, message: copy.errors.unknownProduct };
    }
    merged.set(sku, (merged.get(sku) ?? 0) + quantity);
  }
  return {
    ok: true,
    items: [...merged.entries()].map(([sku, quantity]) => ({ sku, quantity })),
  };
}

export function parseQuoteInput(
  body: unknown,
): { ok: true; value: QuoteInput } | { ok: false; message: string } {
  const record = asRecord(body);
  if (!record) return { ok: false, message: copy.invalidRequest };
  const items = parseItems(record.items);
  if (!items.ok) return items;
  return {
    ok: true,
    value: {
      items: items.items,
      shippingMethodId: text(record.shippingMethodId),
      promoCode: text(record.promoCode),
      country: text(record.country).toUpperCase(),
    },
  };
}

function readCustomer(record: Record<string, unknown> | null): Customer {
  return {
    email: text(record?.email),
    phone: text(record?.phone),
    firstName: text(record?.firstName),
    lastName: text(record?.lastName),
    address1: text(record?.address1),
    address2: text(record?.address2),
    city: text(record?.city),
    region: text(record?.region),
    postalCode: text(record?.postalCode),
    country: text(record?.country).toUpperCase(),
  };
}

function readBilling(record: Record<string, unknown> | null): BillingAddress {
  return {
    address1: text(record?.address1),
    address2: text(record?.address2),
    city: text(record?.city),
    region: text(record?.region),
    postalCode: text(record?.postalCode),
    country: text(record?.country).toUpperCase(),
  };
}

export function parseCheckoutPayload(
  body: unknown,
): { ok: true; value: CheckoutPayload } | { ok: false; message: string } {
  const record = asRecord(body);
  if (!record) return { ok: false, message: copy.invalidRequest };
  const items = parseItems(record.items);
  if (!items.ok) return items;
  return {
    ok: true,
    value: {
      items: items.items,
      customer: readCustomer(asRecord(record.customer)),
      billingSame: record.billingSame !== false,
      billing: readBilling(asRecord(record.billing)),
      shippingMethodId: text(record.shippingMethodId),
      paymentMethodId: text(record.paymentMethodId),
      promoCode: text(record.promoCode),
      notes: text(record.notes),
    },
  };
}

function requireText(errors: FieldErrors, key: string, value: string, message: string) {
  if (!value) errors[key] = message;
}

function validateAddress(
  errors: FieldErrors,
  address: BillingAddress,
  keys: {
    address1: string;
    city: string;
    region: string;
    postalCode: string;
    country: string;
  },
  messages: {
    address1: string;
    city: string;
    region: string;
    postalCode: string;
    country: string;
  },
) {
  requireText(errors, keys.address1, address.address1, messages.address1);
  requireText(errors, keys.city, address.city, messages.city);
  requireText(errors, keys.region, address.region, messages.region);
  const knownCountry = countries.some((country) => country.code === address.country);
  if (!knownCountry) errors[keys.country] = messages.country;
  if (postalRequired.includes(address.country)) {
    requireText(errors, keys.postalCode, address.postalCode, messages.postalCode);
  }
}

export function validateCheckout(input: CheckoutPayload): FieldErrors {
  const errors: FieldErrors = {};
  const { customer } = input;

  if (!EMAIL.test(customer.email)) errors.email = copy.errors.email;
  const phoneDigits = customer.phone.replace(/\D/g, "");
  if (checkoutFields.phoneRequired && phoneDigits.length < 8) {
    errors.phone = copy.errors.phone;
  } else if (customer.phone && phoneDigits.length < 8) {
    errors.phone = copy.errors.phone;
  }

  requireText(errors, "firstName", customer.firstName, copy.errors.firstName);
  requireText(errors, "lastName", customer.lastName, copy.errors.lastName);
  validateAddress(errors, customer, {
    address1: "address1",
    city: "city",
    region: "region",
    postalCode: "postalCode",
    country: "country",
  }, copy.errors);

  if (!input.billingSame) {
    validateAddress(
      errors,
      input.billing,
      {
        address1: "billingAddress1",
        city: "billingCity",
        region: "billingRegion",
        postalCode: "billingPostalCode",
        country: "billingCountry",
      },
      {
        address1: copy.errors.billingAddress1,
        city: copy.errors.billingCity,
        region: copy.errors.billingRegion,
        postalCode: copy.errors.billingPostalCode,
        country: copy.errors.billingCountry,
      },
    );
  }

  if (input.notes.length > checkoutFields.noteMaxLength) {
    errors.notes = copy.errors.notes;
  }

  const shipping = shippingMethods.some(
    (method) => method.id === input.shippingMethodId && method.enabled,
  );
  if (!shipping) errors.shippingMethodId = copy.errors.shippingMethod;

  const payment = paymentMethods.some(
    (method) => method.id === input.paymentMethodId && method.enabled,
  );
  if (!payment) errors.paymentMethodId = copy.errors.paymentMethod;

  if (input.items.length === 0) errors.items = copy.errors.empty;

  return errors;
}

export function emptyCustomer(country: string): Customer {
  return {
    email: "",
    phone: "",
    firstName: "",
    lastName: "",
    address1: "",
    address2: "",
    city: "",
    region: "",
    postalCode: "",
    country,
  };
}

export function emptyBilling(country: string): BillingAddress {
  return {
    address1: "",
    address2: "",
    city: "",
    region: "",
    postalCode: "",
    country,
  };
}
