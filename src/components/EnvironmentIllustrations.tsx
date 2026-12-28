interface InteriorCoffeePersonProps {
  transform: string;
  lookUp?: boolean;
}

export function InteriorCoffeePerson({ transform, lookUp = false }: InteriorCoffeePersonProps) {
  return (
    <g transform={transform} aria-hidden="true">
      {/* Soft contact shadow & floor line */}
      <ellipse cx={-2} cy={84} rx={36} ry={2.4} fill="#e2e8f0" />
      <line x1={-46} y1={84} x2={44} y2={84} stroke="#cbd5e1" strokeWidth={1} strokeLinecap="round" />

      {/* Small interior potted plant for cozy scale */}
      <g>
        <path
          d="M -37 64 C -42 54 -47 50 -44 42 C -39 46 -36 54 -37 64 Z"
          fill="#bbf7d0"
          stroke="#166534"
          strokeWidth={0.9}
          strokeLinejoin="round"
        />
        <path
          d="M -36 64 C -38 51 -36 41 -33 34 C -29 41 -31 53 -36 64 Z"
          fill="#86efac"
          stroke="#166534"
          strokeWidth={0.9}
          strokeLinejoin="round"
        />
        <path
          d="M -35 64 C -30 56 -26 53 -25 46 C -29 49 -33 55 -35 64 Z"
          fill="#bbf7d0"
          stroke="#166534"
          strokeWidth={0.9}
          strokeLinejoin="round"
        />
        {/* Terracotta pot */}
        <path
          d="M -41.5 67 L -30.5 67 L -32.2 83.5 C -32.3 83.8 -32.6 84 -33 84 L -39 84 C -39.4 84 -39.7 83.8 -39.8 83.5 Z"
          fill="#fed7aa"
          stroke="#9a3412"
          strokeWidth={0.95}
          strokeLinejoin="round"
        />
        <rect
          x={-42.5}
          y={63.5}
          width={13}
          height={3.6}
          rx={1}
          fill="#fdba74"
          stroke="#9a3412"
          strokeWidth={0.95}
        />
      </g>

      {/* Mid-century wooden lounge armchair (back layer) */}
      <path d="M -21 61 L -26 83.5" fill="none" stroke="#92400e" strokeWidth={2.8} strokeLinecap="round" />
      <path d="M 7 62 L 10.5 83.5" fill="none" stroke="#92400e" strokeWidth={2.8} strokeLinecap="round" />
      <path d="M -16 62 L -20 83.5" fill="none" stroke="#78350f" strokeWidth={1.8} strokeLinecap="round" strokeOpacity={0.55} />
      <path d="M 11 62 L 14 83.5" fill="none" stroke="#78350f" strokeWidth={1.8} strokeLinecap="round" strokeOpacity={0.55} />
      <path d="M -26 30 L -19 61 L 11 61" fill="none" stroke="#92400e" strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" />

      {/* Plush back cushion */}
      <path
        d="M -25 32 C -26 29 -21 27 -18 30 L -10 53 L -19 56 Z"
        fill="#e2e8f0"
        stroke="#475569"
        strokeWidth={1.1}
        strokeLinejoin="round"
      />
      <path
        d="M -22 36 L -16 51"
        fill="none"
        stroke="#94a3b8"
        strokeWidth={0.8}
        strokeLinecap="round"
        strokeOpacity={0.65}
      />

      {/* Soft sky lumbar pillow */}
      <path
        d="M -17 44 C -14 41 -10 42 -9 46 L -7 53 C -7 55 -10 56 -13 55 Z"
        fill="#bae6fd"
        stroke="#0369a1"
        strokeWidth={0.9}
        strokeLinejoin="round"
      />

      {/* Plush seat cushion */}
      <path
        d="M -20 53 L 11 53 C 14 53 15 55.5 14.5 58 C 14 60 12 61 9 61 L -17 61 C -20 61 -22 58.5 -21.5 56 C -21 54.2 -20.8 53 -20 53 Z"
        fill="#cbd5e1"
        stroke="#475569"
        strokeWidth={1.1}
        strokeLinejoin="round"
      />

      {/* Far leg (for depth) */}
      <path
        d="M -4 53 C 4 52 10 51 15 53 C 18 54 20 60 22 69 L 25 79 L 20 79.5 L 15.5 64 C 14.5 60 12 58 6 58 L -6 58 Z"
        fill="#1e293b"
      />
      {/* Far sneaker */}
      <path
        d="M 19.5 79 L 25.5 78.5 C 28 79.5 31 80.5 31.8 82.5 C 32 83.2 31.5 83.8 30.5 83.8 L 19 83.8 C 18.5 83.8 18.3 83.2 18.5 82.2 Z"
        fill="#e2e8f0"
        stroke="#334155"
        strokeWidth={0.95}
        strokeLinejoin="round"
      />
      <line x1={18.8} y1={82.4} x2={31.5} y2={82.4} stroke="#475569" strokeWidth={0.9} />

      {/* Near leg (relaxed forward) */}
      <path
        d="M -11 50 C -3 50 7 49.5 16 51.5 C 20 52.5 22 56 24 63 L 29.5 78.5 L 23.8 79.5 L 17.5 62 C 16.5 59 14.5 58.2 10 58.2 L -11 58.2 C -14 58 -15.5 55 -14 52 Z"
        fill="#334155"
        stroke="#0f172a"
        strokeWidth={1.05}
        strokeLinejoin="round"
      />
      <path
        d="M 2 52.5 C 9 52.2 15 53 18 55"
        fill="none"
        stroke="#64748b"
        strokeWidth={0.85}
        strokeLinecap="round"
      />
      <rect x={23.6} y={76.8} width={6.2} height={2.4} rx={0.8} fill="#475569" stroke="#0f172a" strokeWidth={0.75} transform="rotate(-10 26.7 78)" />
      <path d="M 24.4 79 L 29 78.2 L 29.4 80.3 L 24.8 81 Z" fill="#fef3c7" />
      <path
        d="M 24 80 L 29.8 79 C 33 80 36.2 80.8 37.5 82.4 C 37.9 83.2 37.4 83.8 36.4 83.8 L 23.8 83.8 C 23 83.8 22.8 83.1 23 82.1 Z"
        fill="#ffffff"
        stroke="#334155"
        strokeWidth={1}
        strokeLinejoin="round"
      />
      <path d="M 23.3 82.5 L 37.2 82.5" stroke="#0f172a" strokeWidth={1} strokeLinecap="round" />
      <path d="M 30 80 L 31.8 81.2" stroke="#94a3b8" strokeWidth={0.8} strokeLinecap="round" />

      {/* Cozy knit sweater torso */}
      <path
        d="M -14 27 C -10 26.5 -6 29 -4 34 L -1 47 C 0 51 -1.5 54 -5 55.5 L -14 55.5 C -17 53 -19 46 -18.5 38 C -18 32 -16.5 28 -14 27 Z"
        fill="#fed7aa"
        stroke="#7c2d12"
        strokeWidth={1.1}
        strokeLinejoin="round"
      />
      <path d="M -14.2 27.6 C -11.8 29.5 -9 29.6 -7.2 28.1" fill="none" stroke="#9a3412" strokeWidth={1} strokeLinecap="round" />
      <path d="M -14.5 52.8 C -10 53.6 -5 53.4 -1.5 51.8" fill="none" stroke="#c2410c" strokeWidth={0.9} strokeLinecap="round" strokeOpacity={0.75} />

      {/* Neck */}
      <path
        d="M -13.2 27.5 L -12.6 22.5 L -8.6 23.2 L -8.2 28.3 Z"
        fill="#fde8d7"
        stroke="#7c2d12"
        strokeWidth={0.85}
        strokeLinejoin="round"
      />

      {/* Head (tilts upward when lookUp is true) */}
      <g transform={lookUp ? 'rotate(-30 -10.5 22.5)' : undefined}>
        {/* Back hair volume */}
        <path
          d="M -16.5 22 C -21 20 -22.5 14 -19 10 C -17 7.5 -12.5 6.8 -8.5 8.5 C -5.5 9.8 -4.5 12.2 -5.5 14.5 L -16.5 22 Z"
          fill="#3f2e21"
        />

        {/* Head in soft 3/4 profile facing right */}
        <path
          d="M -15.5 16.5 C -15.5 12 -12 9 -8 9.6 C -4.6 10.2 -3.2 13 -3.5 15.6 C -3.5 16.6 -2.4 17.5 -2.6 18.4 C -2.8 19 -3.9 19.1 -4.1 19.6 C -4.4 21.8 -6 24 -9 24 C -12.5 24 -15.5 21 -15.5 16.5 Z"
          fill="#fde8d7"
          stroke="#7c2d12"
          strokeWidth={1}
          strokeLinejoin="round"
        />
        {/* Hair front wave & crown */}
        <path
          d="M -16.2 17 C -16.5 11.5 -12.5 7.5 -7.5 8.3 C -4.2 8.8 -2.8 11.2 -3.2 13.4 C -5.2 12.3 -7.8 12.2 -10.4 13.4 C -11.5 14 -12 15.8 -12.2 17.5 C -13.2 17 -14.2 16.8 -15.1 17.6 Z"
          fill="#3f2e21"
          stroke="#291d14"
          strokeWidth={0.7}
          strokeLinejoin="round"
        />
        {/* Hair highlight */}
        <path d="M -13.2 10.8 C -10.5 9.3 -7.5 9.4 -5.8 10.4" fill="none" stroke="#78583e" strokeWidth={0.9} strokeLinecap="round" strokeOpacity={0.75} />
        {/* Small ear */}
        <path d="M -12.5 16.8 C -14 16.8 -14.1 19.5 -12.3 19.7" fill="#fde8d7" stroke="#7c2d12" strokeWidth={0.8} />
        {/* Rosy blush */}
        <ellipse cx={-6.8} cy={19.4} rx={1.9} ry={1.1} fill="#fb7185" fillOpacity={0.32} />
        {/* Eyebrow */}
        <path d="M -9.2 14.3 Q -7.2 13.6 -5.4 14.3" fill="none" stroke="#3f2e21" strokeWidth={0.75} strokeLinecap="round" />
        {/* Eye: gently open gazing upward when lookUp, peacefully closed otherwise */}
        {lookUp ? (
          <g>
            <ellipse cx={-6.9} cy={16.1} rx={1.35} ry={1.05} fill="#ffffff" stroke="#291d14" strokeWidth={0.75} />
            <circle cx={-6.4} cy={15.65} r={0.65} fill="#291d14" />
          </g>
        ) : (
          <path d="M -8.8 16.6 Q -7.2 15.6 -5.6 16.6" fill="none" stroke="#291d14" strokeWidth={1} strokeLinecap="round" />
        )}
        {/* Serene smile */}
        <path d="M -6.6 21.1 Q -5 22.1 -4 21" fill="none" stroke="#7c2d12" strokeWidth={0.85} strokeLinecap="round" />
      </g>

      {/* Curved wooden chair armrest */}
      <path
        d="M -21 48 L 8.5 46.8 C 11 46.8 12.2 48.2 11.8 50 L 10.5 52.5"
        fill="none"
        stroke="#b45309"
        strokeWidth={2.7}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M -21 48 L 8.5 46.8"
        fill="none"
        stroke="#d97706"
        strokeWidth={0.9}
        strokeLinecap="round"
        strokeOpacity={0.7}
      />

      {/* Sweater sleeve & arm holding mug */}
      <path
        d="M -11.5 32 C -9 38 -5 42 -1.5 42 C 2 42 5.5 38 7.5 34.5 L 10.5 36.2 C 7.5 41.5 3 46.5 -2.2 46.5 C -8 46.5 -12.8 41.8 -14.8 34.5 Z"
        fill="#fed7aa"
        stroke="#7c2d12"
        strokeWidth={1.05}
        strokeLinejoin="round"
      />
      <line x1={6.6} y1={35.2} x2={9.8} y2={37} stroke="#c2410c" strokeWidth={0.9} strokeLinecap="round" />

      {/* Hand gripping the ceramic mug */}
      <path
        d="M 7.5 34.2 C 8.5 31.8 10.6 31.4 11.6 32.8 C 12.4 33.8 11.6 35.8 9.8 36.6 Z"
        fill="#fde8d7"
        stroke="#7c2d12"
        strokeWidth={0.85}
        strokeLinejoin="round"
      />

      {/* Stoneware coffee mug */}
      <g>
        <path
          d="M 15.8 29.2 C 18.8 29.2 18.8 34.2 15.8 34.2"
          fill="none"
          stroke="#7c2d12"
          strokeWidth={1.2}
          strokeLinecap="round"
        />
        <rect
          x={8.6}
          y={27.4}
          width={7.4}
          height={8.2}
          rx={1.5}
          fill="#fffbeb"
          stroke="#7c2d12"
          strokeWidth={1}
        />
        <rect x={8.9} y={30.4} width={6.8} height={2.3} fill="#ea580c" fillOpacity={0.8} />
        <ellipse cx={12.3} cy={27.6} rx={3.4} ry={0.9} fill="#451a03" />
        <path d="M 8.6 31.3 Q 10.8 31.1 11.2 32.3 Q 10.8 33.5 8.6 33.4" fill="#fde8d7" stroke="#7c2d12" strokeWidth={0.75} />
      </g>

      {/* Delicate rising steam curls */}
      <path
        d="M 10.3 24.4 C 8.8 21.6 11.6 19.6 10.2 16.5"
        fill="none"
        stroke="#94a3b8"
        strokeWidth={1.05}
        strokeLinecap="round"
        strokeOpacity={0.85}
      />
      <path
        d="M 13.4 24 C 15.2 21 12.2 18.5 13.8 14.8"
        fill="none"
        stroke="#94a3b8"
        strokeWidth={1.05}
        strokeLinecap="round"
        strokeOpacity={0.75}
      />
      <path
        d="M 16.2 23.2 C 17.4 21.2 15.4 19.6 16.5 17.5"
        fill="none"
        stroke="#cbd5e1"
        strokeWidth={0.9}
        strokeLinecap="round"
      />
    </g>
  );
}

interface ExteriorSunCloudProps {
  transform: string;
}

export function ExteriorSunCloud({ transform }: ExteriorSunCloudProps) {
  return (
    <g transform={transform} aria-hidden="true">
      {/* Sun rays */}
      {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => {
        const rad = (deg * Math.PI) / 180;
        const sx = 14 + Math.cos(rad) * 14.5;
        const sy = -10 + Math.sin(rad) * 14.5;
        const ex = 14 + Math.cos(rad) * 20;
        const ey = -10 + Math.sin(rad) * 20;
        return (
          <line
            key={deg}
            x1={sx.toFixed(1)}
            y1={sy.toFixed(1)}
            x2={ex.toFixed(1)}
            y2={ey.toFixed(1)}
            stroke="#d97706"
            strokeWidth={1.5}
            strokeLinecap="round"
          />
        );
      })}
      {/* Sun body */}
      <circle cx={14} cy={-10} r={11} fill="#fde68a" stroke="#d97706" strokeWidth={1.5} />
      {/* Cloud in foreground */}
      <path
        d="M -26 16 L 16 16 C 23 16 26 11 25 5 C 24 -1 18 -3 13 -1 C 12 -9 4 -14 -4 -11 C -10 -16 -21 -12 -22 -3 C -28 -2 -32 3 -31 9 C -30 13 -28 16 -26 16 Z"
        fill="#f8fafc"
        stroke="#475569"
        strokeWidth={1.5}
        strokeLinejoin="round"
      />
      <path
        d="M -22 12 L 14 12"
        fill="none"
        stroke="#cbd5e1"
        strokeWidth={1.2}
        strokeLinecap="round"
      />
    </g>
  );
}
