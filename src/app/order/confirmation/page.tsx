import { Suspense } from "react";
import type { Metadata } from "next";
import { store } from "@/config/store";
import { Confirmation } from "@/components/checkout/Confirmation";
import { StoreHeader } from "@/components/checkout/Chrome";

export const metadata: Metadata = {
  title: `Order · ${store.name}`,
};

export default function ConfirmationPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-full bg-background">
          <StoreHeader secure />
        </div>
      }
    >
      <Confirmation />
    </Suspense>
  );
}
