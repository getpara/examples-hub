import { DMMono_400Regular } from '@expo-google-fonts/dm-mono/400Regular';
import { DMMono_500Medium } from '@expo-google-fonts/dm-mono/500Medium';

export const fontFamilies = {
  sansRegular: 'PPMori-Regular',
  sansMedium: 'PPMori-Medium',
  sansSemiBold: 'PPMori-SemiBold',
  monoRegular: 'DMMono_400Regular',
  monoMedium: 'DMMono_500Medium',
} as const;

export const fontSources = {
  [fontFamilies.sansRegular]: require('./assets/fonts/PPMori-Regular.ttf'),
  [fontFamilies.sansMedium]: require('./assets/fonts/PPMori-Medium.ttf'),
  [fontFamilies.sansSemiBold]: require('./assets/fonts/PPMori-SemiBold.ttf'),
  [fontFamilies.monoRegular]: DMMono_400Regular,
  [fontFamilies.monoMedium]: DMMono_500Medium,
};
