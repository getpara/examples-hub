import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { shortenAddress } from "@/lib/format";

interface ExampleHeaderWithTestIdsProps {
  scope: string;
  isConnected: boolean;
  address?: string;
  addressTestId?: string;
  isConnecting?: boolean;
  connectLabel?: string;
  onConnect?: () => void;
  onOpenAccount?: () => void;
  isAccountOpen?: boolean;
  homeHref?: string;
}

const CHIP_CLASS =
  "inline-flex min-h-control-sm items-center gap-2 rounded-full border border-border bg-surface px-3 font-mono text-code text-foreground";

export function ExampleHeaderWithTestIds({
  scope,
  isConnected,
  address = "",
  addressTestId = "account-address-display",
  isConnecting = false,
  connectLabel = "Connect",
  onConnect,
  onOpenAccount,
  isAccountOpen,
  homeHref = "/",
}: ExampleHeaderWithTestIdsProps) {
  const chipContent = (
    <>
      <span aria-hidden="true" className="size-2 flex-none rounded-full bg-success" />
      <span>{shortenAddress(address)}</span>
    </>
  );

  return (
    <header className="@container sticky top-0 z-10 border-b border-border bg-background">
      <h1 className="sr-only">{scope}</h1>
      <div className="mx-auto flex min-h-header max-w-sheet items-center gap-6 px-sheet-x @max-[440px]:gap-3 @max-[440px]:px-gutter">
        <a href={homeHref} aria-label="Acme" className="focus-ring inline-flex min-w-0 items-center gap-3 text-foreground">
          <span className="inline-flex flex-none items-center gap-2 border-r border-border pr-3">
            <img src="/acme-mark.svg" alt="" width={24} height={24} className="size-icon-lg flex-none" />
            <span className="text-body font-semibold tracking-snug text-foreground @max-[440px]:hidden">Acme</span>
          </span>
          <span className="truncate text-label tracking-ui text-muted">{scope}</span>
        </a>

        <div className="ml-auto flex flex-none items-center">
          {isConnected && onOpenAccount ? (
            <button
              type="button"
              onClick={onOpenAccount}
              aria-label={`Account ${address}`}
              aria-haspopup="dialog"
              aria-expanded={isAccountOpen}
              data-testid={addressTestId}
              data-address={address}
              className={`${CHIP_CLASS} focus-ring cursor-pointer transition-[background-color,border-color] duration-200 ease-brand hover:border-border-strong hover:bg-surface-2 motion-reduce:transition-none`}>
              {chipContent}
              <Icon name="caret-down" className="size-icon-sm text-muted" />
            </button>
          ) : isConnected ? (
            <span data-testid={addressTestId} data-address={address} className={CHIP_CLASS}>
              {chipContent}
            </span>
          ) : onConnect || isConnecting ? (
            <Button size="sm" isLoading={isConnecting} onClick={() => onConnect?.()} data-testid="header-connect-button">
              {connectLabel}
            </Button>
          ) : (
            <span role="status" className="inline-flex items-center gap-2 text-caption text-muted">
              <span aria-hidden="true" className="size-2 flex-none rounded-full border border-border-strong" />
              Signed out
            </span>
          )}
        </div>
      </div>
    </header>
  );
}
