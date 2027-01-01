import { Redirect } from "expo-router";
import { BigButton } from "@/ui/buttons";
import { useFamily } from "@/ui/family-context";
import { Body, Screen } from "@/ui/screen";
import { trouble } from "@/ui/strings";
import { AppText } from "@/ui/text";
import { colors } from "@/ui/theme";
import { TodayView } from "@/ui/today-view";

export default function Home() {
  const { status, child, retry } = useFamily();

  if (status === "loading") return <Screen background={colors.sky} />;
  if (status === "failed") {
    return (
      <Screen emergencyFrom="trouble" action={<BigButton label={trouble.retry} onPress={retry} />}>
        <Body>
          <AppText variant="title">{trouble.title}</AppText>
          <AppText variant="large">{trouble.text}</AppText>
        </Body>
      </Screen>
    );
  }
  if (!child) return <Redirect href="/setup" />;
  return <TodayView child={child} />;
}
