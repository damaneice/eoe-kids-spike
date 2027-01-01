import {
  createContext,
  use,
  useEffect,
  useRef,
  useState,
  type ComponentRef,
  type PropsWithChildren,
  type ReactNode,
} from "react";
import {
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { RedButton, type EmergencyFrom } from "./buttons";
import { AppText } from "./text";
import { colors, fonts } from "./theme";
import { Toast, useClearToast } from "./toast";

type FieldView = ComponentRef<typeof View>;

/** Says which box is being typed in, so it can be kept in sight. Null when it's done. */
const TypingContext = createContext<(field: FieldView | null) => void>(() => {});

/** Long enough for the keyboard to finish opening. */
const KEYBOARD_MS = 350;

/** Android only says so once the keyboard has moved. */
const KEYBOARD =
  Platform.OS === "android"
    ? ({ shown: "keyboardDidShow", hidden: "keyboardDidHide" } as const)
    : ({ shown: "keyboardWillShow", hidden: "keyboardWillHide" } as const);

function useKeyboardOpen(): boolean {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const shown = Keyboard.addListener(KEYBOARD.shown, () => setOpen(true));
    const hidden = Keyboard.addListener(KEYBOARD.hidden, () => setOpen(false));
    return () => {
      shown.remove();
      hidden.remove();
    };
  }, []);
  return open;
}

interface ScreenProps extends PropsWithChildren {
  /** The part at the top, drawn under the status bar. */
  header?: ReactNode;
  /** This screen's main button or the tabs, below any red button. */
  action?: ReactNode;
  background?: string;
  /** Shows the red button. Only check-in, setup and the screen for unreadable notes have it. */
  emergencyFrom?: EmergencyFrom;
  /** A question that has to be answered before anything else on the screen. */
  overlay?: ReactNode;
}

/** Every screen but the emergency one: content that scrolls above a bar that doesn't. */
export function Screen({
  header,
  action,
  background,
  emergencyFrom,
  overlay,
  children,
}: ScreenProps) {
  const insets = useSafeAreaInsets();
  const clearToast = useClearToast();
  const keyboardOpen = useKeyboardOpen();
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  const scrolled = useRef(0);
  const typingIn = useRef<FieldView>(null);
  const showField = () =>
    typingIn.current?.measureInWindow((_x, y) =>
      scroll.current?.scrollTo({ y: Math.max(0, scrolled.current + y - insets.top - 12) }),
    );
  const showFieldSoon = () => setTimeout(showField, KEYBOARD_MS);
  const setTyping = (field: FieldView | null) => {
    typingIn.current = field;
    if (field) showFieldSoon();
  };
  // Android's screen reader would otherwise read what's behind the question.
  const behind = overlay ? "no-hide-descendants" : "auto";
  return (
    <KeyboardAvoidingView
      behavior="padding"
      onTouchStart={clearToast}
      style={[styles.screen, { backgroundColor: background ?? colors.page }]}
    >
      <View style={[{ height: insets.top }, header !== undefined && styles.skyTop]} />
      <ScrollView
        ref={scroll}
        importantForAccessibility={behind}
        style={styles.scroll}
        // A slow phone can still be making room for the keyboard after the first try.
        onLayout={showFieldSoon}
        onScroll={(e) => {
          scrolled.current = e.nativeEvent.contentOffset.y;
        }}
        scrollEventThrottle={16}
        keyboardShouldPersistTaps="handled"
        bounces={false}
      >
        <TypingContext value={setTyping}>
          {header}
          {children}
        </TypingContext>
      </ScrollView>
      <Toast />
      {(emergencyFrom || action) && (
        <View
          importantForAccessibility={behind}
          style={[styles.bar, { paddingBottom: keyboardOpen ? 10 : Math.max(insets.bottom, 14) }]}
        >
          {emergencyFrom && <RedButton from={emergencyFrom} />}
          {action}
        </View>
      )}
      {overlay}
    </KeyboardAvoidingView>
  );
}

/** `clear` leaves out the blue, for a header that draws its own background. */
export function SkyHeader({ clear, children }: PropsWithChildren<{ clear?: boolean }>) {
  return <View style={[styles.sky, !clear && styles.skyTop]}>{children}</View>;
}

export function Body({ children }: PropsWithChildren) {
  return <View style={styles.body}>{children}</View>;
}

export function Section({ children }: PropsWithChildren) {
  return <View style={styles.section}>{children}</View>;
}

interface NoteProps {
  children: string;
  /** A red edge, for safety notes only. */
  safety?: boolean;
}

export function Note({ children, safety = false }: NoteProps) {
  return (
    <View
      accessibilityLiveRegion="polite"
      style={[styles.note, safety ? styles.safety : styles.plainNote]}
    >
      <AppText variant="strong">{children}</AppText>
    </View>
  );
}

/** For a doctor's or clinic's words. Turned off so the phone never rewords them. */
export const AS_TYPED = { autoCorrect: false, spellCheck: false } as const;

interface FieldProps {
  label: string;
  /** A short line under the label. */
  intro?: string;
  value: string;
  onChange: (value: string) => void;
  /** Extra settings for the box, such as its keyboard. */
  box?: React.ComponentProps<typeof TextInput>;
}

export function Field({ label, intro, value, onChange, box }: FieldProps) {
  const setTyping = use(TypingContext);
  const field = useRef<FieldView>(null);
  return (
    <View ref={field} style={styles.section}>
      <AppText variant="subheading" accessibilityRole="none">
        {label}
      </AppText>
      {intro && <AppText variant="small">{intro}</AppText>}
      <TextInput
        accessibilityLabel={label}
        value={value}
        onChangeText={onChange}
        onFocus={() => setTyping(field.current)}
        onBlur={() => setTyping(null)}
        placeholderTextColor={colors.placeholder}
        {...box}
        style={[styles.box, box?.multiline && styles.tallBox]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  scroll: { flex: 1 },
  bar: {
    backgroundColor: colors.card,
    borderTopWidth: 1,
    borderTopColor: colors.divider,
    paddingTop: 10,
    paddingHorizontal: 16,
    gap: 10,
  },
  skyTop: { backgroundColor: colors.sky },
  sky: {
    paddingTop: 8,
    paddingHorizontal: 20,
    paddingBottom: 22,
    gap: 8,
  },
  body: { padding: 20, paddingBottom: 24, gap: 24 },
  section: { gap: 10 },
  note: {
    backgroundColor: colors.card,
    borderWidth: 2,
    borderRadius: 18,
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  plainNote: { borderColor: colors.card },
  safety: { borderColor: colors.emergency },
  box: {
    minHeight: 52,
    borderWidth: 2,
    borderColor: colors.boxEdge,
    borderRadius: 18,
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: colors.card,
    color: colors.ink,
    fontFamily: fonts.regular,
    fontSize: 18,
  },
  tallBox: { minHeight: 150, textAlignVertical: "top" },
});
