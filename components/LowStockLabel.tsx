/** Red stock line with a pulsing dot. The dot stays still when the phone asks for reduced motion. */
export default function LowStockLabel({ text }: { text: string | null }) {
  return (
    <p aria-live="polite" data-stock-label className="text-sm leading-5 font-semibold text-red-600">
      {text && (
        <span className="inline-flex items-center gap-2">
          <span aria-hidden="true" className="low-stock-dot w-2 h-2 rounded-full bg-red-600" />
          {text}
        </span>
      )}
    </p>
  );
}
