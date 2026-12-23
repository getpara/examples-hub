import { Horizon } from '@stellar/stellar-sdk';
import { stellarNetwork } from '@/para/networks';

export const stellarClient = new Horizon.Server(stellarNetwork.horizonUrl);

export const STROOP_DECIMALS = 7;
