import fs from "fs";
import path from "path";
import { getPlaynitePath } from "./preferences";
import { Game } from "./types";

const EXPORT_FILE = "ExtensionsData\\FlowLauncherExporter\\library.json";

export function getExportPath(): string {
  return path.join(getPlaynitePath(), EXPORT_FILE);
}

export async function useGames(): Promise<{
  data: { games: Game[] } | undefined;
  isLoading: boolean;
  error: boolean;
}> {
  const exportPath = getExportPath();

  if (!fs.existsSync(exportPath)) {
    return { data: undefined, isLoading: false, error: true };
  }

  try {
    let fileContent = fs.readFileSync(exportPath, "utf-8");

    if (fileContent.charCodeAt(0) === 0xfeff) {
      fileContent = fileContent.substring(1);
    }
    fileContent = fileContent.trim();

    const parsed = JSON.parse(fileContent);

    let games: Game[];
    if (Array.isArray(parsed)) {
      games = parsed.map((g) => ({
        id: g.Id,
        name: g.Name,
        score: g.Score,
        source: typeof g.Source === "object" ? g.Source?.Name : g.Source,
        icon: g.Icon,
        executable: g.Executable,
        coverImage: g.CoverImage,
        backgroundImage: g.BackgroundImage,
        tags: g.Tags,
        categories: g.Categories,
        hidden: g.Hidden,
        isInstalled: g.IsInstalled,
        installDirectory: g.InstallDirectory,
      }));
    } else if (parsed.games && Array.isArray(parsed.games)) {
      games = parsed.games;
    } else {
      return { data: undefined, isLoading: false, error: true };
    }

    console.log("games count:", games.length);
    console.log("Returning data with games:", games.length);
    return { data: { games }, isLoading: false, error: false };
  } catch (e) {
    console.log("Error reading games:", e);
    return { data: undefined, isLoading: false, error: true };
  }
}
