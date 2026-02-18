export type CoinSide = "heads" | "tails";

export type GamePhase = "idle" | "tossing" | "result";

export type ScreenOrientation = "portrait" | "landscape";

export type AnimationPhase = "idle" | "appearing" | "visible" | "disappearing";

export interface LayoutConfig {
  coinX: number;
  coinY: number;
  coinScale: number;
  buttonY: number;
  buttonSpacing: number;
}

export interface GameStateData {
  phase: GamePhase;
  prediction: CoinSide | null;
  result: CoinSide | null;
  isWin: boolean | null;
  isLoading: boolean;
}

export interface AnimationState {
  isSpinning: boolean;
  targetSide: CoinSide | null;
  rotationAngle: number;
  tossProgress: number;
  spinSpeed: number;
  initialY: number;
  initialScale: number;
  shouldStop: boolean;
}

export interface TossResponse {
  result: CoinSide;
}

export interface UICallbacks {
  onSelect: (side: CoinSide) => void;
}
