import { Game } from "./types";
import { Icon } from "@raycast/api";
import fs from "node:fs";
import path from "node:path";

export const isWin = process.platform === "win32";
export const isMac = process.platform === "darwin";

export function searchGames(games: Game[], query: string): Game[] {
  if (!query || !Array.isArray(games)) return games;
  const lowerQuery = query.toLowerCase();
  return games.filter((game) =>
    (game.name || "").toLowerCase().includes(lowerQuery),
  );
}

const iconCache = new Map<string, string>();

export function getGameIconPath(
  iconPath: string,
  playnitePath: string,
): { fileIcon?: string; source?: string } {
  const fullPath = path.join(playnitePath, "library", "files", iconPath);

  if (!fs.existsSync(fullPath)) {
    return { source: Icon.Game };
  }

  const ext = path.extname(iconPath).toLowerCase();

  if (ext === ".ico") {
    return { fileIcon: fullPath };
  }

  if (ext === ".png" || ext === ".jpg" || ext === ".jpeg") {
    if (iconCache.has(fullPath)) {
      return { source: iconCache.get(fullPath) };
    }

    try {
      const imageBuffer = fs.readFileSync(fullPath);
      const base64 = imageBuffer.toString("base64");
      const mimeType = ext === ".png" ? "image/png" : "image/jpeg";
      const dataUri = `data:${mimeType};base64,${base64}`;
      iconCache.set(fullPath, dataUri);
      return { source: dataUri };
    } catch {
      return { source: Icon.Game };
    }
  }

  return { source: Icon.Game };
}
