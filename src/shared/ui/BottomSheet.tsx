import { createContext, useContext, useRef, type ComponentRef, type ReactNode } from 'react';
import { KeyboardAvoidingView, Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { fonts } from '@/core/theme/brand';
import { colors } from '@/core/theme/colors';

import { RoundButton } from './RoundButton';

type Props = {
  visible: boolean;
  title: string;
  subtitle?: string;
  onClose: () => void;
  /** Shows a back button. The phone's back button does the same. */
  onBack?: () => void;
  /** A picture at the top, in place of the title. The title is then part of the children. */
  cover?: ReactNode;
  /** Stays at the bottom while the content scrolls. */
  footer?: ReactNode;
  children: ReactNode;
};

const SheetScrollContext = createContext(() => {});

/** Scrolls the open panel to its end, for content that has just opened there. */
export const useSheetScroll = () => useContext(SheetScrollContext);

/** A panel that opens over the page, from the bottom. */
export function BottomSheet({
  visible,
  title,
  subtitle,
  onClose,
  onBack,
  cover,
  footer,
  children,
}: Props) {
  const insets = useSafeAreaInsets();
  const scrollRef = useRef<ComponentRef<typeof ScrollView>>(null);
  const scrollToEnd = () => scrollRef.current?.scrollToEnd({ animated: true });

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
      navigationBarTranslucent
      onRequestClose={onBack ?? onClose}
    >
      <KeyboardAvoidingView behavior="padding" style={[styles.page, { paddingTop: insets.top + 24 }]}>
        <Pressable
          style={StyleSheet.absoluteFill}
          accessibilityLabel="Close"
          // While a form is open, a tap outside must not lose what the customer typed.
          onPress={onBack ? undefined : onClose}
        />
        <View style={styles.sheet} accessibilityViewIsModal>
          <View style={styles.handle} />
          {!cover && (
            <View style={styles.header}>
              {onBack && <RoundButton icon="back" label="Back" onPress={onBack} color={colors.pressed} />}
              <View style={styles.titles}>
                <Text style={styles.title} accessibilityRole="header">
                  {title}
                </Text>
                {subtitle && (
                  <Text style={styles.subtitle} numberOfLines={1}>
                    {subtitle}
                  </Text>
                )}
              </View>
              <RoundButton icon="close" label="Close" onPress={onClose} color={colors.pressed} />
            </View>
          )}
          <ScrollView
            ref={scrollRef}
            style={styles.scroll}
            contentContainerStyle={[styles.content, { paddingBottom: (footer ? 0 : insets.bottom) + 24 }]}
            keyboardShouldPersistTaps="handled"
          >
            {cover && (
              <View style={styles.cover}>
                {cover}
                <View style={styles.coverClose}>
                  <RoundButton icon="close" label="Close" onPress={onClose} color={colors.surface} />
                </View>
              </View>
            )}
            <SheetScrollContext.Provider value={scrollToEnd}>{children}</SheetScrollContext.Provider>
          </ScrollView>
          {footer && (
            <View style={[styles.footer, { paddingBottom: insets.bottom + 12 }]}>{footer}</View>
          )}
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(20, 24, 36, 0.5)' },
  sheet: {
    flexShrink: 1,
    width: '100%',
    maxWidth: 600,
    alignSelf: 'center',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    backgroundColor: colors.surface,
  },
  handle: {
    width: 40,
    height: 4,
    marginTop: 10,
    alignSelf: 'center',
    borderRadius: 2,
    backgroundColor: colors.border,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 20,
    paddingTop: 14,
    paddingBottom: 12,
  },
  titles: { flex: 1 },
  title: { fontFamily: fonts.extraBold, fontSize: 19, lineHeight: 27, color: colors.text },
  subtitle: { fontFamily: fonts.regular, fontSize: 13, lineHeight: 19, color: colors.textMuted },
  cover: { marginTop: 10, marginHorizontal: -20 },
  coverClose: {
    position: 'absolute',
    top: 12,
    right: 12,
  },
  footer: {
    paddingHorizontal: 16,
    paddingTop: 12,
    borderTopWidth: 1,
    borderColor: colors.divider,
  },
  scroll: { flexGrow: 0, flexShrink: 1 },
  content: { paddingHorizontal: 20, gap: 12 },
});
