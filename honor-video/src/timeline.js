// Pure timing and layout, shared by the picture (main.js) and the sound (audio.py via render.mjs).
export const INTRO = 10, STEP = 4, REVEAL = 1.0, FINALE = 13;
export function buildTimeline(c) {
  const n = c.students.length, sizes = [0, 0, 0];
  for (let i = 0; i < n; i++) sizes[Math.floor((i * 3) / n)]++;
  const boards = [], gates = [], zones = [];
  let z = -15, k = 0;
  sizes.forEach((size, zi) => {
    const start = zi === 0 ? 0 : gates[zi - 1].z;
    for (let j = 0; j < size; j++, k++) {
      boards.push({ i: k, zone: zi, z, side: k % 2 ? -1 : 1, t: INTRO + k * STEP + REVEAL });
      z -= 13;
    }
    const end = z + 4;
    zones.push({ start, end });
    if (zi < 2) { gates.push({ z: end }); z = end - 13; }
  });
  const T1 = INTRO + n * STEP;
  const teacher = { z: z - 5, t: T1 + REVEAL }, principal = { z: z - 29, t: T1 + STEP + REVEAL };
  const Tf = T1 + 2 * STEP;
  return { boards, gates, zones, teacher, principal, plazaZ: z - 58, Tf, finaleText: Tf + 4, doors: 7, total: Tf + FINALE,
    moves: [...boards.map((b) => b.t - REVEAL), T1, T1 + STEP, Tf] };
}
