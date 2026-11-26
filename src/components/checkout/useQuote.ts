"use client";

import { useEffect, useState } from "react";
import { copy } from "@/config/copy";
import type { Quote, QuoteInput } from "@/lib/checkout/types";

export function useQuote(input: QuoteInput, initial: Quote) {
  const [quote, setQuote] = useState(initial);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const serialized = JSON.stringify(input);

  useEffect(() => {
    const parsed = JSON.parse(serialized) as QuoteInput;
    if (parsed.items.length === 0) return;

    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      setLoading(true);
      try {
        const response = await fetch("/api/quote", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: serialized,
          signal: controller.signal,
        });
        const data = (await response.json()) as { quote?: Quote; message?: string };
        if (!response.ok || !data.quote) {
          throw new Error(data.message || copy.quoteFailed);
        }
        setQuote(data.quote);
        setError(null);
      } catch (caught) {
        if (caught instanceof DOMException && caught.name === "AbortError") return;
        setError(caught instanceof Error ? caught.message : copy.quoteFailed);
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }, 160);

    return () => {
      controller.abort();
      window.clearTimeout(timer);
    };
  }, [serialized]);

  const empty = input.items.length === 0;
  return { quote, loading: empty ? false : loading, error: empty ? null : error };
}
