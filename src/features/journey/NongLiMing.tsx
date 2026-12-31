export type Outfit = 'festival' | 'guide' | 'host';

const BACKDROP: Record<Outfit, string> = {
  festival: '#fbe3e0',
  guide: '#dff1ec',
  host: '#fde7c8',
};

const SKIN = '#efc59c';
const SKIN_SHADE = '#e3b088';
const HAIR = '#3a2a1e';
const GOLD = '#e8b84a';

function Lantern() {
  return (
    <g transform="translate(156 46)">
      <path d="M0 -34V-10" stroke="#8a5a2b" strokeWidth="2" />
      <ellipse cy="8" rx="17" ry="19" fill="#d63a2f" />
      <path d="M-8 -9Q0 8 -8 25M8 -9Q0 8 8 25" stroke="#a82a22" strokeWidth="1.5" fill="none" />
      <rect x="-8" y="-13" width="16" height="5" rx="1" fill={GOLD} />
      <rect x="-8" y="23" width="16" height="5" rx="1" fill={GOLD} />
      <path d="M0 28V42M-3 42H3" stroke={GOLD} strokeWidth="2" />
    </g>
  );
}

function Body({ outfit }: { outfit: Outfit }) {
  const shoulders = 'M40 220Q40 150 100 145Q160 150 160 220Z';
  if (outfit === 'festival')
    return (
      <g>
        <path d={shoulders} fill="#b8282b" />
        <path d="M100 150V220" stroke={GOLD} strokeWidth="3" />
        <path d="M84 148Q100 157 116 148" stroke={GOLD} strokeWidth="4" fill="none" strokeLinecap="round" />
        {[168, 186, 204].map(y => (
          <circle key={y} cx="100" cy={y} r="3.4" fill={GOLD} />
        ))}
      </g>
    );
  if (outfit === 'guide')
    return (
      <g>
        <path d={shoulders} fill="#2f7d6d" />
        <path d="M84 148Q100 160 116 148" stroke="#f6f1e7" strokeWidth="4" fill="none" strokeLinecap="round" />
        <g transform="rotate(-12 139 189)">
          <rect x="126" y="168" width="26" height="42" rx="5" fill="#22313a" />
          <rect x="129" y="173" width="20" height="30" rx="2" fill="#bfe6da" />
          <rect x="132" y="178" width="12" height="4" rx="2" fill="#2f7d6d" />
          <rect x="135" y="186" width="11" height="4" rx="2" fill="#ffffff" />
        </g>
        <ellipse cx="134" cy="206" rx="9" ry="7" fill={SKIN} />
      </g>
    );
  return (
    <g>
      <path d={shoulders} fill="#f6f1e7" />
      <path d="M84 148L76 166M116 148L124 166" stroke="#c0392b" strokeWidth="5" strokeLinecap="round" />
      <path d="M72 164H128L134 220H66Z" fill="#c0392b" />
      <rect x="88" y="184" width="24" height="16" rx="4" fill="#a93226" />
      <circle cx="100" cy="174" r="4" fill={GOLD} />
    </g>
  );
}

function Face({ outfit }: { outfit: Outfit }) {
  return (
    <g>
      <rect x="88" y="128" width="24" height="22" rx="8" fill={SKIN_SHADE} />
      <ellipse cx="62" cy="99" rx="6" ry="9" fill={SKIN_SHADE} />
      <ellipse cx="138" cy="99" rx="6" ry="9" fill={SKIN_SHADE} />
      <ellipse cx="100" cy="95" rx="38" ry="42" fill={SKIN} />
      <path
        d="M62 100Q54 56 98 46Q146 48 140 98Q138 76 124 70Q112 60 96 66Q76 64 70 80Q64 88 62 100Z"
        fill={HAIR}
      />
      <path d="M96 66Q100 82 110 86" stroke={HAIR} strokeWidth="6" fill="none" strokeLinecap="round" />
      {outfit === 'host' && (
        <g>
          <path d="M60 80Q100 58 140 80L140 71Q100 49 60 71Z" fill="#f6f1e7" />
          <path d="M140 74L152 66L150 80Z" fill="#f6f1e7" />
          <path d="M60 80Q100 58 140 80" stroke="#c0392b" strokeWidth="2" fill="none" />
        </g>
      )}
      <path d="M81 89Q87 85 93 89M107 89Q113 85 119 89" stroke={HAIR} strokeWidth="2.6" fill="none" strokeLinecap="round" />
      <ellipse cx="88" cy="100" rx="4" ry="5" fill="#2b2118" />
      <ellipse cx="112" cy="100" rx="4" ry="5" fill="#2b2118" />
      <circle cx="89.5" cy="98" r="1.4" fill="#ffffff" />
      <circle cx="113.5" cy="98" r="1.4" fill="#ffffff" />
      <path d="M98 104Q100 110 103 108" stroke={SKIN_SHADE} strokeWidth="2" fill="none" strokeLinecap="round" />
      <path d="M89 115Q100 125 111 115" stroke="#a0442c" strokeWidth="3" fill="none" strokeLinecap="round" />
      <circle cx="77" cy="111" r="5" fill="#f2a48a" opacity=".6" />
      <circle cx="123" cy="111" r="5" fill="#f2a48a" opacity=".6" />
    </g>
  );
}

export function NongLiMing({
  outfit,
  className,
  label,
}: {
  outfit: Outfit;
  className?: string;
  label?: string;
}) {
  return (
    <svg
      viewBox="0 0 200 220"
      className={className}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      <circle cx="100" cy="110" r="96" fill={BACKDROP[outfit]} />
      {outfit === 'festival' && <Lantern />}
      <Body outfit={outfit} />
      <Face outfit={outfit} />
    </svg>
  );
}
