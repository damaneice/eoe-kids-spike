import type { FinishMessage } from "@/domain/finish-message";
import type { AnsweredBy } from "@/domain/types";
import { afterward, finish, labels } from "./strings";

interface Words {
  heading: string;
  text: string;
}

/** Turns the one thing to say after a check-in into words for a parent or a teen. */
export function finishWords(message: FinishMessage, by: AnsweredBy, name: string): Words {
  const teen = by === "teen";
  const tellDoctor = teen ? finish.tellYourDoctor : finish.tellDoctor;
  switch (message.kind) {
    case "stuck":
      return {
        heading: finish.nextStep,
        text: teen ? finish.teenStuck : afterward.tellDoctorNext(name),
      };
    case "threw-up": {
      const count = finish.ofDays(message.days, message.of);
      return {
        heading: finish.fromCheckIns,
        text: teen ? finish.threwUpTeen(count) : finish.threwUp(name, count),
      };
    }
    case "easy-with-tricks":
      return { heading: finish.fromCheckIns, text: finish.easyWithTricks(message.tricks) };
    case "easy":
      return { heading: finish.goodToKnow, text: finish.easy };
    case "trick": {
      const count = finish.ofDays(message.days, message.of);
      return {
        heading: finish.fromCheckIns,
        text: finish.trick(labels.trick[message.trick], count) + tellDoctor,
      };
    }
    case "hard-meals": {
      const count = finish.ofDays(message.days, message.of);
      return { heading: finish.fromCheckIns, text: finish.hardMeals(count) + tellDoctor };
    }
    case "why-notes-help":
      return { heading: finish.whyHeading, text: teen ? finish.whyTeen : finish.why };
  }
}
