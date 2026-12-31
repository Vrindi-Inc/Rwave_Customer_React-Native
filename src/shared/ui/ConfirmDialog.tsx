import type { ReactNode } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';

import { fonts } from '@/core/theme/brand';
import { colors } from '@/core/theme/colors';
import { useIsSmallPhone } from '@/shared/hooks/useIsNarrow';

import { Button } from './Button';

type Props = {
  title: string;
  /** The question. Text inside it can be bold with DialogBold. */
  children: ReactNode;
  cancelTitle: string;
  confirmTitle: string;
  /** Also for a tap outside, and for the phone's back button. */
  onCancel: () => void;
  onConfirm: () => void;
};

/**
 * A question in the middle of the screen, with two answers.
 * Over an open panel it must be inside that panel, because iPhones show only one at a time.
 */
export function ConfirmDialog({
  title,
  children,
  cancelTitle,
  confirmTitle,
  onCancel,
  onConfirm,
}: Props) {
  const isSmallPhone = useIsSmallPhone();
  // Then each answer stays on one line.
  const size = isSmallPhone ? 'small' : 'normal';

  return (
    <Modal
      visible
      transparent
      animationType="fade"
      statusBarTranslucent
      navigationBarTranslucent
      onRequestClose={onCancel}
    >
      <View style={styles.page}>
        <Pressable
          style={StyleSheet.absoluteFill}
          accessibilityLabel={cancelTitle}
          onPress={onCancel}
        />
        <View style={[styles.dialog, isSmallPhone && styles.smallDialog]} accessibilityViewIsModal>
          <Text style={styles.title} accessibilityRole="header">
            {title}
          </Text>
          <Text style={styles.text}>{children}</Text>
          <View style={styles.buttons}>
            <View style={styles.button}>
              <Button title={cancelTitle} variant="outline" size={size} onPress={onCancel} />
            </View>
            <View style={styles.button}>
              <Button title={confirmTitle} size={size} onPress={onConfirm} />
            </View>
          </View>
        </View>
      </View>
    </Modal>
  );
}

export function DialogBold({ children }: { children: ReactNode }) {
  return <Text style={styles.bold}>{children}</Text>;
}

const styles = StyleSheet.create({
  page: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
    backgroundColor: 'rgba(20, 24, 36, 0.5)',
  },
  dialog: {
    width: '100%',
    maxWidth: 420,
    padding: 22,
    borderRadius: 26,
    backgroundColor: colors.surface,
  },
  smallDialog: { padding: 16 },
  title: { fontFamily: fonts.extraBold, fontSize: 19, lineHeight: 27, color: colors.text },
  text: {
    marginTop: 8,
    fontFamily: fonts.regular,
    fontSize: 14,
    lineHeight: 21,
    color: colors.textMuted,
  },
  bold: { fontFamily: fonts.bold, color: colors.text },
  buttons: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 20 },
  button: { flex: 1 },
});
