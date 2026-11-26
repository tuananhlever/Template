"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { copy } from "@/config/copy";
import { LockIcon } from "@/components/checkout/ui";

export function closeCheckoutDialog() {
  const node = document.querySelector("dialog.checkout-dialog");
  if (node instanceof HTMLDialogElement && node.open) node.close();
}

export function CheckoutModal({
  onClose,
  children,
}: {
  onClose: () => void;
  children: ReactNode;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    const node = dialogRef.current;
    if (!node) return;
    // Escape fires `cancel` before the dialog closes. Ignore `close`: React's
    // dev remount closes and reopens the dialog, and that leftover close event
    // was dismissing the checkout as soon as it opened.
    const handleCancel = (event: Event) => {
      event.preventDefault();
      onCloseRef.current();
    };
    node.addEventListener("cancel", handleCancel);
    if (!node.open) node.showModal();
    return () => {
      node.removeEventListener("cancel", handleCancel);
      if (node.open) node.close();
    };
  }, []);

  return (
    <dialog
      ref={dialogRef}
      className="checkout-dialog"
      aria-labelledby="checkout-dialog-title"
      data-edit="checkout-modal"
      onClick={(event) => {
        const node = dialogRef.current;
        if (!node || event.target !== node) return;
        const rect = node.getBoundingClientRect();
        const inside =
          event.clientX >= rect.left &&
          event.clientX <= rect.right &&
          event.clientY >= rect.top &&
          event.clientY <= rect.bottom;
        if (!inside) onClose();
      }}
    >
      <div className="flex h-14 shrink-0 items-center justify-between border-b border-line bg-surface px-5">
        <p id="checkout-dialog-title" className="flex items-center gap-1.5 text-sm text-muted">
          <LockIcon />
          {copy.secureCheckout}
        </p>
        <button
          type="button"
          onClick={onClose}
          className="grid size-9 place-items-center rounded-sm text-lg text-foreground hover:bg-neutral-100"
          aria-label={copy.closeCheckout}
        >
          ×
        </button>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">{children}</div>
    </dialog>
  );
}
