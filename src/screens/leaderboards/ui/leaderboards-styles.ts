import { StyleSheet } from "react-native-unistyles";

export const styles = StyleSheet.create((theme, runtime) => ({
  screen: {
    paddingTop: runtime.insets.top,
  },
  top: {
    flexDirection: "row",
    alignItems: "center",
    gap: theme.space[3],
    minHeight: theme.sizes.topBar.height,
    paddingHorizontal: theme.space[4],
  },
  title: {
    flex: 1,
    textAlign: "center",
  },
  topSpacer: {
    width: theme.sizes.touchTarget,
  },
  head: {
    gap: theme.space[3],
    paddingHorizontal: theme.space[4],
    paddingBottom: theme.space[3],
  },
  scopeRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    gap: theme.space[3],
  },
  timer: {
    flexGrow: 1,
    textAlign: "right",
    color: theme.colors.text.secondary,
  },
  message: {
    textAlign: "center",
    color: theme.colors.text.secondary,
  },
  content: {
    paddingHorizontal: theme.space[4],
    paddingBottom: runtime.insets.bottom + theme.space[7],
  },
  item: {
    paddingBottom: theme.space[2],
  },
  pinned: {
    paddingHorizontal: theme.space[4],
    paddingTop: theme.space[2],
    paddingBottom: runtime.insets.bottom + theme.space[7],
  },
  status: {
    gap: theme.space[4],
    padding: theme.space[4],
  },
  empty: {
    alignItems: "center",
    gap: theme.space[4],
    paddingTop: theme.space[9],
    paddingHorizontal: theme.space[5],
  },
  rings: {
    width: theme.sizes.radar.size / 2,
    height: theme.sizes.radar.size / 2,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: theme.radius.full,
    borderWidth: 1,
    borderColor: theme.colors.radar.ring,
  },
  ringInner: {
    width: theme.sizes.radar.size / 3,
    height: theme.sizes.radar.size / 3,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: theme.radius.full,
    borderWidth: 1,
    borderColor: theme.colors.radar.ring,
  },
  emptyTitle: {
    textAlign: "center",
  },
  skeleton: { gap: theme.space[2] },
  skeletonRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: theme.space[4],
    paddingHorizontal: theme.space[4],
    paddingVertical: theme.space[2],
    borderRadius: theme.radius.l,
    backgroundColor: theme.colors.bg.surface,
  },
  skeletonRank: {
    width: theme.sizes.daily.rankBadge,
    height: theme.sizes.daily.rankBadge,
    borderRadius: theme.radius.full,
    backgroundColor: theme.colors.bg.sunken,
  },
  skeletonAvatar: {
    width: theme.sizes.avatar.list,
    height: theme.sizes.avatar.list,
    borderRadius: theme.radius.m,
    backgroundColor: theme.colors.bg.sunken,
  },
  skeletonText: {
    height: theme.space[3],
    borderRadius: theme.radius.full,
    backgroundColor: theme.colors.bg.sunken,
  },
  skeletonName: { flex: 1, overflow: "hidden" },
  skeletonScore: { width: theme.sizes.touchTarget },
}));
