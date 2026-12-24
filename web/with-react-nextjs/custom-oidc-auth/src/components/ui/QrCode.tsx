interface QrCodeProps {
  src: string | null;
  label: string;
  testId?: string;
}

const FRAME_CLASS =
  "grid size-40 place-items-center justify-self-center rounded-lg border border-border bg-background p-3 shadow-sm";

export function QrCode({ src, label, testId }: QrCodeProps) {
  if (!src) {
    return (
      <span aria-hidden="true" className={FRAME_CLASS}>
        <span className="size-full rounded-sm bg-border motion-safe:animate-skeleton-pulse" />
      </span>
    );
  }

  return (
    <div className={FRAME_CLASS}>
      <img src={src} alt={label} width={136} height={136} data-testid={testId} className="block size-full" />
    </div>
  );
}
