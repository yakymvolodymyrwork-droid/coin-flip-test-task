import { GameApp } from "./game/GameApp";

window.addEventListener("DOMContentLoaded", async () => {
  const game = new GameApp();
  try {
    await game.init();
    console.log("Game initialized successfully");
  } catch (error) {
    console.error("Failed to initialize game:", error);
  }
});
