export type EnvironmentKey = 'dev' | 'sandbox' | 'beta' | 'prod';

const ENVIRONMENT_LABELS: Record<EnvironmentKey, string> = {
  dev: 'Development',
  sandbox: 'Sandbox',
  beta: 'Beta',
  prod: 'Production',
};

export function environmentLabel(environment: EnvironmentKey): string {
  return ENVIRONMENT_LABELS[environment];
}
