<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# Agent guide — one-page checkout

A single-page checkout template, laid out like Shopify and Stripe: the form on the left (contact → delivery → payment), the order summary pinned on the right. On mobile, the order summary collapses to the top.

Edit through the config surface first. Touch a component only when the layout changes. Touch `src/lib/payments` only when attaching a payment gateway.

Try it: `npm run dev`, open http://localhost:3000. Sample promo codes: `WELCOME10`, `SAVE20`, `FREESHIP`. Demo card: `4242 4242 4242 4242`, any future expiry, any 3-digit CVC. The card number must not be sent to the server.

## What to ask the customer

The template ships as a demo. Prices are samples, `store.demoMode` is on, card payments are mock, and orders in `src/lib/checkout/orders.ts` disappear on restart. When the customer wants a shop that sells and charges for real, collect the list below before editing config or attaching a gateway. Ask in the customer's language. Do not invent products, prices, legal URLs, or credentials. Do not ask for or store a shopper's card number. Keep `demoMode` on until both the gateway and a real order database are in place.

**Shop** — `src/config/store.ts` and `src/config/copy.ts`:

- Shop name, support email, copyright year
- Currency and locale, for example `VND` and `vi-VN`
- Free-shipping threshold in major units, or none
- URLs for privacy, terms, and returns
- Whether the on-page copy should be translated

**Catalog and fees:**

- Each product in `src/config/catalog.ts`: `sku`, name, variant, price in major units (`350000` with VND is 350.000 ₫), and a swatch color or image
- Shipping methods and prices in `src/config/shipping.ts`
- Tax by country in `src/config/tax.ts`, or confirmation that tax is zero
- Promo codes in `src/config/promos.ts`, or confirmation that there are none

**Payment — one gateway.** COD and bank transfer need no keys; those orders stay unpaid until money arrives. Do not commit `.env.local`.

- Stripe: `STRIPE_SECRET_KEY`, `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`, `STRIPE_WEBHOOK_SECRET`, and the public HTTPS domain for `https://<domain>/api/webhooks/stripe`
- VNPay, MoMo, ZaloPay, or PayPal: which gateway, the merchant or terminal or partner code, the access key and secret, the payment URL, the return URL the gateway requires, and the currency that gateway accepts

**Before real money:**

- A domain with HTTPS
- A database to replace `saveOrder` / `getOrder` / `markOrderPaid`
- A receipt-email sender, if they want email

## What to edit, and where

| What | File |
| --- | --- |
| Shop name, email, currency, locale, copyright year, free-shipping threshold, demo-line toggle | `src/config/store.ts` |
| All on-page copy, including error messages | `src/config/copy.ts` |
| Products, prices, image-swatch colors | `src/config/catalog.ts` |
| Default cart, country, required fields | `src/config/checkout.ts` |
| Shipping rates | `src/config/shipping.ts` |
| Promo codes | `src/config/promos.ts` |
| Tax by country | `src/config/tax.ts` |
| Payment methods the customer sees | `src/config/payments.ts` |
| Colors | `src/app/globals.css` (`:root`) |
| Font | `src/app/layout.tsx` |
| Page frame (logo, footer) | `src/components/checkout/Chrome.tsx` |
| Each form section | the matching file in `src/components/checkout/` |
| Money formula | `src/lib/checkout/quote.ts` |
| Form validation | `src/lib/checkout/validate.ts` |
| Payment gateway calls | `src/lib/payments/` |
| Order-creation API | `src/app/api/checkout/route.ts` |

Every UI block has a `data-edit` attribute: `express`, `contact`, `delivery`, `payment`, `card-form`, `summary`, `pay`. Find that attribute before editing JSX.

## Rules you must not break

1. Price, shipping, tax, and discounts are calculated only in `quoteOrder()`. The checkout API calls this function again. Do not add amounts on the client and trust that number.
2. Do not receive, log, or store the card number (PAN), CVC, or expiry date. The demo card form validates in the browser only. Stripe uses the Payment Element; the card goes straight to Stripe.
3. A real order is marked `paid` on the server (webhook or a confirmed redirect gateway), never from a `?status=paid` query in the browser. That query only drives what the confirmation page displays.
4. Do not commit `.env.local`. The environment-variable sample lives in `.env.example`.
5. `src/lib/checkout/orders.ts` is in-memory storage and is lost on restart. Before taking real money, replace `saveOrder` / `getOrder` / `markOrderPaid` with a database.

## Changing the interface

Colors live in `src/app/globals.css`. Change the hex values in `:root`. Tailwind classes (`bg-accent`, `text-muted`, `border-line`, `font-serif`) read those tokens, so you do not need to hunt down each class.

All copy lives in `src/config/copy.ts`. Components substitute the tokens in braces: `{total}`, `{method}`, `{email}`, `{name}`, `{amount}`, `{year}`, `{store}`. Translating into Vietnamese means editing this file and `store.locale` (for example `"vi-VN"`).

The two-column layout lives in `CheckoutPage.tsx`. Do not put pricing logic in that file.

The logo is the first letter of `store.name`, drawn in `Chrome.tsx`. For an image logo, edit that component and keep the `store.shopUrl` link.

## Changing items, fees, and codes

Prices in `catalog.ts` are major units: `48` in USD is $48.00, `350000` in VND is 350,000 ₫. `src/lib/money.ts` converts to minor units (cents) and knows the zero-decimal currencies (`VND`, `JPY`, `KRW`, …).

The cart that opens by default is `checkoutDefaults.items` in `src/config/checkout.ts`. To load a cart from another shop page, POST those SKUs to `/api/quote` and `/api/checkout`. Do not send prices.

`freeShippingOver` in `store.ts` only makes a method free when that method has `freeWithThreshold: true`. Express still charges by default.

Tax is currently a `taxRates` table keyed by country code, applied to (subtotal − discount). When a full address needs real tax, replace the `tax` calculation inside `quoteOrder()` and keep the `Quote` shape unchanged.

## Payment flow

```
Browser                    Server                         Gateway
    |                        |                              |
    | POST /api/quote        |                              |
    |----------------------> | quoteOrder()                 |
    | <----------------------| total                        |
    |                        |                              |
    | POST /api/checkout     |                              |
    |----------------------> | validate + quoteOrder()      |
    |                        | provider.createPayment() ---->|
    | <----------------------| success | redirect | clientSecret
    |                        |                              |
    | confirm Stripe or redirect                            |
```

`/api/checkout` returns one of:

- `next: "success"` — mock, or a zero-amount order. Navigate to `/order/confirmation`.
- `next: "redirect"` — `redirectUrl`. The page assigns `window.location`.
- `next: "stripe"` — `clientSecret`. `StripePayment` calls `confirmPayment`. The webhook `/api/webhooks/stripe` is what marks the order paid.

Payment methods the customer sees are declared in `src/config/payments.ts`:

- `provider`: server adapter (`mock`, `stripe`, `redirect`).
- `kind`: UI (`card`, `wallet`, `redirect`, `manual`).
- `express`: a button at the top of the form. `listed`: shown in the payment list.
- `enabled: false`: hidden, kept so it can be turned on later.
- `settlement: "pending"`: the order is created but money is not collected yet (COD).
- `tone`: express-button color (`dark`, `light`, `gold`).

## Attaching a new gateway

Follow these four steps. Do not edit the form if the gateway only needs a redirect or a client secret.

1. Add `src/lib/payments/<name>.ts` implementing `PaymentProvider` (`src/lib/payments/types.ts`).
2. Register it in `providers` in `src/lib/payments/index.ts`.
3. Add that id to the `PaymentProviderId` type in `src/config/payments.ts`.
4. Point the `provider` of the method you want at the new id.

`createPayment` receives `amount` already in minor units, plus `currency`, `orderId`, `returnUrl`, and `customer`. It returns one of:

- `{ status: "paid", providerRef }` — collected.
- `{ status: "pending", providerRef }` — order held, not collected.
- `{ status: "redirect", providerRef, redirectUrl }` — the customer leaves the page.
- `{ status: "stripe", providerRef, clientSecret }` — only when the client confirms itself (Stripe).
- `{ status: "failed", message }` — show this string as-is on the form.

If the gateway needs its own UI (QR, embedded wallet), add a branch in `PaymentSection.tsx` keyed on `method.provider`, the same way `showStripe` works. Leave the rest of the form as it is.

Once the gateway is live: `store.demoMode = false`.

## Stripe

Packages already installed: `stripe`, `@stripe/stripe-js`, `@stripe/react-stripe-js`.

1. Fill `.env.local` from `.env.example`: `STRIPE_SECRET_KEY`, `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`, `STRIPE_WEBHOOK_SECRET`.
2. In `src/config/payments.ts`, on the `card` method, change `provider` from `"mock"` to `"stripe"`.
3. Turn off `apple_pay` and `google_pay` (`enabled: false`) if the Payment Element already shows wallets. Leaving both on stacks demo mock buttons on top of Stripe.
4. Point the dashboard webhook at `https://<domain>/api/webhooks/stripe`, event `payment_intent.succeeded`. Locally: `stripe listen --forward-to localhost:3000/api/webhooks/stripe`.
5. Files already in place: `src/lib/payments/stripe.ts` creates a PaymentIntent for the exact amount `quoteOrder()` returns. `src/components/checkout/StripePayment.tsx` mounts the Payment Element and confirms. `src/app/api/webhooks/stripe/route.ts` calls `markOrderPaid`.

Change Payment Element colors in the `appearance` object in `StripePayment.tsx`.

Stripe test card: `4242 4242 4242 4242`. Do not use the demo form once `provider` is `"stripe"`.

## Redirect gateways (VNPay, MoMo, ZaloPay, PayPal)

The `paypal` method currently uses the `redirect` provider. Without `PAYMENT_GATEWAY_URL` it returns to the confirmation page with `demo=1`, so the button can still be tried.

Once you have a merchant account, edit `createPayment` in `src/lib/payments/redirect.ts`:

- Build the signature the gateway's docs specify (VNPay `vnp_SecureHash`, MoMo `signature`, PayPal order API).
- The redirect URL must be signed on the server. Do not assemble the hash in the browser.
- `returnUrl` is already `/order/confirmation?order=<id>`. Add a separate return route if the gateway must be reconciled before showing "paid", then call `markOrderPaid` in that route.
- The `amount`, `currency`, and `orderId` query params are attached only for the demo. Remove them if the gateway does not use those param names.
- One gateway per file. Do not put VNPay and MoMo in the same `redirect.ts` when their signatures differ. Split the providers and point each method at the right id.

PayPal as a top button: the method already has `express: true` and `listed: true`.

## Before handing a real shop over

- Replace `orders.ts` with a database. The webhook and the confirmation page must read the same store.
- Run `markOrderPaid` only after a webhook or IPN signature check, and match `amount` against `order.quote.total`.
- Turn off `demoMode`.
- Tax and inventory: change them inside `quoteOrder()`. Do not copy the formula into a component.
- Receipt email: send it on the `status === "paid"` branch in `src/app/api/checkout/route.ts` and in the webhook. Do not send email from a component.
- Cart from the storefront: build lines `{ sku, quantity }` on the shop server, not from a price query string.

## Do not

- Do not add a new state-management library. The form is `useState` in `CheckoutPage.tsx`.
- Do not import `src/lib/payments/index.ts` into a client component. That file imports Stripe's Node SDK.
- Do not change the `Quote` or `Order` shape unless you update the confirmation page, the summary, and the API in the same change.
