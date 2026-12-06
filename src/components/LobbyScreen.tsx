import React from 'react';
import {
  BookOpen,
  Coins,
  Crown,
  Monitor,
  Palette,
  Trophy,
  Users,
  Volume2,
  VolumeX,
  Zap,
} from 'lucide-react';
import { AVATAR_OPTIONS } from '../constants/board';
import { GameMode, ProfileData } from '../types/ludo';
import { PawnSvg } from './PawnSvg';

interface LobbyScreenProps {
  profile: ProfileData;
  muted: boolean;
  onToggleMute: () => void;
  onSelectMode: (mode: GameMode) => void;
  onOpenCustomize: () => void;
  onOpenRules: () => void;
}

export const LobbyScreen: React.FC<LobbyScreenProps> = ({
  profile,
  muted,
  onToggleMute,
  onSelectMode,
  onOpenCustomize,
  onOpenRules,
}) => {
  const avatar = AVATAR_OPTIONS.find((a) => a.id === profile.avatarId) || AVATAR_OPTIONS[0];
  const level = Math.floor(profile.xp / 100) + 1;

  return (
    <div className="min-h-screen w-full ludo-bg-pattern flex flex-col justify-between px-4 py-4 sm:px-8 sm:py-6">
      {/* Top Bar: Profile + Coins + Sound */}
      <header className="w-full max-w-5xl mx-auto flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={onOpenCustomize}
          className="group flex items-center gap-3 bg-slate-950/55 hover:bg-slate-900/75 border-2 border-amber-400/75 rounded-2xl px-3 py-2 transition-all cursor-pointer shadow-lg"
        >
          <div
            className="w-11 h-11 rounded-xl flex items-center justify-center border-2 border-amber-300 shadow-inner text-2xl shrink-0 group-hover:scale-105 transition-transform"
            style={{ background: avatar.bg }}
          >
            {avatar.emoji}
          </div>
          <div className="flex flex-col items-start min-w-0">
            <span className="text-sm font-extrabold text-white truncate max-w-[140px]">
              {profile.name}
            </span>
            <span className="text-xs font-bold text-amber-300 font-mono-num">
              Niv. {level} · {profile.wins} victoires
            </span>
          </div>
        </button>

        <div className="flex items-center gap-2.5 sm:gap-3">
          <div className="flex items-center gap-2 bg-slate-950/55 border-2 border-amber-400/65 rounded-xl px-3.5 py-2 shadow-lg">
            <Coins className="w-5 h-5 text-amber-400 fill-amber-400/30" />
            <span className="text-sm sm:text-base font-extrabold text-white font-mono-num">
              {profile.coins}
            </span>
          </div>

          <button
            type="button"
            onClick={onToggleMute}
            aria-label={muted ? 'Activer le son' : 'Couper le son'}
            className="w-11 h-11 rounded-xl bg-slate-950/55 hover:bg-slate-900/80 border-2 border-slate-500/70 flex items-center justify-center text-white transition-colors cursor-pointer shadow-lg"
          >
            {muted ? <VolumeX className="w-5 h-5 text-rose-400" /> : <Volume2 className="w-5 h-5 text-amber-300" />}
          </button>
        </div>
      </header>

      {/* Centerpiece Emblem + Mode Selector */}
      <main className="w-full max-w-4xl mx-auto flex flex-col items-center justify-center my-auto py-6">
        {/* Iconic LUDO MASTER Crest */}
        <div className="relative flex flex-col items-center mb-8 sm:mb-10 select-none">
          {/* Crown */}
          <div className="relative z-10 -mb-3 drop-shadow-[0_8px_16px_rgba(0,0,0,0.5)]">
            <Crown className="w-16 h-16 sm:w-20 sm:h-20 text-amber-400 fill-amber-400 stroke-amber-900" strokeWidth={1.7} />
          </div>

          {/* 4 Pawns Peeking Behind Crest */}
          <div className="relative flex items-end justify-center gap-16 sm:gap-24 -mb-10 z-0">
            <div className="w-11 h-14 sm:w-14 sm:h-16 -rotate-15 translate-y-2 drop-shadow-xl">
              <PawnSvg color="blue" styleType={profile.pawnStyle} />
            </div>
            <div className="w-11 h-14 sm:w-14 sm:h-16 rotate-15 translate-y-2 drop-shadow-xl">
              <PawnSvg color="red" styleType={profile.pawnStyle} />
            </div>
          </div>

          {/* Main Metallic Gold-Framed Title */}
          <div className="relative z-20 px-7 py-3 sm:px-10 sm:py-4 rounded-3xl bg-gradient-to-b from-slate-800 via-slate-900 to-slate-950 border-[3px] border-amber-400 shadow-[0_14px_40px_rgba(0,0,0,0.65)]">
            <div className="flex items-center justify-center gap-2 sm:gap-3">
              <span className="font-display font-black text-4xl sm:text-6xl tracking-wider text-amber-300 drop-shadow-[0_3px_0_#78350F]">
                LUDO
              </span>
            </div>
            <div className="text-center -mt-1">
              <span className="font-display font-black text-2xl sm:text-3xl tracking-[0.22em] text-yellow-400 drop-shadow-[0_2px_0_#78350F]">
                MASTER
              </span>
            </div>
          </div>

          {/* Lower 2 Pawns */}
          <div className="relative flex items-start justify-center gap-44 sm:gap-60 -mt-8 z-10 pointer-events-none">
            <div className="w-10 h-12 sm:w-12 sm:h-14 -rotate-20 drop-shadow-xl">
              <PawnSvg color="yellow" styleType={profile.pawnStyle} />
            </div>
            <div className="w-10 h-12 sm:w-12 sm:h-14 rotate-20 drop-shadow-xl">
              <PawnSvg color="green" styleType={profile.pawnStyle} />
            </div>
          </div>
        </div>

        {/* Mode Buttons Grid */}
        <div className="w-full max-w-md flex flex-col gap-4">
          {/* VS COMPUTER */}
          <button
            type="button"
            onClick={() => onSelectMode('VS_BOT')}
            className="btn-checker-blue group relative w-full rounded-2xl border-[3px] border-amber-400 px-5 py-4 flex items-center gap-4 shadow-[0_10px_25px_rgba(0,0,0,0.45)] hover:scale-[1.02] active:scale-[0.98] transition-transform cursor-pointer"
          >
            <div className="w-14 h-14 rounded-xl bg-sky-950/60 border-2 border-sky-300/70 flex items-center justify-center shrink-0 shadow-inner group-hover:scale-105 transition-transform">
              <Monitor className="w-8 h-8 text-sky-200" strokeWidth={2.2} />
            </div>
            <div className="flex flex-col items-start text-left">
              <span className="font-display font-black text-xl sm:text-2xl tracking-wide text-white drop-shadow-[0_2px_2px_rgba(0,0,0,0.6)]">
                VS ORDINATEUR
              </span>
              <span className="text-xs sm:text-sm font-semibold text-sky-100/90">
                Affrontez jusqu&apos;à 3 adversaires IA tactiques
              </span>
            </div>
          </button>

          {/* LOCAL MULTIPLAYER */}
          <button
            type="button"
            onClick={() => onSelectMode('LOCAL_MULTI')}
            className="btn-checker-red group relative w-full rounded-2xl border-[3px] border-amber-400 px-5 py-4 flex items-center gap-4 shadow-[0_10px_25px_rgba(0,0,0,0.45)] hover:scale-[1.02] active:scale-[0.98] transition-transform cursor-pointer"
          >
            <div className="w-14 h-14 rounded-xl bg-red-950/60 border-2 border-red-200/70 flex items-center justify-center shrink-0 shadow-inner group-hover:scale-105 transition-transform">
              <Users className="w-8 h-8 text-red-100" strokeWidth={2.2} />
            </div>
            <div className="flex flex-col items-start text-left">
              <span className="font-display font-black text-xl sm:text-2xl tracking-wide text-white drop-shadow-[0_2px_2px_rgba(0,0,0,0.6)]">
                MULTIJOUEUR LOCAL
              </span>
              <span className="text-xs sm:text-sm font-semibold text-red-100/90">
                Jouez à 2, 3 ou 4 sur le même écran
              </span>
            </div>
          </button>

          {/* QUICK LUDO */}
          <button
            type="button"
            onClick={() => onSelectMode('QUICK_LUDO')}
            className="btn-checker-green group relative w-full rounded-2xl border-[3px] border-amber-400 px-5 py-4 flex items-center gap-4 shadow-[0_10px_25px_rgba(0,0,0,0.45)] hover:scale-[1.02] active:scale-[0.98] transition-transform cursor-pointer"
          >
            <div className="w-14 h-14 rounded-xl bg-emerald-950/60 border-2 border-emerald-200/70 flex items-center justify-center shrink-0 shadow-inner group-hover:scale-105 transition-transform">
              <Zap className="w-8 h-8 text-amber-300 fill-amber-300/30" strokeWidth={2.2} />
            </div>
            <div className="flex flex-col items-start text-left">
              <span className="font-display font-black text-xl sm:text-2xl tracking-wide text-white drop-shadow-[0_2px_2px_rgba(0,0,0,0.6)]">
                PARTIE RAPIDE
              </span>
              <span className="text-xs sm:text-sm font-semibold text-emerald-100/90">
                1 pion déjà sorti au départ pour plus d&apos;action
              </span>
            </div>
          </button>
        </div>

        {/* Bottom Action Strip: Trims / Themes & Rules */}
        <div className="mt-6 flex items-center justify-center gap-4 flex-wrap">
          <button
            type="button"
            onClick={onOpenCustomize}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900/75 hover:bg-slate-800 border-2 border-amber-400/60 text-sm font-bold text-amber-200 transition-colors cursor-pointer shadow-md"
          >
            <Palette className="w-4 h-4 text-amber-400" />
            Styles &amp; Profil
          </button>

          <button
            type="button"
            onClick={onOpenRules}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900/75 hover:bg-slate-800 border-2 border-sky-400/50 text-sm font-bold text-sky-200 transition-colors cursor-pointer shadow-md"
          >
            <BookOpen className="w-4 h-4 text-sky-400" />
            Règles du Ludo
          </button>
        </div>
      </main>

      {/* Quiet Footer Stats Summary */}
      <footer className="w-full max-w-5xl mx-auto flex items-center justify-center gap-3 text-xs text-slate-300/80 font-medium">
        <Trophy className="w-3.5 h-3.5 text-amber-400" />
        <span className="font-mono-num">
          {profile.gamesPlayed} parties jouées · {profile.totalCaptures} pions mangés
        </span>
      </footer>
    </div>
  );
};
