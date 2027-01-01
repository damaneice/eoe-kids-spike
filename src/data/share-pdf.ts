import { File } from "expo-file-system";
import { printToFileAsync } from "expo-print";
import { isAvailableAsync, shareAsync } from "expo-sharing";
import { Platform } from "react-native";

/** Half an inch. */
const EDGE = 36;

/** Android reads the page edge from the HTML, and iPhones take it as a setting instead. */
export const PAGE_MARGIN = Platform.OS === "android" ? `${EDGE}px` : "0";

export interface Pdf {
  html: string;
  /** Shown to whoever gets it, so it must never have a child's name in it. */
  fileName: string;
}

/** Gives the new PDF a plain name, in place of any copy left from last time. */
function rename(file: File, fileName: string): void {
  const old = new File(file.parentDirectory, fileName);
  if (old.exists) old.delete();
  file.rename(fileName);
}

/**
 * Makes a US Letter PDF on the phone and opens the share sheet. It resolves once the sheet closes.
 * The phone doesn't say if they picked something or canceled. False if this phone can't share.
 */
export async function sharePdf({ html, fileName }: Pdf): Promise<boolean> {
  if (!(await isAvailableAsync())) return false;

  const margins = { top: EDGE, right: EDGE, bottom: EDGE, left: EDGE };
  const { uri } = await printToFileAsync({ html, margins, textZoom: 100 });
  const file = new File(uri);
  try {
    rename(file, fileName);
    await shareAsync(file.uri, { mimeType: "application/pdf", UTI: "com.adobe.pdf" });
  } catch (error) {
    file.delete();
    throw error;
  }
  // On Android the other app may still be reading it, so it stays in the app's private folder until
  // the next report replaces it.
  if (Platform.OS === "ios") file.delete();
  return true;
}
