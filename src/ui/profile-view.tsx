import type { ReactNode } from "react";
import { StyleSheet, View } from "react-native";
import { SvgXml } from "react-native-svg";
import type { SetupAnswers } from "@/domain/types";
import { eatingProfile } from "./eating-profile";
import { Note, Screen, SkyHeader } from "./screen";
import { profile } from "./strings";
import { TEDDY_WAVING } from "./teddy-art";
import { AppText } from "./text";
import { colors } from "./theme";

interface Props {
  name: string;
  answers: SetupAnswers;
  back?: ReactNode;
  action: ReactNode;
  footer?: ReactNode;
  duringSetup?: boolean;
}

/** Your eating profile (43). */
export function ProfileView({ name, answers, back, action, footer, duringSetup }: Props) {
  const p = eatingProfile(answers);
  return (
    <Screen
      emergencyFrom={duringSetup ? "setup" : undefined}
      action={action}
      header={
        <SkyHeader>
          {back}
          <View style={styles.top}>
            <View style={styles.heading}>
              <AppText variant="title">{profile.title(name)}</AppText>
              <AppText variant="small" style={styles.tag}>
                {profile.tag}
              </AppText>
            </View>
            <SvgXml xml={TEDDY_WAVING} width={96} height={120} />
          </View>
          <View style={styles.overlap} />
        </SkyHeader>
      }
    >
      <View style={styles.cards}>
        <View style={styles.ask}>
          <AppText variant="cardTitle" style={styles.light}>
            {profile.ask}
          </AppText>
          {p.ask.map((line) => (
            <View key={line} style={styles.bullet}>
              <AppText style={styles.light} accessible={false} importantForAccessibility="no">
                •
              </AppText>
              <AppText style={[styles.light, styles.bulletText]}>{line}</AppText>
            </View>
          ))}
        </View>
        <Answer heading={profile.noticed} text={p.noticed} />
        <Answer heading={profile.easier} text={p.easier} note={profile.easierNote} />
        <Answer heading={profile.care} text={p.care} />
        <Answer heading={profile.goal} text={p.goal} />
        {p.severeAllergy && <Note safety>{profile.allergy}</Note>}
        <AppText variant="small" style={styles.disclaimer}>
          {profile.disclaimer}
        </AppText>
        {footer}
      </View>
    </Screen>
  );
}

function Answer({ heading, text, note }: { heading: string; text: string; note?: string }) {
  if (!text) return null;
  return (
    <View style={styles.card}>
      <AppText variant="subheading">{heading}</AppText>
      <AppText>{text}</AppText>
      {note && (
        <AppText variant="strong" style={styles.note}>
          {note}
        </AppText>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  top: { flexDirection: "row", alignItems: "flex-end", gap: 12 },
  heading: { flex: 1, alignItems: "flex-start", gap: 8, paddingBottom: 8 },
  tag: {
    backgroundColor: colors.ink,
    color: colors.card,
    borderRadius: 14,
    overflow: "hidden",
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  overlap: { height: 24 },
  cards: { marginTop: -40, paddingHorizontal: 16, paddingBottom: 24, gap: 14 },
  ask: { backgroundColor: colors.ink, borderRadius: 24, padding: 18, gap: 10 },
  light: { color: colors.card },
  bullet: { flexDirection: "row", gap: 10 },
  bulletText: { flex: 1 },
  card: { backgroundColor: colors.card, borderRadius: 24, padding: 18, gap: 6 },
  note: { fontSize: 16 },
  disclaimer: { marginHorizontal: 4 },
});
