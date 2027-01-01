import { Pressable, StyleSheet, View } from "react-native";
import { SvgXml } from "react-native-svg";
import type { ShotSpot } from "@/domain/medicine";
import { labels, shotForm } from "./strings";
import { TEDDY_SPOTS } from "./teddy-art";
import { AppText } from "./text";
import { colors, fonts } from "./theme";

/** Teddy faces the family, so the child's own right is on the left of the picture. */
const SPOTS: { id: ShotSpot; left: number; top: number; side: "L" | "R" }[] = [
  { id: "right-arm", left: 47, top: 143, side: "R" },
  { id: "left-arm", left: 207, top: 143, side: "L" },
  { id: "right-belly", left: 91, top: 168, side: "R" },
  { id: "left-belly", left: 163, top: 168, side: "L" },
  { id: "right-thigh", left: 88, top: 242, side: "R" },
  { id: "left-thigh", left: 166, top: 242, side: "L" },
];

interface ShotSpotsProps {
  picked: ShotSpot | null;
  lastUsed: ShotSpot | null;
  onPick: (spot: ShotSpot) => void;
}

/** Six spots on Teddy. Last time's has a dashed edge, and the picked one a check mark. */
export function ShotSpots({ picked, lastUsed, onPick }: ShotSpotsProps) {
  return (
    <View style={styles.teddy}>
      <SvgXml xml={TEDDY_SPOTS} width={300} height={330} />
      {SPOTS.map(({ id, left, top, side }) => {
        const on = id === picked;
        const name = labels.shotSpot[id];
        return (
          <Pressable
            key={id}
            accessibilityRole="button"
            accessibilityLabel={id === lastUsed ? shotForm.usedLast(name) : name}
            accessibilityState={{ selected: on }}
            onPress={() => onPick(id)}
            style={[
              styles.spot,
              { left, top },
              id === lastUsed && !on && styles.last,
              on && styles.on,
            ]}
          >
            <AppText maxFontSizeMultiplier={1.2} style={styles.side}>
              {on ? "✓" : side}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  teddy: { width: 300, height: 330, alignSelf: "center" },
  spot: {
    position: "absolute",
    width: 46,
    height: 46,
    borderWidth: 3,
    borderColor: colors.ink,
    borderRadius: 23,
    backgroundColor: colors.card,
    alignItems: "center",
    justifyContent: "center",
  },
  last: { borderStyle: "dashed" },
  on: { backgroundColor: colors.picked },
  side: { fontFamily: fonts.bold, fontSize: 18 },
});
