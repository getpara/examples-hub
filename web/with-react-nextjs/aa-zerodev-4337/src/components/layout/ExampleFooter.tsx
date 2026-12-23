import { Icon } from "@/components/ui/Icon";

interface ExampleFooterProps {
  docsHref: string;
  sourceHref: string;
  examplesHref?: string;
  note?: string;
}

const LINK_CLASS =
  "focus-ring inline-flex items-center gap-1 transition-colors duration-200 ease-brand hover:text-foreground hover:underline hover:underline-offset-[3px] motion-reduce:transition-none";

export function ExampleFooter({
  docsHref,
  sourceHref,
  examplesHref = "https://examples.getpara.com",
  note = "Testnet only. No real funds move.",
}: ExampleFooterProps) {
  const resourceLinks = [
    { label: "Docs", href: docsHref },
    { label: "Source", href: sourceHref },
  ];

  return (
    <footer className="border-t border-border bg-background text-caption text-muted">
      <div className="mx-auto grid max-w-sheet gap-4 px-gutter py-6 md:flex md:min-h-header md:flex-wrap md:items-center md:gap-x-6 md:gap-y-3 md:px-sheet-x md:py-4">
        <a href={examplesHref} className={`${LINK_CLASS} text-label text-foreground`}>
          <Icon name="caret-left" className="size-icon-sm" />
          All examples
        </a>
        <p className="inline-flex items-center gap-2">
          <span aria-hidden="true" className="size-1.5 flex-none rounded-full bg-border-strong" />
          {note}
        </p>
        <nav aria-label="Resources" className="flex flex-wrap items-center gap-x-6 gap-y-2 md:ml-auto">
          {resourceLinks.map((link) => (
            <a key={link.label} href={link.href} target="_blank" rel="noreferrer" className={`${LINK_CLASS} text-muted`}>
              {link.label}
              <Icon name="arrow-up-right" className="size-icon-sm" />
            </a>
          ))}
          <a href="https://getpara.com" target="_blank" rel="noreferrer" className={`${LINK_CLASS} group gap-2 text-muted`}>
            <img
              src="/para-mark.svg"
              alt=""
              width={16}
              height={15}
              className="h-[15px] w-4 flex-none opacity-60 transition-opacity duration-200 ease-brand group-hover:opacity-100 motion-reduce:transition-none"
            />
            Powered by Para
            <Icon name="arrow-up-right" className="size-icon-sm" />
          </a>
        </nav>
      </div>
    </footer>
  );
}
