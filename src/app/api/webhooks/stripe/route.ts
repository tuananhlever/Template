import Stripe from "stripe";
import { markOrderPaid } from "@/lib/checkout/orders";

/**
 * Stripe signs this request. Mark the order paid here, not from the browser.
 * Point the dashboard webhook at /api/webhooks/stripe for payment_intent.succeeded.
 */
export async function POST(request: Request) {
  const key = process.env.STRIPE_SECRET_KEY;
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!key || !secret) {
    return Response.json({ message: "Stripe webhook is not configured." }, { status: 501 });
  }

  const signature = request.headers.get("stripe-signature");
  if (!signature) {
    return Response.json({ message: "Missing Stripe signature." }, { status: 400 });
  }

  const stripe = new Stripe(key);
  const payload = await request.text();

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(payload, signature, secret);
  } catch {
    return Response.json({ message: "Invalid Stripe signature." }, { status: 400 });
  }

  if (event.type === "payment_intent.succeeded") {
    const intent = event.data.object;
    const orderId = intent.metadata.orderId;
    if (orderId) markOrderPaid(orderId, intent.id);
  }

  return Response.json({ received: true });
}
