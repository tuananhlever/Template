import { copy } from "@/config/copy";
import { createOrderId, saveOrder } from "@/lib/checkout/orders";
import { quoteOrder } from "@/lib/checkout/quote";
import type { BillingAddress, Order } from "@/lib/checkout/types";
import { parseCheckoutPayload, validateCheckout } from "@/lib/checkout/validate";
import { getPaymentMethod, getProvider } from "@/lib/payments";

function originFrom(request: Request) {
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  const proto = request.headers.get("x-forwarded-proto") ?? "http";
  if (!host) return new URL(request.url).origin;
  return `${proto}://${host}`;
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ message: copy.invalidRequest }, { status: 400 });
  }

  const parsed = parseCheckoutPayload(body);
  if (!parsed.ok) {
    return Response.json({ message: parsed.message }, { status: 400 });
  }

  const fieldErrors = validateCheckout(parsed.value);
  if (Object.keys(fieldErrors).length > 0) {
    return Response.json({ message: copy.invalidRequest, fieldErrors }, { status: 400 });
  }

  const priced = quoteOrder({
    items: parsed.value.items,
    shippingMethodId: parsed.value.shippingMethodId,
    promoCode: parsed.value.promoCode,
    country: parsed.value.customer.country,
  });
  if (!priced.ok) {
    return Response.json({ message: priced.message }, { status: 400 });
  }

  const method = getPaymentMethod(parsed.value.paymentMethodId);
  if (!method) {
    return Response.json({ message: copy.errors.paymentMethod }, { status: 400 });
  }

  const origin = originFrom(request);
  const id = createOrderId();
  const billing: BillingAddress = parsed.value.billingSame
    ? {
        address1: parsed.value.customer.address1,
        address2: parsed.value.customer.address2,
        city: parsed.value.customer.city,
        region: parsed.value.customer.region,
        postalCode: parsed.value.customer.postalCode,
        country: parsed.value.customer.country,
      }
    : parsed.value.billing;

  let status: Order["status"] = "pending";
  let providerRef = "";
  let next: "success" | "redirect" | "stripe" = "success";
  let redirectUrl: string | undefined;
  let clientSecret: string | undefined;
  const providerId = priced.quote.total <= 0 ? "free" : method.provider;

  if (priced.quote.total <= 0) {
    status = "paid";
    providerRef = "free";
  } else {
    const result = await getProvider(method.provider).createPayment({
      orderId: id,
      amount: priced.quote.total,
      currency: priced.quote.currency,
      methodId: method.id,
      settlement: method.settlement,
      customer: parsed.value.customer,
      origin,
      returnUrl: `${origin}/order/confirmation?order=${id}`,
    });

    if (result.status === "failed") {
      return Response.json({ message: result.message }, { status: 402 });
    }

    providerRef = result.providerRef;
    if (result.status === "paid") status = "paid";
    if (result.status === "redirect") {
      next = "redirect";
      redirectUrl = result.redirectUrl;
    }
    if (result.status === "stripe") {
      next = "stripe";
      clientSecret = result.clientSecret;
    }
  }

  const order = saveOrder({
    id,
    createdAt: new Date().toISOString(),
    status,
    provider: providerId,
    providerRef,
    paymentMethodId: method.id,
    shippingMethodId: parsed.value.shippingMethodId,
    customer: parsed.value.customer,
    billing,
    notes: parsed.value.notes,
    quote: priced.quote,
  });

  return Response.json({ order, next, redirectUrl, clientSecret });
}
