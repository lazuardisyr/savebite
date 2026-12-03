import type { SVGProps } from 'react';

export type IconName =
  | 'restaurant'
  | 'home'
  | 'truck'
  | 'arrow'
  | 'clock'
  | 'pin'
  | 'leaf'
  | 'users'
  | 'layers'
  | 'play'
  | 'pause'
  | 'reset'
  | 'check';

const PATHS: Record<IconName, string[]> = {
  restaurant: [
    'M6 3v7a3 3 0 0 0 3 3h0a3 3 0 0 0 3-3V3',
    'M7.5 3v18',
    'M16.5 3c-1.7 2-2.5 4.6-2.5 7.5 0 2 .8 3 2.5 3s2.5-1 2.5-3c0-2.9-.8-5.5-2.5-7.5Z',
    'M16.5 13.5V21',
  ],
  home: ['M3 10.5 12 3l9 7.5', 'M5 9.5V21h14V9.5', 'M9.5 21v-6h5v6'],
  truck: [
    'M3 6h11v11H3z',
    'M14 10h4l3 3v4h-7z',
    'M7 20a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z',
    'M18 20a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z',
  ],
  arrow: ['M5 12h14', 'm13 6 6 6-6 6'],
  clock: ['M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Z', 'M12 7v5l3 2'],
  pin: ['M12 21s7-6.1 7-11a7 7 0 1 0-14 0c0 4.9 7 11 7 11Z', 'M12 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z'],
  leaf: ['M4 20c8 0 16-4 16-16-8 0-16 4-16 16Z', 'M4 20c2-6 6-10 12-12'],
  users: [
    'M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z',
    'M2 21v-2a5 5 0 0 1 5-5h4a5 5 0 0 1 5 5v2',
    'M17 4a4 4 0 0 1 0 7',
    'M22 21v-2a5 5 0 0 0-3-4.6',
  ],
  layers: ['m12 3 9 5-9 5-9-5 9-5Z', 'm3 12 9 5 9-5', 'm3 16 9 5 9-5'],
  play: ['M8 5v14l11-7L8 5Z'],
  pause: ['M7 5h3v14H7z', 'M14 5h3v14h-3z'],
  reset: ['M4 4v6h6', 'M20 20v-6h-6', 'M5.1 15A8 8 0 1 0 5 9'],
  check: ['m4 12 5 5L20 6'],
};

interface IconProps extends SVGProps<SVGSVGElement> {
  name: IconName;
  size?: number;
}

export function Icon({ name, size = 18, ...props }: IconProps) {
  const filled = name === 'play' || name === 'pause';
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill={filled ? 'currentColor' : 'none'}
      stroke={filled ? 'none' : 'currentColor'}
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      {PATHS[name].map((d, index) => (
        <path key={index} d={d} />
      ))}
    </svg>
  );
}
