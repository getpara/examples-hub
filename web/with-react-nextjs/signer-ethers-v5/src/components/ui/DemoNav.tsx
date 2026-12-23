import Link from "next/link";
import { cx } from "@/lib/classNames";

export interface DemoNavItem {
  href: string;
  label: string;
  api?: string;
}

interface DemoNavProps {
  items: readonly DemoNavItem[];
  currentHref: string;
  title?: string;
}

function revealInScrollingList(link: HTMLAnchorElement | null) {
  const list = link?.closest("ol");
  if (!link || !list) return;

  const linkBounds = link.getBoundingClientRect();
  const listBounds = list.getBoundingClientRect();
  list.scrollLeft += linkBounds.left - listBounds.left - (listBounds.width - linkBounds.width) / 2;
}

export function DemoNav({ items, currentHref, title = "Demos" }: DemoNavProps) {
  return (
    <nav aria-label={title} className="grid content-start gap-2 pt-4 lg:gap-3 lg:py-8">
      <p className="px-gutter text-label text-muted md:px-sheet-x">{title}</p>
      <ol className="flex gap-2 overflow-x-auto border-b border-border px-gutter pt-1 pb-3 md:px-sheet-x lg:grid lg:gap-1 lg:overflow-visible lg:border-b-0 lg:px-3 lg:py-0">
        {items.map((item, index) => {
          const isCurrent = item.href === currentHref;

          return (
            <li key={item.href} className="flex-none">
              <Link
                href={item.href}
                ref={isCurrent ? revealInScrollingList : undefined}
                aria-current={isCurrent ? "page" : undefined}
                className={cx(
                  "flex items-center gap-2 rounded-full border px-3 py-2 whitespace-nowrap transition-[background-color,border-color,color] duration-200 ease-brand focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus-ring motion-reduce:transition-none lg:grid lg:grid-cols-[28px_minmax(0,1fr)] lg:items-start lg:gap-x-0 lg:gap-y-1 lg:rounded-md lg:p-3 lg:whitespace-normal",
                  isCurrent
                    ? "border-primary bg-primary text-on-primary lg:border-border lg:bg-surface-muted lg:text-foreground"
                    : "border-border bg-background text-foreground hover:bg-surface lg:border-transparent lg:bg-transparent lg:hover:bg-surface"
                )}>
                <span
                  className={cx(
                    "font-mono text-mono-label leading-5 lg:row-span-2",
                    isCurrent ? "text-on-primary lg:font-semibold lg:text-foreground" : "text-muted"
                  )}>
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span className="text-label leading-5">{item.label}</span>
                {item.api && (
                  <code className="hidden truncate font-mono text-mono-label text-muted lg:block">{item.api}</code>
                )}
              </Link>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
