import { Redirect, router } from "expo-router";
import { StyleSheet, useWindowDimensions, View } from "react-native";
import Svg, { Path } from "react-native-svg";
import type { Badge, BadgeId } from "@/domain/badges";
import { badgeLine, badgesFor } from "@/ui/badge-list";
import { BackButton } from "@/ui/buttons";
import { ChildButtons } from "@/ui/choices";
import { useFamily } from "@/ui/family-context";
import { Screen, SkyHeader } from "@/ui/screen";
import { badges as words, common } from "@/ui/strings";
import { Tabs } from "@/ui/tabs";
import { AppText } from "@/ui/text";
import { colors, fonts } from "@/ui/theme";

/** Two patches share a row until the text is this large. */
const ONE_COLUMN_SCALE = 1.35;

const ICONS: Record<BadgeId, string> = {
  notes: "M5 19 L6 15 L16 5 L19 8 L9 18 Z",
  lessons:
    "M12 7 C9 5 6 5 4 6 L4 18 C6 17 9 17 12 19 C15 17 18 17 20 18 L20 6 C18 5 15 5 12 7 Z M12 7 L12 19",
  medicine:
    "M6 9 L18 9 M7 9 L7 20 L17 20 L17 9 M8 4 L16 4 L16 9 L8 9 Z M12 12 L12 17 M9.5 14.5 L14.5 14.5",
  plan: "M12 3 L19 6 L19 12 C19 16 16 19 12 21 C8 19 5 16 5 12 L5 6 Z M9 12 L11.2 14.2 L15.2 9.8",
  report: "M6 3 L15 3 L19 7 L19 21 L6 21 Z M9.5 11 L15.5 11 M9.5 15 L15.5 15",
  "welcome-back": "M4 12 A8 8 0 1 0 7 6 M7 2 L7 6.5 L11.5 6.5",
};

/** Badges with a number on them once they're earned. */
const NUMBERED: BadgeId[] = ["notes", "lessons", "medicine"];

/** Badges (96). One that isn't earned yet is a pale patch with a next step, never a lock. */
export default function Badges() {
  const { child, childList, selectChild, recordOf, shared } = useFamily();
  const { fontScale } = useWindowDimensions();
  const record = child && recordOf(child.id);
  if (!record) return <Redirect href="/" />;

  return (
    <Screen
      action={<Tabs current="more" />}
      header={
        <SkyHeader>
          <BackButton onPress={() => router.back()} />
          <AppText variant="title">{words.title}</AppText>
          <AppText>{words.intro}</AppText>
          <ChildButtons
            childList={childList}
            selectedId={record.child.id}
            onSelect={selectChild}
            label={common.childButtons}
          />
        </SkyHeader>
      }
    >
      <View style={styles.list}>
        <View style={styles.grid}>
          {badgesFor(record, shared).map((badge) => (
            <Patch key={badge.id} badge={badge} wide={fontScale > ONE_COLUMN_SCALE} />
          ))}
        </View>
        <AppText>{words.promise}</AppText>
      </View>
    </Screen>
  );
}

function Patch({ badge, wide }: { badge: Badge; wide: boolean }) {
  const earned = badge.level !== null;
  const line = badgeLine(badge);
  return (
    <View
      accessible
      accessibilityLabel={`${words.names[badge.id]}. ${line}`}
      style={[styles.card, wide && styles.wide]}
    >
      <View style={[styles.patch, earned && styles.patchEarned]}>
        <View style={[styles.stitches, earned && styles.stitchesEarned]}>
          {earned && NUMBERED.includes(badge.id) && (
            <AppText maxFontSizeMultiplier={1} style={styles.number}>
              {badge.level}
            </AppText>
          )}
          {!(earned && NUMBERED.includes(badge.id)) && (
            <Svg width={30} height={30} viewBox="0 0 24 24">
              <Path
                d={ICONS[badge.id]}
                fill="none"
                stroke={colors.ink}
                strokeWidth={2.2}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </Svg>
          )}
        </View>
      </View>
      <AppText variant="subheading" accessibilityRole="none" style={styles.centered}>
        {words.names[badge.id]}
      </AppText>
      <AppText variant="small" style={styles.centered}>
        {line}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  list: { paddingHorizontal: 16, paddingTop: 18, paddingBottom: 24, gap: 16 },
  grid: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  card: {
    flexGrow: 1,
    flexBasis: "45%",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 16,
    borderRadius: 24,
    backgroundColor: colors.card,
  },
  wide: { flexBasis: "100%" },
  patch: { width: 84, height: 84, padding: 5, borderRadius: 42, backgroundColor: colors.page },
  patchEarned: { backgroundColor: colors.picked },
  stitches: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2.5,
    borderStyle: "dashed",
    borderColor: colors.boxEdge,
    borderRadius: 37,
  },
  stitchesEarned: { borderColor: colors.ink },
  number: { fontFamily: fonts.heading, fontSize: 25, lineHeight: 30 },
  centered: { textAlign: "center" },
});
