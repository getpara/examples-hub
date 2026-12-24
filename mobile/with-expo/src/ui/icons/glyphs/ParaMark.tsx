import Svg, { Path } from 'react-native-svg';

type ParaMarkProps = { size: number; color: string };

export function ParaMark({ size, color }: ParaMarkProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0.11 25.14 23.71">
      <Path
        d="M16.7506 0.114342H7.01716V13.267C7.01716 14.2305 6.24304 15.0128 5.28576 15.0128H0V23.8289H8.74337V18.4992C8.74337 17.5357 9.51749 16.7534 10.4748 16.7534H16.8854C21.4904 16.7534 25.2124 12.9517 25.1363 8.29101C25.0603 3.63032 21.2761 0.114342 16.7506 0.114342Z"
        fill={color}
      />
    </Svg>
  );
}
