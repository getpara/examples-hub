import Svg, { Rect } from 'react-native-svg';

type PixelDotProps = { size: number; color: string };

export function PixelDot({ size, color }: PixelDotProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 18 18">
      <Rect x={8} y={8} width={2} height={2} fill={color} />
    </Svg>
  );
}
