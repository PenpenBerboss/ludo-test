export type PlayerColor = 'red' | 'green' | 'yellow' | 'blue';

export type ScreenView = 'LOBBY' | 'GAME';

export type GameMode = 'VS_BOT' | 'LOCAL_MULTI' | 'QUICK_LUDO';

export type TurnPhase =
  | 'WAIT_ROLL'
  | 'ROLLING'
  | 'SELECT_TOKEN'
  | 'ANIMATING'
  | 'NO_MOVES'
  | 'GAME_OVER';

export type PawnStyle = 'classic' | 'royal' | 'crystal';

export type BoardThemeId = 'classic' | 'emerald' | 'midnight';

export interface GameRules {
  tripleSixForfeit: boolean;
  safeDoubles: boolean;
  quickStartOneOut: boolean;
  autoMoveSingle: boolean;
}

export interface PlayerConfig {
  color: PlayerColor;
  name: string;
  isBot: boolean;
  avatarId: string;
  active: boolean;
}

export interface TokenState {
  id: string; // e.g., 'red-0'
  color: PlayerColor;
  index: number; // 0..3
  /**
   * -1: In Home Base (Yard)
   * 0..50: Outer 52-square track relative to player's start square
   * 51..55: Colored Home Column (5 squares)
   * 56: Reached Center Finish Triangle
   */
  progress: number;
}

export interface PlayerStats {
  color: PlayerColor;
  captures: number;
  lost: number;
  sixes: number;
  rolls: number;
  finishedOrder: number | null; // 1 = 1st, 2 = 2nd, etc.
}

export interface FloatingReaction {
  id: string;
  color: PlayerColor;
  emoji: string;
  label: string;
}

export interface ProfileData {
  name: string;
  avatarId: string;
  coins: number;
  xp: number;
  wins: number;
  gamesPlayed: number;
  totalCaptures: number;
  pawnStyle: PawnStyle;
  boardTheme: BoardThemeId;
}

export interface Coord {
  row: number;
  col: number;
}
