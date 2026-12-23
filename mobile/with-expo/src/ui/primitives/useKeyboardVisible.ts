import { useEffect, useState } from 'react';
import { Keyboard } from 'react-native';

export function useKeyboardVisible(): boolean {
  const [isVisible, setIsVisible] = useState(false);
  useEffect(() => {
    const shown = Keyboard.addListener('keyboardDidShow', () => setIsVisible(true));
    const hidden = Keyboard.addListener('keyboardDidHide', () => setIsVisible(false));
    return () => {
      shown.remove();
      hidden.remove();
    };
  }, []);
  return isVisible;
}
