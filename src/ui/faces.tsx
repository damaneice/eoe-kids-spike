import { Pressable, StyleSheet, useWindowDimensions, View } from "react-native";
import Svg, { Path, SvgXml } from "react-native-svg";
import type { AgeGroup, Level } from "@/domain/types";
import { FACES } from "./face-art";
import { labels } from "./strings";
import { AppText } from "./text";
import { colors, fonts } from "./theme";

const LEVELS: Level[] = ["easy", "slow", "hard", "refused"];

/** Past this text size, four pictures in a row leave no room for their words. */
const TWO_BY_TWO_SCALE = 1.3;

interface Props {
  ageGroup: AgeGroup;
  picked: Level | null;
  onPick: (level: Level) => void;
}

/** The four Teddy pictures. The picked one gets a dark edge and a check mark. */
export function Faces({ ageGroup, picked, onPick }: Props) {
  const { fontScale } = useWindowDimensions();
  const names = labels.level[ageGroup];
  return (
    <View style={styles.row}>
      {LEVELS.map((level) => {
        const on = level === picked;
        return (
          <Pressable
            key={level}
            accessibilityRole="button"
            accessibilityLabel={names[level]}
            accessibilityState={{ selected: on }}
            onPress={() => onPick(level)}
            style={[
              styles.face,
              fontScale > TWO_BY_TWO_SCALE ? styles.half : styles.quarter,
              on && styles.on,
            ]}
          >
            <SvgXml xml={FACES[ageGroup][level]} width={68} height={85} />
            <AppText style={styles.label}>{names[level]}</AppText>
            {on && (
              <View style={styles.badge}>
                <Svg width={16} height={16} viewBox="0 0 20 20">
                  <Path
                    d="M4 10.5 L8.5 15 L16 6"
                    fill="none"
                    stroke={colors.picked}
                    strokeWidth={3.4}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </Svg>
              </View>
            )}
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  face: {
    alignItems: "center",
    gap: 6,
    paddingTop: 8,
    paddingBottom: 10,
    borderWidth: 2,
    borderColor: colors.divider,
    borderRadius: 18,
    backgroundColor: colors.card,
  },
  quarter: { flex: 1 },
  half: { flexGrow: 1, flexBasis: "40%" },
  on: { borderColor: colors.ink },
  label: { fontFamily: fonts.bold, fontSize: 15, lineHeight: 18, textAlign: "center" },
  badge: {
    position: "absolute",
    top: -9,
    right: -7,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: colors.ink,
    alignItems: "center",
    justifyContent: "center",
  },
});
