import React from 'react';
import { Check, X } from 'lucide-react';
import { AVATAR_OPTIONS, BOARD_THEMES, PAWN_STYLES } from '../constants/board';
import { BoardThemeId, PawnStyle, ProfileData } from '../types/ludo';
import { PawnSvg } from './PawnSvg';

interface CustomizationModalProps {
  profile: ProfileData;
  onUpdateProfile: (next: ProfileData) => void;
  onClose: () => void;
}

export const CustomizationModal: React.FC<CustomizationModalProps> = ({
  profile,
  onUpdateProfile,
  onClose,
}) => {
  return (
    <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-lg rounded-3xl bg-slate-900 border-[3px] border-amber-400 shadow-[0_24px_60px_rgba(0,0,0,0.75)] overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 bg-gradient-to-r from-blue-900 via-slate-900 to-blue-900 border-b border-amber-400/35">
          <h2 className="font-display font-black text-xl sm:text-2xl text-amber-300">
            Styles &amp; Profil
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

        <div className="p-6 space-y-6 max-h-[78vh] overflow-y-auto">
          {/* Player Name */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-2">
              Votre Pseudo
            </label>
            <input
              type="text"
              maxLength={14}
              value={profile.name}
              onChange={(e) => onUpdateProfile({ ...profile, name: e.target.value })}
              className="w-full rounded-xl bg-slate-800 border-2 border-slate-700 focus:border-amber-400 px-4 py-2.5 text-sm font-bold text-white focus:outline-none"
              placeholder="Votre nom"
            />
          </div>

          {/* Avatar Selection */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-2.5">
              Avatar
            </label>
            <div className="grid grid-cols-6 gap-2">
              {AVATAR_OPTIONS.map((av) => {
                const selected = profile.avatarId === av.id;
                return (
                  <button
                    key={av.id}
                    type="button"
                    onClick={() => onUpdateProfile({ ...profile, avatarId: av.id })}
                    className={`aspect-square rounded-xl flex items-center justify-center text-2xl border-2 transition-transform cursor-pointer ${
                      selected
                        ? 'border-amber-400 scale-105 shadow-lg'
                        : 'border-slate-700 opacity-75 hover:opacity-100'
                    }`}
                    style={{ background: av.bg }}
                    title={av.label}
                  >
                    {av.emoji}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Pawn Style */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-2.5">
              Style des Pions
            </label>
            <div className="grid grid-cols-3 gap-2.5">
              {PAWN_STYLES.map((st) => {
                const selected = profile.pawnStyle === st.id;
                return (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => onUpdateProfile({ ...profile, pawnStyle: st.id as PawnStyle })}
                    className={`flex flex-col items-center gap-1.5 p-3 rounded-xl border-2 transition-all cursor-pointer ${
                      selected
                        ? 'bg-slate-800 border-amber-400 shadow-lg'
                        : 'bg-slate-800/50 border-slate-700 hover:border-slate-500'
                    }`}
                  >
                    <div className="w-9 h-11">
                      <PawnSvg color="blue" styleType={st.id} />
                    </div>
                    <span className="text-xs font-bold text-white">{st.name}</span>
                    <span className="text-[11px] text-slate-400 text-center leading-tight">{st.desc}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Board Theme */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-2.5">
              Thème du Plateau
            </label>
            <div className="space-y-2">
              {(Object.keys(BOARD_THEMES) as BoardThemeId[]).map((tid) => {
                const theme = BOARD_THEMES[tid];
                const selected = profile.boardTheme === tid;
                return (
                  <button
                    key={tid}
                    type="button"
                    onClick={() => onUpdateProfile({ ...profile, boardTheme: tid })}
                    className={`w-full flex items-center justify-between gap-3 px-4 py-3 rounded-xl border-2 transition-all cursor-pointer ${
                      selected
                        ? 'bg-slate-800 border-amber-400'
                        : 'bg-slate-800/50 border-slate-700 hover:border-slate-500'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span
                        className="w-8 h-8 rounded-lg border border-slate-500 shrink-0"
                        style={{ backgroundColor: theme.cellBg }}
                      />
                      <div className="text-left">
                        <div className="text-sm font-bold text-white">{theme.name}</div>
                        <div className="text-xs text-slate-400">{theme.subtitle}</div>
                      </div>
                    </div>
                    {selected && <Check className="w-5 h-5 text-amber-400 shrink-0" />}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="px-6 py-4 bg-slate-950/60 border-t border-slate-800 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="btn-checker-blue px-6 py-2.5 rounded-xl border-2 border-amber-400 font-display font-bold text-sm text-white cursor-pointer"
          >
            Terminer
          </button>
        </div>
      </div>
    </div>
  );
};
