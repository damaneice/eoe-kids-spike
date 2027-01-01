import { router } from "expo-router";
import { Pressable, StyleSheet, useWindowDimensions, View } from "react-native";
import { tabs } from "./strings";
import { AppText } from "./text";
import { colors, fonts } from "./theme";

type Tab = "today" | "food" | "patterns" | "meds" | "more";

const TABS: Tab[] = ["today", "food", "patterns", "meds", "more"];
const PATHS = {
  food: "/food",
  patterns: "/patterns",
  meds: "/medicines",
  more: "/more",
} as const;

const PILL_PADDING = 6;
/** The five words side by side at the normal size come to 209 points. The rest is to spare. */
const WORDS_WIDTH = 216;
/** The bar's 16-point edges, less the 10 on each side the tabs take back. */
const AROUND_TABS = 12;
const MOST_SCALE = 1.4;

/** The tabs share one row, so past this size their words wouldn't fit. */
function maxScale(width: number): number {
  const room = width - AROUND_TABS - TABS.length * 2 * PILL_PADDING;
  return Math.max(1, Math.min(MOST_SCALE, room / WORDS_WIDTH));
}

/** Today stays underneath, with at most one other tab on top of it. */
function open(tab: Tab, current: Tab) {
  if (tab === current) return;
  if (tab === "today") {
    router.dismissTo("/");
    return;
  }
  const path = PATHS[tab];
  if (current === "today") {
    router.push(path);
    return;
  }
  router.replace(path);
}

export function Tabs({ current }: { current: Tab }) {
  const { width } = useWindowDimensions();
  return (
    <View accessibilityRole="tablist" accessibilityLabel={tabs.label} style={styles.row}>
      {TABS.map((id) => {
        const on = id === current;
        return (
          <Pressable
            key={id}
            accessibilityRole="tab"
            accessibilityLabel={tabs[id]}
            accessibilityState={{ selected: on }}
            onPress={() => open(id, current)}
            style={styles.tab}
          >
            <View style={[styles.pill, on && styles.pillOn]}>
              <AppText
                maxFontSizeMultiplier={maxScale(width)}
                numberOfLines={1}
                style={[styles.label, on && styles.labelOn]}
              >
                {tabs[id]}
              </AppText>
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", marginHorizontal: -10 },
  tab: { flexGrow: 1, minHeight: 48, alignItems: "center", justifyContent: "center" },
  pill: { borderRadius: 18, paddingHorizontal: PILL_PADDING, paddingVertical: 5 },
  pillOn: { backgroundColor: colors.picked },
  label: { color: colors.quiet, fontFamily: fonts.semibold, fontSize: 15, lineHeight: 20 },
  labelOn: { color: colors.ink, fontFamily: fonts.bold },
});
