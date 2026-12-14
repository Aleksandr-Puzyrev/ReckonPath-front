import { View } from "react-native";

import { SkeletonShimmer } from "@shared/ui/skeleton-shimmer";

import { styles } from "./shop-grid-skeleton-styles";

const ROWS = [0, 1] as const;

const ShopGridSkeleton = () => (
  <View
    testID="shop-grid-skeleton"
    style={styles.grid}
    accessibilityElementsHidden
    importantForAccessibility="no-hide-descendants"
  >
    {ROWS.map((row) => (
      <View key={row} style={styles.row}>
        <View style={styles.card}>
          <SkeletonShimmer />
        </View>
        <View style={styles.card}>
          <SkeletonShimmer />
        </View>
      </View>
    ))}
  </View>
);

export default ShopGridSkeleton;
