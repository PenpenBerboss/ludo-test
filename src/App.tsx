import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  Palette,
  RotateCcw,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { CustomizationModal } from './components/CustomizationModal';
import { LobbyScreen } from './components/LobbyScreen';
import { LudoBoard } from './components/LudoBoard';
import { MatchSetupModal } from './components/MatchSetupModal';
import { PlayerDock } from './components/PlayerDock';
import { RulesModal } from './components/RulesModal';
import { VictoryModal } from './components/VictoryModal';
import { CLOCKWISE_COLORS, COLOR_LABELS_FR, QUICK_EMOTES } from './constants/board';
import {
  createInitialTokens,
  findCapturableTokens,
  getLegalMoveTokenIds,
  getMoveSteps,
  getTokenCoord,
  pickBotTokenId,
} from './engine/ludoEngine';
import {
  Coord,
  FloatingReaction,
  GameMode,
  GameRules,
  PlayerColor,
  PlayerConfig,
  PlayerStats,
  ProfileData,
  ScreenView,
  TokenState,
  TurnPhase,
} from './types/ludo';
import { soundFX } from './utils/sound';

const PROFILE_STORAGE_KEY = 'ludo_master_profile_v1';

const DEFAULT_PROFILE: ProfileData = {
  name: 'Vous',
  avatarId: 'champion',
  coins: 2800,
  xp: 140,
  wins: 0,
  gamesPlayed: 0,
  totalCaptures: 0,
  pawnStyle: 'classic',
  boardTheme: 'classic',
};

function loadProfile(): ProfileData {
  try {
    const raw = localStorage.getItem(PROFILE_STORAGE_KEY);
    if (!raw) return DEFAULT_PROFILE;
    return { ...DEFAULT_PROFILE, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_PROFILE;
  }
}

function createEmptyStats(): Record<PlayerColor, PlayerStats> {
  return {
    red: { color: 'red', captures: 0, lost: 0, sixes: 0, rolls: 0, finishedOrder: null },
    green: { color: 'green', captures: 0, lost: 0, sixes: 0, rolls: 0, finishedOrder: null },
    yellow: { color: 'yellow', captures: 0, lost: 0, sixes: 0, rolls: 0, finishedOrder: null },
    blue: { color: 'blue', captures: 0, lost: 0, sixes: 0, rolls: 0, finishedOrder: null },
  };
}

const DEFAULT_PLAYERS: Record<PlayerColor, PlayerConfig> = {
  red: { color: 'red', name: 'Ordinateur 1', isBot: true, avatarId: 'knight', active: true },
  green: { color: 'green', name: 'Ordinateur 2', isBot: true, avatarId: 'ninja', active: true },
  yellow: { color: 'yellow', name: 'Ordinateur 3', isBot: true, avatarId: 'captain', active: true },
  blue: { color: 'blue', name: 'Vous', isBot: false, avatarId: 'champion', active: true },
};

const DEFAULT_RULES: GameRules = {
  tripleSixForfeit: true,
  safeDoubles: true,
  quickStartOneOut: false,
  autoMoveSingle: true,
};

export function App() {
  const [profile, setProfile] = useState<ProfileData>(loadProfile);
  const [muted, setMuted] = useState(false);
  const [screen, setScreen] = useState<ScreenView>('LOBBY');

  // Modals
  const [setupMode, setSetupMode] = useState<GameMode | null>(null);
  const [showCustomize, setShowCustomize] = useState(false);
  const [showRules, setShowRules] = useState(false);

  // Match State
  const [players, setPlayers] = useState<Record<PlayerColor, PlayerConfig>>(DEFAULT_PLAYERS);
  const [rules, setRules] = useState<GameRules>(DEFAULT_RULES);
  const [tokens, setTokens] = useState<TokenState[]>(() =>
    createInitialTokens(CLOCKWISE_COLORS, false)
  );
  const [stats, setStats] = useState<Record<PlayerColor, PlayerStats>>(createEmptyStats);
  const [currentTurnColor, setCurrentTurnColor] = useState<PlayerColor>('blue');
  const [turnPhase, setTurnPhase] = useState<TurnPhase>('WAIT_ROLL');
  const [diceValue, setDiceValue] = useState<number>(6);
  const [consecutiveSixes, setConsecutiveSixes] = useState<number>(0);
  const [statusMessage, setStatusMessage] = useState<string>('Lancez le dé pour commencer');
  const [winnerColor, setWinnerColor] = useState<PlayerColor | null>(null);
  const [lastRewardCoins, setLastRewardCoins] = useState<number>(0);

  // Visual FX State
  const [hoppingTokenId, setHoppingTokenId] = useState<string | null>(null);
  const [captureFlashCoord, setCaptureFlashCoord] = useState<Coord | null>(null);
  const [reactions, setReactions] = useState<Partial<Record<PlayerColor, FloatingReaction>>>({});

  // Refs for async safety
  const timersRef = useRef<number[]>([]);
  const matchEpochRef = useRef<number>(0);
  const tokensRef = useRef(tokens);
  tokensRef.current = tokens;
  const playersRef = useRef(players);
  playersRef.current = players;
  const rulesRef = useRef(rules);
  rulesRef.current = rules;
  const statsRef = useRef(stats);
  statsRef.current = stats;

  // Persist profile
  useEffect(() => {
    try {
      localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(profile));
    } catch {
      // ignore storage errors
    }
  }, [profile]);

  const scheduleTimeout = useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(fn, ms);
    timersRef.current.push(id);
    return id;
  }, []);

  const clearAllTimers = useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  }, []);

  useEffect(() => {
    return () => clearAllTimers();
  }, [clearAllTimers]);

  const sleep = useCallback(
    (ms: number) =>
      new Promise<void>((resolve) => {
        scheduleTimeout(resolve, ms);
      }),
    [scheduleTimeout]
  );

  const toggleMute = () => {
    const next = !muted;
    setMuted(next);
    soundFX.setMuted(next);
    if (!next) soundFX.playClick();
  };

  const triggerReaction = useCallback(
    (color: PlayerColor, emoji: string, label: string) => {
      const id = `${color}-${Date.now()}-${Math.random()}`;
      setReactions((prev) => ({
        ...prev,
        [color]: { id, color, emoji, label },
      }));
      scheduleTimeout(() => {
        setReactions((prev) => {
          if (prev[color]?.id !== id) return prev;
          const copy = { ...prev };
          delete copy[color];
          return copy;
        });
      }, 2200);
    },
    [scheduleTimeout]
  );

  const getNextActiveColor = useCallback(
    (fromColor: PlayerColor, activePlayers: Record<PlayerColor, PlayerConfig>): PlayerColor => {
      const startIdx = CLOCKWISE_COLORS.indexOf(fromColor);
      for (let offset = 1; offset <= 4; offset++) {
        const candidate = CLOCKWISE_COLORS[(startIdx + offset) % 4];
        if (activePlayers[candidate].active) return candidate;
      }
      return fromColor;
    },
    []
  );

  const startNewMatch = useCallback(
    (newPlayers: Record<PlayerColor, PlayerConfig>, newRules: GameRules) => {
      clearAllTimers();
      matchEpochRef.current += 1;

      const activeColors = CLOCKWISE_COLORS.filter((c) => newPlayers[c].active);
      // Prefer starting with Blue if active, else first human, else first active
      const firstPlayer =
        activeColors.find((c) => !newPlayers[c].isBot && c === 'blue') ||
        activeColors.find((c) => !newPlayers[c].isBot) ||
        activeColors[0];

      setPlayers(newPlayers);
      setRules(newRules);
      setTokens(createInitialTokens(activeColors, newRules.quickStartOneOut));
      setStats(createEmptyStats());
      setCurrentTurnColor(firstPlayer);
      setTurnPhase('WAIT_ROLL');
      setDiceValue(6);
      setConsecutiveSixes(0);
      setWinnerColor(null);
      setHoppingTokenId(null);
      setCaptureFlashCoord(null);
      setReactions({});
      setStatusMessage(`Tour de ${newPlayers[firstPlayer].name} — Lancez le dé`);
      setSetupMode(null);
      setScreen('GAME');
      soundFX.playClick();
    },
    [clearAllTimers]
  );

  const handleRestartMatch = () => {
    startNewMatch(playersRef.current, rulesRef.current);
  };

  const handleBackToLobby = () => {
    clearAllTimers();
    matchEpochRef.current += 1;
    soundFX.playClick();
    setScreen('LOBBY');
  };

  const executeTokenMove = useCallback(
    async (tokenId: string, roll: number, movingColor: PlayerColor, curSixes: number) => {
      const epoch = matchEpochRef.current;
      const startTokens = tokensRef.current;
      const movingToken = startTokens.find((t) => t.id === tokenId);
      if (!movingToken) return;

      setTurnPhase('ANIMATING');
      const steps = getMoveSteps(movingToken.progress, roll);
      const wasInBase = movingToken.progress === -1;

      let workingTokens = startTokens;

      if (wasInBase) {
        soundFX.playDeploy();
        setHoppingTokenId(tokenId);
        workingTokens = workingTokens.map((t) =>
          t.id === tokenId ? { ...t, progress: 0 } : t
        );
        setTokens(workingTokens);
        await sleep(230);
        if (matchEpochRef.current !== epoch) return;
      } else {
        for (let i = 0; i < steps.length; i++) {
          const nextProg = steps[i];
          setHoppingTokenId(tokenId);
          soundFX.playStep(i);
          workingTokens = workingTokens.map((t) =>
            t.id === tokenId ? { ...t, progress: nextProg } : t
          );
          setTokens(workingTokens);
          await sleep(140);
          if (matchEpochRef.current !== epoch) return;
        }
      }

      setHoppingTokenId(null);
      const finalProgress = steps[steps.length - 1];
      const updatedMovingToken = { ...movingToken, progress: finalProgress };

      // Check Captures
      const victims = findCapturableTokens(
        workingTokens,
        updatedMovingToken,
        finalProgress,
        rulesRef.current
      );

      if (victims.length > 0) {
        soundFX.playCapture();
        const flashAt = getTokenCoord(updatedMovingToken);
        setCaptureFlashCoord(flashAt);

        const victimIds = new Set(victims.map((v) => v.id));
        workingTokens = workingTokens.map((t) =>
          victimIds.has(t.id) ? { ...t, progress: -1 } : t
        );
        setTokens(workingTokens);

        setStats((prev) => {
          const next = { ...prev };
          next[movingColor] = {
            ...next[movingColor],
            captures: next[movingColor].captures + victims.length,
          };
          victims.forEach((v) => {
            next[v.color] = {
              ...next[v.color],
              lost: next[v.color].lost + 1,
            };
          });
          return next;
        });

        triggerReaction(movingColor, '🟥', 'Capturé !');
        setStatusMessage(`${playersRef.current[movingColor].name} capture un pion ! Tour bonus !`);

        await sleep(420);
        if (matchEpochRef.current !== epoch) return;
        setCaptureFlashCoord(null);
      }

      // Check Home Arrival
      const reachedHome = finalProgress === 56;
      if (reachedHome) {
        soundFX.playHomeGoal();
        triggerReaction(movingColor, '🏁', 'Arrivé !');

        const finishedCount = workingTokens.filter(
          (t) => t.color === movingColor && t.progress === 56
        ).length;

        if (finishedCount === 4) {
          // Victory!
          soundFX.playVictory();
          setStats((prev) => ({
            ...prev,
            [movingColor]: {
              ...prev[movingColor],
              finishedOrder: 1,
            },
          }));
          setWinnerColor(movingColor);
          setTurnPhase('GAME_OVER');
          setStatusMessage(`${playersRef.current[movingColor].name} remporte la partie !`);

          const isHumanWinner = !playersRef.current[movingColor].isBot;
          const activeCount = CLOCKWISE_COLORS.filter((c) => playersRef.current[c].active).length;
          const reward = isHumanWinner ? activeCount * 150 : 0;
          setLastRewardCoins(reward);

          setProfile((prev) => ({
            ...prev,
            coins: prev.coins + reward,
            xp: prev.xp + (isHumanWinner ? 60 : 20),
            wins: prev.wins + (isHumanWinner ? 1 : 0),
            gamesPlayed: prev.gamesPlayed + 1,
            totalCaptures:
              prev.totalCaptures +
              CLOCKWISE_COLORS.reduce(
                (acc, c) =>
                  acc + (!playersRef.current[c].isBot ? statsRef.current[c].captures : 0),
                0
              ) +
              (!playersRef.current[movingColor].isBot ? victims.length : 0),
          }));
          return;
        }
      }

      // Determine next turn (Bonus turn on 6, Capture, or Reaching Home)
      const earnedBonusTurn = roll === 6 || victims.length > 0 || reachedHome;
      if (earnedBonusTurn) {
        const nextSixes = roll === 6 ? curSixes : 0;
        setConsecutiveSixes(nextSixes);
        setTurnPhase('WAIT_ROLL');
        const reason =
          roll === 6 ? 'Un 6 !' : victims.length > 0 ? 'Capture !' : 'Pion rentré !';
        setStatusMessage(
          `${reason} ${playersRef.current[movingColor].name} rejoue`
        );
      } else {
        const nextColor = getNextActiveColor(movingColor, playersRef.current);
        setConsecutiveSixes(0);
        setCurrentTurnColor(nextColor);
        setTurnPhase('WAIT_ROLL');
        setStatusMessage(`Tour de ${playersRef.current[nextColor].name}`);
      }
    },
    [getNextActiveColor, sleep, triggerReaction]
  );

  const handleRollDice = useCallback(() => {
    if (turnPhase !== 'WAIT_ROLL') return;
    const epoch = matchEpochRef.current;
    const activeColor = currentTurnColor;
    const activePlayer = playersRef.current[activeColor];

    setTurnPhase('ROLLING');
    setStatusMessage(`${activePlayer.name} lance le dé...`);
    soundFX.playDiceRoll();

    scheduleTimeout(() => {
      if (matchEpochRef.current !== epoch) return;

      const rolled = Math.floor(Math.random() * 6) + 1;
      setDiceValue(rolled);

      if (rolled === 6) {
        soundFX.playSixChime();
      }

      setStats((prev) => ({
        ...prev,
        [activeColor]: {
          ...prev[activeColor],
          rolls: prev[activeColor].rolls + 1,
          sixes: prev[activeColor].sixes + (rolled === 6 ? 1 : 0),
        },
      }));

      const nextSixCount = rolled === 6 ? consecutiveSixes + 1 : 0;

      // Triple 6 penalty check
      if (rolled === 6 && nextSixCount >= 3 && rulesRef.current.tripleSixForfeit) {
        setConsecutiveSixes(0);
        setTurnPhase('NO_MOVES');
        triggerReaction(activeColor, '😱', 'Trois 6 !');
        setStatusMessage(`Trois 6 d'affilée ! Tour de ${activePlayer.name} annulé`);
        scheduleTimeout(() => {
          if (matchEpochRef.current !== epoch) return;
          const nextColor = getNextActiveColor(activeColor, playersRef.current);
          setCurrentTurnColor(nextColor);
          setTurnPhase('WAIT_ROLL');
          setStatusMessage(`Tour de ${playersRef.current[nextColor].name}`);
        }, 1050);
        return;
      }

      setConsecutiveSixes(nextSixCount);
      const legalIds = getLegalMoveTokenIds(tokensRef.current, activeColor, rolled);

      if (legalIds.length === 0) {
        setTurnPhase('NO_MOVES');
        setStatusMessage(`${activePlayer.name} fait ${rolled} — Aucun coup possible`);
        scheduleTimeout(() => {
          if (matchEpochRef.current !== epoch) return;
          const nextColor = getNextActiveColor(activeColor, playersRef.current);
          setConsecutiveSixes(0);
          setCurrentTurnColor(nextColor);
          setTurnPhase('WAIT_ROLL');
          setStatusMessage(`Tour de ${playersRef.current[nextColor].name}`);
        }, 850);
        return;
      }

      if (activePlayer.isBot) {
        setTurnPhase('SELECT_TOKEN');
        setStatusMessage(`${activePlayer.name} a fait ${rolled}`);
        const chosenId = pickBotTokenId(
          tokensRef.current,
          activeColor,
          rolled,
          rulesRef.current
        );
        scheduleTimeout(() => {
          if (matchEpochRef.current !== epoch || !chosenId) return;
          executeTokenMove(chosenId, rolled, activeColor, nextSixCount);
        }, 420);
        return;
      }

      // Human player: auto-move if only 1 legal move and autoMoveSingle enabled
      if (legalIds.length === 1 && rulesRef.current.autoMoveSingle) {
        setTurnPhase('SELECT_TOKEN');
        setStatusMessage(`${activePlayer.name} fait ${rolled}`);
        scheduleTimeout(() => {
          if (matchEpochRef.current !== epoch) return;
          executeTokenMove(legalIds[0], rolled, activeColor, nextSixCount);
        }, 280);
        return;
      }

      setTurnPhase('SELECT_TOKEN');
      setStatusMessage(`${activePlayer.name} fait ${rolled} — Choisissez un pion`);
    }, 520);
  }, [
    consecutiveSixes,
    currentTurnColor,
    executeTokenMove,
    getNextActiveColor,
    scheduleTimeout,
    triggerReaction,
    turnPhase,
  ]);

  // Bot auto-roll trigger
  useEffect(() => {
    if (screen !== 'GAME' || turnPhase !== 'WAIT_ROLL') return;
    const activePlayer = players[currentTurnColor];
    if (!activePlayer?.isBot) return;

    const timerId = scheduleTimeout(() => {
      handleRollDice();
    }, 520);

    return () => window.clearTimeout(timerId);
  }, [screen, turnPhase, currentTurnColor, players, handleRollDice, scheduleTimeout]);

  // Spacebar shortcut for rolling dice on human turn
  useEffect(() => {
    if (screen !== 'GAME') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space' && !showCustomize && !showRules && !setupMode) {
        const activePlayer = playersRef.current[currentTurnColor];
        if (!activePlayer.isBot && turnPhase === 'WAIT_ROLL') {
          e.preventDefault();
          handleRollDice();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [screen, currentTurnColor, turnPhase, handleRollDice, showCustomize, showRules, setupMode]);

  const legalTokenIds = useMemo(() => {
    if (turnPhase !== 'SELECT_TOKEN') return [];
    return getLegalMoveTokenIds(tokens, currentTurnColor, diceValue);
  }, [tokens, currentTurnColor, diceValue, turnPhase]);

  const handleSelectToken = (tokenId: string) => {
    if (turnPhase !== 'SELECT_TOKEN') return;
    if (players[currentTurnColor].isBot) return;
    if (!legalTokenIds.includes(tokenId)) return;
    executeTokenMove(tokenId, diceValue, currentTurnColor, consecutiveSixes);
  };

  const countHomeTokens = (color: PlayerColor) =>
    tokens.filter((t) => t.color === color && t.progress === 56).length;

  // Determine which human color can send quick emotes (either first human or current human)
  const emoteSenderColor = useMemo(() => {
    if (!players[currentTurnColor].isBot && players[currentTurnColor].active) {
      return currentTurnColor;
    }
    return (
      CLOCKWISE_COLORS.find((c) => players[c].active && !players[c].isBot) || 'blue'
    );
  }, [players, currentTurnColor]);

  return (
    <>
      {screen === 'LOBBY' ? (
        <LobbyScreen
          profile={profile}
          muted={muted}
          onToggleMute={toggleMute}
          onSelectMode={(mode) => {
            soundFX.playClick();
            setSetupMode(mode);
          }}
          onOpenCustomize={() => {
            soundFX.playClick();
            setShowCustomize(true);
          }}
          onOpenRules={() => {
            soundFX.playClick();
            setShowRules(true);
          }}
        />
      ) : (
        <div className="min-h-screen w-full ludo-bg-pattern flex flex-col justify-between px-3 py-3 sm:px-6 sm:py-4">
          {/* Top Compact Controls Bar */}
          <header className="w-full max-w-[540px] mx-auto flex items-center justify-between gap-2 pb-2">
            <button
              type="button"
              onClick={handleBackToLobby}
              aria-label="Retour au menu"
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-900/75 hover:bg-slate-800 border border-slate-600/80 text-xs font-bold text-slate-100 cursor-pointer shadow"
            >
              <ArrowLeft className="w-4 h-4 text-amber-300" />
              <span className="hidden sm:inline">Menu</span>
            </button>

            {/* Live Turn Status Line */}
            <div className="flex-1 text-center px-2 min-w-0">
              <p className="text-xs sm:text-sm font-bold text-amber-200 truncate">
                {statusMessage}
              </p>
              <p className="text-[10px] text-slate-300/80 font-medium hidden sm:block">
                Couleur active : {COLOR_LABELS_FR[currentTurnColor]} · Espace pour lancer
              </p>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => {
                  soundFX.playClick();
                  setShowCustomize(true);
                }}
                aria-label="Styles"
                title="Styles"
                className="w-9 h-9 rounded-xl bg-slate-900/75 hover:bg-slate-800 border border-slate-600/80 flex items-center justify-center text-amber-300 cursor-pointer shadow"
              >
                <Palette className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => {
                  soundFX.playClick();
                  setShowRules(true);
                }}
                aria-label="Règles"
                title="Règles"
                className="w-9 h-9 rounded-xl bg-slate-900/75 hover:bg-slate-800 border border-slate-600/80 flex items-center justify-center text-sky-300 cursor-pointer shadow"
              >
                <BookOpen className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={handleRestartMatch}
                aria-label="Recommencer"
                title="Recommencer"
                className="w-9 h-9 rounded-xl bg-slate-900/75 hover:bg-slate-800 border border-slate-600/80 flex items-center justify-center text-emerald-300 cursor-pointer shadow"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={toggleMute}
                aria-label={muted ? 'Activer le son' : 'Couper le son'}
                className="w-9 h-9 rounded-xl bg-slate-900/75 hover:bg-slate-800 border border-slate-600/80 flex items-center justify-center text-white cursor-pointer shadow"
              >
                {muted ? (
                  <VolumeX className="w-4 h-4 text-rose-400" />
                ) : (
                  <Volume2 className="w-4 h-4 text-amber-300" />
                )}
              </button>
            </div>
          </header>

          {/* Main Game Stack: Top Docks -> 15x15 Board -> Bottom Docks */}
          <main className="w-full max-w-[540px] mx-auto flex flex-col items-center gap-2.5 my-auto">
            {/* Top Players Row: Red (Top-Left) & Green (Top-Right) */}
            <div className="w-full flex items-center justify-between gap-2 px-0.5">
              <PlayerDock
                player={players.red}
                stats={stats.red}
                homeCount={countHomeTokens('red')}
                isCurrentTurn={currentTurnColor === 'red'}
                canRoll={turnPhase === 'WAIT_ROLL'}
                rolling={turnPhase === 'ROLLING'}
                diceValue={diceValue}
                side="left"
                consecutiveSixes={currentTurnColor === 'red' ? consecutiveSixes : 0}
                reaction={reactions.red}
                onRoll={handleRollDice}
              />

              <PlayerDock
                player={players.green}
                stats={stats.green}
                homeCount={countHomeTokens('green')}
                isCurrentTurn={currentTurnColor === 'green'}
                canRoll={turnPhase === 'WAIT_ROLL'}
                rolling={turnPhase === 'ROLLING'}
                diceValue={diceValue}
                side="right"
                consecutiveSixes={currentTurnColor === 'green' ? consecutiveSixes : 0}
                reaction={reactions.green}
                onRoll={handleRollDice}
              />
            </div>

            {/* 15x15 Classic Ludo Board */}
            <LudoBoard
              players={players}
              tokens={tokens}
              legalTokenIds={legalTokenIds}
              currentTurnColor={currentTurnColor}
              diceValue={diceValue}
              canSelectToken={turnPhase === 'SELECT_TOKEN' && !players[currentTurnColor].isBot}
              hoppingTokenId={hoppingTokenId}
              captureFlashCoord={captureFlashCoord}
              boardTheme={profile.boardTheme}
              pawnStyle={profile.pawnStyle}
              onSelectToken={handleSelectToken}
            />

            {/* Bottom Players Row: Blue (Bottom-Left) & Yellow (Bottom-Right) */}
            <div className="w-full flex items-center justify-between gap-2 px-0.5">
              <PlayerDock
                player={players.blue}
                stats={stats.blue}
                homeCount={countHomeTokens('blue')}
                isCurrentTurn={currentTurnColor === 'blue'}
                canRoll={turnPhase === 'WAIT_ROLL'}
                rolling={turnPhase === 'ROLLING'}
                diceValue={diceValue}
                side="left"
                consecutiveSixes={currentTurnColor === 'blue' ? consecutiveSixes : 0}
                reaction={reactions.blue}
                onRoll={handleRollDice}
              />

              <PlayerDock
                player={players.yellow}
                stats={stats.yellow}
                homeCount={countHomeTokens('yellow')}
                isCurrentTurn={currentTurnColor === 'yellow'}
                canRoll={turnPhase === 'WAIT_ROLL'}
                rolling={turnPhase === 'ROLLING'}
                diceValue={diceValue}
                side="right"
                consecutiveSixes={currentTurnColor === 'yellow' ? consecutiveSixes : 0}
                reaction={reactions.yellow}
                onRoll={handleRollDice}
              />
            </div>
          </main>

          {/* Bottom Quick Emote Bar */}
          <footer className="w-full max-w-[540px] mx-auto pt-2 flex items-center justify-center gap-1.5 sm:gap-2 flex-wrap">
            {QUICK_EMOTES.map((em) => (
              <button
                key={em.emoji}
                type="button"
                onClick={() => {
                  soundFX.playClick();
                  triggerReaction(emoteSenderColor, em.emoji, em.label);
                }}
                title={em.label}
                className="px-2.5 py-1.5 rounded-xl bg-slate-900/70 hover:bg-slate-800 border border-slate-700/90 text-base sm:text-lg leading-none transition-transform hover:scale-110 active:scale-95 cursor-pointer shadow"
              >
                {em.emoji}
              </button>
            ))}
          </footer>
        </div>
      )}

      {/* Modals */}
      {setupMode && (
        <MatchSetupModal
          mode={setupMode}
          playerName={profile.name}
          playerAvatarId={profile.avatarId}
          onClose={() => setSetupMode(null)}
          onStartMatch={startNewMatch}
        />
      )}

      {showCustomize && (
        <CustomizationModal
          profile={profile}
          onUpdateProfile={setProfile}
          onClose={() => setShowCustomize(false)}
        />
      )}

      {showRules && <RulesModal onClose={() => setShowRules(false)} />}

      {winnerColor && turnPhase === 'GAME_OVER' && (
        <VictoryModal
          winnerColor={winnerColor}
          players={players}
          stats={stats}
          rewardCoins={lastRewardCoins}
          onPlayAgain={handleRestartMatch}
          onBackToLobby={handleBackToLobby}
        />
      )}
    </>
  );
}

export default App;
