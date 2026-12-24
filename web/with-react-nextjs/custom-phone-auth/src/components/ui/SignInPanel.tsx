import { useId, type ReactNode } from "react";

interface SignInPanelProps {
  title?: string;
  domain?: string;
  description: string;
  network: string;
  networkLabel?: string;
  children: ReactNode;
}

export function SignInPanel({
  title = "Sign in to Acme",
  domain = "acme.example",
  description,
  network,
  networkLabel = "Network",
  children,
}: SignInPanelProps) {
  const titleId = useId();

  return (
    <div className="grid justify-items-stretch px-gutter py-6 md:justify-items-center md:px-sheet-x md:py-16">
      <section
        aria-labelledby={titleId}
        className="grid w-full max-w-auth gap-6 rounded-lg border border-border bg-background p-6 shadow-sm md:p-8">
        <header className="grid justify-items-center gap-2 text-center">
          <img src="/acme-mark.svg" alt="" width={40} height={40} className="mb-1 size-10" />
          <span className="font-mono text-code text-muted">{domain}</span>
          <h2 id={titleId} className="text-title tracking-snug">
            {title}
          </h2>
          <p className="text-caption text-muted">{description}</p>
        </header>
        <div className="grid gap-4">{children}</div>
        <footer className="flex items-center justify-between gap-4 border-t border-border pt-4 text-caption text-muted">
          <span>{networkLabel}</span>
          <span className="text-label text-foreground">{network}</span>
        </footer>
      </section>
    </div>
  );
}
