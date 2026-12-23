import { useId, type ReactNode } from "react";

interface FieldGroupProps {
  title: string;
  action?: ReactNode;
  children: ReactNode;
}

export function FieldGroup({ title, action, children }: FieldGroupProps) {
  const titleId = useId();

  return (
    <section aria-labelledby={titleId} className="grid gap-4 rounded-lg border border-border bg-surface p-4">
      <header className="flex min-h-7 items-center justify-between gap-4">
        <h3 id={titleId} className="text-label tracking-ui text-muted">
          {title}
        </h3>
        {action}
      </header>
      {children}
    </section>
  );
}
