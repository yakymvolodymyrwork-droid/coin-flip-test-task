import { Application, Container } from "pixi.js";
import { Coin } from "./Coin";
import { UI } from "./UI";
import { MockApi } from "../api/MockApi";
import { SoundService } from "../services/SoundService";
import { GAME_CONFIG, MESSAGES, LAYOUT, TIMING } from "../core/constants";
import { CoinSpritesFactory } from "./CoinSpritesFactory";
import { GameState } from "./GameState";
import { waitForDuration } from "../core/utils";
import type { CoinSide, ScreenOrientation } from "../core/types";

export class GameApp {
  private app: Application;
  private gameContainer: Container;
  private coin!: Coin;
  private ui!: UI;
  private state: GameState;

  constructor() {
    this.app = new Application();
    this.gameContainer = new Container();
    this.state = new GameState();
  }

  public async init(): Promise<void> {
    await this.app.init({
      background: GAME_CONFIG.COLOR_BG,
      resizeTo: window,
      antialias: true,
      resolution: window.devicePixelRatio || 1,
    });

    document.getElementById("game-container")?.appendChild(this.app.canvas);

    await Promise.all([CoinSpritesFactory.load(), SoundService.load()]);

    this.setupGame();
    this.setupEventListeners();
    this.resize();
  }

  private setupGame(): void {
    this.gameContainer.position.set(0, 0);
    this.app.stage.addChild(this.gameContainer);

    this.coin = new Coin();
    this.gameContainer.addChild(this.coin);

    this.ui = new UI({
      onSelect: (side) => this.handleToss(side),
    });
    this.ui.position.set(0, 0);
    this.app.stage.addChild(this.ui);
  }

  private setupEventListeners(): void {
    window.addEventListener("resize", () => this.resize());
  }

  private async handleToss(prediction: CoinSide): Promise<void> {
    if (this.state.isPlaying()) return;

    this.state.startToss(prediction);
    this.ui.setButtonsEnabled(false);
    SoundService.playFlip();
    this.ui.showLoading(true);
    this.coin.startSpin();

    const spinStartTime = Date.now();

    try {
      const response = await MockApi.getTossResult();
      const result = response.result;

      const elapsedTime = Date.now() - spinStartTime;
      const remainingTime = Math.max(0, TIMING.MIN_SPIN_DURATION - elapsedTime);

      await waitForDuration(remainingTime);

      this.coin.stopSpin(result, () => {
        this.state.setResult(result);
        const stateData = this.state.getState();
        const message = stateData.isWin ? MESSAGES.WIN : MESSAGES.LOSE;

        if (stateData.isWin) {
          SoundService.playWin();
        } else {
          SoundService.playLose();
        }

        this.ui.showMessage(message, stateData.isWin!);
        this.ui.showLoading(false);

        waitForDuration(TIMING.RESULT_DISPLAY_DURATION).then(() => {
          this.state.reset();
          this.ui.setButtonsEnabled(true);
        });
      });
    } catch (error) {
      console.error("API Error:", error);
      this.ui.showMessage(MESSAGES.ERROR, false);
      this.ui.showLoading(false);
      this.coin.reset();
      this.state.reset();
      this.ui.setButtonsEnabled(true);
    }
  }

  private getOrientation(width: number, height: number): ScreenOrientation {
    return height > width ? "portrait" : "landscape";
  }

  private resize(): void {
    const width = window.innerWidth;
    const height = window.innerHeight;

    this.app.renderer.resize(width, height);

    const orientation = this.getOrientation(width, height);
    const layout = orientation === "portrait" ? LAYOUT.PORTRAIT : LAYOUT.LANDSCAPE;

    const coinX = width / 2;
    const coinY = height * layout.COIN_Y_RATIO;
    this.coin.position.set(coinX, coinY);
    this.coin.scale.set(layout.COIN_SCALE);

    this.ui.resize(width, height, orientation);
  }

  public destroy(): void {
    this.app.destroy(true);
  }
}
