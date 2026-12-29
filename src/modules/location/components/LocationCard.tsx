import { StyleSheet, Text, View } from "react-native";

import { fonts } from "@/core/theme/brand";
import { colors } from "@/core/theme/colors";
import { Button, Icon } from "@/shared/ui";

import { useCurrentLocation } from "../hooks/useCurrentLocation";
import { useLocation } from "../hooks/useLocation";
import { LocationProblemText } from "./LocationProblemText";

/** Shown on Home until the customer sets a location. */
export function LocationCard() {
  const isSet = useLocation((state) => state.selected !== null);
  const openSheet = useLocation((state) => state.openSheet);
  const { find, isFinding, problem } = useCurrentLocation();

  if (isSet) return null;

  return (
    <View style={styles.card}>
      <View style={styles.icon}>
        <Icon name="pin" size={20} color={colors.surface} />
      </View>
      <View style={styles.body}>
        <Text style={styles.title}>Location not set</Text>
        <Text style={styles.text}>
          Add your location to see stores near you, with distance.
        </Text>
        <View style={styles.buttons}>
          <Button
            size="small"
            title="Use current location"
            onPress={find}
            loading={isFinding}
          />
          <Button
            size="small"
            variant="outline"
            title="Enter location"
            onPress={openSheet}
          />
        </View>
        <LocationProblemText problem={problem} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    gap: 12,
    padding: 16,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: colors.divider,
    backgroundColor: colors.surface,
    backgroundImage: `linear-gradient(135deg, ${colors.brandBlueSoft} 0%, ${colors.surface} 70%)`,
  },
  icon: {
    width: 42,
    height: 42,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 12,
    backgroundColor: colors.brandBlue,
  },
  body: { flex: 1, gap: 10 },
  title: {
    fontFamily: fonts.bold,
    fontSize: 15,
    lineHeight: 21,
    color: colors.text,
  },
  text: {
    marginTop: -8,
    fontFamily: fonts.regular,
    fontSize: 12,
    lineHeight: 17,
    color: colors.textMuted,
  },
  buttons: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
});
