import { encodeFunctionData, erc20Abi, parseEther } from 'viem';
import { evmChain, sepoliaWethAddress } from '@/para/networks';
import { address, amount, fact, text } from '@/para/wallets/preview';
import type { TransactionPreview, TypedDataPreview } from '@/para/wallets/types';

export const DEMO_TRANSFER_VALUE = parseEther('0.001');

export const DEMO_TRANSFER_GAS = 21000n;

export const DEMO_CONTRACT_CALL = {
  address: sepoliaWethAddress,
  abi: erc20Abi,
  functionName: 'transfer',
  signature: 'transfer(address, uint256)',
  amount: 0n,
} as const;

const ORDER_LIFETIME_SECONDS = 24 * 60 * 60;

const DEMO_ORDER_EXPIRES = BigInt(Math.floor(Date.now() / 1000) + ORDER_LIFETIME_SECONDS);

export const DEMO_ORDER = {
  domain: { name: 'Para Example Exchange', version: '1', chainId: evmChain.id },
  types: {
    Order: [
      { name: 'sell', type: 'string' },
      { name: 'buy', type: 'string' },
      { name: 'expires', type: 'uint256' },
    ],
  },
  primaryType: 'Order',
  message: { sell: '0.05 WETH', buy: '120 USDC', expires: DEMO_ORDER_EXPIRES },
} as const;

export const DEMO_ORDER_PREVIEW: TypedDataPreview = {
  domainName: DEMO_ORDER.domain.name,
  primaryType: DEMO_ORDER.primaryType,
  fields: [
    { name: 'sell', value: text(DEMO_ORDER.message.sell) },
    { name: 'buy', value: text(DEMO_ORDER.message.buy) },
    { name: 'expires', value: { kind: 'time', date: new Date(Number(DEMO_ORDER_EXPIRES) * 1000) } },
  ],
};

export function demoContractArgs(recipient: string): readonly [`0x${string}`, bigint] {
  return [recipient as `0x${string}`, DEMO_CONTRACT_CALL.amount];
}

export function demoContractPreview(recipient: string): TransactionPreview {
  const args = demoContractArgs(recipient);
  return {
    facts: [
      fact('contract', address(DEMO_CONTRACT_CALL.address)),
      fact('function', text(DEMO_CONTRACT_CALL.signature)),
      {
        key: 'arguments',
        value: null,
        fields: [
          { name: 'to', value: address(args[0]) },
          {
            name: 'amount',
            value: amount({
              units: args[1],
              decimals: evmChain.nativeCurrency.decimals,
              symbol: 'WETH',
            }),
          },
        ],
      },
    ],
    raw: {
      kind: 'calldata',
      value: encodeFunctionData({
        abi: DEMO_CONTRACT_CALL.abi,
        functionName: DEMO_CONTRACT_CALL.functionName,
        args,
      }),
    },
  };
}
