import { exec } from "child_process";
import { getPlaynitePath } from "./preferences";
import { isWin } from "./utils";
import path from "path";

const PLAYNITE_EXE = isWin ? "Playnite.DesktopApp.exe" : "Playnite.app";

export async function getPlaynitePathFromApps(): Promise<string | undefined> {
  const { getApplications } = await import("@raycast/api");
  const apps = await getApplications();
  const app = apps.find((a) => a.name === "Playnite");
  return app?.path;
}

export async function launchGame(gameId: string): Promise<void> {
  let playnitePath = await getPlaynitePathFromApps();

  if (!playnitePath) {
    const userPath = getPlaynitePath();
    const exePath = path.join(userPath, PLAYNITE_EXE);
    const { existsSync } = await import("fs");
    if (existsSync(exePath)) {
      playnitePath = exePath;
    }
  }

  if (playnitePath) {
    return new Promise<void>((resolve) => {
      if (isWin) {
        exec(`"${playnitePath}" --start ${gameId}`, () => {
          resolve();
        });
      } else {
        exec(`open -a "${playnitePath}" --args --start ${gameId}`, () => {
          resolve();
        });
      }
    });
  }
}
