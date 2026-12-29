import { useRef, type ComponentRef } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { fonts } from '@/core/theme/brand';
import { colors } from '@/core/theme/colors';

import { Icon, type IconName } from './Icon';

type FieldProps = {
  label: string;
  value: string;
  icon: IconName;
  isOpen: boolean;
  /** Room the value needs. In a row that wraps, the field moves down when there is less. */
  minWidth: number;
  onPress: () => void;
};

/** The closed part of a dropdown: shows the value and opens the choices. */
export function DropdownField({ label, value, icon, isOpen, minWidth, onPress }: FieldProps) {
  return (
    <View style={[styles.field, { flexBasis: minWidth }]}>
      <Text style={styles.label}>{label}</Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${label}, ${value}`}
        accessibilityState={{ expanded: isOpen }}
        onPress={onPress}
        style={({ pressed }) => [styles.box, isOpen && styles.open, pressed && styles.pressed]}
      >
        <Icon name={icon} size={16} color={colors.textMuted} />
        <Text style={styles.value} numberOfLines={1}>
          {value}
        </Text>
        <Icon name="chevronDown" size={16} color={colors.text} />
      </Pressable>
    </View>
  );
}

type ListProps = {
  options: { value: string; title: string }[];
  value: string | null;
  onChange: (value: string) => void;
};

/** The open part of a dropdown. It starts at the chosen value. */
export function DropdownList({ options, value, onChange }: ListProps) {
  const listRef = useRef<ComponentRef<typeof ScrollView>>(null);

  return (
    <ScrollView ref={listRef} nestedScrollEnabled style={styles.list}>
      {options.map((option) => {
        const isSelected = option.value === value;
        return (
          <Pressable
            key={option.value}
            accessibilityRole="button"
            accessibilityLabel={option.title}
            accessibilityState={{ selected: isSelected }}
            onPress={() => onChange(option.value)}
            onLayout={({ nativeEvent }) => {
              if (!isSelected) return;
              listRef.current?.scrollTo({ y: nativeEvent.layout.y - ROW_HEIGHT, animated: false });
            }}
            style={({ pressed }) => [
              styles.option,
              pressed && styles.pressed,
              isSelected && styles.selected,
            ]}
          >
            <Text style={[styles.optionText, isSelected && styles.selectedText]}>{option.title}</Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const ROW_HEIGHT = 44;

const styles = StyleSheet.create({
  field: { flexGrow: 1, gap: 6 },
  label: { fontFamily: fonts.bold, fontSize: 13, lineHeight: 19, color: colors.text },
  box: {
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  open: { borderColor: colors.brandBlue },
  pressed: { backgroundColor: colors.pressed },
  value: { flex: 1, fontFamily: fonts.bold, fontSize: 14, lineHeight: 20, color: colors.text },
  list: {
    // Five and a half rows, so it is clear that there are more.
    maxHeight: ROW_HEIGHT * 5.5,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.divider,
    backgroundColor: colors.surface,
  },
  option: { height: ROW_HEIGHT, justifyContent: 'center', paddingHorizontal: 16 },
  selected: { backgroundColor: colors.brandBlueSoft },
  optionText: { fontFamily: fonts.regular, fontSize: 14, lineHeight: 20, color: colors.text },
  selectedText: { fontFamily: fonts.bold, color: colors.brandBlue },
});
