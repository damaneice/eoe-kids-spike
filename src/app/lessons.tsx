import { router } from "expo-router";
import { Pressable, StyleSheet, View } from "react-native";
import { LESSONS } from "@/domain/lessons";
import { BackButton } from "@/ui/buttons";
import { useFamily } from "@/ui/family-context";
import { Screen, SkyHeader } from "@/ui/screen";
import { lessons as words, lessonWords } from "@/ui/strings";
import { Tabs } from "@/ui/tabs";
import { AppText } from "@/ui/text";
import { colors, fonts } from "@/ui/theme";

/** 1-minute lessons (94). */
export default function Lessons() {
  const { lessonsRead } = useFamily().shared;
  return (
    <Screen
      action={<Tabs current="more" />}
      header={
        <SkyHeader>
          <BackButton onPress={() => router.back()} />
          <AppText variant="title">{words.title}</AppText>
          <AppText>
            {words.progress(lessonsRead.length, LESSONS.length)} {words.allDrafts}
          </AppText>
        </SkyHeader>
      }
    >
      <View style={styles.list}>
        {LESSONS.map((id, i) => {
          const read = lessonsRead.includes(id);
          const { title } = lessonWords[id];
          return (
            <Pressable
              key={id}
              accessibilityRole="button"
              accessibilityLabel={`${i + 1}. ${title}${read ? `, ${words.read}` : ""}`}
              onPress={() => router.push({ pathname: "/lesson", params: { id } })}
              style={({ pressed }) => [styles.row, pressed && styles.pressed]}
            >
              <View style={[styles.number, read && styles.numberRead]}>
                <AppText maxFontSizeMultiplier={1.3} style={styles.numberLabel}>
                  {read ? "✓" : i + 1}
                </AppText>
              </View>
              <AppText variant="subheading" accessibilityRole="none" style={styles.title}>
                {title}
              </AppText>
            </Pressable>
          );
        })}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  list: { paddingHorizontal: 16, paddingTop: 18, paddingBottom: 24, gap: 10 },
  row: {
    minHeight: 60,
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 22,
    backgroundColor: colors.card,
  },
  number: {
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 20,
    backgroundColor: colors.path,
  },
  numberRead: { backgroundColor: colors.picked },
  numberLabel: { fontFamily: fonts.bold },
  title: { flex: 1 },
  pressed: { opacity: 0.75 },
});
