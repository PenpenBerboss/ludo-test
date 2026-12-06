import React from 'react';
import { COLOR_PALETTE } from '../constants/board';
import { PlayerColor } from '../types/ludo';

interface Dice3DProps {
  value: number;
  rolling: boolean;
  isActiveTurn: boolean;
  canRoll: boolean;
  color: PlayerColor;
  arrowDirection?: 'left' | 'right';
  onRoll?: () => void;
  disabled?: boolean;
}

const PIP_POSITIONS: Record<number, [number, number][]> = {
  1: [[50, 50]],
  2: [
    [28, 28],
    [72, 72],
  ],
  3: [
    [26, 26],
    [50, 50],
    [74, 74],
  ],
  4: [
    [28, 28],
    [72, 28],
    [28, 72],
    [72, 72],
  ],
  5: [
    [26, 26],
    [74, 26],
    [50, 50],
    [26, 74],
    [74, 74],
  ],
  6: [
    [28, 24],
    [72, 24],
    [28, 50],
    [72, 50],
    [28, 76],
    [72, 76],
  ],
};

// Rotations to show each face on the front of the cube
const FACE_TRANSFORMS: Record<number, string> = {
  1: 'rotateX(0deg) rotateY(0deg)',
  2: 'rotateX(-90deg) rotateY(0deg)',
  3: 'rotateX(0deg) rotateY(-90deg)',
  4: 'rotateX(0deg) rotateY(90deg)',
  5: 'rotateX(90deg) rotateY(0deg)',
  6: 'rotateX(180deg) rotateY(0deg)',
};

const DiceFaceContent: React.FC<{ num: number; accentColor: string }> = ({ num, accentColor }) => {
  const pips = PIP_POSITIONS[num] || PIP_POSITIONS[1];
  const pipColor = num === 1 ? '#DC2626' : num === 6 ? accentColor : '#0F172A';
  const pipRadius = num === 1 ? 'w-3.5 h-3.5' : 'w-2.5 h-2.5';

  return (
    <div className="relative w-full h-full">
      {pips.map(([x, y], i) => (
        <span
          key={i}
          className={`absolute rounded-full shadow-inner ${pipRadius}`}
          style={{
            left: `${x}%`,
            top: `${y}%`,
            transform: 'translate(-50%, -50%)',
            backgroundColor: pipColor,
            boxShadow: 'inset 0 1px 2px rgba(0,0,0,0.45)',
          }}
        />
      ))}
    </div>
  );
};

export const Dice3D: React.FC<Dice3DProps> = ({
  value,
  rolling,
  isActiveTurn,
  canRoll,
  color,
  arrowDirection = 'left',
  onRoll,
  disabled = false,
}) => {
  const palette = COLOR_PALETTE[color];
  const cubeHalf = 22; // 44px cube

  return (
    <div className="relative flex items-center justify-center">
      {/* Animated golden arrow pointing at dice when ready to roll */}
      {isActiveTurn && canRoll && !rolling && (
        <div
          className={`pointer-events-none absolute z-20 flex items-center ${
            arrowDirection === 'left'
              ? '-right-7 animate-arrow-left'
              : '-left-7 animate-arrow-right'
          }`}
          aria-hidden="true"
        >
          <svg
            width="26"
            height="24"
            viewBox="0 0 28 24"
            fill="none"
            className={arrowDirection === 'right' ? 'rotate-180' : ''}
          >
            <path
              d="M2 12L14 2V7.5H26V16.5H14V22L2 12Z"
              fill="#FACC15"
              stroke="#78350F"
              strokeWidth="2"
              strokeLinejoin="round"
            />
          </svg>
        </div>
      )}

      <button
        type="button"
        onClick={onRoll}
        disabled={disabled || !canRoll}
        aria-label={canRoll ? 'Lancer le dé' : `Dé : ${value}`}
        className={`relative flex items-center justify-center w-14 h-14 sm:w-16 sm:h-16 rounded-2xl transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 ${
          isActiveTurn
            ? canRoll
              ? 'cursor-pointer hover:scale-105 active:scale-95 shadow-[0_0_20px_rgba(250,204,21,0.5)]'
              : 'shadow-[0_0_14px_rgba(56,189,248,0.4)]'
            : 'opacity-55 grayscale-[35%] cursor-default'
        }`}
        style={{
          background: isActiveTurn
            ? `linear-gradient(145deg, #1e3a8a, #0f172a)`
            : `linear-gradient(145deg, #1e293b, #0f172a)`,
          border: isActiveTurn
            ? `3px solid ${canRoll ? '#FACC15' : palette.light}`
            : '2.5px solid #334155',
        }}
      >
        {/* Inner tray bezel */}
        <div
          className="w-11 h-11 sm:w-12 sm:h-12 rounded-xl flex items-center justify-center"
          style={{
            background: 'radial-gradient(circle at 50% 40%, #1e293b 0%, #090d16 100%)',
            boxShadow: 'inset 0 3px 8px rgba(0,0,0,0.7)',
          }}
        >
          <div className="dice-scene w-[44px] h-[44px]">
            <div
              className={`dice-cube ${rolling ? 'rolling' : ''}`}
              style={!rolling ? { transform: FACE_TRANSFORMS[value] || FACE_TRANSFORMS[1] } : undefined}
            >
              {/* Front = 1 */}
              <div className="dice-face" style={{ transform: `rotateY(0deg) translateZ(${cubeHalf}px)` }}>
                <DiceFaceContent num={1} accentColor={palette.primary} />
              </div>
              {/* Back = 6 */}
              <div className="dice-face" style={{ transform: `rotateX(180deg) translateZ(${cubeHalf}px)` }}>
                <DiceFaceContent num={6} accentColor={palette.primary} />
              </div>
              {/* Right = 3 */}
              <div className="dice-face" style={{ transform: `rotateY(90deg) translateZ(${cubeHalf}px)` }}>
                <DiceFaceContent num={3} accentColor={palette.primary} />
              </div>
              {/* Left = 4 */}
              <div className="dice-face" style={{ transform: `rotateY(-90deg) translateZ(${cubeHalf}px)` }}>
                <DiceFaceContent num={4} accentColor={palette.primary} />
              </div>
              {/* Top = 2 */}
              <div className="dice-face" style={{ transform: `rotateX(90deg) translateZ(${cubeHalf}px)` }}>
                <DiceFaceContent num={2} accentColor={palette.primary} />
              </div>
              {/* Bottom = 5 */}
              <div className="dice-face" style={{ transform: `rotateX(-90deg) translateZ(${cubeHalf}px)` }}>
                <DiceFaceContent num={5} accentColor={palette.primary} />
              </div>
            </div>
          </div>
        </div>
      </button>
    </div>
  );
};
