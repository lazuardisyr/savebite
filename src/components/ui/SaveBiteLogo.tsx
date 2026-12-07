interface SaveBiteLogoProps {
  className?: string;
  animated?: boolean;
  title?: string;
}

/**
 * SaveBite mark: wide cloche dome, two linked route nodes, flat-base plate.
 * Dark parts use currentColor so the mark adapts to light/dark surfaces.
 */
export function SaveBiteLogo({
  className = 'h-8 w-8',
  animated = false,
  title = 'SaveBite',
}: SaveBiteLogoProps) {
  return (
    <svg
      viewBox="0 0 128 128"
      className={`${className}${animated ? ' savebite-splash-logo' : ''}`}
      fill="none"
      role="img"
      aria-label={title}
      focusable="false"
    >
      <path className="sb-rim" d="M18 91H110" stroke="currentColor" strokeWidth="5.5" strokeLinecap="round" />
      <path
        className="sb-bowl"
        d="M32 96H96C96 96 94 104 88 108H40C34 104 32 96 32 96Z"
        fill="currentColor"
      />
      <path
        className="sb-dome"
        d="M30 84C30 48 45 22 64 22C83 22 98 48 98 84"
        stroke="#C85A32"
        strokeWidth="6.5"
        strokeLinecap="round"
        pathLength={1}
      />
      <path
        className="sb-route"
        d="M52 58C52 42 76 70 76 54"
        stroke="currentColor"
        strokeWidth="6.5"
        strokeLinecap="round"
        pathLength={1}
      />
      <circle className="sb-node-l" cx="52" cy="58" r="8.5" fill="#C85A32" />
      <circle className="sb-node-r" cx="76" cy="54" r="8.5" fill="currentColor" />
    </svg>
  );
}
