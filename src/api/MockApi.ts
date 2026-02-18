import { TIMING } from "../core/constants";
import type { CoinSide, TossResponse } from "../core/types";

export class MockApi {
  public static async getTossResult(): Promise<TossResponse> {
    const delay =
      Math.floor(Math.random() * (TIMING.API_MAX_DELAY - TIMING.API_MIN_DELAY)) +
      TIMING.API_MIN_DELAY;

    return new Promise((resolve) => {
      setTimeout(() => {
        const result: CoinSide = Math.random() > 0.5 ? "heads" : "tails";
        resolve({ result });
      }, delay);
    });
  }
}
