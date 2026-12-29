import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { fonts } from '@/core/theme/brand';
import { colors } from '@/core/theme/colors';
import { Button, Chip } from '@/shared/ui';

import { useOrderChoice } from '../hooks/useOrderChoice';
import { TimeChoices } from './TimeChoices';

type Props = {
  /** The address part. It comes from outside, because this module does not know addresses. */
  children: ReactNode;
  problem: string | null;
  isSaving: boolean;
  onContinue: () => void;
};

/** Delivery or pickup, the address, and the time. */
export function OrderTypeForm({ children, problem, isSaving, onContinue }: Props) {
  const { draft, change } = useOrderChoice();

  return (
    <>
      <View style={styles.row}>
        <Chip
          title="Delivery"
          selected={draft.type === 'delivery'}
          onPress={() => change({ type: 'delivery' })}
        />
        <Chip
          title="Pickup"
          selected={draft.type === 'pickup'}
          onPress={() => change({ type: 'pickup' })}
        />
      </View>

      <Text style={styles.heading} accessibilityRole="header">
        {draft.type === 'delivery' ? 'Deliver to' : 'Find restaurants near'}
      </Text>
      {children}

      <Text style={styles.heading} accessibilityRole="header">
        When
      </Text>
      <TimeChoices time={draft.time} onChange={(time) => change({ time })} />

      {problem && (
        <Text style={styles.error} accessibilityRole="alert">
          {problem}
        </Text>
      )}
      <Button title="Continue" onPress={onContinue} loading={isSaving} />
    </>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 10 },
  heading: { marginTop: 8, fontFamily: fonts.bold, fontSize: 14, lineHeight: 20, color: colors.text },
  error: { fontFamily: fonts.regular, fontSize: 13, lineHeight: 19, color: colors.error },
});
