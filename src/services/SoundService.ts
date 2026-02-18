import { GAME_CONFIG } from "../core/constants";

interface SoundAssets {
  flip: HTMLAudioElement | null;
  win: HTMLAudioElement | null;
  lose: HTMLAudioElement | null;
}

export class SoundService {
  private static sounds: SoundAssets = {
    flip: null,
    win: null,
    lose: null,
  };

  private static isLoaded: boolean = false;
  private static isMuted: boolean = false;

  public static async load(): Promise<void> {
    if (this.isLoaded) return;

    const loadSound = (path: string): Promise<HTMLAudioElement> => {
      return new Promise((resolve, reject) => {
        const audio = new Audio(path);
        audio.preload = "auto";
        audio.addEventListener("canplaythrough", () => resolve(audio), {
          once: true,
        });
        audio.addEventListener("error", reject, { once: true });
        audio.load();
      });
    };

    try {
      const [flip, win, lose] = await Promise.all([
        loadSound(GAME_CONFIG.SOUND_FLIP_PATH),
        loadSound(GAME_CONFIG.SOUND_WIN_PATH),
        loadSound(GAME_CONFIG.SOUND_LOSE_PATH),
      ]);

      this.sounds.flip = flip;
      this.sounds.win = win;
      this.sounds.lose = lose;
      this.isLoaded = true;
    } catch (error) {
      console.warn("Failed to load sounds:", error);
    }
  }

  private static playSound(sound: HTMLAudioElement | null): void {
    if (!sound || this.isMuted) return;

    sound.currentTime = 0;
    sound.volume = GAME_CONFIG.SOUND_VOLUME;
    sound.play().catch((err) => console.warn("Sound play failed:", err));
  }

  public static playFlip(): void {
    this.playSound(this.sounds.flip);
  }

  public static playWin(): void {
    this.playSound(this.sounds.win);
  }

  public static playLose(): void {
    this.playSound(this.sounds.lose);
  }

  public static setMuted(muted: boolean): void {
    this.isMuted = muted;
  }

  public static isSoundMuted(): boolean {
    return this.isMuted;
  }
}
