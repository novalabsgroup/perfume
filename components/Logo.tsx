type Props = { className?: string; withWordmark?: boolean };

/** The H stems, with an orbit for the hours passing around them. */
export const MONOGRAM = {
  viewBox: "0 0 48 32",
  stems: "M17 7v18M31 7v18M17 16h14",
  orbit: { cx: 24, cy: 16, rx: 21, ry: 6.2, rotate: -16 },
};

export function Monogram({ className }: { className?: string }) {
  const { cx, cy, rx, ry, rotate } = MONOGRAM.orbit;
  return (
    <svg className={className} viewBox={MONOGRAM.viewBox} fill="none" aria-hidden="true">
      <defs>
        {/* Break the orbit where it passes behind the right stem, so it reads as woven. */}
        <mask id="horae-orbit-mask">
          <rect width="48" height="32" fill="white" />
          <rect x="28.6" y="6" width="4.8" height="5.4" fill="black" />
        </mask>
      </defs>
      <path d={MONOGRAM.stems} stroke="currentColor" strokeWidth="1.7" strokeLinecap="square" />
      <ellipse
        cx={cx}
        cy={cy}
        rx={rx}
        ry={ry}
        transform={`rotate(${rotate} ${cx} ${cy})`}
        stroke="currentColor"
        strokeWidth="0.9"
        mask="url(#horae-orbit-mask)"
      />
    </svg>
  );
}

export default function Logo({ className, withWordmark = false }: Props) {
  return (
    <span className={`logo ${className ?? ""}`}>
      <Monogram className="logo__mark" />
      {withWordmark && <span className="logo__word">HORAE</span>}
    </span>
  );
}
