import { Platform } from 'react-native';
import { dismissBrowser, openBrowserAsync } from 'expo-web-browser';

let reviewBrowser: ReturnType<typeof openBrowserAsync> | null = null;

export async function openTransactionReview(url: string) {
  if (reviewBrowser) {
    await dismissTransactionReview();
  }
  const browser = openBrowserAsync(url);
  reviewBrowser = browser;
  try {
    await browser;
  } finally {
    if (reviewBrowser === browser) {
      reviewBrowser = null;
    }
  }
}

export async function dismissTransactionReview() {
  if (Platform.OS === 'ios' && reviewBrowser) {
    await dismissBrowser().catch(() => undefined);
  }
}
