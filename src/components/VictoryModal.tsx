import React from 'react';
import { Coins, Home, RotateCcw, Trophy } from 'lucide-react';
import { COLOR_PALETTE } from '../constants/board';
import { PlayerColor, PlayerConfig, PlayerStats } from '../types/ludo';

interface VictoryModalProps {
  winnerColor: PlayerColor;
  players: Record<PlayerColor, PlayerConfig>;
  stats: Record<PlayerColor, PlayerStats>;
  rewardCoins: number;
  onPlayAgain: () => void;
  onBackToLobby: () => void;
}

export const VictoryModal: React.FC<VictoryModalProps> = ({
  winnerColor,
  players,
  stats,
  rewardCoins,
  onPlayAgain,
  onBackToLobby,
}) => {
  const winner = players[winnerColor];
  const activeColors = (Object.keys(players) as PlayerColor[]).filter((c) => players[c].active);

  const sortedPlayers = [...activeColors].sort((a, b) => {
    const orderA = stats[a].finishedOrder ?? 99;
    const orderB = stats[b].finishedOrder ?? 99;
    if (orderA !== orderB) return orderA - orderB;
    return stats[b].captures - stats[a].captures;
  });

  const confettiPieces = Array.from({ length: 24 }).map((_, i) => ({
    left: `${(i * 4.2 + 2) % 98}%`,
    delay: `${(i % 6) * 0.25}s`,
    duration: `${2.4 + (i % 4) * 0.5}s`,
    color: ['#FACC15', '#EF4444', '#22C55E', '#38BDF8', '#F472B6'][i % 5],
  }));

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-hidden">
      {/* Confetti */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden" aria-hidden="true">
        {confettiPieces.map((c, idx) => (
          <span
            key={idx}
            className="absolute -top-4 w-3 h-3 rounded-sm"
            style={{
              left: c.left,
              backgroundColor: c.color,
              animation: `confettiFall ${c.duration} linear ${c.delay} infinite`,
            }}
          />
        ))}
      </div>

      <div className="relative z-10 w-full max-w-md rounded-3xl bg-slate-900 border-[3px] border-amber-400 shadow-[0_24px_70px_rgba(0,0,0,0.8)] overflow-hidden">
        {/* Banner */}
        <div className="px-6 py-6 bg-gradient-to-b from-amber-500/25 via-slate-900 to-slate-900 text-center border-b border-amber-400/30">
          <div className="w-16 h-16 mx-auto mb-3 rounded-2xl bg-amber-400/20 border-2 border-amber-400 flex items-center justify-center shadow-lg">
            <Trophy className="w-9 h-9 text-amber-300" />
          </div>
          <h2 className="font-display font-black text-2xl sm:text-3xl text-amber-300 tracking-wide">
            {winner.name} remporte la partie !
          </h2>
          {!winner.isBot && (
            <div className="mt-2 inline-flex items-center gap-1.5 text-sm font-bold text-amber-200">
              <Coins className="w-4 h-4 text-amber-400" />
              +{rewardCoins} pièces gagnées
            </div>
          )}
        </div>

        {/* Scoreboard */}
        <div className="p-6 space-y-2.5">
          {sortedPlayers.map((color, idx) => {
            const p = players[color];
            const st = stats[color];
            const pal = COLOR_PALETTE[color];
            return (
              <div
                key={color}
                className={`flex items-center justify-between gap-3 px-4 py-3 rounded-xl border ${
                  color === winnerColor
                    ? 'bg-amber-500/15 border-amber-400/60'
                    : 'bg-slate-800/65 border-slate-700'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="font-display font-black text-base text-amber-300 w-5">
                    #{idx + 1}
                  </span>
                  <span
                    className="w-3.5 h-3.5 rounded-full shrink-0 border border-white/60"
                    style={{ backgroundColor: pal.primary }}
                  />
                  <span className="text-sm font-bold text-white truncate">{p.name}</span>
                </div>
                <div className="text-xs font-semibold text-slate-300 font-mono-num whitespace-nowrap">
                  {st.captures} ⚔️ · {st.sixes}×6
                </div>
              </div>
            );
          })}
        </div>

        {/* Actions */}
        <div className="px-6 py-4 bg-slate-950/70 border-t border-slate-800 flex items-center gap-3">
          <button
            type="button"
            onClick={onBackToLobby}
            className="flex-1 py-2.5 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-600 font-bold text-sm text-white flex items-center justify-center gap-2 cursor-pointer"
          >
            <Home className="w-4 h-4" />
            Menu
          </button>
          <button
            type="button"
            onClick={onPlayAgain}
            className="flex-1 btn-checker-green py-2.5 px-4 rounded-xl border-2 border-amber-400 font-display font-black text-sm text-white flex items-center justify-center gap-2 shadow-lg cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            Rejouer
          </button>
        </div>
      </div>
    </div>
  );
};
