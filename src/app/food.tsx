import { Redirect } from "expo-router";
import { useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { ChildButtons } from "@/ui/choices";
import { useFamily } from "@/ui/family-context";
import { FoodClueList } from "@/ui/food-clues";
import { FoodJournal } from "@/ui/food-journal";
import { Screen, SkyHeader } from "@/ui/screen";
import { common, food as words } from "@/ui/strings";
import { Tabs } from "@/ui/tabs";
import { AppText } from "@/ui/text";
import { colors, fonts } from "@/ui/theme";
import { useToday } from "@/ui/use-today";

/** The two sides share one row, so past this their words would split in the middle. */
const SWITCH_MAX_SCALE = 1.6;

type Side = "journal" | "clues";
const SIDES: Side[] = ["journal", "clues"];

/** Food (50, 51, 54, 55). */
export default function FoodScreen() {
  const { child, childList, selectChild } = useFamily();
  const today = useToday();
  const [side, setSide] = useState<Side>("journal");
  if (!child) return <Redirect href="/" />;

  return (
    <Screen
      key={side}
      action={<Tabs current="food" />}
      header={
        <SkyHeader>
          <AppText variant="bigTitle">{words.title}</AppText>
          <ChildButtons
            childList={childList}
            selectedId={child.id}
            onSelect={selectChild}
            label={common.childButtons}
          />
          <View accessibilityLabel={words.sides} style={styles.switch}>
            {SIDES.map((id) => {
              const on = id === side;
              return (
                <Pressable
                  key={id}
                  accessibilityRole="button"
                  accessibilityState={{ selected: on }}
                  onPress={() => setSide(id)}
                  style={[styles.side, on && styles.sideOn]}
                >
                  <AppText
                    maxFontSizeMultiplier={SWITCH_MAX_SCALE}
                    style={[styles.sideLabel, on && styles.sideLabelOn]}
                  >
                    {words[id]}
                  </AppText>
                </Pressable>
              );
            })}
          </View>
        </SkyHeader>
      }
    >
      <View style={styles.list}>
        {side === "journal" && <FoodJournal child={child} today={today} />}
        {side === "clues" && <FoodClueList child={child} />}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  list: { paddingHorizontal: 16, paddingTop: 18, paddingBottom: 24, gap: 14 },
  switch: { flexDirection: "row", padding: 4, borderRadius: 27, backgroundColor: colors.card },
  side: {
    flex: 1,
    minHeight: 46,
    borderRadius: 23,
    paddingHorizontal: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  sideOn: { backgroundColor: colors.ink },
  sideLabel: { fontFamily: fonts.bold, textAlign: "center" },
  sideLabelOn: { color: colors.card },
});
