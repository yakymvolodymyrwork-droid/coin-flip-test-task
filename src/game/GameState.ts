import type { CoinSide, GameStateData } from "../core/types";

type GameEventType = "phaseChange" | "predictionMade" | "resultReceived" | "reset";
type GameEventCallback = (state: GameStateData) => void;

export class GameState {
  private state: GameStateData = {
    phase: "idle",
    prediction: null,
    result: null,
    isWin: null,
    isLoading: false,
  };

  private listeners: Map<GameEventType, Set<GameEventCallback>> = new Map();

  public getState(): Readonly<GameStateData> {
    return { ...this.state };
  }

  public on(event: GameEventType, callback: GameEventCallback): void {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, new Set());
    }
    this.listeners.get(event)!.add(callback);
  }

  public off(event: GameEventType, callback: GameEventCallback): void {
    this.listeners.get(event)?.delete(callback);
  }

  private emit(event: GameEventType): void {
    this.listeners.get(event)?.forEach((cb) => cb(this.state));
  }

  public startToss(prediction: CoinSide): void {
    this.state.phase = "tossing";
    this.state.prediction = prediction;
    this.state.result = null;
    this.state.isWin = null;
    this.state.isLoading = true;
    this.emit("predictionMade");
    this.emit("phaseChange");
  }

  public setResult(result: CoinSide): void {
    this.state.result = result;
    this.state.isWin = this.state.prediction === result;
    this.state.isLoading = false;
    this.state.phase = "result";
    this.emit("resultReceived");
    this.emit("phaseChange");
  }

  public reset(): void {
    this.state.phase = "idle";
    this.state.prediction = null;
    this.state.result = null;
    this.state.isWin = null;
    this.state.isLoading = false;
    this.emit("reset");
    this.emit("phaseChange");
  }

  public isPlaying(): boolean {
    return this.state.phase === "tossing";
  }
}
