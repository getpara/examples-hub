import { JsonRpcProvider } from 'ethers';
import { evmChain } from '@/para/networks';

export const ethersProvider = new JsonRpcProvider(evmChain.rpcUrls.default.http[0], evmChain.id, {
  staticNetwork: true,
});
