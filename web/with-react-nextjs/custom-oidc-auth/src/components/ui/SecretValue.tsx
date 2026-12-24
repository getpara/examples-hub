interface SecretValueProps {
  label: string;
  value: string;
  testId?: string;
}

export function SecretValue({ label, value, testId }: SecretValueProps) {
  return (
    <div className="grid gap-2">
      <span className="text-caption text-muted">{label}</span>
      <code
        data-testid={testId}
        className="rounded-md border border-border bg-surface p-3 font-mono text-code tracking-mono [overflow-wrap:anywhere]">
        {value}
      </code>
    </div>
  );
}
