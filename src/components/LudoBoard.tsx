import React, { useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Crown,
  Star,
} from 'lucide-react';
import {
  BOARD_THEMES,
  COLOR_PALETTE,
  HOME_STRETCH,
  MAIN_TRACK,
  STAR_ONLY_INDICES,
  START_TRACK_INDEX,
} from '../constants/board';
import { getTokenCoord } from '../engine/ludoEngine';
import {
  BoardThemeId,
  Coord,
  PawnStyle,
  PlayerColor,
  PlayerConfig,
  TokenState,
} from '../types/ludo';
import { PawnSvg } from './PawnSvg';

interface LudoBoardProps {
  players: Record<PlayerColor, PlayerConfig>;
  tokens: TokenState[];
  legalTokenIds: string[];
  currentTurnColor: PlayerColor;
  diceValue: number;
  canSelectToken: boolean;
  hoppingTokenId: string | null;
  captureFlashCoord: Coord | null;
  boardTheme: BoardThemeId;
  pawnStyle: PawnStyle;
  onSelectToken: (tokenId: string) => void;
}

const STACK_OFFSETS: Record<number, [number, number][]> = {
  1: [[0, 0]],
  2: [
    [-0.18, -0.06],
    [0.18, 0.08],
  ],
  3: [
    [0, -0.18],
    [-0.2, 0.14],
    [0.2, 0.14],
  ],
  4: [
    [-0.18, -0.16],
    [0.18, -0.16],
    [-0.18, 0.16],
    [0.18, 0.16],
  ],
};

function getStackOffset(indexInGroup: number, groupSize: number): [number, number] {
  if (groupSize <= 1) return [0, 0];
  const preset = STACK_OFFSETS[Math.min(groupSize, 4)];
  if (indexInGroup < preset.length) return preset[indexInGroup];
  const angle = (indexInGroup / groupSize) * Math.PI * 2;
  return [Math.cos(angle) * 0.22, Math.sin(angle) * 0.22];
}

export const LudoBoard: React.FC<LudoBoardProps> = ({
  players,
  tokens,
  legalTokenIds,
  currentTurnColor,
  diceValue,
  canSelectToken,
  hoppingTokenId,
  captureFlashCoord,
  boardTheme,
  pawnStyle,
  onSelectToken,
}) => {
  const [hoveredTokenId, setHoveredTokenId] = useState<string | null>(null);
  const theme = BOARD_THEMES[boardTheme];

  // Lookup map for track cells: "row,col" -> track metadata
  const cellLookup = useMemo(() => {
    const map = new Map<
      string,
      {
        startColor?: PlayerColor;
        homeColor?: PlayerColor;
        isStar?: boolean;
        entryArrow?: PlayerColor;
      }
    >();

    MAIN_TRACK.forEach((coord, idx) => {
      const key = `${coord.row},${coord.col}`;
      let startColor: PlayerColor | undefined;
      if (idx === START_TRACK_INDEX.red) startColor = 'red';
      if (idx === START_TRACK_INDEX.green) startColor = 'green';
      if (idx === START_TRACK_INDEX.yellow) startColor = 'yellow';
      if (idx === START_TRACK_INDEX.blue) startColor = 'blue';

      let entryArrow: PlayerColor | undefined;
      if (idx === 50) entryArrow = 'red';
      if (idx === 11) entryArrow = 'green';
      if (idx === 24) entryArrow = 'yellow';
      if (idx === 37) entryArrow = 'blue';

      map.set(key, {
        startColor,
        isStar: STAR_ONLY_INDICES.has(idx),
        entryArrow,
      });
    });

    (['red', 'green', 'yellow', 'blue'] as PlayerColor[]).forEach((color) => {
      HOME_STRETCH[color].forEach((coord) => {
        map.set(`${coord.row},${coord.col}`, { homeColor: color });
      });
    });

    return map;
  }, []);

  // Group tokens that share the exact same board coordinate so they fan out cleanly
  const positionedTokens = useMemo(() => {
    const groups = new Map<string, TokenState[]>();
    tokens.forEach((t) => {
      const c = getTokenCoord(t);
      const key = `${c.row.toFixed(2)},${c.col.toFixed(2)}`;
      const arr = groups.get(key) || [];
      arr.push(t);
      groups.set(key, arr);
    });

    return tokens.map((token) => {
      const baseCoord = getTokenCoord(token);
      const key = `${baseCoord.row.toFixed(2)},${baseCoord.col.toFixed(2)}`;
      const group = groups.get(key) || [token];
      const idxInGroup = group.findIndex((g) => g.id === token.id);
      const [dx, dy] =
        token.progress === -1
          ? [0, 0]
          : getStackOffset(idxInGroup, group.length);

      const isMovable = canSelectToken && legalTokenIds.includes(token.id);
      const scaleFactor =
        token.progress === -1 ? 1 : group.length >= 3 ? 0.72 : group.length === 2 ? 0.82 : 1;

      return {
        token,
        row: baseCoord.row + dy,
        col: baseCoord.col + dx,
        isMovable,
        scaleFactor,
        isCurrentPlayersTurn: token.color === currentTurnColor,
      };
    });
  }, [tokens, canSelectToken, legalTokenIds, currentTurnColor]);

  // Compute destination preview coordinate when hovering a legal token
  const previewCoord = useMemo(() => {
    if (!hoveredTokenId || !canSelectToken || !legalTokenIds.includes(hoveredTokenId)) {
      return null;
    }
    const token = tokens.find((t) => t.id === hoveredTokenId);
    if (!token) return null;
    const nextProgress = token.progress === -1 ? 0 : token.progress + diceValue;
    return getTokenCoord({ ...token, progress: nextProgress });
  }, [hoveredTokenId, canSelectToken, legalTokenIds, tokens, diceValue]);

  const renderCornerBase = (
    color: PlayerColor,
    gridAreaClass: string,
    namePosition: 'top' | 'bottom'
  ) => {
    const palette = COLOR_PALETTE[color];
    const player = players[color];
    const isActiveTurn = currentTurnColor === color;

    return (
      <div
        className={`${gridAreaClass} relative flex flex-col items-center justify-center p-[11%] transition-opacity duration-300 ${
          player.active ? 'opacity-100' : 'opacity-45'
        }`}
        style={{
          backgroundColor: palette.primary,
          boxShadow: isActiveTurn
            ? `inset 0 0 0 3px rgba(255,255,255,0.65)`
            : 'inset 0 0 0 1px rgba(15,23,42,0.2)',
        }}
      >
        {/* Player name label matching Ludo Master */}
        <span
          className={`absolute left-2 right-2 text-center font-display font-extrabold text-[10px] sm:text-xs tracking-wide truncate drop-shadow-[0_1px_2px_rgba(0,0,0,0.45)] ${
            namePosition === 'top' ? 'top-[2.5%]' : 'bottom-[2.5%]'
          }`}
          style={{ color: color === 'yellow' ? '#1E293B' : '#FFFFFF' }}
        >
          {player.active ? player.name : 'Inactif'}
        </span>

        {/* White inner yard box */}
        <div
          className="w-full h-full rounded-xl bg-white shadow-inner grid grid-cols-2 grid-rows-2 place-items-center p-[11%] gap-[12%]"
          style={{
            border: '2px solid rgba(15,23,42,0.16)',
          }}
        >
          {[0, 1, 2, 3].map((slot) => (
            <div
              key={slot}
              className="w-full h-full rounded-full shadow-inner"
              style={{
                backgroundColor: palette.primary,
                boxShadow: 'inset 0 2px 5px rgba(0,0,0,0.28)',
              }}
            />
          ))}
        </div>
      </div>
    );
  };

  // Build track & home-stretch cells (excluding the four 6x6 bases and 3x3 center)
  const trackCells: React.ReactNode[] = [];
  for (let r = 0; r < 15; r++) {
    for (let c = 0; c < 15; c++) {
      const inTopLeft = r < 6 && c < 6;
      const inTopRight = r < 6 && c > 8;
      const inBottomLeft = r > 8 && c < 6;
      const inBottomRight = r > 8 && c > 8;
      const inCenter = r >= 6 && r <= 8 && c >= 6 && c <= 8;

      if (inTopLeft || inTopRight || inBottomLeft || inBottomRight || inCenter) {
        continue;
      }

      const info = cellLookup.get(`${r},${c}`);
      const filledColor = info?.startColor || info?.homeColor;
      const bg = filledColor
        ? COLOR_PALETTE[filledColor].primary
        : info?.isStar
        ? theme.starBg
        : theme.cellBg;

      trackCells.push(
        <div
          key={`cell-${r}-${c}`}
          style={{
            gridRowStart: r + 1,
            gridColumnStart: c + 1,
            backgroundColor: bg,
            borderColor: theme.cellBorder,
          }}
          className="relative flex items-center justify-center border-[0.5px] select-none"
        >
          {/* Safe Star Icon */}
          {(info?.isStar || info?.startColor) && (
            <Star
              className="w-[62%] h-[62%]"
              strokeWidth={2}
              fill={
                info?.startColor
                  ? info.startColor === 'yellow'
                    ? 'rgba(30,41,59,0.22)'
                    : 'rgba(255,255,255,0.34)'
                  : theme.starColor
              }
              color={
                info?.startColor
                  ? info.startColor === 'yellow'
                    ? '#713F12'
                    : '#FFFFFF'
                  : theme.starColor
              }
            />
          )}

          {/* Directional Home-Entry Arrow */}
          {info?.entryArrow === 'red' && (
            <ArrowRight className="w-[66%] h-[66%] text-red-600" strokeWidth={2.8} />
          )}
          {info?.entryArrow === 'green' && (
            <ArrowDown className="w-[66%] h-[66%] text-green-600" strokeWidth={2.8} />
          )}
          {info?.entryArrow === 'yellow' && (
            <ArrowLeft className="w-[66%] h-[66%] text-amber-500" strokeWidth={2.8} />
          )}
          {info?.entryArrow === 'blue' && (
            <ArrowUp className="w-[66%] h-[66%] text-sky-600" strokeWidth={2.8} />
          )}
        </div>
      );
    }
  }

  return (
    <div
      className="relative w-full max-w-[540px] aspect-square rounded-2xl p-1.5 sm:p-2 shadow-[0_18px_50px_rgba(0,0,0,0.65)]"
      style={{
        background: 'linear-gradient(145deg, #facc15 0%, #ca8a04 50%, #f59e0b 100%)',
      }}
    >
      <div
        className="relative w-full h-full rounded-xl overflow-hidden border-2 border-slate-900"
        style={{ backgroundColor: theme.frameBg }}
      >
        {/* 15x15 CSS Grid */}
        <div className="grid grid-cols-[repeat(15,minmax(0,1fr))] grid-rows-[repeat(15,minmax(0,1fr))] w-full h-full">
          {/* 4 Corner Bases */}
          {renderCornerBase('red', 'col-start-1 col-end-7 row-start-1 row-end-7', 'top')}
          {renderCornerBase('green', 'col-start-10 col-end-[16] row-start-1 row-end-7', 'top')}
          {renderCornerBase('blue', 'col-start-1 col-end-7 row-start-10 row-end-[16]', 'bottom')}
          {renderCornerBase('yellow', 'col-start-10 col-end-[16] row-start-10 row-end-[16]', 'bottom')}

          {/* Track & Home Stretch Cells */}
          {trackCells}

          {/* Center 3x3 Finish Triangles */}
          <div className="col-start-7 col-end-10 row-start-7 row-end-10 relative border border-slate-700 overflow-hidden">
            <svg viewBox="0 0 100 100" className="w-full h-full block" preserveAspectRatio="none">
              {/* Left = Red */}
              <polygon points="0,0 50,50 0,100" fill={COLOR_PALETTE.red.primary} />
              {/* Top = Green */}
              <polygon points="0,0 100,0 50,50" fill={COLOR_PALETTE.green.primary} />
              {/* Right = Yellow */}
              <polygon points="100,0 100,100 50,50" fill={COLOR_PALETTE.yellow.primary} />
              {/* Bottom = Blue */}
              <polygon points="0,100 50,50 100,100" fill={COLOR_PALETTE.blue.primary} />
              {/* Crisp Diagonals */}
              <line x1="0" y1="0" x2="100" y2="100" stroke="#0F172A" strokeWidth="1.8" />
              <line x1="100" y1="0" x2="0" y2="100" stroke="#0F172A" strokeWidth="1.8" />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <div className="w-6 h-6 sm:w-7 sm:h-7 rounded-full bg-white/90 border border-slate-800 shadow flex items-center justify-center">
                <Crown className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-amber-500 fill-amber-400" />
              </div>
            </div>
          </div>
        </div>

        {/* Destination Preview Ring on Hover */}
        {previewCoord && (
          <div
            className="pointer-events-none absolute z-10 flex items-center justify-center"
            style={{
              left: `${((previewCoord.col + 0.5) / 15) * 100}%`,
              top: `${((previewCoord.row + 0.5) / 15) * 100}%`,
              width: `${(1 / 15) * 100}%`,
              height: `${(1 / 15) * 100}%`,
              transform: 'translate(-50%, -50%)',
            }}
          >
            <div className="w-[84%] h-[84%] rounded-full border-[3px] border-dashed border-amber-400 bg-amber-300/35 animate-pulse" />
          </div>
        )}

        {/* Capture Impact Burst */}
        {captureFlashCoord && (
          <div
            className="pointer-events-none absolute z-30 flex items-center justify-center"
            style={{
              left: `${((captureFlashCoord.col + 0.5) / 15) * 100}%`,
              top: `${((captureFlashCoord.row + 0.5) / 15) * 100}%`,
              width: `${(1.8 / 15) * 100}%`,
              height: `${(1.8 / 15) * 100}%`,
              transform: 'translate(-50%, -50%)',
            }}
          >
            <div className="w-full h-full rounded-full bg-amber-400/70 border-4 border-red-500 animate-capture-burst" />
          </div>
        )}

        {/* Tokens Overlay Layer */}
        <div className="pointer-events-none absolute inset-0">
          {positionedTokens.map(({ token, row, col, isMovable, scaleFactor, isCurrentPlayersTurn }) => {
            const isHopping = hoppingTokenId === token.id;
            const zIndex = isMovable ? 30 : isHopping ? 35 : isCurrentPlayersTurn ? 20 : 12;

            return (
              <button
                key={token.id}
                type="button"
                disabled={!isMovable}
                onClick={() => isMovable && onSelectToken(token.id)}
                onMouseEnter={() => isMovable && setHoveredTokenId(token.id)}
                onMouseLeave={() => setHoveredTokenId((prev) => (prev === token.id ? null : prev))}
                aria-label={`Pion ${token.color} numéro ${token.index + 1}`}
                style={{
                  left: `${((col + 0.5) / 15) * 100}%`,
                  top: `${((row + 0.5) / 15) * 100}%`,
                  width: `${(1.06 / 15) * 100}%`,
                  height: `${(1.22 / 15) * 100}%`,
                  transform: `translate(-50%, -58%) scale(${
                    isMovable ? scaleFactor * 1.15 : scaleFactor
                  })`,
                  zIndex,
                  transition:
                    'left 135ms cubic-bezier(0.22, 1, 0.36, 1), top 135ms cubic-bezier(0.22, 1, 0.36, 1), transform 160ms ease-out',
                }}
                className={`pointer-events-auto absolute flex items-center justify-center focus-visible:outline-none ${
                  isMovable
                    ? 'cursor-pointer hover:brightness-110 active:scale-95'
                    : 'cursor-default'
                }`}
              >
                {/* Movable glowing halo ring */}
                {isMovable && (
                  <span
                    className="animate-movable-ring absolute -bottom-0.5 w-[92%] h-[42%] rounded-full border-2 border-amber-300 bg-amber-300/40 shadow-[0_0_12px_rgba(250,204,21,0.9)]"
                    aria-hidden="true"
                  />
                )}

                <div className={`w-full h-full ${isHopping ? 'animate-token-hop' : ''}`}>
                  <PawnSvg color={token.color} styleType={pawnStyle} />
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
