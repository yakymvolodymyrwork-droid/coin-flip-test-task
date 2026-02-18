import { Container, Sprite, Ticker } from "pixi.js";
import { CoinSpritesFactory } from "./CoinSpritesFactory";
import { GAME_CONFIG } from "../core/constants";
import type { CoinSide, AnimationState } from "../core/types";

export type { CoinSide } from "../core/types";

export class Coin extends Container {
  private headsSide: Sprite;
  private tailsSide: Sprite;
  private anim: AnimationState;
  private onAnimationComplete?: () => void;

  constructor() {
    super();

    this.headsSide = CoinSpritesFactory.getHeadsSprite();
    this.tailsSide = CoinSpritesFactory.getTailsSprite();

    this.addChild(this.tailsSide);
    this.addChild(this.headsSide);

    this.tailsSide.visible = false;

    this.anim = this.createInitialState();
  }

  private createInitialState(): AnimationState {
    return {
      isSpinning: false,
      targetSide: null,
      rotationAngle: 0,
      tossProgress: 0,
      spinSpeed: GAME_CONFIG.SPIN_SPEED,
      initialY: 0,
      initialScale: 1,
      shouldStop: false,
    };
  }

  public startSpin(): void {
    this.anim = {
      ...this.createInitialState(),
      isSpinning: true,
      initialY: this.y,
      initialScale: this.scale.x,
      spinSpeed: GAME_CONFIG.SPIN_SPEED,
    };
    Ticker.shared.add(this.update, this);
  }

  public stopSpin(side: CoinSide, onComplete?: () => void): void {
    this.anim.targetSide = side;
    this.anim.shouldStop = true;
    this.onAnimationComplete = onComplete;
  }

  private easeInOutSine(t: number): number {
    return -(Math.cos(Math.PI * t) - 1) / 2;
  }

  private update = (ticker: Ticker): void => {
    if (!this.anim.isSpinning) return;

    const dt = ticker.deltaTime;

    if (this.anim.shouldStop && this.anim.targetSide) {
      this.anim.spinSpeed = Math.max(
        this.anim.spinSpeed * GAME_CONFIG.SPIN_DECELERATION,
        GAME_CONFIG.SPIN_MIN_SPEED
      );
    }

    this.anim.rotationAngle += this.anim.spinSpeed * dt;

    const cosAngle = Math.cos(this.anim.rotationAngle);
    const scaleY = Math.abs(cosAngle);

    const squashFactor = 1 + (1 - scaleY) * GAME_CONFIG.SQUASH_AMOUNT;
    this.scale.x = squashFactor * this.anim.initialScale;
    this.scale.y = scaleY * squashFactor * this.anim.initialScale;

    this.rotation = Math.sin(this.anim.rotationAngle * 0.5) * GAME_CONFIG.WOBBLE_AMOUNT;

    const isHeadsShowing = cosAngle > 0;
    this.headsSide.visible = isHeadsShowing;
    this.tailsSide.visible = !isHeadsShowing;

    if (this.anim.tossProgress < 1) {
      this.anim.tossProgress += dt / GAME_CONFIG.TOSS_DURATION;
      this.anim.tossProgress = Math.min(this.anim.tossProgress, 1);

      const heightProgress = this.easeInOutSine(this.anim.tossProgress);
      const height = Math.sin(heightProgress * Math.PI) * GAME_CONFIG.TOSS_HEIGHT;
      this.y = this.anim.initialY - height;
    } else {
      this.y = this.anim.initialY;
    }

    if (this.anim.shouldStop && this.anim.targetSide) {
      const isCorrectSide =
        (this.anim.targetSide === "heads" && isHeadsShowing) ||
        (this.anim.targetSide === "tails" && !isHeadsShowing);

      const isSlowEnough = this.anim.spinSpeed <= GAME_CONFIG.SPIN_MIN_SPEED;
      const isFullyVisible = scaleY > GAME_CONFIG.SCALE_SMOOTH_THRESHOLD;

      if (isCorrectSide && isSlowEnough && isFullyVisible) {
        this.finishSpin();
      }
    }
  };

  private finishSpin(): void {
    this.anim.isSpinning = false;

    this.scale.set(this.anim.initialScale);
    this.rotation = 0;
    this.y = this.anim.initialY;

    if (this.anim.targetSide === "heads") {
      this.headsSide.visible = true;
      this.tailsSide.visible = false;
    } else {
      this.headsSide.visible = false;
      this.tailsSide.visible = true;
    }

    Ticker.shared.remove(this.update, this);

    if (this.onAnimationComplete) {
      this.onAnimationComplete();
      this.onAnimationComplete = undefined;
    }
  }

  public reset(): void {
    const currentScale = this.scale.x;
    this.anim = this.createInitialState();
    this.scale.set(currentScale);
    this.rotation = 0;
    this.headsSide.visible = true;
    this.tailsSide.visible = false;
    Ticker.shared.remove(this.update, this);
  }

  public getCurrentSide(): CoinSide {
    return this.headsSide.visible ? "heads" : "tails";
  }

  public destroy(): void {
    Ticker.shared.remove(this.update, this);
    super.destroy({ children: true });
  }
}
