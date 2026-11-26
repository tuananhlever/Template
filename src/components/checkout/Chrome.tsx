import type { ReactNode } from "react";
import Link from "next/link";
import { copy } from "@/config/copy";
import { store } from "@/config/store";
import { LockIcon } from "@/components/checkout/ui";

export function StoreHeader({ action, secure = false }: { action?: ReactNode; secure?: boolean }) {
  const mark = store.name.trim().charAt(0).toUpperCase() || "S";

  return (
    <header className="sticky top-0 z-20 border-b border-line bg-white">
      <div className="mx-auto flex h-16 max-w-6xl items-center px-5">
        <Link href="/" className="flex items-center gap-2.5">
          <span className="grid size-8 place-items-center rounded-sm bg-accent text-sm font-semibold text-accent-foreground">
            {mark}
          </span>
          <span className="text-lg font-semibold leading-none tracking-tight">{store.name}</span>
        </Link>
        <Link
          href={store.shopUrl}
          className="ml-8 text-sm font-medium tracking-wide uppercase hover:text-accent"
        >
          {copy.shopNav}
        </Link>
        <div className="ml-auto">
          {action ??
            (secure ? (
              <p className="flex items-center gap-1.5 text-sm text-muted">
                <LockIcon />
                <span className="hidden sm:inline">{copy.secureCheckout}</span>
              </p>
            ) : null)}
        </div>
      </div>
    </header>
  );
}

export function StoreFooter() {
  return (
    <footer className="border-t border-line">
      <div className="mx-auto flex max-w-6xl flex-col gap-3 px-5 py-6 text-sm text-muted sm:flex-row sm:items-center sm:justify-between">
        <p>
          {copy.footer
            .replace("{year}", store.copyrightYear)
            .replace("{store}", store.name)}
        </p>
        <nav className="flex gap-4">
          <a className="hover:text-foreground" href={store.links.returns}>
            {copy.returns}
          </a>
          <a className="hover:text-foreground" href={store.links.privacy}>
            {copy.privacy}
          </a>
          <a className="hover:text-foreground" href={store.links.terms}>
            {copy.terms}
          </a>
        </nav>
      </div>
    </footer>
  );
}
