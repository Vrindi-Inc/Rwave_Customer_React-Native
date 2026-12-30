import { Pressable, StyleSheet, Text, View } from 'react-native';

import { fonts } from '@/core/theme/brand';
import { colors } from '@/core/theme/colors';
import { Icon } from '@/shared/ui';

import type { Option, OptionGroup } from '../models/itemOptions';
import { money } from '../models/restaurantDetails';

type Props = {
  group: OptionGroup;
  chosen: string[];
  currency: string;
  onToggle: (key: string) => void;
};

/** Choices of an item, with round marks (radio) or square ones (checkbox). */
export function OptionGroupCard({ group, chosen, currency, onToggle }: Props) {
  const { title, minSelect, maxSelect, options, isRadio, isVariant } = group;
  const isFull = maxSelect > 1 && chosen.length >= maxSelect;

  const badge = [minSelect > 0 ? 'Required' : 'Optional', maxSelect > 1 && `Up to ${maxSelect}`];
  const hint =
    minSelect === maxSelect
      ? `Select ${maxSelect}`
      : [
          minSelect > 0 ? `Select ${minSelect} to ${maxSelect}` : `Select up to ${maxSelect}`,
          maxSelect > 1 && `${chosen.length} of ${maxSelect} selected`,
        ]
          .filter(Boolean)
          .join(' · ');

  const priceText = ({ price, isAvailable }: Option) => {
    if (!isAvailable) return 'Not available';
    if (isVariant) return money(currency, price);
    return price === 0 ? 'Free' : `+${money(currency, price)}`;
  };

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <Text style={styles.title} accessibilityRole="header">
          {title}
        </Text>
        <Text style={[styles.badge, minSelect > 0 && styles.required]}>
          {badge.filter(Boolean).join(' · ')}
        </Text>
      </View>
      <Text style={styles.hint}>{hint}</Text>

      {options.map((option, index) => {
        const isChosen = chosen.includes(option.key);
        const isBlocked = !option.isAvailable || (isFull && !isChosen);
        return (
          <Pressable
            key={option.key}
            accessibilityRole={isRadio ? 'radio' : 'checkbox'}
            accessibilityState={{ checked: isChosen, disabled: isBlocked }}
            accessibilityLabel={`${option.name}, ${priceText(option)}`}
            disabled={isBlocked}
            onPress={() => onToggle(option.key)}
            style={[styles.option, index > 0 && styles.line, isBlocked && styles.blocked]}
          >
            <View
              style={[
                styles.mark,
                isRadio && styles.radio,
                isChosen && styles.chosen,
                isChosen && !isRadio && styles.checked,
              ]}
            >
              {isChosen && isRadio && <View style={styles.dot} />}
              {isChosen && !isRadio && <Icon name="check" size={14} color={colors.onPrimary} />}
            </View>
            <Text style={styles.name}>{option.name}</Text>
            <Text style={[styles.price, priceText(option) === 'Free' && styles.free]}>
              {priceText(option)}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 4,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: colors.divider,
  },
  header: { flexDirection: 'row', alignItems: 'flex-start', gap: 10 },
  title: { flex: 1, fontFamily: fonts.bold, fontSize: 15, lineHeight: 22, color: colors.text },
  badge: {
    overflow: 'hidden',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
    fontFamily: fonts.bold,
    fontSize: 11,
    lineHeight: 17,
    color: colors.textMuted,
    backgroundColor: colors.pressed,
  },
  required: { color: colors.primaryPressed, backgroundColor: colors.primarySoft },
  hint: { fontFamily: fonts.regular, fontSize: 12, lineHeight: 18, color: colors.textMuted },
  option: { minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10 },
  line: { borderTopWidth: 1, borderColor: colors.divider },
  blocked: { opacity: 0.45 },
  mark: {
    width: 22,
    height: 22,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 6,
    borderWidth: 2,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  radio: { borderRadius: 11 },
  chosen: { borderColor: colors.primary },
  checked: { backgroundColor: colors.primary },
  dot: { width: 10, height: 10, borderRadius: 5, backgroundColor: colors.primary },
  name: { flex: 1, fontFamily: fonts.regular, fontSize: 14, lineHeight: 20, color: colors.text },
  price: { fontFamily: fonts.bold, fontSize: 13, lineHeight: 19, color: colors.textMuted },
  free: { color: colors.success },
});
