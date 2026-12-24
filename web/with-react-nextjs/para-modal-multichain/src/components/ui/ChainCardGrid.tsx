import type { ReactNode } from "react";

interface ChainCardGridProps {
  children: ReactNode;
}

export function ChainCardGrid({ children }: ChainCardGridProps) {
  return (
    <div className="grid grid-cols-1 gap-4 px-gutter pb-6 md:grid-cols-2 md:gap-5 md:px-sheet-x md:pb-10">
      {children}
    </div>
  );
}
