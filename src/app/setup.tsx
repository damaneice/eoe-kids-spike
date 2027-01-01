import { router, useLocalSearchParams } from "expo-router";
import { useState, type ReactNode } from "react";
import { StyleSheet, View } from "react-native";
import { SvgXml } from "react-native-svg";
import { EMPTY_DRAFT, type SetupDraft } from "@/domain/setup";
import { BackButton, BigButton } from "@/ui/buttons";
import { Choices } from "@/ui/choices";
import { useFamily } from "@/ui/family-context";
import { ProfileView } from "@/ui/profile-view";
import { Body, Note, Screen, SkyHeader } from "@/ui/screen";
import { QUESTIONS } from "@/ui/setup-questions";
import { common, profile, setup } from "@/ui/strings";
import { TEDDY_WAVING } from "@/ui/teddy-art";
import { AppText } from "@/ui/text";
import { colors } from "@/ui/theme";
import { useSay } from "@/ui/toast";
import { useBack } from "@/ui/use-back";
import { useSave } from "@/ui/use-save";

const WELCOME = 0;
const ADULT = 1;
const FIRST_QUESTION = 2;
const LAST_QUESTION = QUESTIONS.length + 1;

/**
 * Setup (30 to 43), for a new child or, with `?child=`, to change one's answers. Nothing is saved
 * until the last button, so stopping early, or saying No to 18 or older, leaves nothing behind.
 */
export default function Setup() {
  const { child: editId } = useLocalSearchParams<{ child?: string }>();
  const { childList, selectChild, update } = useFamily();
  const editing = childList.find((c) => c.id === editId);
  const [step, setStep] = useState(editing ? FIRST_QUESTION : WELCOME);
  const [isAdult, setIsAdult] = useState<boolean | null>(null);
  const [draft, setDraft] = useState<SetupDraft>(editing ?? EMPTY_DRAFT);
  const save = useSave();
  const say = useSay();

  const answerAdult = (answer: "yes" | "no") => {
    setIsAdult(answer === "yes");
    if (answer === "yes") {
      setStep(FIRST_QUESTION);
      return;
    }
    setDraft(EMPTY_DRAFT);
  };
  const back = () => {
    if (step === (editing ? FIRST_QUESTION : WELCOME)) {
      router.back();
      return;
    }
    setStep(step - 1);
  };
  const askAgeAgain = () => setIsAdult(null);
  // On the very first screen there's nowhere to go back to, so Android closes the app as usual.
  const canGoBack = step !== WELCOME || childList.length > 0;
  const backInSetup = canGoBack ? back : null;
  useBack(isAdult === false ? askAgeAgain : backInSetup);

  const finish = () =>
    save(async () => {
      const { name, ageGroup, answers } = draft;
      const id = await update((f) => f.saveChild({ name, ageGroup, answers }, editing?.id));
      selectChild(id);
      say(editing ? common.saved : setup.finished);
      router.dismissTo("/");
    });

  if (isAdult === false) return <Under18 onBack={askAgeAgain} />;
  if (step === WELCOME) {
    return <Welcome onStart={() => setStep(ADULT)} onBack={backInSetup} />;
  }
  if (step === ADULT) {
    return (
      <QuestionScreen
        key={step}
        step={step}
        onBack={back}
        title={setup.adult.title}
        intro={setup.adult.intro}
        action={
          isAdult ? (
            <BigButton label={setup.next} onPress={() => setStep(FIRST_QUESTION)} />
          ) : (
            <BigButton
              label={setup.adult.required}
              kind="notReady"
              onPress={() => say(setup.adult.reminder)}
            />
          )
        }
      >
        <Choices
          shape="row"
          options={["yes", "no"] as const}
          labels={setup.adult}
          picked={isAdult ? ["yes"] : []}
          onPick={answerAdult}
        />
      </QuestionScreen>
    );
  }
  if (step > LAST_QUESTION) {
    return (
      <ProfileView
        duringSetup
        name={draft.name.trim()}
        answers={draft.answers}
        back={<BackButton onPress={back} />}
        action={
          <BigButton label={editing ? common.save : profile.start} onPress={() => void finish()} />
        }
      />
    );
  }

  const question = QUESTIONS[step - FIRST_QUESTION];
  if (!question) throw new Error(`There's no setup question ${step}.`);
  const { Fields } = question;
  return (
    <QuestionScreen
      key={step}
      step={step}
      onBack={back}
      title={question.title(draft.name.trim())}
      intro={question.intro}
      action={
        <NextButton
          answered={question.answered(draft)}
          needsAge={!draft.ageGroup}
          onNext={() => setStep(step + 1)}
        />
      }
    >
      <Fields draft={draft} setDraft={setDraft} />
    </QuestionScreen>
  );
}

interface NextButtonProps {
  answered: boolean;
  needsAge: boolean;
  onNext: () => void;
}

function NextButton({ answered, needsAge, onNext }: NextButtonProps) {
  const say = useSay();
  if (needsAge) {
    return (
      <BigButton
        label={setup.child.required}
        kind="notReady"
        onPress={() => say(setup.child.reminder)}
      />
    );
  }
  if (!answered) return <BigButton label={setup.skip} kind="outline" onPress={onNext} />;
  return <BigButton label={setup.next} onPress={onNext} />;
}

function Welcome({ onStart, onBack }: { onStart: () => void; onBack: (() => void) | null }) {
  return (
    <Screen
      emergencyFrom="setup"
      background={colors.sky}
      action={<BigButton label={setup.start} onPress={onStart} />}
    >
      <View style={styles.welcome}>
        {onBack && <BackButton onPress={onBack} />}
        <SvgXml xml={TEDDY_WAVING} width={176} height={220} />
        <View style={styles.hello}>
          <AppText variant="heading" accessibilityRole="none">
            {common.appName}
          </AppText>
          <AppText variant="bigTitle">{setup.welcome}</AppText>
          <AppText variant="large">{setup.welcomeIntro}</AppText>
        </View>
      </View>
    </Screen>
  );
}

function Under18({ onBack }: { onBack: () => void }) {
  return (
    <Screen
      emergencyFrom="setup"
      action={<BigButton label={setup.under18.back} kind="plain" onPress={onBack} />}
    >
      <View style={styles.under18}>
        <AppText variant="bigTitle">{setup.under18.title}</AppText>
        <AppText variant="large">{setup.under18.thanks}</AppText>
        <AppText variant="large">{setup.under18.nothingSaved}</AppText>
        <Note safety>{setup.under18.emergency}</Note>
      </View>
    </Screen>
  );
}

interface QuestionScreenProps {
  step: number;
  title: string;
  intro?: string;
  onBack: () => void;
  action: ReactNode;
  children: ReactNode;
}

function QuestionScreen({ step, title, intro, onBack, action, children }: QuestionScreenProps) {
  return (
    <Screen
      emergencyFrom="setup"
      action={action}
      header={
        <SkyHeader>
          <View style={styles.top}>
            <BackButton onPress={onBack} />
            <View
              accessible
              accessibilityLabel={setup.progressSpoken(step, LAST_QUESTION)}
              style={styles.path}
            >
              <View style={[styles.walked, { width: `${(step / LAST_QUESTION) * 100}%` }]} />
            </View>
            <AppText
              variant="strong"
              accessible={false}
              importantForAccessibility="no"
              style={styles.count}
            >
              {setup.progress(step, LAST_QUESTION)}
            </AppText>
          </View>
          <AppText variant="title">{title}</AppText>
          {intro && <AppText>{intro}</AppText>}
        </SkyHeader>
      }
    >
      <Body>{children}</Body>
    </Screen>
  );
}

const styles = StyleSheet.create({
  welcome: { paddingHorizontal: 24, paddingTop: 16, paddingBottom: 24, gap: 12 },
  hello: { gap: 12 },
  under18: { paddingHorizontal: 24, paddingTop: 16, paddingBottom: 24, gap: 16 },
  top: { flexDirection: "row", alignItems: "center", gap: 12 },
  path: {
    flex: 1,
    height: 12,
    borderRadius: 6,
    backgroundColor: colors.path,
    overflow: "hidden",
  },
  walked: { height: 12, borderRadius: 6, backgroundColor: colors.ink },
  count: { fontSize: 15 },
});
