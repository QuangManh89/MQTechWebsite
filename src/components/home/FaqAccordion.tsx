import { ChevronDown } from "lucide-react";

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export function FaqAccordion({ items }: { items: FaqItem[] }) {
  return (
    <div className="space-y-3">
      {items.map((item) => (
        <details
          key={item.id}
          name="faq"
          className="group overflow-hidden rounded-2xl border border-line bg-surface transition-colors open:border-brand/50 open:shadow-card"
        >
          <summary className="flex min-h-14 w-full cursor-pointer list-none items-center justify-between gap-4 px-6 py-5 text-left font-heading text-base font-semibold text-navy transition-colors hover:text-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-inset sm:text-lg [&::-webkit-details-marker]:hidden">
            <span className="break-words">{item.question}</span>
            <ChevronDown
              aria-hidden="true"
              className="h-5 w-5 shrink-0 text-ink-subtle transition-transform duration-200 group-open:rotate-180 group-open:text-brand"
            />
          </summary>
          <div className="border-t border-line-subtle px-6 pb-5 pt-3.5 max-w-[72ch] text-sm leading-relaxed text-ink-muted break-words">
            {item.answer}
          </div>
        </details>
      ))}
    </div>
  );
}
