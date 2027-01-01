import { useFocusEffect } from "expo-router";
import { useCallback } from "react";
import { BackHandler } from "react-native";

/**
 * What Android's Back button does here, in place of leaving the screen. Null leaves it alone.
 * iPhones have no such button, so nothing happens there.
 */
export function useBack(onBack: (() => void) | null): void {
  useFocusEffect(
    useCallback(() => {
      if (!onBack) return undefined;
      const subscription = BackHandler.addEventListener("hardwareBackPress", () => {
        onBack();
        return true;
      });
      return () => subscription.remove();
    }, [onBack]),
  );
}
