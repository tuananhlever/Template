# One-page checkout

A single-page checkout (Next.js, TypeScript, Tailwind). Two-column layout in the style of Shopify / Stripe: the form on the left, the order summary on the right. Prices are calculated on the server. Payments sit behind one interface: the default is a demo gateway, and you can attach Stripe or a redirect gateway (VNPay, MoMo, PayPal) when you need them.

Agent editing guide: [AGENTS.md](./AGENTS.md).

## Run

```bash
npm install
npm run dev
```

Open http://localhost:3000.

Promo codes: `WELCOME10`, `SAVE20`, `FREESHIP`.
Demo card: `4242 4242 4242 4242`, any future expiry, any 3-digit CVC. The card number never leaves the browser.

## Quick edits

| What | File |
| --- | --- |
| Shop name, currency, number locale | `src/config/store.ts` |
| On-page copy | `src/config/copy.ts` |
| Products and prices | `src/config/catalog.ts` |
| Shipping, promo codes, tax | `src/config/shipping.ts`, `promos.ts`, `tax.ts` |
| Payment methods | `src/config/payments.ts` |
| Colors | `src/app/globals.css` |

## Wire up payments

Sample environment variables: [.env.example](./.env.example) → copy to `.env.local`.

- Stripe: fill in the keys, then change the `card` method in `src/config/payments.ts` to `provider: "stripe"`.
- Redirect gateway: edit `src/lib/payments/redirect.ts` and set `PAYMENT_GATEWAY_URL`.

Step-by-step details are in AGENTS.md.
