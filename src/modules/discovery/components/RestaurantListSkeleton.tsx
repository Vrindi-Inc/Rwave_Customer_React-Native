import { StyleSheet, View } from 'react-native';

import { colors } from '@/core/theme/colors';
import { Skeleton, SkeletonBlock } from '@/shared/ui';

/** Shown on Home while the restaurants load. It has the same shape as the real cards. */
export function RestaurantListSkeleton() {
  return (
    <Skeleton label="Loading the restaurants">
      <CitySkeleton />
      <CitySkeleton />
    </Skeleton>
  );
}

function CitySkeleton() {
  return (
    <>
      <SkeletonBlock width={150} height={16} style={styles.city} />
      <View style={styles.card}>
        <SkeletonBlock height={150} radius={0} />
        <View style={styles.body}>
          <SkeletonBlock width={54} height={54} radius={27} style={styles.logo} />
          <View style={styles.texts}>
            <SkeletonBlock width="65%" height={16} />
            <SkeletonBlock width="45%" height={12} />
            <SkeletonBlock width="35%" height={12} />
          </View>
        </View>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  city: { marginTop: 16, marginBottom: 13 },
  card: {
    overflow: 'hidden',
    marginBottom: 10,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: colors.divider,
    backgroundColor: colors.surface,
  },
  body: { flexDirection: 'row', gap: 12, paddingHorizontal: 14, paddingBottom: 16 },
  logo: { marginTop: -18, borderWidth: 2, borderColor: colors.surface },
  texts: { flex: 1, gap: 8, paddingTop: 14 },
});
