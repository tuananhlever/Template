import Link from "next/link";
import { ProductPhoto } from "@/components/shop/ProductPhoto";
import { Reveal } from "@/components/shop/Reveal";
import { StoreFooter, StoreHeader } from "@/components/checkout/Chrome";
import { catalog, type Product } from "@/config/catalog";
import { copy } from "@/config/copy";
import { store } from "@/config/store";
import { formatMoney, toMinor } from "@/lib/money";

function ProductLink({ product, delay }: { product: Product; delay: number }) {
  return (
    <Reveal className="product-card" delay={delay}>
      <Link href={`${store.shopUrl}#${product.sku}`} className="block">
        <ProductPhoto product={product} />
        <div className="mt-4 flex items-start justify-between gap-4 px-6 pb-6">
          <div>
            <h3 className="text-base font-semibold">{product.name}</h3>
            <p className="mt-1 text-sm text-muted">{product.variant}</p>
          </div>
          <p className="text-sm tabular-nums">
            {formatMoney(toMinor(product.price, store.currency), store.currency)}
          </p>
        </div>
      </Link>
    </Reveal>
  );
}

export function Landing() {
  const shipping =
    store.freeShippingOver == null
      ? null
      : formatMoney(toMinor(store.freeShippingOver, store.currency), store.currency);
  const featured = catalog.slice(0, 3);
  const rest = catalog.slice(3);

  return (
    <div className="min-h-full bg-background text-foreground">
      <StoreHeader />
      {shipping ? (
        <p className="border-b border-line py-2.5 text-center text-xs tracking-[0.14em] text-muted uppercase">
          {copy.landingShipping.replace("{amount}", shipping)}
        </p>
      ) : null}

      <main>
        <section className="relative min-h-[78vh]">
          <img
            src="/landing/hero.jpg"
            alt={copy.landingHeroAlt}
            className="absolute inset-0 size-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/25 to-black/15" />
          <div className="relative mx-auto flex min-h-[78vh] max-w-6xl items-end px-5 pb-16">
            <Reveal className="max-w-xl text-white">
              <p className="text-xs tracking-[0.18em] text-white/80 uppercase">
                {copy.landingEyebrow}
              </p>
              <h1 className="mt-3 text-4xl font-semibold tracking-tight text-balance sm:text-6xl">
                {copy.landingTitle}
              </h1>
              <p className="mt-4 max-w-md text-base leading-relaxed text-white/85">
                {copy.landingLead}
              </p>
              <Link
                href={store.shopUrl}
                className="mt-8 inline-flex h-12 items-center rounded-sm bg-white px-7 text-sm font-semibold tracking-wide text-foreground uppercase hover:bg-[#f4f4f4]"
              >
                {copy.landingCta}
              </Link>
            </Reveal>
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-5 py-20">
          <Reveal>
            <p className="text-sm text-muted">{copy.featuredEyebrow}</p>
            <h2 className="mt-2 text-3xl font-semibold tracking-tight">{copy.featuredTitle}</h2>
          </Reveal>
          <div className="mt-10 grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
            {featured.map((product, index) => (
              <ProductLink key={product.sku} product={product} delay={index * 90} />
            ))}
          </div>
        </section>

        <section className="border-y border-line">
          <div className="mx-auto grid max-w-6xl lg:grid-cols-2">
            <Reveal className="min-h-80">
              <img
                src="/landing/studio.jpg"
                alt={copy.storyImageAlt}
                className="size-full min-h-80 object-cover"
              />
            </Reveal>
            <Reveal className="flex items-center px-8 py-16 lg:px-16" delay={120}>
              <div>
                <p className="text-sm text-muted">{copy.storyEyebrow}</p>
                <h2 className="mt-2 text-3xl font-semibold tracking-tight text-balance">
                  {copy.storyTitle}
                </h2>
                <p className="mt-4 max-w-md text-base leading-relaxed text-muted">{copy.storyLead}</p>
                <Link
                  href={store.shopUrl}
                  className="mt-8 inline-flex h-12 items-center rounded-sm bg-accent px-7 text-sm font-semibold tracking-wide text-accent-foreground uppercase hover:bg-[#122820]"
                >
                  {copy.storyCta}
                </Link>
              </div>
            </Reveal>
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-5 py-20">
          <div className="grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
            {rest.map((product, index) => (
              <ProductLink key={product.sku} product={product} delay={index * 90} />
            ))}
          </div>
        </section>
      </main>

      <StoreFooter />
    </div>
  );
}
