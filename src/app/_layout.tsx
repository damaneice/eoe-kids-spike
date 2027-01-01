import { Stack, type ErrorBoundaryProps } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import { useEffect } from "react";
import { CheckInDraftProvider } from "@/ui/check-in-draft";
import { EmergencySteps } from "@/ui/emergency-steps";
import { FamilyProvider } from "@/ui/family-context";
import { colors } from "@/ui/theme";
import { ReminderSync } from "@/ui/reminder-sync";
import { ToastProvider } from "@/ui/toast";

/** If anything in the app breaks, the emergency steps show. Close tries the app again. */
export function ErrorBoundary({ error, retry }: ErrorBoundaryProps) {
  useEffect(() => {
    console.error(error);
    void SplashScreen.hideAsync();
  }, [error]);
  return <EmergencySteps onClose={() => void retry()} />;
}

export default function RootLayout() {
  return (
    <FamilyProvider>
      <ReminderSync>
        <CheckInDraftProvider>
          <ToastProvider>
            <StatusBar style="dark" />
            <Stack
              screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.page } }}
            >
              <Stack.Screen name="index" options={{ animation: "none" }} />
              <Stack.Screen name="setup" options={{ gestureEnabled: false }} />
              <Stack.Screen name="stuck" options={{ animation: "none", gestureEnabled: false }} />
              <Stack.Screen name="what-happened" options={{ gestureEnabled: false }} />
              <Stack.Screen name="more" options={{ animation: "none", gestureEnabled: false }} />
              <Stack.Screen name="food" options={{ animation: "none", gestureEnabled: false }} />
              <Stack.Screen name="meal" options={{ gestureEnabled: false }} />
              <Stack.Screen
                name="medicines"
                options={{ animation: "none", gestureEnabled: false }}
              />
              <Stack.Screen
                name="patterns"
                options={{ animation: "none", gestureEnabled: false }}
              />
              <Stack.Screen name="medicine" options={{ gestureEnabled: false }} />
              <Stack.Screen name="check-in" options={{ gestureEnabled: false }} />
              <Stack.Screen name="finish" options={{ gestureEnabled: false }} />
            </Stack>
          </ToastProvider>
        </CheckInDraftProvider>
      </ReminderSync>
    </FamilyProvider>
  );
}
