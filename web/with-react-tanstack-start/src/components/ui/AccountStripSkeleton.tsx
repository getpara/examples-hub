import { AccountStripCell } from "@/components/ui/AccountStripCell";

interface AccountStripSkeletonProps {
  network: string;
  addressLabel?: string;
  networkLabel?: string;
  balanceLabel?: string;
  showsBalance?: boolean;
}

export function AccountStripSkeleton({
  network,
  addressLabel = "Account",
  networkLabel = "Network",
  balanceLabel = "Balance",
  showsBalance = true,
}: AccountStripSkeletonProps) {
  return (
    <section aria-label="Account" aria-busy="true" className="border-b border-border bg-surface">
      <div className="mx-auto flex max-w-sheet flex-wrap md:min-h-[88px] md:flex-nowrap max-md:*:basis-1/2 max-md:[&>*:first-child]:basis-full max-md:[&>*:nth-child(n+2)]:border-t max-md:[&>*:nth-child(2n+3)]:border-l md:[&>*+*]:border-l">
        <AccountStripCell label={addressLabel} isWide isBusy>
          <span aria-hidden="true" className="h-3 w-full max-w-70 rounded-sm bg-border motion-safe:animate-skeleton-pulse" />
        </AccountStripCell>

        <AccountStripCell label={networkLabel}>
          <span className="truncate text-label">{network}</span>
        </AccountStripCell>

        {showsBalance && (
          <AccountStripCell label={balanceLabel} isBusy>
            <span aria-hidden="true" className="h-3 w-full max-w-24 rounded-sm bg-border motion-safe:animate-skeleton-pulse" />
          </AccountStripCell>
        )}
      </div>
    </section>
  );
}
