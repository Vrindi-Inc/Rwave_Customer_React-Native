import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { fonts } from '@/core/theme/brand';
import { colors } from '@/core/theme/colors';

import { Icon } from './Icon';

const weekdays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const months = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

type Props = {
  value: Date;
  /** The days that can be chosen, in order. Other days are grey. */
  days: Date[];
  onChange: (day: Date) => void;
};

const monthNumber = (date: Date) => date.getFullYear() * 12 + date.getMonth();

/** One month at a time, with arrows to the other months that have days to choose. */
export function Calendar({ value, days, onChange }: Props) {
  const [month, setMonth] = useState(() => monthNumber(value));
  const year = Math.floor(month / 12);
  const monthIndex = month % 12;

  const emptyCells = new Date(year, monthIndex, 1).getDay();
  const dayCount = new Date(year, monthIndex + 1, 0).getDate();
  const enabled = new Set(days.map((day) => day.toDateString()));

  return (
    <View style={styles.calendar}>
      <View style={styles.header}>
        <Arrow
          icon="back"
          label="Previous month"
          disabled={month <= monthNumber(days[0])}
          onPress={() => setMonth(month - 1)}
        />
        <Text style={styles.month} accessibilityRole="header">
          {months[monthIndex]} {year}
        </Text>
        <Arrow
          icon="chevronRight"
          label="Next month"
          disabled={month >= monthNumber(days[days.length - 1])}
          onPress={() => setMonth(month + 1)}
        />
      </View>
      <View style={styles.grid}>
        {weekdays.map((name) => (
          <Text key={name} style={[styles.cell, styles.weekday]}>
            {name}
          </Text>
        ))}
        {Array.from({ length: emptyCells }, (_, i) => (
          <View key={`empty${i}`} style={styles.cell} />
        ))}
        {Array.from({ length: dayCount }, (_, i) => {
          const day = new Date(year, monthIndex, i + 1);
          const isEnabled = enabled.has(day.toDateString());
          const isSelected = day.toDateString() === value.toDateString();
          return (
            <Pressable
              key={i}
              accessibilityRole="button"
              accessibilityLabel={`${weekdays[day.getDay()]}, ${months[monthIndex]} ${i + 1}`}
              accessibilityState={{ selected: isSelected, disabled: !isEnabled }}
              disabled={!isEnabled}
              onPress={() => onChange(day)}
              style={[styles.cell, styles.dayCell]}
            >
              {({ pressed }) => (
                <View style={[styles.day, pressed && styles.pressed, isSelected && styles.selected]}>
                  <Text
                    style={[
                      styles.dayText,
                      !isEnabled && styles.disabledText,
                      isSelected && styles.selectedText,
                    ]}
                  >
                    {i + 1}
                  </Text>
                </View>
              )}
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

type ArrowProps = {
  icon: 'back' | 'chevronRight';
  label: string;
  disabled: boolean;
  onPress: () => void;
};

function Arrow({ icon, label, disabled, onPress }: ArrowProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={styles.arrow}
    >
      <Icon name={icon} size={18} color={disabled ? colors.border : colors.text} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  calendar: {
    paddingHorizontal: 6,
    paddingBottom: 6,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.divider,
    backgroundColor: colors.surface,
  },
  header: { flexDirection: 'row', alignItems: 'center' },
  arrow: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  month: {
    flex: 1,
    textAlign: 'center',
    fontFamily: fonts.bold,
    fontSize: 14,
    lineHeight: 20,
    color: colors.text,
  },
  grid: { flexDirection: 'row', flexWrap: 'wrap' },
  // Seven columns. A little under 1/7, so rounding never pushes Saturday to the next line.
  cell: { width: '14.28%' },
  weekday: {
    paddingBottom: 4,
    textAlign: 'center',
    fontFamily: fonts.regular,
    fontSize: 11,
    lineHeight: 16,
    color: colors.textMuted,
  },
  dayCell: { height: 42, alignItems: 'center', justifyContent: 'center' },
  day: { width: 36, height: 36, alignItems: 'center', justifyContent: 'center', borderRadius: 18 },
  pressed: { backgroundColor: colors.pressed },
  selected: { backgroundColor: colors.brandBlue },
  dayText: { fontFamily: fonts.bold, fontSize: 13, lineHeight: 19, color: colors.text },
  disabledText: { fontFamily: fonts.regular, color: colors.border },
  selectedText: { color: colors.surface },
});
