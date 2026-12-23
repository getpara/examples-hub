import { OperationProgress } from "@/components/ui/OperationProgress";

interface LoadingPanelProps {
  title: string;
  subtitle?: string;
  compactTitle?: string;
  compactSubtitle?: string;
  label?: string;
}

export function LoadingPanel({
  title,
  subtitle,
  compactTitle,
  compactSubtitle,
  label = "Loading",
}: LoadingPanelProps) {
  return (
    <div className="grid justify-items-stretch px-gutter py-6 md:justify-items-center md:px-sheet-x md:py-16">
      <section aria-busy="true" aria-label={label} className="w-full max-w-auth md:hidden">
        <OperationProgress
          variant="panel"
          size="compact"
          title={compactTitle ?? title}
          subtitle={compactSubtitle ?? subtitle}
        />
      </section>
      <section
        aria-busy="true"
        aria-label={label}
        className="hidden w-full max-w-auth rounded-lg border border-border bg-background p-8 shadow-sm md:grid">
        <OperationProgress variant="sheet" title={title} subtitle={subtitle} />
      </section>
    </div>
  );
}
