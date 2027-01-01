import {
  createContext,
  use,
  useCallback,
  useEffect,
  useMemo,
  useState,
  type PropsWithChildren,
} from "react";
import { AccessibilityInfo, StyleSheet, View } from "react-native";
import { AppText } from "./text";
import { colors } from "./theme";

const SHOW_MS = 5000;

interface ToastValue {
  message: string;
  say: (message: string) => void;
  clear: () => void;
}

const ToastContext = createContext<ToastValue>({
  message: "",
  say: () => {},
  clear: () => {},
});

export function ToastProvider({ children }: PropsWithChildren) {
  const [shown, setShown] = useState({ message: "" });
  const say = useCallback((message: string) => {
    setShown({ message });
    AccessibilityInfo.announceForAccessibility(message);
  }, []);

  const clear = useCallback(() => setShown({ message: "" }), []);

  useEffect(() => {
    if (!shown.message) return;
    const timer = setTimeout(clear, SHOW_MS);
    return () => clearTimeout(timer);
  }, [shown, clear]);

  const value = useMemo(() => ({ message: shown.message, say, clear }), [shown, say, clear]);
  return <ToastContext value={value}>{children}</ToastContext>;
}

/** Shows a short message just above the bottom bar. */
export function useSay(): (message: string) => void {
  return use(ToastContext).say;
}

/** Hides the message, so it never follows someone to a screen it isn't about. */
export function useClearToast(): () => void {
  return use(ToastContext).clear;
}

export function Toast() {
  const { message } = use(ToastContext);
  if (!message) return null;
  return (
    <View style={styles.toast}>
      <AppText variant="strong" style={styles.text}>
        {message}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  toast: {
    marginHorizontal: 16,
    marginVertical: 10,
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderRadius: 18,
    backgroundColor: colors.ink,
  },
  text: { color: colors.card },
});
