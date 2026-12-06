import React, { useState } from 'react';
import { Bot, Play, User, X } from 'lucide-react';
import { CLOCKWISE_COLORS, COLOR_LABELS_FR, COLOR_PALETTE } from '../constants/board';
import { GameMode, GameRules, PlayerColor, PlayerConfig } from '../types/ludo';
import { PawnSvg } from './PawnSvg';

interface MatchSetupModalProps {
  mode: GameMode;
  playerName: string;
  playerAvatarId: string;
  onClose: () => void;
  onStartMatch: (players: Record<PlayerColor, PlayerConfig>, rules: GameRules) => void;
}

const DEFAULT_NAMES: Record<PlayerColor, string> = {
  red: 'Robot Rouge',
  green: 'Robot Vert',
  yellow: 'Robot Jaune',
  blue: 'Vous',
};

export const MatchSetupModal: React.FC<MatchSetupModalProps> = ({
  mode,
  playerName,
  playerAvatarId,
  onClose,
  onStartMatch,
}) => {
  const [playerCount, setPlayerCount] = useState<2 | 3 | 4>(mode === 'QUICK_LUDO' ? 4 : 4);
  const [primaryColor, setPrimaryColor] = useState<PlayerColor>('blue');
  const [names, setNames] = useState<Record<PlayerColor, string>>({
    ...DEFAULT_NAMES,
    blue: playerName || 'Vous',
  });

  const [rules, setRules] = useState<GameRules>({
    tripleSixForfeit: true,
    safeDoubles: true,
    quickStartOneOut: mode === 'QUICK_LUDO',
    autoMoveSingle: true,
  });

  // Determine which seats are active based on playerCount and primaryColor
  const getActiveColors = (count: 2 | 3 | 4, mainColor: PlayerColor): Set<PlayerColor> => {
    const idx = CLOCKWISE_COLORS.indexOf(mainColor);
    if (count === 2) {
      // Opposite corners in classic Ludo
      return new Set([mainColor, CLOCKWISE_COLORS[(idx + 2) % 4]]);
    }
    if (count === 3) {
      return new Set([
        mainColor,
        CLOCKWISE_COLORS[(idx + 1) % 4],
        CLOCKWISE_COLORS[(idx + 2) % 4],
      ]);
    }
    return new Set(CLOCKWISE_COLORS);
  };

  const activeSet = getActiveColors(playerCount, primaryColor);

  const handleSelectColor = (color: PlayerColor) => {
    setPrimaryColor(color);
    if (mode !== 'LOCAL_MULTI') {
      setNames((prev) => ({
        ...prev,
        [primaryColor]: DEFAULT_NAMES[primaryColor] === 'Vous' ? 'Robot Bleu' : DEFAULT_NAMES[primaryColor],
        [color]: playerName || 'Vous',
      }));
    }
  };

  const handleLaunch = () => {
    const configs = {} as Record<PlayerColor, PlayerConfig>;
    CLOCKWISE_COLORS.forEach((c, idx) => {
      const isHuman = mode === 'LOCAL_MULTI' ? activeSet.has(c) : c === primaryColor;
      const fallbackName = isHuman
        ? c === primaryColor
          ? playerName || 'Joueur 1'
          : `Joueur ${idx + 1}`
        : `Ordinateur ${idx + 1}`;
      configs[c] = {
        color: c,
        name: names[c]?.trim() || fallbackName,
        isBot: !isHuman,
        avatarId: c === primaryColor ? playerAvatarId : 'champion',
        active: activeSet.has(c),
      };
    });
    onStartMatch(configs, rules);
  };

  const modeTitle =
    mode === 'VS_BOT'
      ? 'Partie VS Ordinateur'
      : mode === 'LOCAL_MULTI'
      ? 'Multijoueur Local'
      : 'Partie Rapide';

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-lg rounded-3xl bg-slate-900 border-[3px] border-amber-400 shadow-[0_24px_60px_rgba(0,0,0,0.75)] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 bg-gradient-to-r from-blue-900 via-slate-900 to-blue-900 border-b border-amber-400/35">
          <h2 className="font-display font-black text-xl sm:text-2xl text-amber-300 tracking-wide">
            {modeTitle}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer"
            className="w-9 h-9 rounded-xl bg-slate-800 hover:bg-slate-700 flex items-center justify-center text-slate-200 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-6 max-h-[80vh] overflow-y-auto">
          {/* Player Count */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-2.5">
              Nombre de joueurs
            </label>
            <div className="grid grid-cols-3 gap-2.5">
              {([2, 3, 4] as const).map((cnt) => (
                <button
                  key={cnt}
                  type="button"
                  onClick={() => setPlayerCount(cnt)}
                  className={`py-2.5 rounded-xl font-display font-bold text-base border-2 transition-all cursor-pointer ${
                    playerCount === cnt
                      ? 'bg-amber-400 text-slate-950 border-amber-200 shadow-lg'
                      : 'bg-slate-800/80 text-slate-200 border-slate-700 hover:border-slate-500'
                  }`}
                >
                  {cnt} Joueurs
                </button>
              ))}
            </div>
          </div>

          {/* Color Choice */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-2.5">
              {mode === 'LOCAL_MULTI' ? 'Couleur du Joueur 1' : 'Votre couleur'}
            </label>
            <div className="grid grid-cols-4 gap-2.5">
              {CLOCKWISE_COLORS.map((c) => {
                const selected = primaryColor === c;
                return (
                  <button
                    key={c}
                    type="button"
                    onClick={() => handleSelectColor(c)}
                    className={`flex flex-col items-center gap-1.5 py-2.5 px-2 rounded-xl border-2 transition-all cursor-pointer ${
                      selected
                        ? 'bg-slate-800 border-amber-400 scale-105 shadow-lg'
                        : 'bg-slate-800/40 border-slate-700/80 hover:border-slate-500 opacity-80'
                    }`}
                  >
                    <div className="w-8 h-10">
                      <PawnSvg color={c} />
                    </div>
                    <span className="text-xs font-bold text-white">{COLOR_LABELS_FR[c]}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Seat Names */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-2.5">
              Participants
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {CLOCKWISE_COLORS.filter((c) => activeSet.has(c)).map((c) => {
                const isHuman = mode === 'LOCAL_MULTI' ? true : c === primaryColor;
                const pal = COLOR_PALETTE[c];
                return (
                  <div
                    key={c}
                    className="flex items-center gap-2.5 bg-slate-800/75 border border-slate-700 rounded-xl px-3 py-2"
                  >
                    <span
                      className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0"
                      style={{ backgroundColor: pal.primary, color: pal.text }}
                    >
                      {isHuman ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
                    </span>
                    <input
                      type="text"
                      maxLength={14}
                      value={names[c]}
                      onChange={(e) => setNames((prev) => ({ ...prev, [c]: e.target.value }))}
                      placeholder={isHuman ? 'Nom du joueur' : 'Nom du bot'}
                      className="w-full bg-transparent text-sm font-semibold text-white placeholder:text-slate-400 focus:outline-none"
                    />
                  </div>
                );
              })}
            </div>
          </div>

          {/* Classic Ludo Rules Toggles */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-2.5">
              Règles de la partie
            </label>
            <div className="space-y-2">
              <label className="flex items-center justify-between gap-3 bg-slate-800/60 border border-slate-700/80 rounded-xl px-3.5 py-2.5 cursor-pointer">
                <div>
                  <div className="text-sm font-bold text-white">Trois 6 d&apos;affilée annulent le tour</div>
                  <div className="text-xs text-slate-400">Règle officielle anti-chance excessive</div>
                </div>
                <input
                  type="checkbox"
                  checked={rules.tripleSixForfeit}
                  onChange={(e) => setRules((r) => ({ ...r, tripleSixForfeit: e.target.checked }))}
                  className="w-5 h-5 accent-amber-400 cursor-pointer"
                />
              </label>

              <label className="flex items-center justify-between gap-3 bg-slate-800/60 border border-slate-700/80 rounded-xl px-3.5 py-2.5 cursor-pointer">
                <div>
                  <div className="text-sm font-bold text-white">Pions doublés protégés</div>
                  <div className="text-xs text-slate-400">2 pions identiques sur une même case ne peuvent être mangés</div>
                </div>
                <input
                  type="checkbox"
                  checked={rules.safeDoubles}
                  onChange={(e) => setRules((r) => ({ ...r, safeDoubles: e.target.checked }))}
                  className="w-5 h-5 accent-amber-400 cursor-pointer"
                />
              </label>

              <label className="flex items-center justify-between gap-3 bg-slate-800/60 border border-slate-700/80 rounded-xl px-3.5 py-2.5 cursor-pointer">
                <div>
                  <div className="text-sm font-bold text-white">Départ rapide (1 pion sorti)</div>
                  <div className="text-xs text-slate-400">Commencez avec un pion déjà prêt sur la case départ</div>
                </div>
                <input
                  type="checkbox"
                  checked={rules.quickStartOneOut}
                  onChange={(e) => setRules((r) => ({ ...r, quickStartOneOut: e.target.checked }))}
                  className="w-5 h-5 accent-amber-400 cursor-pointer"
                />
              </label>
            </div>
          </div>
        </div>

        {/* Footer CTA */}
        <div className="px-6 py-4 bg-slate-950/60 border-t border-slate-800 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2.5 rounded-xl text-sm font-bold text-slate-300 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
          >
            Annuler
          </button>
          <button
            type="button"
            onClick={handleLaunch}
            className="btn-checker-green px-6 py-2.5 rounded-xl border-2 border-amber-400 font-display font-black text-base text-white flex items-center gap-2 shadow-lg hover:scale-[1.02] active:scale-[0.98] transition-transform cursor-pointer"
          >
            <Play className="w-4 h-4 fill-white" />
            Lancer la partie
          </button>
        </div>
      </div>
    </div>
  );
};
