import { View } from "react-native";

import { SkeletonShimmer } from "@shared/ui/skeleton-shimmer";

import { styles } from "./leaderboards-styles";

const SKELETON_ROWS = ["first", "second", "third", "fourth", "fifth"] as const;
const LeaderboardsSkeleton = () => (
  <View
    testID="leaderboards-skeleton"
    accessibilityElementsHidden
    importantForAccessibility="no-hide-descendants"
    style={styles.skeleton}
  >
    {SKELETON_ROWS.map((key) => (
      <View key={key} style={styles.skeletonRow}>
        <View style={styles.skeletonRank} />
        <View style={styles.skeletonAvatar} />
        <View style={[styles.skeletonText, styles.skeletonName]}>
          <SkeletonShimmer />
        </View>
        <View style={[styles.skeletonText, styles.skeletonScore]} />
      </View>
    ))}
  </View>
);

export default LeaderboardsSkeleton;
