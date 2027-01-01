import { Redirect, router } from "expo-router";
import { Alert } from "react-native";
import { BackButton, BigButton, LinkButton } from "@/ui/buttons";
import { useFamily } from "@/ui/family-context";
import { ProfileView } from "@/ui/profile-view";
import { common, profile } from "@/ui/strings";
import { useSay } from "@/ui/toast";
import { useSave } from "@/ui/use-save";

/** A saved child's eating profile, with ways to change or remove them. */
export default function Profile() {
  const { child, update } = useFamily();
  const save = useSave();
  const say = useSay();
  if (!child) return <Redirect href="/" />;

  const remove = () =>
    save(async () => {
      await update((family) => family.removeChild(child.id));
      say(common.removed);
      router.dismissTo("/");
    });
  const askToRemove = () =>
    Alert.alert(profile.removeTitle(child.name), profile.removeWarning, [
      { text: profile.removeCancel, style: "cancel" },
      { text: profile.removeConfirm, style: "destructive", onPress: () => void remove() },
    ]);

  return (
    <ProfileView
      name={child.name}
      answers={child.answers}
      back={<BackButton onPress={() => router.back()} />}
      action={
        <BigButton
          label={profile.change}
          onPress={() => router.push({ pathname: "/setup", params: { child: child.id } })}
        />
      }
      footer={<LinkButton label={profile.remove(child.name)} onPress={askToRemove} />}
    />
  );
}
