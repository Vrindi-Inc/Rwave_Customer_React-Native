import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { fonts } from '@/core/theme/brand';
import { colors } from '@/core/theme/colors';
import { BottomSheet, Button, Icon, useSheetScroll } from '@/shared/ui';

import {
  defaultSelection,
  isComplete,
  toggleOption,
  unitPrice,
  visibleGroups,
} from '../models/itemOptions';
import { itemPrice, tidy, type MenuItem } from '../models/menu';
import { money, type RestaurantDetails } from '../models/restaurantDetails';
import { waitTime, type ChosenOrder } from '../models/waitTime';
import { OptionGroupCard } from './OptionGroupCard';

const MAX_QUANTITY = 99;

type Props = {
  item: MenuItem;
  restaurant: RestaurantDetails;
  order: ChosenOrder | null;
  onAddToCart: () => void;
  onClose: () => void;
};

/** One menu item with its choices, over the restaurant page. */
export function ItemSheet({ item, restaurant, order, onAddToCart, onClose }: Props) {
  const [selection, setSelection] = useState(() => defaultSelection(item));
  const [quantity, setQuantity] = useState(1);
  const [instructions, setInstructions] = useState('');

  const { currency } = restaurant;
  const name = tidy(item.name);
  const price = itemPrice(item, currency);
  const groups = visibleGroups(item, selection);
  const wait = waitTime(restaurant, order);
  const canAdd = isComplete(groups, selection);
  const total = money(currency, unitPrice(item, groups, selection) * quantity);

  return (
    <BottomSheet
      visible
      title={name}
      onClose={onClose}
      cover={
        // The API has no photo yet, so an icon is shown.
        <View style={styles.photo}>
          <Icon name="dish" size={48} color={colors.brandBlue} />
        </View>
      }
      footer={
        <View style={styles.footer}>
          <View style={styles.stepper}>
            <StepButton
              icon="minus"
              label="One less"
              disabled={quantity === 1}
              onPress={() => setQuantity(quantity - 1)}
            />
            <Text style={styles.quantity} accessibilityLabel={`Quantity ${quantity}`}>
              {quantity}
            </Text>
            <StepButton
              icon="plus"
              label="One more"
              disabled={quantity === MAX_QUANTITY}
              onPress={() => setQuantity(quantity + 1)}
            />
          </View>
          <View style={styles.add}>
            <Button
              title={canAdd ? `Add to cart · ${total}` : 'Choose the required options'}
              disabled={!canAdd}
              onPress={onAddToCart}
            />
          </View>
        </View>
      }
    >
      <View style={styles.info}>
        <Text style={styles.name} accessibilityRole="header">
          {name}
        </Text>
        <View style={styles.badges}>
          <Text style={styles.available}>Available</Text>
          {wait && (
            <View style={styles.wait}>
              <Icon name="clock" size={14} color={colors.textMuted} />
              <Text style={styles.small}>{wait.text}</Text>
            </View>
          )}
        </View>
        {item.description && <Text style={styles.description}>{tidy(item.description)}</Text>}
        <Text style={styles.small}>
          From {restaurant.name} ({restaurant.city})
          {price && ` · ${price.isFrom ? 'from ' : ''}${price.text}`}
        </Text>
      </View>

      {groups.map((group) => {
        const chosen = selection[group.key] ?? [];
        return (
          <OptionGroupCard
            key={group.key}
            group={group}
            chosen={chosen}
            currency={currency}
            onToggle={(key) =>
              setSelection((current) => ({
                ...current,
                [group.key]: toggleOption(group, current[group.key] ?? [], key),
              }))
            }
          />
        );
      })}

      <Instructions value={instructions} onChange={setInstructions} />
    </BottomSheet>
  );
}

function Instructions({ value, onChange }: { value: string; onChange: (text: string) => void }) {
  const scrollToEnd = useSheetScroll();

  return (
    <View>
      <Text style={styles.label}>
        Cooking instructions <Text style={styles.optional}>(optional)</Text>
      </Text>
      <Text style={styles.small}>
        Shared with the kitchen. It can’t guarantee allergen-free preparation.
      </Text>
      <TextInput
        value={value}
        onChangeText={onChange}
        // Waits until the keyboard is open, then shows the box above it.
        onFocus={() => setTimeout(scrollToEnd, 300)}
        placeholder="Add cooking instructions or special requests"
        placeholderTextColor={colors.textMuted}
        accessibilityLabel="Cooking instructions, optional"
        multiline
        maxLength={250}
        style={styles.input}
      />
    </View>
  );
}

type StepButtonProps = {
  icon: 'minus' | 'plus';
  label: string;
  disabled: boolean;
  onPress: () => void;
};

function StepButton({ icon, label, disabled, onPress }: StepButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={[styles.step, disabled && styles.stepDisabled]}
    >
      <Icon name={icon} size={16} color={colors.primary} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  photo: {
    height: 120,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.brandBlueSoft,
  },
  info: { gap: 6, marginBottom: 4 },
  name: { fontFamily: fonts.extraBold, fontSize: 21, lineHeight: 29, color: colors.text },
  badges: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  available: {
    overflow: 'hidden',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
    fontFamily: fonts.bold,
    fontSize: 12,
    lineHeight: 17,
    color: colors.success,
    backgroundColor: colors.successSoft,
  },
  wait: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  description: { fontFamily: fonts.regular, fontSize: 14, lineHeight: 21, color: colors.text },
  small: { fontFamily: fonts.regular, fontSize: 12, lineHeight: 18, color: colors.textMuted },
  label: { fontFamily: fonts.bold, fontSize: 14, lineHeight: 21, color: colors.text },
  optional: { fontFamily: fonts.regular, color: colors.textMuted },
  input: {
    minHeight: 72,
    marginTop: 8,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    textAlignVertical: 'top',
    fontFamily: fonts.regular,
    fontSize: 14,
    color: colors.text,
  },
  footer: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  stepper: {
    height: 48,
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
  },
  step: { width: 38, height: 46, alignItems: 'center', justifyContent: 'center' },
  stepDisabled: { opacity: 0.35 },
  quantity: {
    minWidth: 22,
    textAlign: 'center',
    fontFamily: fonts.bold,
    fontSize: 15,
    lineHeight: 22,
    color: colors.primary,
  },
  add: { flex: 1 },
});
