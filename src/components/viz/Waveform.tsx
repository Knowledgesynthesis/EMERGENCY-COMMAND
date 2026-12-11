import { useId } from 'react';

export type Rhythm = 'sinus' | 'stemi' | 'vf' | 'asystole' | 'seizure' | 'tachy' | 'pea';

/** One heartbeat as an SVG path segment, starting and ending on the baseline. */
function beat(x: number, w: number, y0: number, amp: number, st = 0, t = 1) {
  const u = w / 40;
  return [
    `L${x + 4 * u},${y0}`,
    `Q${x + 6 * u},${y0 - 3 * amp} ${x + 8 * u},${y0}`,
    `L${x + 11 * u},${y0}`,
    `L${x + 12 * u},${y0 + 2 * amp}`,
    `L${x + 14 * u},${y0 - 18 * amp}`,
    `L${x + 16 * u},${y0 + 5 * amp}`,
    `L${x + 17 * u},${y0 - st * amp}`,
    `Q${x + 21 * u},${y0 - (st + 6 * t) * amp - 2 * amp} ${x + 25 * u},${y0}`,
    `L${x + w},${y0}`,
  ].join(' ');
}

export function rhythmPath(r: Rhythm, width: number, height: number, hr = 75) {
  const y0 = height * 0.62;
  const amp = height / 40;
  if (r === 'asystole') {
    let d = `M0,${y0}`;
    for (let x = 0; x <= width; x += 20) d += ` L${x},${y0 + Math.sin(x / 37) * 0.8}`;
    return d;
  }
  if (r === 'vf') {
    let d = `M0,${y0}`;
    for (let x = 0; x <= width; x += 4) {
      const a = 7 + 5 * Math.sin(x / 53);
      d += ` L${x},${y0 - a * amp * 0.5 * Math.sin(x / 6.3 + Math.sin(x / 17))}`;
    }
    return d;
  }
  if (r === 'seizure') {
    let d = `M0,${y0}`;
    for (let x = 0; x <= width; x += 3) d += ` L${x},${y0 - amp * 3 * Math.sin(x * 1.7) * Math.cos(x / 9)}`;
    return d;
  }
  const rate = r === 'tachy' ? Math.max(hr, 130) : Math.max(40, Math.min(hr || 75, 180));
  const beatW = Math.max(30, (width / 4) * (75 / rate));
  let d = `M0,${y0}`;
  for (let x = 0; x + beatW <= width + beatW; x += beatW) d += ' ' + beat(x, beatW, y0, amp, r === 'stemi' ? 4 : 0, 1);
  return d;
}

export function Waveform({ rhythm, hr, color = '#22c55e', height = 70, width = 320, animate = true }: {
  rhythm: Rhythm; hr?: number; color?: string; height?: number; width?: number; animate?: boolean;
}) {
  const id = useId();
  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="h-full w-full" preserveAspectRatio="none" aria-hidden>
      <defs>
        <clipPath id={id}><rect width={width} height={height} /></clipPath>
      </defs>
      <path d={rhythmPath(rhythm, width, height, hr)} fill="none" stroke={color} strokeWidth={2}
        strokeLinejoin="round" pathLength={1000} className={animate ? "wave" : undefined} clipPath={`url(#${id})`} />
    </svg>
  );
}
