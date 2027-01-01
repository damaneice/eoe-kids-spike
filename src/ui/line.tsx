import type { ReactNode } from "react";
import {
  StyleSheet,
  useWindowDimensions,
  View,
  type StyleProp,
  type ViewStyle,
} from "react-native";

/** Past this text size, words beside a button get so narrow that they split in the middle. */
const STACKED_SCALE = 1.6;

/** Words with a button beside them, or under them when the text is large. */
export function Line({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  const { fontScale } = useWindowDimensions();
  return (
    <View style={[style, fontScale > STACKED_SCALE ? styles.stacked : styles.line]}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  line: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
  },
  stacked: { alignItems: "flex-start", gap: 8 },
});
