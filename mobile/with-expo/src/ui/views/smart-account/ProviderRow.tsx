import { PressableRow, type RowGroup } from '@/ui/primitives/PressableRow';
import type { SmartAccountProviderRow } from '@/ui/views/smart-account/types';
import { smartAccountProviderLabel } from '@/ui/views/smart-account/providerLabels';

type ProviderRowProps = {
  row: SmartAccountProviderRow;
  group: RowGroup;
};

export function ProviderRow({ row, group }: ProviderRowProps) {
  const testID = `provider-${row.id}`;
  if (row.state === 'preparing') {
    return (
      <PressableRow
        title={smartAccountProviderLabel(row.id)}
        subtitle="Preparing account"
        group={group}
        compact
        plain
        busy
        testID={testID}
      />
    );
  }
  if (row.state === 'error') {
    return (
      <PressableRow
        title={smartAccountProviderLabel(row.id)}
        subtitle="Couldn't prepare the account"
        trailingIcon="warning"
        trailingTone="muted"
        selected
        group={group}
        compact
        plain
        onPress={row.onPress}
        testID={testID}
      />
    );
  }
  return (
    <PressableRow
      title={smartAccountProviderLabel(row.id)}
      trailing={row.network ?? undefined}
      trailingIcon={row.network ? undefined : 'caret-right'}
      group={group}
      compact
      plain
      onPress={row.onPress}
      testID={testID}
    />
  );
}
