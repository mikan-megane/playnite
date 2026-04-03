import {
  Action,
  ActionPanel,
  Icon,
  List,
  showToast,
  Toast,
  Detail,
} from "@raycast/api";
import { usePromise } from "@raycast/utils";
import { useState } from "react";
import { useGames } from "./lib/db";
import { Game } from "./lib/types";
import { getPlaynitePath } from "./lib/preferences";
import { searchGames } from "./lib/utils";
import { launchGame } from "./lib/editor";
import path from "path";

const PAGE_SIZE = 50;

export default function Command() {
  const {
    data: gamesData,
    isLoading,
    error,
  } = usePromise(useGames, [], {
    onError: () => {
      showToast({
        style: Toast.Style.Failure,
        title: "Failed to load games",
        message: `Could not find library at ${getPlaynitePath()}. Make sure FlowLauncherExporter plugin is installed in Playnite.`,
      });
    },
  });

  const [searchText, setSearchText] = useState("");
  const [page, setPage] = useState(0);
  const [sortBy, setSortBy] = useState<"name" | "source" | "score">("score");

  if (error) {
    return (
      <List>
        <List.EmptyView
          title="No games found"
          description="Make sure FlowLauncherExporter plugin is installed in Playnite"
          icon={Icon.Game}
        />
      </List>
    );
  }

  const allGames = Array.isArray(gamesData?.data?.games)
    ? gamesData.data.games
    : [];
  console.log("allGames count:", allGames.length);
  const filtered = searchGames(allGames, searchText);
  const sorted = [...filtered].sort((a, b) => {
    if (sortBy === "name")
      return (a.name || "")
        .toLowerCase()
        .localeCompare((b.name || "").toLowerCase());
    if (sortBy === "source") {
      const aSource = typeof a.source === "object" ? a.source?.Name : a.source;
      const bSource = typeof b.source === "object" ? b.source?.Name : b.source;
      return (aSource || "")
        .toLowerCase()
        .localeCompare((bSource || "").toLowerCase());
    }
    if (sortBy === "score") return (b.score || 0) - (a.score || 0);
    return 0;
  });
  const paginated = sorted.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE);
  const hasMore = sorted.length > (page + 1) * PAGE_SIZE;

  return (
    <List
      isLoading={isLoading}
      searchBarPlaceholder="Search games..."
      searchBarAccessory={
        <List.Dropdown
          tooltip="Sort by"
          value={sortBy}
          onChange={(value) => setSortBy(value as "name" | "source" | "score")}
        >
          <List.Dropdown.Item title="Name" value="name" />
          <List.Dropdown.Item title="Source" value="source" />
          <List.Dropdown.Item title="Score" value="score" />
        </List.Dropdown>
      }
      onSearchTextChange={setSearchText}
    >
      {paginated.length === 0 && !isLoading ? (
        <List.EmptyView
          title="No games found"
          description="Try a different search term or check your Playnite library"
          icon={Icon.Game}
        />
      ) : (
        <>
          {paginated.map((game: Game, index: number) => (
            <GameItem key={`${page}-${game.id}`} game={game} index={index} />
          ))}
          {hasMore && (
            <List.Item
              title="Load more..."
              actions={
                <ActionPanel>
                  <Action
                    title="Load More"
                    onAction={() => setPage(page + 1)}
                  />
                </ActionPanel>
              }
            />
          )}
        </>
      )}
    </List>
  );
}

function GameItem(props: { game: Game; index: number }) {
  const game = props.game;
  const [detailVisible, setDetailVisible] = useState(false);

  const handleLaunch = async () => {
    await launchGame(game.id);
  };

  const getGameIcon = () => {
    if (game.icon && game.icon.length > 0) {
      const iconPath = path.join(
        getPlaynitePath(),
        "library",
        "files",
        game.icon,
      );
      return { fileIcon: iconPath };
    }
    return { source: Icon.Game, fallback: Icon.Game };
  };

  const sourceName =
    typeof game.source === "object" ? game.source?.Name : game.source;

  return (
    <>
      <List.Item
        title={game.name}
        subtitle={sourceName}
        icon={getGameIcon()}
        actions={
          <ActionPanel>
            <ActionPanel.Section>
              <Action
                title="Launch Game"
                icon={Icon.Play}
                onAction={handleLaunch}
              />
              <Action
                title="Show Details"
                icon={Icon.Info}
                onAction={() => setDetailVisible(true)}
              />
            </ActionPanel.Section>
            <ActionPanel.Section>
              <Action.ShowInFinder
                path={game.executable}
                shortcut={{ modifiers: ["cmd"], key: "f" }}
              />
              <Action.OpenWith
                path={game.executable}
                shortcut={{ modifiers: ["cmd"], key: "o" }}
              />
            </ActionPanel.Section>
            <ActionPanel.Section>
              <Action.CopyToClipboard
                title="Copy Game Name"
                content={game.name}
                shortcut={{ modifiers: ["cmd"], key: "." }}
              />
              <Action.CopyToClipboard title="Copy Game ID" content={game.id} />
            </ActionPanel.Section>
          </ActionPanel>
        }
      />
      {detailVisible && (
        <Detail
          markdown={getGameDetailMarkdown(game)}
          actions={
            <ActionPanel>
              <Action
                title="Launch Game"
                icon={Icon.Play}
                onAction={handleLaunch}
              />
              <Action.ShowInFinder path={game.executable} />
              <Action.OpenWith path={game.executable} />
            </ActionPanel>
          }
          onPop={() => setDetailVisible(false)}
        />
      )}
    </>
  );
}

function getGameDetailMarkdown(game: Game): string {
  const tags = game.tags?.length > 0 ? `**Tags:** ${game.tags.join(", ")}` : "";
  const categories =
    game.categories?.length > 0
      ? `**Categories:** ${game.categories.join(", ")}`
      : "";
  const platform = game.platform ? `**Platform:** ${game.platform}` : "";
  const executable = game.executable
    ? `**Executable:** \`${game.executable}\``
    : "";
  const sourceName =
    typeof game.source === "object" ? game.source?.Name : game.source;
  const source = sourceName ? `**Source:** ${sourceName}` : "";

  return `# ${game.name}

${source}

${platform}

${tags}

${categories}

${executable}

---
*Game ID: ${game.id}*
`;
}
