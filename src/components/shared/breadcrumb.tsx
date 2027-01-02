import { ChevronRight } from "lucide-react";

type Crumb = { label: string; href?: string };

/** Home › Gallery. The last item is the current page (no link). */
export function Breadcrumb({ items, label }: { items: Crumb[]; label: string }) {
  return (
    <nav aria-label={label}>
      <ol className="flex flex-wrap items-center gap-1.5 text-sm text-body">
        {items.map((item, i) => (
          <li key={item.label} className="flex items-center gap-1.5">
            {i > 0 && <ChevronRight aria-hidden className="size-3.5 text-body/60" />}
            {item.href ? (
              <a href={item.href} className="focus-ring rounded-sm transition-colors hover:text-blue">
                {item.label}
              </a>
            ) : (
              <span aria-current="page" className="font-medium text-midnight">
                {item.label}
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
