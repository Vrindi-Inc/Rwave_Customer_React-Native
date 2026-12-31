import { StyleSheet, Text, View } from "react-native";

import { fonts } from "@/core/theme/brand";
import { colors } from "@/core/theme/colors";
import type { OrderCharges } from "@/shared/contracts/cart";
import { money } from "@/shared/utils/money";

import type { Bill } from "../models/bill";

type Props = { bill: Bill; charges: OrderCharges; currency: string };

/** Every part of the price, and the total. */
export function BillDetails({ bill, charges, currency }: Props) {
  const amount = (value: number | "unknown") =>
    value === "unknown" ? "At checkout" : money(currency, value);

  return (
    <View style={styles.card}>
      <Text style={styles.title} accessibilityRole="header">
        Bill details
      </Text>
      <BillRow label="Item total" value={amount(bill.itemTotal)} />
      {bill.deliveryFee !== null && (
        <BillRow
          label="Delivery fee"
          value={amount(bill.deliveryFee)}
          hint={
            bill.deliveryFee === "unknown"
              ? "Depends on the distance"
              : undefined
          }
        />
      )}
      <BillRow
        label="Tax"
        value={amount(bill.tax)}
        hint={
          charges.taxRate === null
            ? undefined
            : `${charges.state} ${charges.taxRate}% on food`
        }
      />
      <View style={styles.line} />
      <View style={styles.row} accessible>
        <Text style={[styles.total, styles.label]}>{bill.totalLabel}</Text>
        <Text style={styles.total}>{money(currency, bill.total)}</Text>
      </View>
    </View>
  );
}

function BillRow({
  label,
  value,
  hint,
}: {
  label: string;
  value: string;
  hint?: string;
}) {
  return (
    <View style={styles.row} accessible>
      <View style={styles.label}>
        <Text style={styles.text}>{label}</Text>
        {hint && <Text style={styles.hint}>{hint}</Text>}
      </View>
      <Text style={styles.text}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: 12,
    marginTop: 16,
    padding: 16,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.divider,
    backgroundColor: colors.surface,
  },
  title: {
    fontFamily: fonts.extraBold,
    fontSize: 15,
    lineHeight: 21,
    color: colors.text,
  },
  row: { flexDirection: "row", gap: 12 },
  label: { flex: 1 },
  text: {
    fontFamily: fonts.regular,
    fontSize: 14,
    lineHeight: 20,
    color: colors.text,
  },
  hint: {
    fontFamily: fonts.regular,
    fontSize: 12,
    lineHeight: 17,
    color: colors.textMuted,
  },
  line: {
    borderTopWidth: 1,
    borderStyle: "dashed",
    borderColor: colors.border,
  },
  total: {
    fontFamily: fonts.extraBold,
    fontSize: 16,
    lineHeight: 23,
    color: colors.text,
  },
});
