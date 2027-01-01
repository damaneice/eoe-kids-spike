import type { ReactNode } from "react";
import { AGE_OPTIONS } from "@/domain/age-options";
import { toggleChoice, withAgeGroup, withCondition, type SetupDraft } from "@/domain/setup";
import type { SetupAnswers } from "@/domain/types";
import { Choices, everyLabel, pickOrClear } from "./choices";
import { Field, Note, Section } from "./screen";
import { labels, setup } from "./strings";
import { AppText } from "./text";

interface QuestionProps {
  draft: SetupDraft;
  setDraft: (draft: SetupDraft) => void;
}

interface Question {
  title: (name: string) => string;
  intro?: string;
  /** Whether anything is picked, which turns Skip into Next. */
  answered: (draft: SetupDraft) => boolean;
  Fields: (props: QuestionProps) => ReactNode;
}

const NAME_LENGTH = 16;

function setAnswers({ draft, setDraft }: QuestionProps) {
  return (change: Partial<SetupAnswers>) =>
    setDraft({ ...draft, answers: { ...draft.answers, ...change } });
}

const child: Question = {
  title: () => setup.child.title,
  intro: setup.child.intro,
  answered: (d) => d.ageGroup !== null,
  Fields: ({ draft, setDraft }) => (
    <>
      <Field
        label={setup.child.name}
        value={draft.name}
        onChange={(name) => setDraft({ ...draft, name })}
        box={{
          placeholder: setup.child.namePlaceholder,
          maxLength: NAME_LENGTH,
          autoCapitalize: "words",
          autoCorrect: false,
          returnKeyType: "done",
        }}
      />
      <Section>
        <AppText variant="heading">{setup.child.age}</AppText>
        <Choices
          shape="row"
          options={everyLabel(labels.ageGroup)}
          labels={labels.ageGroup}
          picked={draft.ageGroup ? [draft.ageGroup] : []}
          onPick={(x) => setDraft(withAgeGroup(draft, x))}
        />
      </Section>
    </>
  ),
};

const diagnosis: Question = {
  title: setup.diagnosis.title,
  answered: (d) => d.answers.diagnosis !== null,
  Fields: (props) => {
    const { diagnosis: picked } = props.draft.answers;
    return (
      <Section>
        <Choices
          shape="row"
          options={everyLabel(labels.diagnosis)}
          labels={labels.diagnosis}
          picked={picked ? [picked] : []}
          onPick={(x) => setAnswers(props)({ diagnosis: pickOrClear(picked, x) })}
        />
        {picked && picked !== "yes" && <Note>{setup.diagnosis.notConfirmed}</Note>}
      </Section>
    );
  },
};

const signs: Question = {
  title: () => setup.signs.title,
  intro: setup.signs.intro,
  answered: (d) => d.answers.signs.length + d.answers.worries.length > 0,
  Fields: (props) => {
    const { draft } = props;
    const { signs: picked, worries } = draft.answers;
    return (
      <>
        <Choices
          options={[...AGE_OPTIONS[draft.ageGroup ?? "kid"].signs, "none"]}
          labels={labels.sign}
          picked={picked}
          onPick={(x) => setAnswers(props)({ signs: toggleChoice(picked, x) })}
        />
        <Section>
          <AppText variant="heading">{setup.signs.worries}</AppText>
          <Choices
            options={everyLabel(labels.worry)}
            labels={labels.worry}
            picked={worries}
            onPick={(x) => setAnswers(props)({ worries: toggleChoice(worries, x) })}
          />
          {worries.length > 0 && !worries.includes("none") && <Note>{setup.signs.worryNote}</Note>}
        </Section>
      </>
    );
  },
};

const tricks: Question = {
  title: () => setup.tricks.title,
  intro: setup.tricks.intro,
  answered: (d) => d.answers.tricks.length > 0,
  Fields: (props) => {
    const { draft } = props;
    const { tricks: picked } = draft.answers;
    return (
      <Choices
        options={[...AGE_OPTIONS[draft.ageGroup ?? "kid"].tricks, "none"]}
        labels={labels.trick}
        picked={picked}
        onPick={(x) => setAnswers(props)({ tricks: toggleChoice(picked, x) })}
      />
    );
  },
};

const stuck: Question = {
  title: () => setup.stuck.title,
  answered: (d) => d.answers.stuckPastYear !== null,
  Fields: (props) => {
    const { stuckPastYear: picked } = props.draft.answers;
    return (
      <Section>
        <Choices
          shape="row"
          options={everyLabel(labels.stuckPastYear)}
          labels={labels.stuckPastYear}
          picked={picked ? [picked] : []}
          onPick={(x) => setAnswers(props)({ stuckPastYear: pickOrClear(picked, x) })}
        />
        {picked && ["once", "few", "many"].includes(picked) && <Note>{setup.stuck.note}</Note>}
      </Section>
    );
  },
};

const care: Question = {
  title: setup.care.title,
  intro: setup.care.intro,
  answered: (d) => d.answers.care.length > 0,
  Fields: (props) => {
    const { care: picked } = props.draft.answers;
    return (
      <Choices
        shape="row"
        options={everyLabel(labels.care)}
        labels={labels.care}
        picked={picked}
        onPick={(x) => setAnswers(props)({ care: toggleChoice(picked, x) })}
      />
    );
  },
};

const conditions: Question = {
  title: setup.conditions.title,
  intro: setup.conditions.intro,
  answered: (d) => d.answers.conditions.length > 0,
  Fields: (props) => {
    const { answers } = props.draft;
    const { severeAllergy } = answers;
    return (
      <>
        <Choices
          options={everyLabel(labels.condition)}
          labels={labels.condition}
          picked={answers.conditions}
          onPick={(x) => setAnswers(props)(withCondition(answers, x))}
        />
        {answers.conditions.includes("food-allergies") && (
          <Section>
            <AppText variant="heading">{setup.conditions.severe}</AppText>
            <Choices
              options={everyLabel(labels.severeAllergy)}
              labels={labels.severeAllergy}
              picked={severeAllergy ? [severeAllergy] : []}
              onPick={(x) => setAnswers(props)({ severeAllergy: pickOrClear(severeAllergy, x) })}
            />
            {severeAllergy === "yes" && <Note safety>{setup.conditions.severeYes}</Note>}
            {severeAllergy === "not-sure" && <Note safety>{setup.conditions.severeNotSure}</Note>}
          </Section>
        )}
      </>
    );
  },
};

const scopes: Question = {
  title: () => setup.scopes.title,
  intro: setup.scopes.intro,
  answered: (d) => d.answers.lastScope !== null || d.answers.nextScope !== null,
  Fields: (props) => {
    const { lastScope, nextScope } = props.draft.answers;
    return (
      <>
        <Section>
          <AppText variant="heading">{setup.scopes.last}</AppText>
          <Choices
            options={everyLabel(labels.lastScope)}
            labels={labels.lastScope}
            picked={lastScope ? [lastScope] : []}
            onPick={(x) => setAnswers(props)({ lastScope: pickOrClear(lastScope, x) })}
          />
        </Section>
        <Section>
          <AppText variant="heading">{setup.scopes.next}</AppText>
          <Choices
            options={everyLabel(labels.nextScope)}
            labels={labels.nextScope}
            picked={nextScope ? [nextScope] : []}
            onPick={(x) => setAnswers(props)({ nextScope: pickOrClear(nextScope, x) })}
          />
        </Section>
      </>
    );
  },
};

const goal: Question = {
  title: () => setup.goal.title,
  answered: (d) => d.answers.goal !== null,
  Fields: (props) => {
    const { goal: picked } = props.draft.answers;
    return (
      <Choices
        shape="row"
        options={everyLabel(labels.goal)}
        labels={labels.goal}
        picked={picked ? [picked] : []}
        onPick={(x) => setAnswers(props)({ goal: pickOrClear(picked, x) })}
      />
    );
  },
};

const reminder: Question = {
  title: () => setup.reminder.title,
  intro: setup.reminder.intro,
  answered: (d) => d.answers.reminder !== null,
  Fields: (props) => {
    const { reminder: picked } = props.draft.answers;
    return (
      <Choices
        shape="row"
        options={everyLabel(labels.reminder)}
        labels={labels.reminder}
        picked={picked ? [picked] : []}
        onPick={(x) => setAnswers(props)({ reminder: pickOrClear(picked, x) })}
      />
    );
  },
};

/** Questions 2 to 11, in order. Question 1, the caregiver's age, is asked before these. */
export const QUESTIONS: Question[] = [
  child,
  diagnosis,
  signs,
  tricks,
  stuck,
  care,
  conditions,
  scopes,
  goal,
  reminder,
];
