import { useEffect, useMemo } from 'react';
import { useOnRampCatalog, type OnRampAssetImplementation } from '@getpara/react-native-wallet';

const CATALOG_PAGE_SIZE = 100;

export type RampCatalog = {
  items: OnRampAssetImplementation[];
  isLoading: boolean;
  error: Error | null;
  refetch: () => void;
};

export function useRampCatalog(): RampCatalog {
  const catalog = useOnRampCatalog('', CATALOG_PAGE_SIZE, {
    includeHeadlessOfframps: true,
  });
  const { hasNextPage, isFetchingNextPage, isFetchNextPageError, fetchNextPage } = catalog;
  const hasMorePages = hasNextPage && !isFetchNextPageError;

  useEffect(() => {
    if (hasMorePages && !isFetchingNextPage) {
      void fetchNextPage();
    }
  }, [hasMorePages, isFetchingNextPage, fetchNextPage]);

  const items = useMemo(
    () => catalog.data?.pages.flatMap((page) => page.items) ?? [],
    [catalog.data]
  );

  return {
    items,
    isLoading: catalog.isLoading || hasMorePages,
    error: catalog.error,
    refetch: () => {
      void catalog.refetch();
    },
  };
}
