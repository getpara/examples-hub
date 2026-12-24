import { Environment } from '@getpara/react-native-wallet';

export type ParaEnvironmentKey = 'dev' | 'sandbox' | 'beta' | 'prod';

const ENVIRONMENTS: Record<ParaEnvironmentKey, Environment> = {
  dev: Environment.DEV,
  sandbox: Environment.SANDBOX,
  beta: Environment.BETA,
  prod: Environment.PROD,
};

function isEnvironmentKey(value: string): value is ParaEnvironmentKey {
  return value in ENVIRONMENTS;
}

const requestedEnvironment = (process.env.EXPO_PUBLIC_PARA_ENV ?? 'beta').toLowerCase();

export const PARA_API_KEY = process.env.EXPO_PUBLIC_PARA_API_KEY ?? '';

export const PARA_ENVIRONMENT_KEY: ParaEnvironmentKey = isEnvironmentKey(requestedEnvironment)
  ? requestedEnvironment
  : 'beta';

export const PARA_ENVIRONMENT: Environment = ENVIRONMENTS[PARA_ENVIRONMENT_KEY];

export const APP_SCHEME = 'para-expo-example://';

export const RELYING_PARTY_ID =
  PARA_ENVIRONMENT === Environment.DEV
    ? process.env.EXPO_PUBLIC_PARA_RELYING_PARTY_ID || '127.0.0.1'
    : undefined;

if (PARA_ENVIRONMENT === Environment.DEV) {
  Object.assign(globalThis, {
    __PARA_API_BASE_URL_OVERRIDE__: process.env.EXPO_PUBLIC_PARA_API_BASE_URL,
    __PARA_PORTAL_URL_OVERRIDE__: process.env.EXPO_PUBLIC_PARA_PORTAL_URL,
    __PARA_MPC_NETWORK_URL_OVERRIDE__: process.env.EXPO_PUBLIC_PARA_MPC_NETWORK_URL,
  });
}
