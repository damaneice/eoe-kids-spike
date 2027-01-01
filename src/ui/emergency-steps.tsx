import type { ReactNode } from "react";
import { Pressable, ScrollView, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { LinkButton } from "./buttons";
import { call } from "./call";
import { emergency } from "./strings";
import { AppText } from "./text";
import { colors, fonts } from "./theme";

interface Props {
  onClose: () => void;
  teen?: boolean;
  /** The family's own plan and what comes after it. */
  children?: ReactNode;
}

/**
 * What to do right now. Uses no saved data, network or loaded files, so it always works. Its words
 * and order need clinical review before they change.
 */
export function EmergencySteps({ onClose, teen = false, children }: Props) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.screen, { paddingTop: insets.top }]}>
      <ScrollView contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 20 }]}>
        <View style={styles.top}>
          <AppText variant="title" style={styles.title}>
            {emergency.title}
          </AppText>
          <LinkButton label={emergency.close} onPress={onClose} />
        </View>

        {teen && <AppText style={styles.alone}>{emergency.teenAlone}</AppText>}

        <View style={styles.call}>
          <AppText variant="heading" style={styles.callHeading}>
            {emergency.call911Heading}
          </AppText>
          <Bullets items={emergency.call911Signs} light />
          <Pressable
            accessibilityRole="button"
            onPress={() => void call("911")}
            style={({ pressed }) => [styles.callButton, pressed && styles.pressed]}
          >
            <AppText style={styles.callLabel}>{emergency.call911}</AppText>
          </Pressable>
          <AppText variant="strong" style={styles.choking}>
            {emergency.choking}
          </AppText>
        </View>

        <View style={styles.er}>
          <AppText variant="heading">{emergency.erHeading}</AppText>
          <Bullets items={emergency.erSigns} />
        </View>

        <AppText style={styles.littleOnes}>
          <AppText style={styles.lead}>{emergency.littleOnesLead}</AppText>
          {emergency.littleOnes}
        </AppText>

        {children}
      </ScrollView>
    </View>
  );
}

function Bullets({ items, light = false }: { items: string[]; light?: boolean }) {
  const ink = { color: light ? colors.card : colors.ink };
  return (
    <View style={styles.bullets}>
      {items.map((item) => (
        <View key={item} style={styles.bullet}>
          <AppText variant="strong" style={ink} accessible={false} importantForAccessibility="no">
            •
          </AppText>
          <AppText variant="strong" style={[styles.bulletText, ink]}>
            {item}
          </AppText>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.card },
  content: { paddingTop: 4, paddingHorizontal: 16, gap: 14 },
  top: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  title: { flexShrink: 1 },
  alone: { fontFamily: fonts.bold, fontSize: 19 },
  call: { borderRadius: 24, backgroundColor: colors.emergency, padding: 18, gap: 10 },
  callHeading: { color: colors.card, fontSize: 23, lineHeight: 27 },
  callButton: {
    minHeight: 56,
    borderRadius: 28,
    backgroundColor: colors.card,
    alignItems: "center",
    justifyContent: "center",
  },
  callLabel: { color: colors.emergencyInk, fontFamily: fonts.bold, fontSize: 21, lineHeight: 26 },
  choking: { color: colors.card, fontSize: 16 },
  er: {
    borderRadius: 24,
    borderWidth: 3,
    borderColor: colors.emergency,
    paddingHorizontal: 18,
    paddingVertical: 14,
    gap: 6,
  },
  littleOnes: { fontSize: 16, marginHorizontal: 4 },
  lead: { fontFamily: fonts.bold, fontSize: 16 },
  bullets: { gap: 6 },
  bullet: { flexDirection: "row", gap: 10, paddingLeft: 6 },
  bulletText: { flex: 1 },
  pressed: { opacity: 0.75 },
});
