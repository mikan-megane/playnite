import { getPreferenceValues } from "@raycast/api";
import { homedir } from "os";
import path from "path";
import { isWin } from "./utils";

export type ExtensionPreferences = {
  playnitePath: string;
};

function getPreferences(): ExtensionPreferences {
  return getPreferenceValues<ExtensionPreferences>();
}

export function getPlaynitePath(): string {
  const prefs = getPreferences();
  if (prefs.playnitePath && prefs.playnitePath.length > 0) {
    return prefs.playnitePath;
  }
  if (isWin) {
    return path.join(homedir(), "AppData", "Roaming", "playnite");
  }
  return path.join(homedir(), "Library", "Application Support", "playnite");
}
