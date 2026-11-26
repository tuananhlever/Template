import { copy } from "@/config/copy";

export type CardDraft = {
  name: string;
  number: string;
  expiry: string;
  cvc: string;
};

export const emptyCard: CardDraft = {
  name: "",
  number: "",
  expiry: "",
  cvc: "",
};

export function formatCardNumber(value: string) {
  const digits = value.replace(/\D/g, "").slice(0, 19);
  return digits.replace(/(\d{4})(?=\d)/g, "$1 ").trim();
}

export function formatExpiry(value: string) {
  const digits = value.replace(/\D/g, "").slice(0, 4);
  if (digits.length <= 2) return digits;
  return `${digits.slice(0, 2)}/${digits.slice(2)}`;
}

function luhn(number: string) {
  let sum = 0;
  let alternate = false;
  for (let index = number.length - 1; index >= 0; index -= 1) {
    let digit = Number(number[index]);
    if (alternate) {
      digit *= 2;
      if (digit > 9) digit -= 9;
    }
    sum += digit;
    alternate = !alternate;
  }
  return sum % 10 === 0;
}

/** Browser-only check for the demo card form. Do not send the result of this to your API as a PAN. */
export function validateCard(card: CardDraft) {
  const errors: Record<string, string> = {};
  if (card.name.trim().length < 2) {
    errors.cardName = copy.errors.cardName;
  }
  const number = card.number.replace(/\s/g, "");
  if (number.length < 13 || number.length > 19 || !luhn(number)) {
    errors.cardNumber = copy.errors.cardNumber;
  }
  const match = /^(\d{2})\/(\d{2})$/.exec(card.expiry);
  if (!match) {
    errors.cardExpiry = copy.errors.cardExpiry;
  } else {
    const month = Number(match[1]);
    const year = 2000 + Number(match[2]);
    const expiry = new Date(year, month, 1);
    if (month < 1 || month > 12 || expiry <= new Date()) {
      errors.cardExpiry = copy.errors.cardExpiry;
    }
  }
  if (!/^\d{3,4}$/.test(card.cvc)) {
    errors.cardCvc = copy.errors.cardCvc;
  }
  return errors;
}
