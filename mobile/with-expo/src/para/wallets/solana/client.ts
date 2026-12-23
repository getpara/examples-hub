import { createSolanaRpc } from '@solana/kit';
import { solanaNetwork } from '@/para/networks';

export const solanaClient = createSolanaRpc(solanaNetwork.rpcUrl);

export const LAMPORTS_DECIMALS = 9;

export const LAMPORTS_PER_SIGNATURE = 5000n;
