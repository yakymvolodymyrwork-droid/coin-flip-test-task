import { Container, Graphics, Text, TextStyle, Ticker } from "pixi.js";
import { GAME_CONFIG } from "../core/constants";
import type { AnimationPhase } from "../core/types";

export class Popup extends Container {
  private background: Graphics;
  private titleText: Text;
  private animPhase: AnimationPhase = "idle";
  private animProgress: number = 0;

  constructor() {
    super();

    this.alpha = 0;
    this.visible = false;
    this.scale.set(0.8);

    const backdrop = new Graphics();
    backdrop.rect(-2000, -2000, 4000, 4000);
    backdrop.fill({ color: 0x000000, alpha: 0.6 });
    this.addChild(backdrop);

    this.background = new Graphics();
    this.drawBackground(GAME_CONFIG.POPUP_BG_COLOR);
    this.addChild(this.background);

    this.titleText = new Text({
      text: "",
      style: new TextStyle({
        fill: "#ffffff",
        fontSize: 40,
        fontWeight: "bold",
        fontFamily: "Arial, sans-serif",
        align: "center",
        dropShadow: {
          color: "#000000",
          blur: 8,
          distance: 4,
          alpha: 0.6,
        },
      }),
    });
    this.titleText.anchor.set(0.5);
    this.addChild(this.titleText);
  }

  private drawBackground(color: number): void {
    const w = GAME_CONFIG.POPUP_WIDTH;
    const h = GAME_CONFIG.POPUP_HEIGHT;
    const r = GAME_CONFIG.POPUP_CORNER_RADIUS;

    this.background.clear();

    // Shadow
    this.background.roundRect(-w / 2 + 8, -h / 2 + 8, w, h, r);
    this.background.fill({ color: 0x000000, alpha: 0.4 });

    // Main background
    this.background.roundRect(-w / 2, -h / 2, w, h, r);
    this.background.fill(color);

    // Inner highlight
    this.background.roundRect(-w / 2 + 8, -h / 2 + 8, w - 16, h / 3, r - 4);
    this.background.fill({ color: 0xffffff, alpha: 0.1 });

    // Border
    this.background.roundRect(-w / 2, -h / 2, w, h, r);
    this.background.stroke({
      width: GAME_CONFIG.POPUP_BORDER_WIDTH,
      color: GAME_CONFIG.POPUP_BORDER_COLOR,
      alpha: 0.8,
    });
  }

  public show(message: string, isWin: boolean): void {
    this.titleText.text = message;

    if (isWin) {
      this.titleText.style.fill = "#4CAF50";
      this.drawBackground(0x1a2e1a);
    } else {
      this.titleText.style.fill = "#F44336";
      this.drawBackground(0x2e1a1a);
    }

    this.visible = true;
    this.animPhase = "appearing";
    this.animProgress = 0;
    Ticker.shared.add(this.animate, this);
  }

  public hide(): void {
    if (this.animPhase === "idle") return;
    this.animPhase = "disappearing";
    this.animProgress = 0;
  }

  private easeOutBack(t: number): number {
    const c1 = 1.70158;
    const c3 = c1 + 1;
    return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
  }

  private easeInBack(t: number): number {
    const c1 = 1.70158;
    const c3 = c1 + 1;
    return c3 * t * t * t - c1 * t * t;
  }

  private animate = (ticker: Ticker): void => {
    const speed = GAME_CONFIG.FADE_STEP * ticker.deltaTime;
    this.animProgress = Math.min(1, this.animProgress + speed);

    if (this.animPhase === "appearing") {
      const eased = this.easeOutBack(this.animProgress);
      this.alpha = this.animProgress;
      this.scale.set(0.8 + 0.2 * eased);

      if (this.animProgress >= 1) {
        this.animPhase = "visible";
        this.alpha = 1;
        this.scale.set(1);
      }
    } else if (this.animPhase === "disappearing") {
      const eased = this.easeInBack(this.animProgress);
      this.alpha = 1 - this.animProgress;
      this.scale.set(1 - 0.2 * eased);

      if (this.animProgress >= 1) {
        this.animPhase = "idle";
        this.visible = false;
        this.alpha = 0;
        this.scale.set(0.8);
        Ticker.shared.remove(this.animate, this);
      }
    }
  };

  public destroy(): void {
    Ticker.shared.remove(this.animate, this);
    super.destroy({ children: true });
  }
}
