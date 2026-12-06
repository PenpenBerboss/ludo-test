import { BoardThemeId, Coord, PawnStyle, PlayerColor } from '../types/ludo';

export const CLOCKWISE_COLORS: PlayerColor[] = ['red', 'green', 'yellow', 'blue'];

export const COLOR_LABELS_FR: Record<PlayerColor, string> = {
  red: 'Rouge',
  green: 'Vert',
  yellow: 'Jaune',
  blue: 'Bleu',
};

export const COLOR_PALETTE: Record<
  PlayerColor,
  {
    primary: string;
    dark: string;
    light: string;
    soft: string;
    ring: string;
    text: string;
    border: string;
  }
> = {
  red: {
    primary: '#E11D24',
    dark: '#991117',
    light: '#FF5A60',
    soft: '#FEE2E2',
    ring: 'rgba(225, 29, 36, 0.5)',
    text: '#FFFFFF',
    border: '#7F1D1D',
  },
  green: {
    primary: '#16A34A',
    dark: '#0E6B31',
    light: '#4ADE80',
    soft: '#DCFCE7',
    ring: 'rgba(22, 163, 74, 0.5)',
    text: '#FFFFFF',
    border: '#14532D',
  },
  yellow: {
    primary: '#FACC15',
    dark: '#B48406',
    light: '#FEF08A',
    soft: '#FEF9C3',
    ring: 'rgba(250, 204, 21, 0.55)',
    text: '#1E293B',
    border: '#854D0E',
  },
  blue: {
    primary: '#0284C7',
    dark: '#075985',
    light: '#38BDF8',
    soft: '#E0F2FE',
    ring: 'rgba(2, 132, 199, 0.5)',
    text: '#FFFFFF',
    border: '#0C4A6E',
  },
};

/**
 * 52-cell outer track in clockwise order starting from Red's Start square (row 6, col 1).
 */
export const MAIN_TRACK: Coord[] = [
  // Red arm top row -> going right (0..4)
  { row: 6, col: 1 }, // 0 - Red Start (SAFE)
  { row: 6, col: 2 }, // 1
  { row: 6, col: 3 }, // 2
  { row: 6, col: 4 }, // 3
  { row: 6, col: 5 }, // 4
  // Top arm left col -> going up (5..10)
  { row: 5, col: 6 }, // 5
  { row: 4, col: 6 }, // 6
  { row: 3, col: 6 }, // 7
  { row: 2, col: 6 }, // 8 - Star Safe
  { row: 1, col: 6 }, // 9
  { row: 0, col: 6 }, // 10
  // Top turn (11..12)
  { row: 0, col: 7 }, // 11 - Green Home Entry Turn
  { row: 0, col: 8 }, // 12
  // Top arm right col -> going down (13..17)
  { row: 1, col: 8 }, // 13 - Green Start (SAFE)
  { row: 2, col: 8 }, // 14
  { row: 3, col: 8 }, // 15
  { row: 4, col: 8 }, // 16
  { row: 5, col: 8 }, // 17
  // Right arm top row -> going right (18..23)
  { row: 6, col: 9 }, // 18
  { row: 6, col: 10 }, // 19
  { row: 6, col: 11 }, // 20
  { row: 6, col: 12 }, // 21 - Star Safe
  { row: 6, col: 13 }, // 22
  { row: 6, col: 14 }, // 23
  // Right turn (24..25)
  { row: 7, col: 14 }, // 24 - Yellow Home Entry Turn
  { row: 8, col: 14 }, // 25
  // Right arm bottom row -> going left (26..30)
  { row: 8, col: 13 }, // 26 - Yellow Start (SAFE)
  { row: 8, col: 12 }, // 27
  { row: 8, col: 11 }, // 28
  { row: 8, col: 10 }, // 29
  { row: 8, col: 9 }, // 30
  // Bottom arm right col -> going down (31..36)
  { row: 9, col: 8 }, // 31
  { row: 10, col: 8 }, // 32
  { row: 11, col: 8 }, // 33
  { row: 12, col: 8 }, // 34 - Star Safe
  { row: 13, col: 8 }, // 35
  { row: 14, col: 8 }, // 36
  // Bottom turn (37..38)
  { row: 14, col: 7 }, // 37 - Blue Home Entry Turn
  { row: 14, col: 6 }, // 38
  // Bottom arm left col -> going up (39..43)
  { row: 13, col: 6 }, // 39 - Blue Start (SAFE)
  { row: 12, col: 6 }, // 40
  { row: 11, col: 6 }, // 41
  { row: 10, col: 6 }, // 42
  { row: 9, col: 6 }, // 43
  // Left arm bottom row -> going left (44..49)
  { row: 8, col: 5 }, // 44
  { row: 8, col: 4 }, // 45
  { row: 8, col: 3 }, // 46
  { row: 8, col: 2 }, // 47 - Star Safe
  { row: 8, col: 1 }, // 48
  { row: 8, col: 0 }, // 49
  // Left turn (50..51)
  { row: 7, col: 0 }, // 50 - Red Home Entry Turn
  { row: 6, col: 0 }, // 51
];

export const START_TRACK_INDEX: Record<PlayerColor, number> = {
  red: 0,
  green: 13,
  yellow: 26,
  blue: 39,
};

/**
 * 8 safe squares on the 52-cell main track (4 colored start squares + 4 star squares)
 */
export const SAFE_TRACK_INDICES = new Set<number>([0, 8, 13, 21, 26, 34, 39, 47]);
export const STAR_ONLY_INDICES = new Set<number>([8, 21, 34, 47]);

/**
 * 5 colored home stretch cells (progress 51..55) for each color
 */
export const HOME_STRETCH: Record<PlayerColor, Coord[]> = {
  red: [
    { row: 7, col: 1 },
    { row: 7, col: 2 },
    { row: 7, col: 3 },
    { row: 7, col: 4 },
    { row: 7, col: 5 },
  ],
  green: [
    { row: 1, col: 7 },
    { row: 2, col: 7 },
    { row: 3, col: 7 },
    { row: 4, col: 7 },
    { row: 5, col: 7 },
  ],
  yellow: [
    { row: 7, col: 13 },
    { row: 7, col: 12 },
    { row: 7, col: 11 },
    { row: 7, col: 10 },
    { row: 7, col: 9 },
  ],
  blue: [
    { row: 13, col: 7 },
    { row: 12, col: 7 },
    { row: 11, col: 7 },
    { row: 10, col: 7 },
    { row: 9, col: 7 },
  ],
};

/**
 * Exact center-triangle resting positions (progress === 56) in 0..15 coordinate space (fractional for clean triangle grouping)
 */
export const FINISH_SPOTS: Record<PlayerColor, Coord> = {
  red: { row: 7.0, col: 6.18 },
  green: { row: 6.18, col: 7.0 },
  yellow: { row: 7.0, col: 7.82 },
  blue: { row: 7.82, col: 7.0 },
};

/**
 * Exact socket positions in the 6x6 corner bases (progress === -1)
 * Each inner white square spans rows [1.45..4.55] inside the 6x6 block.
 */
export const BASE_SPOTS: Record<PlayerColor, Coord[]> = {
  red: [
    { row: 1.78, col: 1.78 },
    { row: 1.78, col: 3.22 },
    { row: 3.22, col: 1.78 },
    { row: 3.22, col: 3.22 },
  ],
  green: [
    { row: 1.78, col: 10.78 },
    { row: 1.78, col: 12.22 },
    { row: 3.22, col: 10.78 },
    { row: 3.22, col: 12.22 },
  ],
  yellow: [
    { row: 10.78, col: 10.78 },
    { row: 10.78, col: 12.22 },
    { row: 12.22, col: 10.78 },
    { row: 12.22, col: 12.22 },
  ],
  blue: [
    { row: 10.78, col: 1.78 },
    { row: 10.78, col: 3.22 },
    { row: 12.22, col: 1.78 },
    { row: 12.22, col: 3.22 },
  ],
};

export interface AvatarOption {
  id: string;
  label: string;
  bg: string;
  emoji: string;
}

export const AVATAR_OPTIONS: AvatarOption[] = [
  { id: 'champion', label: 'Stratège', bg: 'linear-gradient(135deg, #38bdf8, #0284c7)', emoji: '😎' },
  { id: 'queen', label: 'Reine', bg: 'linear-gradient(135deg, #f472b6, #db2777)', emoji: '👑' },
  { id: 'knight', label: 'Chevalier', bg: 'linear-gradient(135deg, #fbbf24, #d97706)', emoji: '🦁' },
  { id: 'ninja', label: 'Ninja', bg: 'linear-gradient(135deg, #818cf8, #4f46e5)', emoji: '🦊' },
  { id: 'captain', label: 'Capitaine', bg: 'linear-gradient(135deg, #34d399, #059669)', emoji: '🐯' },
  { id: 'wizard', label: 'Mage', bg: 'linear-gradient(135deg, #c084fc, #7e22ce)', emoji: '🧙' },
];

export const BOARD_THEMES: Record<
  BoardThemeId,
  {
    name: string;
    subtitle: string;
    frameBg: string;
    cellBg: string;
    cellBorder: string;
    starBg: string;
    starColor: string;
  }
> = {
  classic: {
    name: 'Classique Royal',
    subtitle: 'Le plateau mythique blanc et or',
    frameBg: '#FFFFFF',
    cellBg: '#FFFFFF',
    cellBorder: '#64748B',
    starBg: '#EEF2FF',
    starColor: '#64748B',
  },
  emerald: {
    name: 'Tapis Émeraude',
    subtitle: 'Contraste doux façon club de jeu',
    frameBg: '#F8FAFC',
    cellBg: '#F1F5F9',
    cellBorder: '#475569',
    starBg: '#E2E8F0',
    starColor: '#475569',
  },
  midnight: {
    name: 'Nuit Dorée',
    subtitle: 'Cases ardoise et reflets dorés',
    frameBg: '#0F172A',
    cellBg: '#1E293B',
    cellBorder: '#475569',
    starBg: '#334155',
    starColor: '#FBBF24',
  },
};

export const PAWN_STYLES: { id: PawnStyle; name: string; desc: string }[] = [
  { id: 'classic', name: 'Pion Classique', desc: 'Brillant iconique 3D' },
  { id: 'royal', name: 'Pion Couronné', desc: 'Anneau doré impérial' },
  { id: 'crystal', name: 'Pion Cristal', desc: 'Reflets facettés vifs' },
];

export const QUICK_EMOTES: { emoji: string; label: string }[] = [
  { emoji: '😄', label: 'Bien joué !' },
  { emoji: '🔥', label: 'En feu !' },
  { emoji: '😱', label: 'Oh non !' },
  { emoji: '🟨', label: 'Attention !' },
  { emoji: '🏆', label: 'À moi !' },
  { emoji: '👏', label: 'Bravo !' },
];
