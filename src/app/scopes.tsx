import { Redirect, router } from "expo-router";
import { StyleSheet, View } from "react-native";
import { comingVisits, pastVisits } from "@/domain/visits";
import { BackButton, BigButton } from "@/ui/buttons";
import { ChildButtons } from "@/ui/choices";
import { useFamily } from "@/ui/family-context";
import { Screen, SkyHeader } from "@/ui/screen";
import { common, visits as words } from "@/ui/strings";
import { AppText } from "@/ui/text";
import { colors } from "@/ui/theme";
import { useToday } from "@/ui/use-today";
import { ComingVisit, PastVisit } from "@/ui/visit-cards";

/** Scopes and stretching (83). Results show exactly as typed. */
export default function ScopesScreen() {
  const { child, childList, selectChild, recordOf } = useFamily();
  const today = useToday();
  const record = child && recordOf(child.id);
  if (!record) return <Redirect href="/" />;

  const past = pastVisits(record.visits, today);
  return (
    <Screen
      header={
        <SkyHeader>
          <BackButton onPress={() => router.back()} />
          <AppText variant="title">{words.title}</AppText>
          <AppText>{words.intro}</AppText>
          <ChildButtons
            childList={childList}
            selectedId={child.id}
            onSelect={selectChild}
            label={common.childButtons}
          />
        </SkyHeader>
      }
    >
      <View style={styles.list}>
        {comingVisits(record.visits, today).map((visit) => (
          <ComingVisit key={visit.id} visit={visit} today={today} />
        ))}
        {record.visits.length === 0 && (
          <View style={styles.empty}>
            <AppText>{words.none}</AppText>
          </View>
        )}
        <BigButton label={words.add} onPress={() => router.push("/visit")} />
        {past.length > 0 && (
          <AppText variant="heading" style={styles.past}>
            {words.past}
          </AppText>
        )}
        {past.map((visit) => (
          <PastVisit key={visit.id} visit={visit} />
        ))}
        <AppText variant="small" style={styles.note}>
          {words.dontExplain(child.name)}
        </AppText>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  list: { paddingHorizontal: 16, paddingTop: 20, paddingBottom: 24, gap: 14 },
  empty: {
    backgroundColor: colors.card,
    borderRadius: 24,
    paddingHorizontal: 18,
    paddingVertical: 16,
  },
  past: { marginHorizontal: 4, marginTop: 6 },
  note: { marginHorizontal: 4 },
});
