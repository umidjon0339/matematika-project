import confetti from "canvas-confetti";

/** The textbook's place-value colours, so celebrations match the lesson. */
const colors = ["#9d86da", "#4cb050", "#ee6aa7", "#f7a12e", "#34b3ea", "#f2711c"];

/** Small burst when a task is solved. */
export function cheer() {
  confetti({
    particleCount: 45,
    spread: 70,
    startVelocity: 32,
    origin: { x: 0.5, y: 0.95 },
    colors,
    scalar: 0.9,
    ticks: 140,
    disableForReducedMotion: true,
  });
}

/** Big two-sided celebration for finishing the lesson. */
export function celebrate() {
  const shoot = (x: number, angle: number) =>
    confetti({
      particleCount: 90,
      angle,
      spread: 65,
      startVelocity: 55,
      origin: { x, y: 0.85 },
      colors,
      ticks: 220,
      disableForReducedMotion: true,
    });
  shoot(0.1, 60);
  shoot(0.9, 120);
  setTimeout(() => {
    shoot(0.25, 70);
    shoot(0.75, 110);
  }, 250);
}
