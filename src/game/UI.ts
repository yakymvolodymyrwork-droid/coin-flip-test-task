import { Container, Graphics, Text, TextStyle, Ticker } from "pixi.js";
import { BUTTON_LABELS, GAME_CONFIG, LAYOUT, TIMING } from "../core/constants";
import { waitForDuration } from "../core/utils";
import { Popup } from "./Popup";
import { Loading } from "./Loading";
import type { UICallbacks, ScreenOrientation } from "../core/types";

class Button extends Container {
  private bg: Graphics;
  private text: Text;
  private baseColor: number;
  private isHovered: boolean = false;
  private targetScale: number = 1;
  private currentScale: number = 1;

  constructor(label: string, color: number, onClick: () => void) {
    super();

    this.baseColor = color;

    this.bg = new Graphics();
    this.drawButton(color, 1);
    this.addChild(this.bg);

    this.text = new Text({
      text: label,
      style: new TextStyle({
        fill: "#ffffff",
        fontSize: 28,
        fontWeight: "bold",
        fontFamily: "Arial, sans-serif",
        dropShadow: {
          color: "#000000",
          blur: 4,
          distance: 2,
          alpha: 0.5,
        },
      }),
    });
    this.text.anchor.set(0.5);
    this.addChild(this.text);

    this.interactive = true;
    this.cursor = "pointer";

    this.on("pointerover", this.onHover);
    this.on("pointerout", this.onOut);
    this.on("pointerdown", () => this.onDown(onClick));
    this.on("pointerup", this.onUp);
    this.on("pointerupoutside", this.onUp);

    Ticker.shared.add(this.updateScale, this);
  }

  private drawButton(color: number, alpha: number): void {
    const halfWidth = GAME_CONFIG.BUTTON_WIDTH / 2;
    const halfHeight = GAME_CONFIG.BUTTON_HEIGHT / 2;

    this.bg.clear();

    this.bg.roundRect(
      -halfWidth + 4,
      -halfHeight + 4,
      GAME_CONFIG.BUTTON_WIDTH,
      GAME_CONFIG.BUTTON_HEIGHT,
      12
    );
    this.bg.fill({ color: 0x000000, alpha: 0.3 });

    this.bg.roundRect(
      -halfWidth,
      -halfHeight,
      GAME_CONFIG.BUTTON_WIDTH,
      GAME_CONFIG.BUTTON_HEIGHT,
      12
    );
    this.bg.fill({ color, alpha });

    this.bg.roundRect(
      -halfWidth + 4,
      -halfHeight + 4,
      GAME_CONFIG.BUTTON_WIDTH - 8,
      GAME_CONFIG.BUTTON_HEIGHT / 3,
      8
    );
    this.bg.fill({ color: 0xffffff, alpha: 0.2 });
  }

  private updateScale = (): void => {
    this.currentScale += (this.targetScale - this.currentScale) * GAME_CONFIG.BUTTON_SCALE_SPEED;
    this.scale.set(this.currentScale);
  };

  private onHover = (): void => {
    this.isHovered = true;
    this.targetScale = GAME_CONFIG.BUTTON_HOVER_SCALE;
    this.drawButton(this.lightenColor(this.baseColor, 20), 1);
  };

  private onOut = (): void => {
    this.isHovered = false;
    this.targetScale = 1;
    this.drawButton(this.baseColor, 1);
  };

  private onDown = (onClick: () => void): void => {
    this.targetScale = GAME_CONFIG.BUTTON_PRESS_SCALE;
    this.drawButton(this.darkenColor(this.baseColor, 20), 1);
    onClick();
  };

  private onUp = (): void => {
    if (this.isHovered) {
      this.targetScale = GAME_CONFIG.BUTTON_HOVER_SCALE;
      this.drawButton(this.lightenColor(this.baseColor, 20), 1);
    } else {
      this.targetScale = 1;
      this.drawButton(this.baseColor, 1);
    }
  };

  private lightenColor(color: number, amount: number): number {
    const r = Math.min(255, ((color >> 16) & 0xff) + amount);
    const g = Math.min(255, ((color >> 8) & 0xff) + amount);
    const b = Math.min(255, (color & 0xff) + amount);
    return (r << 16) | (g << 8) | b;
  }

  private darkenColor(color: number, amount: number): number {
    const r = Math.max(0, ((color >> 16) & 0xff) - amount);
    const g = Math.max(0, ((color >> 8) & 0xff) - amount);
    const b = Math.max(0, (color & 0xff) - amount);
    return (r << 16) | (g << 8) | b;
  }

  public destroy(): void {
    Ticker.shared.remove(this.updateScale, this);
    super.destroy({ children: true });
  }
}

export class UI extends Container {
  private headsButton: Button;
  private tailsButton: Button;
  private loadingIndicator: Loading;
  private callbacks: UICallbacks;
  private popup: Popup;

  constructor(callbacks: UICallbacks) {
    super();
    this.callbacks = callbacks;

    this.headsButton = new Button(BUTTON_LABELS.HEADS, GAME_CONFIG.COLOR_HEADS_BTN, () =>
      this.callbacks.onSelect("heads")
    );

    this.tailsButton = new Button(BUTTON_LABELS.TAILS, GAME_CONFIG.COLOR_TAILS_BTN, () =>
      this.callbacks.onSelect("tails")
    );

    this.loadingIndicator = new Loading();
    this.popup = new Popup();

    this.addChild(this.headsButton);
    this.addChild(this.tailsButton);
    this.addChild(this.loadingIndicator);
    this.addChild(this.popup);
  }

  public showLoading(show: boolean): void {
    if (show) {
      this.loadingIndicator.show();
      this.headsButton.visible = false;
      this.tailsButton.visible = false;
    } else {
      this.loadingIndicator.hide();
      this.headsButton.visible = true;
      this.tailsButton.visible = true;
    }
  }

  public setButtonsEnabled(enabled: boolean): void {
    this.headsButton.interactive = enabled;
    this.tailsButton.interactive = enabled;
    this.headsButton.cursor = enabled ? "pointer" : "default";
    this.tailsButton.cursor = enabled ? "pointer" : "default";
    this.headsButton.alpha = enabled ? 1 : 0.6;
    this.tailsButton.alpha = enabled ? 1 : 0.6;
  }

  public showMessage(
    text: string,
    isWin: boolean,
    duration: number = TIMING.RESULT_DISPLAY_DURATION
  ): void {
    this.popup.show(text, isWin);

    waitForDuration(duration).then(() => {
      this.popup.hide();
    });
  }

  public resize(width: number, height: number, orientation: ScreenOrientation): void {
    const layout = orientation === "portrait" ? LAYOUT.PORTRAIT : LAYOUT.LANDSCAPE;

    if (orientation === "portrait") {
      // Portrait: vertical layout, buttons higher
      const buttonY = height - layout.BUTTON_Y_OFFSET;
      const spacing = GAME_CONFIG.BUTTON_HEIGHT + layout.BUTTON_SPACING;
      this.headsButton.position.set(width / 2, buttonY - spacing / 2);
      this.tailsButton.position.set(width / 2, buttonY + spacing / 2);
      this.loadingIndicator.position.set(width / 2, buttonY);
    } else {
      // Landscape/Desktop: horizontal layout
      const buttonY = height - layout.BUTTON_Y_OFFSET;
      const spacing = GAME_CONFIG.BUTTON_WIDTH + GAME_CONFIG.BUTTON_SPACING;
      this.headsButton.position.set(width / 2 - spacing / 2, buttonY);
      this.tailsButton.position.set(width / 2 + spacing / 2, buttonY);
      this.loadingIndicator.position.set(width / 2, buttonY);
    }

    this.popup.position.set(width / 2, height / 2);
  }

  public destroy(): void {
    this.loadingIndicator.destroy();
    super.destroy({ children: true });
  }
}
