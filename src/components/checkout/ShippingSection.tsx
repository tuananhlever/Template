"use client";

import { checkoutFields, countries } from "@/config/checkout";
import { copy } from "@/config/copy";
import { shippingMethods } from "@/config/shipping";
import { shippingAmount } from "@/lib/checkout/quote";
import { formatMoney } from "@/lib/money";
import { Choice, SelectField, TextField } from "@/components/checkout/ui";
import type { BillingAddress, Customer, FieldErrors, Quote } from "@/lib/checkout/types";

export function ShippingSection({
  customer,
  billing,
  billingSame,
  notes,
  shippingMethodId,
  quote,
  errors,
  onCustomer,
  onBilling,
  onBillingSame,
  onNotes,
  onShippingMethod,
}: {
  customer: Customer;
  billing: BillingAddress;
  billingSame: boolean;
  notes: string;
  shippingMethodId: string;
  quote: Quote;
  errors: FieldErrors;
  onCustomer: (field: keyof Customer, value: string) => void;
  onBilling: (field: keyof BillingAddress, errorKey: string, value: string) => void;
  onBillingSame: (value: boolean) => void;
  onNotes: (value: string) => void;
  onShippingMethod: (id: string) => void;
}) {
  return (
    <div className="grid gap-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField
          id="firstName"
          label={copy.firstName}
          autoComplete="given-name"
          value={customer.firstName}
          onChange={(value) => onCustomer("firstName", value)}
          error={errors.firstName}
        />
        <TextField
          id="lastName"
          label={copy.lastName}
          autoComplete="family-name"
          value={customer.lastName}
          onChange={(value) => onCustomer("lastName", value)}
          error={errors.lastName}
        />
      </div>
      <TextField
        id="address1"
        label={copy.address}
        autoComplete="address-line1"
        value={customer.address1}
        onChange={(value) => onCustomer("address1", value)}
        error={errors.address1}
      />
      <TextField
        id="address2"
        label={copy.apartment}
        autoComplete="address-line2"
        optional
        value={customer.address2}
        onChange={(value) => onCustomer("address2", value)}
      />
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField
          id="city"
          label={copy.city}
          autoComplete="address-level2"
          value={customer.city}
          onChange={(value) => onCustomer("city", value)}
          error={errors.city}
        />
        <TextField
          id="region"
          label={copy.region}
          autoComplete="address-level1"
          value={customer.region}
          onChange={(value) => onCustomer("region", value)}
          error={errors.region}
        />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField
          id="postalCode"
          label={copy.postalCode}
          autoComplete="postal-code"
          value={customer.postalCode}
          onChange={(value) => onCustomer("postalCode", value)}
          error={errors.postalCode}
        />
        <SelectField
          id="country"
          label={copy.country}
          autoComplete="country"
          value={customer.country}
          onChange={(value) => onCustomer("country", value)}
          error={errors.country}
        >
          {countries.map((country) => (
            <option key={country.code} value={country.code}>
              {country.name}
            </option>
          ))}
        </SelectField>
      </div>

      <label className="flex items-start gap-3 text-sm">
        <input
          type="checkbox"
          className="mt-0.5 size-4 accent-accent"
          checked={billingSame}
          onChange={(event) => onBillingSame(event.target.checked)}
        />
        <span>{copy.billingSame}</span>
      </label>

      {billingSame ? null : (
        <div className="grid gap-4 rounded-sm border border-line bg-white p-4">
          <h3 className="text-sm font-semibold">{copy.billing}</h3>
          <TextField
            id="billingAddress1"
            label={copy.address}
            autoComplete="billing address-line1"
            value={billing.address1}
            onChange={(value) => onBilling("address1", "billingAddress1", value)}
            error={errors.billingAddress1}
          />
          <TextField
            id="billingAddress2"
            label={copy.apartment}
            autoComplete="billing address-line2"
            optional
            value={billing.address2}
            onChange={(value) => onBilling("address2", "billingAddress2", value)}
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <TextField
              id="billingCity"
              label={copy.city}
              autoComplete="billing address-level2"
              value={billing.city}
              onChange={(value) => onBilling("city", "billingCity", value)}
              error={errors.billingCity}
            />
            <TextField
              id="billingRegion"
              label={copy.region}
              autoComplete="billing address-level1"
              value={billing.region}
              onChange={(value) => onBilling("region", "billingRegion", value)}
              error={errors.billingRegion}
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <TextField
              id="billingPostalCode"
              label={copy.postalCode}
              autoComplete="billing postal-code"
              value={billing.postalCode}
              onChange={(value) => onBilling("postalCode", "billingPostalCode", value)}
              error={errors.billingPostalCode}
            />
            <SelectField
              id="billingCountry"
              label={copy.country}
              autoComplete="billing country"
              value={billing.country}
              onChange={(value) => onBilling("country", "billingCountry", value)}
              error={errors.billingCountry}
            >
              {countries.map((country) => (
                <option key={country.code} value={country.code}>
                  {country.name}
                </option>
              ))}
            </SelectField>
          </div>
        </div>
      )}

      <fieldset id="shippingMethodId" tabIndex={-1} className="grid gap-2">
        <legend className="mb-1 text-sm font-medium">{copy.shippingMethod}</legend>
        {shippingMethods
          .filter((method) => method.enabled)
          .map((method) => {
            const amount = shippingAmount(method, quote.subtotal, quote.promo.freeShipping);
            return (
              <Choice
                key={method.id}
                id={`ship-${method.id}`}
                name="shippingMethod"
                checked={shippingMethodId === method.id}
                onSelect={() => onShippingMethod(method.id)}
                title={method.label}
                detail={method.detail}
                price={amount === 0 ? copy.free : formatMoney(amount)}
              />
            );
          })}
        {errors.shippingMethodId ? (
          <p className="text-sm text-danger">{errors.shippingMethodId}</p>
        ) : null}
      </fieldset>

      <details className="group">
        <summary className="cursor-pointer text-sm text-muted">{copy.addNote}</summary>
        <textarea
          id="notes"
          value={notes}
          maxLength={checkoutFields.noteMaxLength}
          onChange={(event) => onNotes(event.target.value)}
          placeholder={copy.notePlaceholder}
          aria-invalid={errors.notes ? true : undefined}
          className="mt-3 min-h-24 w-full rounded-sm border border-line bg-white px-3 py-2.5 text-sm outline-none focus:border-accent focus:ring-1 focus:ring-accent/20"
        />
        {errors.notes ? <p className="mt-1.5 text-sm text-danger">{errors.notes}</p> : null}
      </details>
    </div>
  );
}
