import type { SmartAccount, SmartAccountMode } from '@getpara/react-native-wallet';
import type { Hex } from 'viem';
import type { SmartAccountErrorCode } from '@/para/smart-account/errors';

export type { SmartAccount, SmartAccountMode };

export type SmartAccountOptions = { mode: SmartAccountMode };

export type SmartAccountSession = {
  status: 'preparing' | 'ready' | 'no-wallet' | 'no-account' | 'error';
  account: SmartAccount | null;
  errorCode: SmartAccountErrorCode | null;
  retry: () => void;
};

export type SmartAccountCall = { to: Hex; value?: bigint; data?: Hex };
