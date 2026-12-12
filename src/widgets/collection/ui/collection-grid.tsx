import { useTranslation } from "react-i18next";
import { Pressable, View } from "react-native";
import { useUnistyles } from "react-native-unistyles";

import { OfferPreview } from "@entities/item";
import type { InventoryEntry, Loadout } from "@entities/item";
import { Gradient } from "@shared/ui/gradient";
import { Text } from "@shared/ui/text";

import { COLLECTION_SLOTS, equippedEntryOf } from "../model/collection-slots";
import type { CollectionSlot } from "../model/collection-slots";
import { swatchOf } from "../model/swatch-of";

import { styles } from "./collection-grid-styles";

interface ICollectionGrid {
  loadout: Loadout;
  inventory: readonly InventoryEntry[];
  onSlotPress: (slot: CollectionSlot) => void;
}

const CollectionGrid = ({ loadout, inventory, onSlotPress }: ICollectionGrid) => {
  const { t } = useTranslation();
  const { theme, rt } = useUnistyles();
  const skinTheme = rt.themeName === "light" ? "light" : "dark";

  return (
    <View style={styles.grid}>
      {COLLECTION_SLOTS.map((slot) => {
        const equipped = equippedEntryOf(slot, loadout, inventory);
        const label = t(`profile.slots.${slot}`);
        const swatch = swatchOf(slot, equipped?.item.skin, skinTheme);
        return (
          <Pressable
            key={slot}
            testID={`collection-${slot}`}
            accessibilityRole="button"
            accessibilityLabel={t("profile.slotLabel", {
              slot: label,
              item: equipped?.item.name ?? t("profile.default"),
            })}
            onPress={() => onSlotPress(slot)}
            style={({ pressed }) => [styles.tile, pressed && styles.pressed]}
          >
            <View style={styles.swatch}>
              {swatch === null ? (
                <OfferPreview
                  preview={equipped?.item.preview ?? ""}
                  profileTextures={equipped?.item.profileTextures}
                  rarity={equipped?.item.rarity ?? "common"}
                  slot={slot}
                />
              ) : (
                <Gradient {...swatch} radius={theme.radius.s} />
              )}
            </View>
            <Text variant="caption" style={styles.label} numberOfLines={2}>
              {label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
};

export default CollectionGrid;
