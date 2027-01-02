"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Copy } from "lucide-react";
import { INSTAPAY_HANDLE } from "@/lib/config";
import { formatPrice } from "@/lib/formatPrice";

async function copyText(text: string) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // In-app browsers (Instagram, TikTok) often block the clipboard API
    const input = document.createElement("textarea");
    input.value = text;
    input.readOnly = true;
    input.style.position = "fixed";
    input.style.opacity = "0";
    document.body.appendChild(input);
    input.select();
    const copied = document.execCommand("copy");
    input.remove();
    return copied;
  }
}

/** Highlighted box with the InstaPay handle, a copy button and the exact total to transfer. */
export default function InstaPayDetails({ total }: { total: number }) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  const handleCopy = async () => {
    if (!(await copyText(INSTAPAY_HANDLE))) return;
    setCopied(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-xl border-2 border-brand-green bg-brand-green/5 text-left">
      <div className="min-w-0">
        <span className="block text-sm text-gray-500 mb-1">InstaPay handle</span>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
          <strong className="text-brand-green text-lg break-all select-all">{INSTAPAY_HANDLE}</strong>
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-brand-green hover:bg-brand-green-hover text-white text-sm font-semibold transition-colors"
          >
            {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            <span aria-live="polite">{copied ? "Copied" : "Copy"}</span>
          </button>
        </div>
      </div>
      <div className="flex-shrink-0">
        <span className="block text-sm text-gray-500 mb-1">Total to transfer</span>
        <strong className="text-gray-900 text-lg">{formatPrice(total)} EGP</strong>
      </div>
    </div>
  );
}
