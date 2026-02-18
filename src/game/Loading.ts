import { Container, Graphics, Ticker } from "pixi.js";

export class Loading extends Container {
  private dots: Graphics[] = [];
  private animationPhase: number = 0;

  constructor() {
    super();

    const dotCount = 3;
    const dotRadius = 8;
    const spacing = 30;

    for (let i = 0; i < dotCount; i++) {
      const dot = new Graphics();
      dot.circle(0, 0, dotRadius);
      dot.fill(0xffffff);
      dot.x = (i - (dotCount - 1) / 2) * spacing;
      this.dots.push(dot);
      this.addChild(dot);
    }

    this.visible = false;
  }

  public show(): void {
    this.visible = true;
    this.animationPhase = 0;
    Ticker.shared.add(this.animate, this);
  }

  public hide(): void {
    this.visible = false;
    Ticker.shared.remove(this.animate, this);
  }

  private animate = (ticker: Ticker): void => {
    this.animationPhase += 0.1 * ticker.deltaTime;

    this.dots.forEach((dot, i) => {
      const offset = i * 0.5;
      const bounce = Math.sin(this.animationPhase + offset) * 0.5 + 0.5;
      dot.y = -bounce * 20;
      dot.alpha = 0.5 + bounce * 0.5;
      dot.scale.set(0.8 + bounce * 0.4);
    });
  };

  public destroy(): void {
    Ticker.shared.remove(this.animate, this);
    super.destroy({ children: true });
  }
}
