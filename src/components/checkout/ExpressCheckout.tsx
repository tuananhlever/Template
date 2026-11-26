"use client";

import { copy } from "@/config/copy";
import { paymentMethods } from "@/config/payments";
import { walletMark } from "@/components/checkout/WalletMarks";

const tones = {
  dark: "bg-neutral-950 text-white hover:bg-neutral-800",
  light: "border border-line bg-white text-foreground hover:bg-stone-50",
  gold: "bg-[#ffc439] text-[#1c1917] hover:bg-[#f0b429]",
};

export function ExpressCheckout({ onSelect }: { onSelect: (methodId: string) => void }) {
  const methods = paymentMethods.filter((method) => method.enabled && method.express);
  if (methods.length === 0) return null;

  return (
    <div data-edit="express" className="mb-8">
      <div className="grid gap-2 sm:grid-cols-3">
        {methods.map((method) => (
          <button
            key={method.id}
            type="button"
            aria-label={method.label}
            onClick={() => onSelect(method.id)}
            className={`flex h-11 items-center justify-center rounded-sm text-sm font-semibold transition ${tones[method.tone]}`}
          >
            {walletMark(method.id) ?? method.label}
          </button>
        ))}
      </div>
      <div className="mt-6 flex items-center gap-4 text-[11px] font-medium uppercase tracking-[0.16em] text-muted">
        <span className="h-px flex-1 bg-line" />
        {copy.or}
        <span className="h-px flex-1 bg-line" />
      </div>
    </div>
  );
}
