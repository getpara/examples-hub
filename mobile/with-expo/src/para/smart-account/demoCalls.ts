import { encodeFunctionData, parseAbi, parseEther, type Chain, type Hex } from 'viem';
import { baseChain, evmChain, sepoliaWethAddress } from '@/para/networks';
import type { SmartAccountCall } from '@/para/smart-account/types';

export type DemoCall = {
  kind: 'transfer' | 'wrap';
  to: Hex;
  value: bigint;
  call: SmartAccountCall;
};

const BURN_ADDRESS: Hex = '0x000000000000000000000000000000000000dEaD';

const WRAPPED_ETHER_ADDRESSES: Partial<Record<number, Hex>> = {
  [evmChain.id]: sepoliaWethAddress,
  [baseChain.id]: '0x4200000000000000000000000000000000000006',
};

const WRAPPED_ETHER_ABI = parseAbi(['function deposit() payable']);

const TRANSFER_VALUE = parseEther('0');

export const DEMO_SEND_CALL: SmartAccountCall = { to: BURN_ADDRESS };

function transfer(to: Hex): DemoCall {
  return { kind: 'transfer', to, value: TRANSFER_VALUE, call: { to, value: TRANSFER_VALUE } };
}

function wrapEther(to: Hex): DemoCall {
  return {
    kind: 'wrap',
    to,
    value: TRANSFER_VALUE,
    call: {
      to,
      value: TRANSFER_VALUE,
      data: encodeFunctionData({ abi: WRAPPED_ETHER_ABI, functionName: 'deposit' }),
    },
  };
}

export function demoBatchCalls(chain: Chain, ownerAddress: Hex): DemoCall[] {
  const calls = [transfer(BURN_ADDRESS), transfer(ownerAddress)];
  const wrappedEther = WRAPPED_ETHER_ADDRESSES[chain.id];
  return wrappedEther ? [...calls, wrapEther(wrappedEther)] : calls;
}
