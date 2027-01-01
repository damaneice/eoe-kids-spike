import { Redirect, router, useLocalSearchParams } from "expo-router";
import { Linking, StyleSheet, View } from "react-native";
import { earnsLessonBadge } from "@/domain/badges";
import { LESSONS } from "@/domain/lessons";
import { BackButton, BigButton, LinkButton } from "@/ui/buttons";
import { useFamily } from "@/ui/family-context";
import { Body, Screen, SkyHeader } from "@/ui/screen";
import { lessons as words, lessonWords } from "@/ui/strings";
import { AppText } from "@/ui/text";
import { colors, fonts } from "@/ui/theme";
import { useSay } from "@/ui/toast";
import { useSave } from "@/ui/use-save";
import { useStuckToday } from "@/ui/use-stuck-today";

/** One lesson (95). It keeps its draft tag until a clinician approves it. */
export default function Lesson() {
  const params = useLocalSearchParams<{ id: string }>();
  const { shared, update } = useFamily();
  const stuckToday = useStuckToday();
  const save = useSave();
  const say = useSay();
  const id = LESSONS.find((x) => x === params.id);
  if (!id) return <Redirect href="/lessons" />;

  const { title, paragraphs, tryThis, source, url } = lessonWords[id];
  const done = () =>
    save(async () => {
      const read = shared.lessonsRead.length + 1;
      if (!shared.lessonsRead.includes(id)) {
        await update((family) => family.readLesson(id));
        if (!stuckToday && earnsLessonBadge(read)) say(words.newBadge(read));
      }
      router.back();
    });
  const learnMore = async () => {
    try {
      await Linking.openURL(url);
    } catch (error) {
      console.warn("Couldn't open a lesson's source", error);
      say(words.linkFailed);
    }
  };

  return (
    <Screen
      action={<BigButton label={words.done} onPress={() => void done()} />}
      header={
        <SkyHeader>
          <BackButton onPress={() => router.back()} />
          <View style={styles.tag}>
            <AppText style={styles.tagLabel}>{words.draft}</AppText>
          </View>
          <AppText variant="bigTitle">{title}</AppText>
        </SkyHeader>
      }
    >
      <Body>
        {paragraphs.map((text) => (
          <AppText key={text} variant="large">
            {text}
          </AppText>
        ))}
        <View style={styles.tryThis}>
          <AppText variant="subheading">{words.tryThis}</AppText>
          <AppText variant="large">{tryThis}</AppText>
        </View>
        <View style={styles.source}>
          <AppText>{words.learnMore}</AppText>
          <LinkButton label={source} onPress={() => void learnMore()} />
        </View>
      </Body>
    </Screen>
  );
}

const styles = StyleSheet.create({
  tag: {
    alignSelf: "flex-start",
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 14,
    backgroundColor: colors.ink,
  },
  tagLabel: { color: colors.card, fontFamily: fonts.semibold, fontSize: 15, lineHeight: 20 },
  tryThis: { padding: 18, borderRadius: 24, backgroundColor: colors.card, gap: 4 },
  source: { flexDirection: "row", flexWrap: "wrap", alignItems: "center", columnGap: 6 },
});
