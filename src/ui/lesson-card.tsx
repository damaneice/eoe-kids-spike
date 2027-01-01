import { router } from "expo-router";
import { Pressable, StyleSheet } from "react-native";
import { nextLesson } from "@/domain/lessons";
import { useFamily } from "./family-context";
import { lessons as words, lessonWords } from "./strings";
import { AppText } from "./text";
import { colors, fonts } from "./theme";

/** The next unread lesson, on Today. Nothing once they've all been read. */
export function LessonCard() {
  const id = nextLesson(useFamily().shared.lessonsRead);
  if (!id) return null;
  return (
    <Pressable
      accessibilityRole="button"
      onPress={() => router.push({ pathname: "/lesson", params: { id } })}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
    >
      <AppText style={styles.tag}>{words.card}</AppText>
      <AppText variant="heading" accessibilityRole="none" style={styles.title}>
        {lessonWords[id].title}
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { padding: 18, borderRadius: 24, backgroundColor: colors.ink, gap: 2 },
  tag: { color: colors.path, fontFamily: fonts.semibold, fontSize: 15, lineHeight: 20 },
  title: { color: colors.card, fontFamily: fonts.heading },
  pressed: { opacity: 0.75 },
});
