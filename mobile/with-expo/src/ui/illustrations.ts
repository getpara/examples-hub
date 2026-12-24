import type { ImageSourcePropType } from 'react-native';

export const ILLUSTRATION_ASPECT_RATIO = 480 / 280;

export const illustrations = {
  authFailed: require('./assets/illustrations/auth-failed.png'),
  paymentFailed: require('./assets/illustrations/payment-failed.png'),
  portalError: require('./assets/illustrations/portal-error.png'),
  portalPending: require('./assets/illustrations/portal-pending.png'),
  successComplete: require('./assets/illustrations/success-complete.png'),
  successSubmitted: require('./assets/illustrations/success-submitted.png'),
  txFailed: require('./assets/illustrations/tx-failed.png'),
} as const satisfies Record<string, ImageSourcePropType>;

export type IllustrationName = keyof typeof illustrations;
