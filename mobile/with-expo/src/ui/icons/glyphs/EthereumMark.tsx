import Svg, { Path } from 'react-native-svg';

type EthereumMarkProps = { size: number; color: string };

export function EthereumMark({ size, color }: EthereumMarkProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 20 20">
      <Path d="M15 9.99996L10 13.3333L5 9.99996L10 1.66663L15 9.99996Z" fill={color} />
      <Path d="M10 14.1666L5 10.8333L10 18.3333L15 10.8333L10 14.1666Z" fill={color} />
    </Svg>
  );
}
