import { Alert, Linking } from "react-native";
import { emergency } from "./strings";

/**
 * Opens the iPhone's own call prompt, or Android's phone app with the number filled in. If it can't,
 * says which number to call another way.
 */
export async function call(number: string, shownAs = number): Promise<void> {
  try {
    await Linking.openURL(`tel:${encodeURIComponent(number)}`);
  } catch (error) {
    console.warn("Couldn't start a call", error);
    Alert.alert(emergency.callFailedTitle, emergency.callFailed(shownAs));
  }
}
