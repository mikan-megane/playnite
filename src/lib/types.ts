export type Game = {
  score?: number;
  id: string;
  name: string;
  source?: string | { Id: string; Name: string };
  hidden?: boolean;
  favorite?: boolean;
  categories?: string[];
  tags?: string[];
  platform?: string;
  executable?: string;
  icon?: string;
  coverImage?: string;
  backgroundImage?: string;
  isInstalled?: boolean;
  installDirectory?: string;
  playtime?: number;
};
