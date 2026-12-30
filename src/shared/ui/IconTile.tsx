import type { ReactNode } from 'react';
import { View } from 'react-native';

type Props = { color: string; size?: number; round?: boolean; children: ReactNode };

/** A small coloured box or circle around an icon. */
export function IconTile({ color, size = 36, round = false, children }: Props) {
  return (
    <View
      style={{
        width: size,
        height: size,
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: Math.round(size * (round ? 0.5 : 0.28)),
        backgroundColor: color,
      }}
    >
      {children}
    </View>
  );
}
