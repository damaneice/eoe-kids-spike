import { Pressable, StyleSheet, View } from "react-native";
import { reminders as words } from "./strings";
import { AppText } from "./text";
import { colors, fonts } from "./theme";

interface OnOffProps {
  label: string;
  on: boolean;
  onPress: () => void;
}

/** A switch that says On or Off, so it never depends on color. */
export function OnOff({ label, on, onPress }: OnOffProps) {
  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityLabel={label}
      accessibilityState={{ checked: on }}
      onPress={onPress}
      style={[styles.track, on && styles.trackOn]}
    >
      <AppText maxFontSizeMultiplier={1.6} style={[styles.word, on && styles.wordOn]}>
        {on ? words.on : words.off}
      </AppText>
      <View style={[styles.knob, on && styles.knobOn]} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  track: {
    minWidth: 80,
    minHeight: 46,
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 6,
    paddingHorizontal: 7,
    borderWidth: 2,
    borderColor: colors.ink,
    borderRadius: 23,
    backgroundColor: colors.card,
  },
  trackOn: { flexDirection: "row", backgroundColor: colors.ink },
  word: { fontFamily: fonts.bold, fontSize: 15, lineHeight: 20 },
  wordOn: { color: colors.card },
  knob: { width: 28, height: 28, borderRadius: 14, backgroundColor: colors.boxEdge },
  knobOn: { backgroundColor: colors.picked },
});
