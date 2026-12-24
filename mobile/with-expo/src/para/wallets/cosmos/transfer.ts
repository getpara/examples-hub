import type { MsgSendEncodeObject } from '@cosmjs/stargate';
import { cosmosNetwork } from '@/para/networks';

export function buildCosmosTransfer(from: string, to: string, units: bigint): MsgSendEncodeObject {
  return {
    typeUrl: '/cosmos.bank.v1beta1.MsgSend',
    value: {
      fromAddress: from,
      toAddress: to,
      amount: [{ denom: cosmosNetwork.denom, amount: units.toString() }],
    },
  };
}
