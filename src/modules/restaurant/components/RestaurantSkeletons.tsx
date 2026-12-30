import { StyleSheet, View } from 'react-native';

import { colors } from '@/core/theme/colors';
import { Skeleton, SkeletonBlock } from '@/shared/ui';

/** In the place of the white card while the restaurant loads. */
export function RestaurantInfoSkeleton() {
  return (
    <View style={styles.card}>
      <Skeleton label="Loading the restaurant" style={styles.info}>
        <View style={styles.top}>
          <SkeletonBlock width={64} height={64} radius={32} />
          <View style={styles.texts}>
            <SkeletonBlock width="70%" height={20} />
            <SkeletonBlock width="50%" height={13} />
            <SkeletonBlock width="60%" height={16} />
          </View>
        </View>
        <View style={styles.facts}>
          {[1, 2, 3, 4].map((fact) => (
            <SkeletonBlock key={fact} width={58} height={32} />
          ))}
        </View>
        <SkeletonBlock width="90%" height={13} />
        <SkeletonBlock width="55%" height={13} />
      </Skeleton>
    </View>
  );
}

/** In the place of the search, the categories and the first items while the menu loads. */
export function MenuSkeleton() {
  return (
    <Skeleton label="Loading the menu" style={styles.menu}>
      <SkeletonBlock height={46} radius={14} />
      <View style={styles.chips}>
        {[92, 130, 130].map((width, index) => (
          <SkeletonBlock key={index} width={width} height={38} radius={19} />
        ))}
      </View>
      <SkeletonBlock width={120} height={18} style={styles.title} />
      {[1, 2, 3, 4].map((item) => (
        <View key={item} style={styles.item}>
          <View style={styles.texts}>
            <SkeletonBlock width="70%" height={15} />
            <SkeletonBlock width={56} height={14} />
            <SkeletonBlock height={12} />
          </View>
          <SkeletonBlock width={96} height={40} radius={10} />
        </View>
      ))}
    </Skeleton>
  );
}

const styles = StyleSheet.create({
  card: {
    marginHorizontal: 16,
    marginTop: -56,
    padding: 16,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: colors.divider,
    backgroundColor: colors.surface,
  },
  info: { gap: 16 },
  top: { flexDirection: 'row', gap: 14 },
  texts: { flex: 1, gap: 9 },
  facts: { flexDirection: 'row', justifyContent: 'space-around' },
  menu: { marginHorizontal: 16, marginTop: 18 },
  chips: { height: 60, flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 6, overflow: 'hidden' },
  title: { marginTop: 24 },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    paddingVertical: 20,
    borderBottomWidth: 1,
    borderColor: colors.divider,
  },
});
