import {
  BASE_SPOTS,
  FINISH_SPOTS,
  HOME_STRETCH,
  MAIN_TRACK,
  SAFE_TRACK_INDICES,
  START_TRACK_INDEX,
} from '../constants/board';
import { Coord, GameRules, PlayerColor, TokenState } from '../types/ludo';

/**
 * Maps a token's (color, progress) to its global 52-square index (0..51) if on the outer track,
 * or null if in base, home stretch, or finished.
 */
export function getGlobalTrackIndex(color: PlayerColor, progress: number): number | null {
  if (progress < 0 || progress > 50) return null;
  return (START_TRACK_INDEX[color] + progress) % 52;
}

/**
 * Returns the 15x15 visual coordinate for a token at any progress (-1..56).
 */
export function getTokenCoord(token: TokenState): Coord {
  if (token.progress === -1) {
    return BASE_SPOTS[token.color][token.index];
  }
  if (token.progress >= 0 && token.progress <= 50) {
    const idx = getGlobalTrackIndex(token.color, token.progress)!;
    return MAIN_TRACK[idx];
  }
  if (token.progress >= 51 && token.progress <= 55) {
    return HOME_STRETCH[token.color][token.progress - 51];
  }
  return FINISH_SPOTS[token.color];
}

/**
 * Checks whether a token at (color, progress) is currently on a Safe square.
 */
export function isTokenOnSafeSquare(color: PlayerColor, progress: number): boolean {
  if (progress < 0 || progress >= 51) return true;
  const globalIdx = getGlobalTrackIndex(color, progress);
  return globalIdx !== null && SAFE_TRACK_INDICES.has(globalIdx);
}

/**
 * Computes whether a specific token can legally move by `diceValue`.
 */
export function canTokenMove(token: TokenState, diceValue: number): boolean {
  if (token.progress === 56) return false;
  if (token.progress === -1) {
    return diceValue === 6;
  }
  return token.progress + diceValue <= 56;
}

/**
 * Returns all legal token IDs for the given player and dice roll.
 */
export function getLegalMoveTokenIds(
  tokens: TokenState[],
  color: PlayerColor,
  diceValue: number
): string[] {
  return tokens
    .filter((t) => t.color === color && canTokenMove(t, diceValue))
    .map((t) => t.id);
}

/**
 * Computes the intermediate progress steps for animating a move cell-by-cell.
 */
export function getMoveSteps(currentProgress: number, diceValue: number): number[] {
  if (currentProgress === -1 && diceValue === 6) {
    return [0];
  }
  const steps: number[] = [];
  for (let s = 1; s <= diceValue; s++) {
    steps.push(currentProgress + s);
  }
  return steps;
}

/**
 * Finds opponent tokens that would be captured when `movingToken` lands at `targetProgress`.
 */
export function findCapturableTokens(
  tokens: TokenState[],
  movingToken: TokenState,
  targetProgress: number,
  rules: GameRules
): TokenState[] {
  if (targetProgress < 0 || targetProgress > 50) return [];
  const targetGlobal = getGlobalTrackIndex(movingToken.color, targetProgress);
  if (targetGlobal === null || SAFE_TRACK_INDICES.has(targetGlobal)) return [];

  const opponentsAtSquare = tokens.filter((t) => {
    if (t.color === movingToken.color) return false;
    const tGlobal = getGlobalTrackIndex(t.color, t.progress);
    return tGlobal === targetGlobal;
  });

  if (opponentsAtSquare.length === 0) return [];

  // If safeDoubles is enabled, check if any opponent color has 2+ tokens stacked here
  if (rules.safeDoubles) {
    const countsByColor = new Map<PlayerColor, TokenState[]>();
    for (const opp of opponentsAtSquare) {
      const list = countsByColor.get(opp.color) || [];
      list.push(opp);
      countsByColor.set(opp.color, list);
    }
    const vulnerable: TokenState[] = [];
    countsByColor.forEach((list) => {
      if (list.length === 1) {
        vulnerable.push(list[0]);
      }
    });
    return vulnerable;
  }

  return opponentsAtSquare;
}

/**
 * Checks if an opponent is within 1..6 squares behind `token` (threat evaluation for AI).
 */
function countThreatsBehind(
  tokens: TokenState[],
  color: PlayerColor,
  globalIdx: number
): number {
  let threats = 0;
  for (const t of tokens) {
    if (t.color === color) continue;
    const oppIdx = getGlobalTrackIndex(t.color, t.progress);
    if (oppIdx === null) continue;
    const dist = (globalIdx - oppIdx + 52) % 52;
    if (dist >= 1 && dist <= 6) {
      threats++;
    }
  }
  return threats;
}

/**
 * Smart tactical AI to select the best move among legal options.
 */
export function pickBotTokenId(
  tokens: TokenState[],
  color: PlayerColor,
  diceValue: number,
  rules: GameRules
): string | null {
  const legalIds = getLegalMoveTokenIds(tokens, color, diceValue);
  if (legalIds.length === 0) return null;
  if (legalIds.length === 1) return legalIds[0];

  let bestId = legalIds[0];
  let bestScore = -Infinity;

  for (const id of legalIds) {
    const token = tokens.find((t) => t.id === id)!;
    const nextProgress = token.progress === -1 ? 0 : token.progress + diceValue;
    let score = 0;

    // 1. Capture opponent!
    const captures = findCapturableTokens(tokens, token, nextProgress, rules);
    if (captures.length > 0) {
      score += 120 + captures.length * 40;
    }

    // 2. Exact Home Goal!
    if (nextProgress === 56) {
      score += 110;
    }

    // 3. Enter Home Stretch (protected from capture!)
    if (token.progress <= 50 && nextProgress >= 51) {
      score += 65;
    }

    // 4. Deploy from Base on a 6
    if (token.progress === -1 && nextProgress === 0) {
      score += 55;
    }

    // 5. Land on a Safe square
    if (nextProgress <= 50 && isTokenOnSafeSquare(color, nextProgress)) {
      score += 36;
    }

    // 6. Avoid breaking a safe double if safeDoubles enabled, or flee danger
    const curGlobal = getGlobalTrackIndex(color, token.progress);
    if (curGlobal !== null && !isTokenOnSafeSquare(color, token.progress)) {
      const threatsNow = countThreatsBehind(tokens, color, curGlobal);
      score += threatsNow * 24; // Good to move threatened token!
    }

    const nextGlobal = getGlobalTrackIndex(color, nextProgress);
    if (nextGlobal !== null && !isTokenOnSafeSquare(color, nextProgress)) {
      const threatsAfter = countThreatsBehind(tokens, color, nextGlobal);
      score -= threatsAfter * 22;
    }

    // 7. Prefer advancing lead tokens slightly
    score += Math.max(0, nextProgress) * 0.4;

    // Tiny deterministic-feeling tiebreaker jitter so bots aren't robotic
    score += Math.random() * 2;

    if (score > bestScore) {
      bestScore = score;
      bestId = id;
    }
  }

  return bestId;
}

/**
 * Generates initial tokens for active players.
 */
export function createInitialTokens(
  activeColors: PlayerColor[],
  quickStartOneOut: boolean
): TokenState[] {
  const tokens: TokenState[] = [];
  for (const color of activeColors) {
    for (let i = 0; i < 4; i++) {
      tokens.push({
        id: `${color}-${i}`,
        color,
        index: i,
        progress: quickStartOneOut && i === 0 ? 0 : -1,
      });
    }
  }
  return tokens;
}
