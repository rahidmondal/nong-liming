interface ToneDiagramProps {
  type: string;
  compact?: boolean;
}

const TONE_COLORS: Record<string, string> = {
  mid: 'var(--chart-1)',
  low: 'var(--chart-2)',
  falling: 'var(--chart-3)',
  high: 'var(--chart-4)',
  rising: 'var(--primary)',
};

const TONE_PATHS: Record<string, string> = {
  mid: 'M 10,30 L 110,30',
  low: 'M 10,25 C 40,25 70,40 110,45',
  falling: 'M 10,20 C 30,15 50,15 65,20 C 80,25 95,40 110,48',
  high: 'M 10,40 C 40,35 70,20 110,15',
  rising: 'M 10,25 C 30,35 50,40 65,38 C 80,35 95,22 110,15',
};

const GRID = [15, 30, 45];

const PITCH_LABELS = [
  { y: 18, label: 'H' },
  { y: 33, label: 'M' },
  { y: 48, label: 'L' },
];

export function ToneDiagram({ type, compact = false }: ToneDiagramProps) {
  const color = TONE_COLORS[type] ?? 'var(--muted-foreground)';
  const path = TONE_PATHS[type] ?? TONE_PATHS.mid;

  return (
    <svg
      viewBox="0 0 120 60"
      className={compact ? 'w-full h-full' : 'w-full h-12'}
      aria-label={`${type} tone contour`}
      role="img"
    >
      {GRID.map(y => (
        <line
          key={y}
          x1="10"
          y1={y}
          x2="110"
          y2={y}
          stroke="var(--muted-foreground)"
          strokeOpacity={compact ? 0.25 : 0.15}
          strokeDasharray="2"
        />
      ))}
      {!compact &&
        PITCH_LABELS.map(({ y, label }) => (
          <text key={label} x="1" y={y} fontSize="8" fill="var(--muted-foreground)">
            {label}
          </text>
        ))}
      <path d={path} fill="none" stroke={color} strokeWidth={compact ? 5 : 2.5} strokeLinecap="round" />
      <circle
        cx={/M\s*([\d.]+)/.exec(path)?.[1] ?? '10'}
        cy={/M\s*[\d.]+,([\d.]+)/.exec(path)?.[1] ?? '30'}
        r={compact ? 5 : 3}
        fill={color}
      />
    </svg>
  );
}
