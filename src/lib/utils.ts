import { Game } from "./types";

export const isWin = process.platform === "win32";
export const isMac = process.platform === "darwin";

export function searchGames(games: Game[], query: string): Game[] {
  if (!query || !Array.isArray(games)) return games;
  const lowerQuery = query.toLowerCase();
  return games.filter((game) =>
    (game.name || "").toLowerCase().includes(lowerQuery),
  );
}
