import { copy } from "@/config/copy";
import { parseQuoteInput } from "@/lib/checkout/validate";
import { quoteOrder } from "@/lib/checkout/quote";

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ message: copy.invalidRequest }, { status: 400 });
  }

  const parsed = parseQuoteInput(body);
  if (!parsed.ok) {
    return Response.json({ message: parsed.message }, { status: 400 });
  }

  const priced = quoteOrder(parsed.value);
  if (!priced.ok) {
    return Response.json({ message: priced.message }, { status: 400 });
  }

  return Response.json({ quote: priced.quote });
}
