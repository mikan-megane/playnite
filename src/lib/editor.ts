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
  console.log("launchGame called with id:", gameId);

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
    console.log("Using Playnite path:", playnitePath);
    return new Promise<void>((resolve) => {
      if (isWin) {
        exec(`"${playnitePath}" --start ${gameId}`, (error) => {
          if (error) console.log("Error:", error);
          else console.log("Started game");
          resolve();
        });
      } else {
        exec(`open -a "${playnitePath}" --args --start ${gameId}`, (error) => {
          if (error) console.log("Error:", error);
          else console.log("Started game");
          resolve();
        });
      }
    });
  } else {
    console.log("Playnite not found");
  }
}
