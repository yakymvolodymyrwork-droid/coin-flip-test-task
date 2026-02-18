import { Assets, Sprite, Spritesheet, Texture } from "pixi.js";
import { GAME_CONFIG } from "../core/constants";

export class CoinSpritesFactory {
  private static spritesheet: Spritesheet | null = null;
  private static isLoaded: boolean = false;

  public static async load(): Promise<void> {
    if (this.isLoaded) return;

    try {
      const texture: Texture = await Assets.load(GAME_CONFIG.COIN_TEXTURE_PATH);

      const response = await fetch(GAME_CONFIG.COIN_ATLAS_PATH);
      const atlasData = await response.json();

      this.spritesheet = new Spritesheet(texture.source, atlasData);
      await this.spritesheet.parse();

      this.isLoaded = true;
    } catch (error) {
      console.error("Failed to load coin spritesheet:", error);
      throw error;
    }
  }

  public static getHeadsSprite(): Sprite {
    if (!this.spritesheet) {
      throw new Error("Spritesheet not loaded. Call load() first.");
    }

    const sprite = new Sprite(this.spritesheet.textures["heads.png"]);
    sprite.anchor.set(0.5);
    return sprite;
  }

  public static getTailsSprite(): Sprite {
    if (!this.spritesheet) {
      throw new Error("Spritesheet not loaded. Call load() first.");
    }

    const sprite = new Sprite(this.spritesheet.textures["tails.png"]);
    sprite.anchor.set(0.5);
    return sprite;
  }
}
