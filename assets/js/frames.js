/*____________________________________ FRAME STYLES ____________________________________*/

const STYLES = {
  gilt: 1.5,
  ebony: 1.45,
  floater: 0.95,
  walnut: 1.35,
  silver: 1.25,
  florentine: 1.45,
  fillet: 1.75,
  bronze: 1,
  bole: 1.1,
  lacquer: 0.62,
  oak: 1.35,
  stepped: 1.35,
};
const NAMES = Object.keys(STYLES);
export const FRAME_COUNT = NAMES.length * 3;

/*____________________________________ FRAME SELECTION ____________________________________*/

/**
 * Frame `number`, wrapped around FRAME_COUNT: each style in turn, then its next
 * variant, so consecutive numbers never share a style. A daily exhibition uses
 * its own number and a random game a draw saved with it, never the painting: a
 * painting comes back in another frame, so a frame never hints at a painting.
 *
 * @param {number} number Any integer.
 * @returns {{ style: string, scale: number, image: string }}
 */
export function frameFor(number) {
  const n = ((number % FRAME_COUNT) + FRAME_COUNT) % FRAME_COUNT;
  const style = NAMES[n % NAMES.length];
  const variant = Math.floor(n / NAMES.length);
  return {
    style,
    scale: STYLES[style],
    image: `assets/medias/frames/${style}-${variant}.webp`,
  };
}
