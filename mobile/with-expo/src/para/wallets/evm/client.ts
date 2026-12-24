import { createPublicClient, http } from 'viem';
import { evmChain } from '@/para/networks';

export const evmClient = createPublicClient({ chain: evmChain, transport: http() });
