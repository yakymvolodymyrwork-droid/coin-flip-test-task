export function waitForDuration(duration: number): Promise<void> {
  return new Promise((resolve) => {
    const startTime = performance.now();

    const tick = (currentTime: number) => {
      const elapsed = currentTime - startTime;

      if (elapsed >= duration) {
        resolve();
      } else {
        requestAnimationFrame(tick);
      }
    };

    requestAnimationFrame(tick);
  });
}
