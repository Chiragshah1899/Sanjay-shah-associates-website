"use client";

import { whatsappHref } from "@/lib/site";
import { useWhatsAppContext } from "@/lib/stores";

export function WhatsAppButton() {
  const product = useWhatsAppContext();
  return (
    <aside aria-label="WhatsApp">
      <a
        href={whatsappHref(product)}
        target="_blank"
        rel="noopener"
        data-track="whatsapp"
        className="fixed end-4 bottom-4 z-40 flex min-h-12 items-center gap-2 border border-[#0b5e3a] bg-[#0f6e45] px-4 text-sm font-semibold text-white shadow-[0_2px_0_rgba(0,0,0,0.15)] hover:bg-[#0b5e3a]"
      >
        <svg
          aria-hidden
          viewBox="0 0 24 24"
          className="h-5 w-5"
          fill="currentColor"
        >
          <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.1l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1-.7.8-.8 1-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.3-.4.7-1.4a.5.5 0 0 0 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.1 5.1 0 0 0 1.1 2.7 11.6 11.6 0 0 0 4.5 4c1.7.7 2.3.8 3.1.6a2.7 2.7 0 0 0 1.8-1.2 2.2 2.2 0 0 0 .1-1.3c0-.1-.2-.2-.4-.3Z" />
        </svg>
        <span>
          WhatsApp
          <span className="sr-only">
            {product ? ` us about ${product}` : " us"} (opens in a new tab)
          </span>
        </span>
      </a>
    </aside>
  );
}
