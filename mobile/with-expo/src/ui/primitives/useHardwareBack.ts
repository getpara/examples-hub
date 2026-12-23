import { useEffect } from 'react';
import { BackHandler } from 'react-native';

export function useHardwareBack(onBack: (() => void) | undefined) {
  useEffect(() => {
    if (!onBack) {
      return;
    }
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      onBack();
      return true;
    });
    return () => subscription.remove();
  }, [onBack]);
}
