"use client";

import { copy } from "@/config/copy";
import { checkoutFields } from "@/config/checkout";
import { TextField } from "@/components/checkout/ui";
import type { Customer, FieldErrors } from "@/lib/checkout/types";

export function ContactSection({
  customer,
  errors,
  onChange,
}: {
  customer: Customer;
  errors: FieldErrors;
  onChange: (field: keyof Customer, value: string) => void;
}) {
  return (
    <div className="grid gap-4">
      <TextField
        id="email"
        label={copy.email}
        type="email"
        inputMode="email"
        autoComplete="email"
        value={customer.email}
        onChange={(value) => onChange("email", value)}
        error={errors.email}
      />
      <TextField
        id="phone"
        label={copy.phone}
        type="tel"
        inputMode="tel"
        autoComplete="tel"
        optional={!checkoutFields.phoneRequired}
        value={customer.phone}
        onChange={(value) => onChange("phone", value)}
        error={errors.phone}
      />
    </div>
  );
}
