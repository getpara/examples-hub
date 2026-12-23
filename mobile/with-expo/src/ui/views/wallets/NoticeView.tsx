import { Screen } from '@/ui/components/Screen';
import { InlineAlert } from '@/ui/primitives/InlineAlert';

export type NoticeViewProps = { testID: string; message: string; onBack: () => void };

export function NoticeView({ testID, message, onBack }: NoticeViewProps) {
  return (
    <Screen testID={testID} nav={{ onBack }}>
      <InlineAlert tone="destructive" title="This screen can't open" message={message} />
    </Screen>
  );
}
