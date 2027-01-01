import { Redirect, router } from "expo-router";
import { useRef } from "react";
import { StyleSheet, View } from "react-native";
import { PAGE_MARGIN, sharePdf } from "@/data/share-pdf";
import type { ChildRecord } from "@/family";
import { BackButton, BigButton } from "@/ui/buttons";
import { ChildButtons } from "@/ui/choices";
import { useFamily } from "@/ui/family-context";
import { reportContent } from "@/ui/report-content";
import { reportHtml } from "@/ui/report-html";
import { Field, Screen, SkyHeader } from "@/ui/screen";
import { common, report as words } from "@/ui/strings";
import { AppText } from "@/ui/text";
import { colors } from "@/ui/theme";
import { useClearToast, useSay } from "@/ui/toast";
import { useQuestions } from "@/ui/use-questions";
import { useSave } from "@/ui/use-save";
import { useStuckToday } from "@/ui/use-stuck-today";
import { useToday } from "@/ui/use-today";

const FILE_NAME = "Doctor-report.pdf";

/** Turned off so the phone never rewords what they typed. */
const AS_TYPED = { autoCorrect: false, spellCheck: false, multiline: true } as const;

export default function ReportRoute() {
  const { child, recordOf } = useFamily();
  const record = child && recordOf(child.id);
  if (!record) return <Redirect href="/" />;
  // The key keeps one child's questions out of another's report.
  return <Report key={record.child.id} record={record} />;
}

/** Doctor report (93). Nothing is sent until they choose to share it. */
function Report({ record }: { record: ChildRecord }) {
  const { childList, selectChild, update } = useFamily();
  const save = useSave();
  const stuckToday = useStuckToday();
  const today = useToday();
  const say = useSay();
  const clearToast = useClearToast();
  const { questions, change } = useQuestions(record);
  const busy = useRef(false);
  const content = reportContent(record, today);

  const onShared = () =>
    save(async () => {
      const isNewBadge = !record.badges.report;
      await update((family) => family.reportShared(record.child.id));
      if (isNewBadge && !stuckToday) {
        say(words.newBadge);
        return;
      }
      clearToast();
    });

  const share = async () => {
    if (busy.current) return;
    busy.current = true;
    try {
      const html = reportHtml({ content, questions, margin: PAGE_MARGIN });
      if (!(await sharePdf({ html, fileName: FILE_NAME }))) {
        say(words.cannotShare);
        return;
      }
      await onShared();
    } catch (error) {
      console.error("Couldn't share the report", error);
      say(words.shareFailed);
    } finally {
      busy.current = false;
    }
  };

  return (
    <Screen
      action={<BigButton label={words.share} onPress={() => void share()} />}
      header={
        <SkyHeader>
          <BackButton onPress={() => router.back()} />
          <AppText variant="title">{words.title}</AppText>
          <ChildButtons
            childList={childList}
            selectedId={record.child.id}
            onSelect={selectChild}
            label={common.childButtons}
          />
        </SkyHeader>
      }
    >
      <View style={styles.body}>
        <View style={styles.page}>
          <AppText variant="cardTitle">{content.heading}</AppText>
          <AppText variant="small">{content.range}</AppText>
          {content.lines.map(({ label, text }) => (
            <View key={label} accessible style={styles.line}>
              <AppText variant="small" style={styles.label}>
                {label}
              </AppText>
              <AppText variant="strong">{text}</AppText>
            </View>
          ))}
          <AppText variant="small" style={styles.disclaimer}>
            {content.disclaimer}
          </AppText>
        </View>
        <Field label={words.questions} value={questions} onChange={change} box={AS_TYPED} />
        <AppText variant="small" style={styles.inset}>
          {words.staysHere}
        </AppText>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  body: { paddingHorizontal: 16, paddingTop: 18, paddingBottom: 24, gap: 16 },
  page: {
    backgroundColor: colors.card,
    borderWidth: 2,
    borderColor: colors.answerEdge,
    borderRadius: 12,
    paddingHorizontal: 18,
    paddingVertical: 16,
  },
  line: { borderTopWidth: 1, borderTopColor: colors.divider, marginTop: 10, paddingTop: 10 },
  label: { color: colors.quiet },
  disclaimer: { marginTop: 14 },
  inset: { marginHorizontal: 4 },
});
