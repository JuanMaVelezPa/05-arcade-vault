export interface Game {
  id: string;
  title: string;
  short: string; // from games.tagline
  long: string; // from games.description
  category: string;
  cover: string;
  color: string;
  best: number; // game_stats.best
  plays: number; // game_stats.plays (saved runs)
}

export interface ScoreRow {
  rank: number;
  name: string;
  score: number;
  date: string; // DD/MM/YYYY, UTC
}

export interface Champion {
  game: Pick<Game, "id" | "title" | "color">;
  champion: Omit<ScoreRow, "rank"> | null; // null when the game has no scores
}

export interface RecentScore {
  player: string; // scores.player_name
  gameId: string;
  gameTitle: string; // games.title
  gameColor: string; // games.color: cyan | yellow | magenta | green
  score: number;
  createdAt: string; // ISO, scores.created_at
}

export interface TopPlayer {
  rank: number;
  player: string;
  score: number; // best single score in the TopPlayers period
}

export interface TopPlayers {
  period: "today" | "all-time"; // today = rolling last 24h
  players: TopPlayer[];
}
