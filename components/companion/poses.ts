// The stickman's body: every pose is 11 numbers, so any two poses blend smoothly.
// [hipX, hipY, lean, armA, foreA, armB, foreB, thighA, shinA, thighB, shinB]
// Angles in degrees: 0 points down, 90 forward, 180 up.
export function pose(s: string, t: number): number[] {
  'worklet';
  const w = Math.sin, b = w(t * 2.2);
  if (s === 'walk' || s === 'run') {
    const run = s === 'run', p = t * (run ? 13 : 7.5), leg = run ? 46 : 26, knee = run ? 85 : 40, arm = run ? 55 : 28, el = run ? 85 : 18;
    const a = leg * w(p), c = -a, sw = -arm * w(p);
    return [40, 60 - Math.abs(Math.cos(p)) * (run ? 4 : 2), run ? 18 : 5, sw, sw + el, -sw, -sw + el,
      a, a - knee * Math.max(0, Math.cos(p)), c, c - knee * Math.max(0, -Math.cos(p))];
  }
  if (s === 'reach') return [40, 60 - Math.abs(w(t * 6)) * 3, -4, 115 + 12 * w(t * 6), 140, 135, 155 + 10 * w(t * 6), 14, 6, -14, -6];
  if (s === 'jump') return [40, 56, 0, 130, 150, -130, -150, 45, -30, -20, -70];
  if (s === 'fall') return [40, 60, -18, 110 + 45 * w(t * 22), 140, -110 - 45 * w(t * 22), -140, 55 + 20 * w(t * 18), 20, -35, -60];
  if (s === 'ouch') return [40, 82, -20, -40, -10, 45, 70, 95, 80, 70, 95];
  if (s === 'jet') return [40, 58, 24, -30, -10, -45, -20, -12, -45, -30, -70 + 8 * w(t * 9)];
  if (s === 'sit') return [36, 74 + b * 0.5, 14, 40, 100, 25, 155 + 4 * b, 92, 4, 80, -8];
  if (s === 'meditate') return [40, 84 + b * 1.5, 0, 35, 75, -35, -75, 82, -78, -82, 78];
  if (s === 'sleep') return [46, 86, -88 + b, 60, 90, 75, 95, 92, 88, 80, 96];
  if (s === 'table') return [46, 66, -90 + b, 190, 250, 40, 90, 120, 40, 88, 90];
  if (s === 'kneel') return [38, 74, 4, 30, 60, -15, 10, 88, 0, -5, -88];
  if (s === 'dance') { const p = w(t * 8); return [40 + 7 * w(t * 4), 61 - Math.abs(p) * 4, 10 * w(t * 4), 100 + 70 * p, 150 + 40 * p, -100 + 70 * p, -150 + 40 * p, 20 + 14 * p, 4, -20 + 14 * p, -4]; }
  if (s === 'celebrate') { const j = Math.abs(w(t * 7)); return [40, 60 - j * 12, 0, 125 + 15 * j, 150, -125 - 15 * j, -150, 15 + 25 * j, -10, -15 - 25 * j, 10]; }
  if (s === 'wave') return [40, 60 + b * 0.6, 0, 10, 18, 105, 160 + 30 * w(t * 10), 9, 6, -9, -6];
  if (s === 'stretch') return [40, 59 - b, -6 + 3 * b, 132, 155 + 8 * b, -132, -155, 14, 8, -14, -8];
  if (s === 'scratch') return [40, 60, 4, 12, 20, 125, 215 + 14 * w(t * 16), 9, 6, -9, -6];
  if (s === 'phone') return [40, 60 + b * 0.5, 6, 30, 115, 20, 105 + 4 * w(t * 11), 9, 6, -9, -6];
  return [40, 60 + b * 0.8, b, 12 + 3 * b, 20, -12 - 3 * b, -20, 9, 5, -9, -5];
}
