import { router } from "expo-router";
import type { ReactNode } from "react";
import { Linking, StyleSheet, View } from "react-native";
import { SvgXml } from "react-native-svg";
import { usedTimes, type ReminderSettings } from "@/domain/reminders";
import { BackButton, BigButton } from "@/ui/buttons";
import { clockWords } from "@/ui/clock-words";
import { useFamily } from "@/ui/family-context";
import { Line } from "@/ui/line";
import { OnOff } from "@/ui/on-off";
import { useReminderPermission } from "@/ui/reminder-sync";
import { lockedPhoneWords } from "@/ui/reminder-words";
import { Screen, SkyHeader } from "@/ui/screen";
import { common, labels, reminders as words } from "@/ui/strings";
import { Tabs } from "@/ui/tabs";
import { TEDDY_WAVING } from "@/ui/teddy-art";
import { AppText } from "@/ui/text";
import { colors } from "@/ui/theme";
import { TimeField } from "@/ui/time-field";
import { useSave } from "@/ui/use-save";

/** Reminders (97, 98). They're for the whole family, so there's no child to pick. */
export default function Reminders() {
  const { childList, records, shared, update } = useFamily();
  const save = useSave();
  const settings = shared.reminders;
  const [first, second] = childList;
  const childId = first && !second ? first.id : null;
  const preview = lockedPhoneWords({ topic: "check-in", childId }, childList, settings.names);

  const change = (part: Partial<ReminderSettings>) =>
    void save(async () => {
      await update((family) => family.saveReminders({ ...settings, ...part }));
    });

  return (
    <Screen
      action={<Tabs current="more" />}
      header={
        <SkyHeader>
          <BackButton onPress={() => router.back()} />
          <AppText variant="title">{words.title}</AppText>
          <View accessible accessibilityLabel={words.previewSpoken(preview)} style={styles.locked}>
            <View style={styles.icon}>
              <SvgXml xml={TEDDY_WAVING} width={32} height={40} />
            </View>
            <View style={styles.grow}>
              <AppText variant="strong">{common.appName}</AppText>
              <AppText>{preview}</AppText>
            </View>
          </View>
          <AppText>{words.previewNote}</AppText>
        </SkyHeader>
      }
    >
      <View style={styles.list}>
        <Permission />
        <Setting
          title={words.names}
          intro={words.namesIntro}
          on={settings.names}
          onPress={() => change({ names: !settings.names })}
        >
          {settings.names && <AppText variant="strong">{words.namesWarning}</AppText>}
        </Setting>
        <Setting
          title={words.checkIn}
          intro={words.checkInIntro}
          on={settings.checkIn}
          onPress={() => change({ checkIn: !settings.checkIn })}
        >
          {settings.checkIn && (
            <TimeField
              label={words.time}
              value={settings.checkInTime}
              onChange={(checkInTime) => change({ checkInTime })}
            />
          )}
        </Setting>
        <Setting
          title={words.medicines}
          intro={words.medicinesIntro}
          on={settings.medicines}
          onPress={() => change({ medicines: !settings.medicines })}
        >
          {settings.medicines &&
            usedTimes(records).map((slot) => (
              <TimeField
                key={slot}
                label={labels.slot[slot]}
                value={settings.medicineTimes[slot]}
                onChange={(time) =>
                  change({ medicineTimes: { ...settings.medicineTimes, [slot]: time } })
                }
              />
            ))}
        </Setting>
        <Setting
          title={words.shots}
          intro={words.shotsIntro}
          on={settings.shots}
          onPress={() => change({ shots: !settings.shots })}
        />
        <Setting
          title={words.visits}
          intro={words.visitsIntro}
          on={settings.visits}
          onPress={() => change({ visits: !settings.visits })}
        />
        <AppText>{words.bookedTime(clockWords(settings.medicineTimes.morning))}</AppText>
        <AppText>{words.keepOpening}</AppText>
        <AppText>{words.noStreak}</AppText>
      </View>
    </Screen>
  );
}

/** Says so when the phone itself is keeping reminders from showing. */
function Permission() {
  const { permission, ask } = useReminderPermission();
  if (permission === "not-asked") {
    return (
      <View style={styles.card}>
        <AppText>{words.notAsked}</AppText>
        <BigButton label={words.allow} onPress={() => void ask()} />
      </View>
    );
  }
  if (permission !== "denied") return null;
  return (
    <View style={styles.card}>
      <AppText>{words.denied}</AppText>
      <BigButton
        label={words.openSettings}
        kind="outline"
        onPress={() => void Linking.openSettings()}
      />
    </View>
  );
}

interface SettingProps {
  title: string;
  intro: string;
  on: boolean;
  onPress: () => void;
  children?: ReactNode;
}

function Setting({ title, intro, on, onPress, children }: SettingProps) {
  return (
    <View style={styles.card}>
      <Line>
        <View style={styles.words}>
          <AppText variant="subheading">{title}</AppText>
          <AppText variant="small">{intro}</AppText>
        </View>
        <OnOff label={title} on={on} onPress={onPress} />
      </Line>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  locked: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 14,
    borderRadius: 20,
    backgroundColor: colors.card,
  },
  icon: {
    width: 44,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 10,
    backgroundColor: colors.sky,
    overflow: "hidden",
  },
  grow: { flex: 1 },
  words: { flexShrink: 1 },
  list: { paddingHorizontal: 16, paddingTop: 18, paddingBottom: 24, gap: 12 },
  card: { backgroundColor: colors.card, borderRadius: 24, padding: 18, gap: 12 },
});
