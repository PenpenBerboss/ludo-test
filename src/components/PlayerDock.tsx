import React from 'react';
import { Bot } from 'lucide-react';
import { AVATAR_OPTIONS, COLOR_PALETTE } from '../constants/board';
import { FloatingReaction, PlayerConfig, PlayerStats } from '../types/ludo';
import { Dice3D } from './Dice3D';

interface PlayerDockProps {
  player: PlayerConfig;
  stats: PlayerStats;
  homeCount: number;
  isCurrentTurn: boolean;
  canRoll: boolean;
  rolling: boolean;
  diceValue: number;
  side: 'left' | 'right';
  consecutiveSixes: number;
  reaction?: FloatingReaction;
  onRoll: () => void;
}

export const PlayerDock: React.FC<PlayerDockProps> = ({
  player,
  stats,
  homeCount,
  isCurrentTurn,
  canRoll,
  rolling,
  diceValue,
  side,
  consecutiveSixes,
  reaction,
  onRoll,
}) => {
  const palette = COLOR_PALETTE[player.color];
  const avatar = AVATAR_OPTIONS.find((a) => a.id === player.avatarId) || AVATAR_OPTIONS[0];

  if (!player.active) {
    return <div className="h-16 sm:h-[72px] opacity-0 pointer-events-none" aria-hidden="true" />;
  }

  const avatarBlock = (
    <div className="relative flex flex-col items-center shrink-0">
      <div
        className={`relative w-12 h-12 sm:w-14 sm:h-14 rounded-xl flex items-center justify-center border-[3px] transition-transform duration-200 ${
          isCurrentTurn ? 'scale-105 shadow-lg' : 'opacity-80'
        }`}
        style={{
          background: player.isBot ? 'linear-gradient(145deg, #1e293b, #0f172a)' : avatar.bg,
          borderColor: isCurrentTurn ? '#FACC15' : palette.primary,
          boxShadow: isCurrentTurn ? `0 0 16px ${palette.ring}` : undefined,
        }}
      >
        {player.isBot ? (
          <Bot className="w-7 h-7 text-sky-300" />
        ) : (
          <span className="text-2xl sm:text-3xl leading-none" role="img" aria-label={avatar.label}>
            {avatar.emoji}
          </span>
        )}

        {/* Color corner dot */}
        <span
          className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full border-2 border-slate-900"
          style={{ backgroundColor: palette.primary }}
        />

        {/* Rank badge if finished */}
        {stats.finishedOrder !== null && (
          <span className="absolute -top-2 -left-2 px-1.5 py-0.5 text-[10px] font-extrabold rounded bg-amber-400 text-slate-950 shadow">
            #{stats.finishedOrder}
          </span>
        )}
      </div>
    </div>
  );

  const infoBlock = (
    <div
      className={`hidden sm:flex flex-col min-w-0 max-w-[116px] ${
        side === 'left' ? 'items-start text-left' : 'items-end text-right'
      }`}
    >
      <span className="text-xs font-bold text-white truncate w-full">{player.name}</span>
      <span className="text-[11px] font-medium text-slate-300 font-mono-num whitespace-nowrap">
        {homeCount}/4 · {stats.captures} ⚔️
      </span>
      {isCurrentTurn && consecutiveSixes > 0 && (
        <span className="text-[10px] font-bold text-amber-300 whitespace-nowrap">
          {consecutiveSixes}×6 d&apos;affilée
        </span>
      )}
    </div>
  );

  const diceBlock = (
    <Dice3D
      value={diceValue}
      rolling={rolling && isCurrentTurn}
      isActiveTurn={isCurrentTurn}
      canRoll={canRoll && isCurrentTurn && !player.isBot}
      color={player.color}
      arrowDirection={side === 'left' ? 'left' : 'right'}
      onRoll={onRoll}
      disabled={player.isBot}
    />
  );

  return (
    <div className="relative flex items-center gap-2 sm:gap-2.5">
      {/* Floating reaction bubble */}
      {reaction && (
        <div
          key={reaction.id}
          className={`animate-float-reaction absolute -top-11 z-30 pointer-events-none flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-white text-slate-900 shadow-xl border-2 border-amber-400 whitespace-nowrap ${
            side === 'left' ? 'left-0' : 'right-0'
          }`}
        >
          <span className="text-lg leading-none">{reaction.emoji}</span>
          <span className="text-xs font-extrabold">{reaction.label}</span>
        </div>
      )}

      {side === 'left' ? (
        <>
          {avatarBlock}
          {diceBlock}
          {infoBlock}
        </>
      ) : (
        <>
          {infoBlock}
          {diceBlock}
          {avatarBlock}
        </>
      )}
    </div>
  );
};
