const STRIPES = Array.from({ length: 8 }, (_, i) => i);

function Sky() {
  return (
    <>
      <defs>
        <linearGradient id="street-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="var(--st-sky1)" />
          <stop offset="1" stopColor="var(--st-sky2)" />
        </linearGradient>
      </defs>
      <rect width="1400" height="400" fill="url(#street-sky)" />
      <circle cx="120" cy="62" r="24" fill="var(--st-sun)" />
      <g fill="var(--st-sun)" opacity="var(--st-stars)">
        <circle cx="260" cy="40" r="1.8" />
        <circle cx="400" cy="70" r="1.4" />
        <circle cx="520" cy="30" r="2" />
        <circle cx="700" cy="50" r="1.5" />
        <circle cx="860" cy="28" r="1.8" />
        <circle cx="1040" cy="60" r="1.4" />
        <circle cx="1150" cy="22" r="1.6" />
        <circle cx="330" cy="110" r="1.2" />
      </g>
      <g fill="var(--st-far)">
        <path d="M0 300V230H40V200H90V240H130V300Z" />
        <path d="M260 300V190H300V170H330V300Z" />
        <path d="M470 300V250Q480 215 498 205Q500 180 504 160Q508 180 510 205Q528 215 538 250V300Z" />
        <path d="M560 300V160H610V300ZM620 300V200H660V300Z" />
        <path d="M900 300V120H950V300ZM960 300V180H1010V300ZM1040 300V140H1090V300Z" />
      </g>
    </>
  );
}

function Track() {
  return (
    <g stroke="var(--st-trim)" strokeWidth="2">
      <rect x="700" y="112" width="20" height="270" fill="var(--st-concrete)" />
      <rect x="1000" y="112" width="20" height="270" fill="var(--st-concrete)" />
      <rect x="560" y="92" width="840" height="20" fill="var(--st-concrete)" />
      <path d="M560 106H1400" stroke="var(--st-trim)" strokeOpacity=".35" />
      <g transform="translate(600 62)">
        {[0, 92, 184].map(x => (
          <g key={x} transform={`translate(${String(x)} 0)`}>
            <rect width="88" height="30" rx="8" fill="var(--st-ivory)" />
            <rect y="20" width="88" height="5" fill="var(--st-plum)" stroke="none" />
            <rect x="8" y="6" width="16" height="10" rx="2" fill="var(--st-glass)" />
            <rect x="30" y="6" width="16" height="10" rx="2" fill="var(--st-glass)" />
            <rect x="52" y="6" width="16" height="10" rx="2" fill="var(--st-glass)" />
          </g>
        ))}
      </g>
    </g>
  );
}

function TempleGate() {
  return (
    <g stroke="var(--st-trim)" strokeWidth="2.4" strokeLinejoin="round">
      <rect x="52" y="215" width="72" height="165" fill="var(--st-courtyard)" />
      <path d="M72 330Q72 300 88 288Q104 300 104 330Z" fill="var(--st-gold)" />
      <path d="M84 290Q88 262 88 250Q88 262 92 290Z" fill="var(--st-gold)" />
      <rect x="66" y="330" width="44" height="10" fill="var(--st-ivory)" />
      <rect x="30" y="206" width="22" height="174" fill="var(--st-ivory)" />
      <rect x="124" y="206" width="22" height="174" fill="var(--st-ivory)" />
      <path d="M26 206H56L52 216H30ZM120 206H150L146 216H124Z" fill="var(--st-gold)" />
      <path d="M26 372H56V380H26ZM120 372H150V380H120Z" fill="var(--st-gold)" />
      <path d="M12 206Q60 176 88 120Q116 176 164 206Z" fill="var(--st-jade)" />
      <path d="M36 168Q70 146 88 96Q106 146 140 168Z" fill="var(--st-red)" />
      <path d="M52 132Q78 118 88 72Q98 118 124 132Z" fill="var(--st-jade)" />
      <path d="M84 74Q86 46 88 30Q90 46 92 74Z" fill="var(--st-gold)" />
      <path d="M12 206Q4 200 6 188Q12 196 18 198M164 206Q172 200 170 188Q164 196 158 198" fill="none" stroke="var(--st-gold)" strokeWidth="4" />
      <path d="M36 168Q28 162 30 152Q36 160 42 161M140 168Q148 162 146 152Q140 160 134 161" fill="none" stroke="var(--st-gold)" strokeWidth="3.5" />
      <path d="M88 150L94 158L88 166L82 158Z" fill="var(--st-gold)" />
    </g>
  );
}

function Market() {
  return (
    <g stroke="var(--st-trim)" strokeWidth="2.2" strokeLinejoin="round">
      <rect x="190" y="160" width="8" height="220" fill="var(--st-wood)" />
      <rect x="350" y="160" width="8" height="220" fill="var(--st-wood)" />
      {STRIPES.map(i => (
        <rect
          key={i}
          x={182 + i * 23.5}
          y="218"
          width="23.5"
          height="30"
          fill={i % 2 === 0 ? 'var(--st-red)' : 'var(--st-ivory)'}
          strokeWidth="1"
        />
      ))}
      <path
        d="M182 248q11.75 14 23.5 0q11.75 14 23.5 0q11.75 14 23.5 0q11.75 14 23.5 0q11.75 14 23.5 0q11.75 14 23.5 0q11.75 14 23.5 0q11.75 14 23.5 0Z"
        fill="var(--st-red)"
      />
      <rect x="198" y="322" width="152" height="12" fill="var(--st-wood)" />
      <path d="M206 334V380M342 334V380" />
      <path d="M210 322Q216 304 238 304Q260 304 266 322Z" fill="var(--st-basket)" />
      <path d="M280 322Q286 304 308 304Q330 304 336 322Z" fill="var(--st-basket)" />
      <g stroke="none">
        <circle cx="226" cy="302" r="8" fill="#f59e3b" />
        <circle cx="242" cy="298" r="8" fill="#f2b33d" />
        <circle cx="254" cy="304" r="7" fill="#f59e3b" />
        <circle cx="296" cy="301" r="8" fill="#6aa84f" />
        <circle cx="312" cy="297" r="8" fill="#84bf5c" />
        <circle cx="324" cy="304" r="7" fill="#d9534f" />
      </g>
      <rect x="220" y="344" width="44" height="32" fill="var(--st-basket)" />
      <rect x="284" y="350" width="44" height="26" fill="var(--st-basket)" />
    </g>
  );
}

function NoodleStall() {
  return (
    <g stroke="var(--st-trim)" strokeWidth="2.2" strokeLinejoin="round">
      <path d="M460 196V300" strokeWidth="4" />
      <path d="M380 226Q460 166 540 226Z" fill="var(--st-jade)" />
      <path d="M420 222Q440 182 460 172Q480 182 500 222" fill="none" stroke="var(--st-ivory)" strokeWidth="3" />
      <rect x="400" y="244" width="120" height="50" rx="4" fill="var(--st-glass)" fillOpacity=".85" />
      <g stroke="none">
        <ellipse cx="428" cy="282" rx="14" ry="5" fill="var(--st-ivory)" />
        <ellipse cx="460" cy="282" rx="14" ry="5" fill="var(--st-ivory)" />
        <path d="M494 262h14v22h-14z" fill="var(--st-gold)" />
      </g>
      <path d="M430 236q6-10 0-20M446 238q6-10 0-20" fill="none" stroke="var(--st-steam)" strokeWidth="3" />
      <rect x="392" y="330" width="136" height="40" rx="4" fill="var(--st-red)" />
      <circle cx="412" cy="372" r="12" fill="var(--st-ivory)" />
      <circle cx="508" cy="372" r="12" fill="var(--st-ivory)" />
      <path d="M584 268L552 380M584 268L616 380" strokeWidth="4" />
    </g>
  );
}

function Shophouse({ x, wall, shutters }: { x: number; wall: string; shutters: string }) {
  return (
    <g transform={`translate(${String(x)} 0)`} stroke="var(--st-trim)" strokeWidth="2.2" strokeLinejoin="round">
      <rect y="150" width="190" height="230" fill={wall} />
      <path d="M-6 140H196V154H-6Z" fill="var(--st-plum)" />
      <path d="M78 140Q95 120 112 140Z" fill="var(--st-gold)" />
      {[20, 75, 130].map(wx => (
        <g key={wx} transform={`translate(${String(wx)} 164)`}>
          <path d="M0 50V12Q20 -4 40 12V50Z" fill="var(--st-window)" />
          <path d="M-6 50V14H0V50ZM40 50V14H46V50Z" fill={shutters} />
        </g>
      ))}
      <path d="M6 222H184" strokeWidth="3" />
      <path d="M10 222V214M40 222V214M70 222V214M100 222V214M130 222V214M160 222V214" />
      <rect x="10" y="282" width="170" height="98" fill="var(--st-glass)" />
    </g>
  );
}

function Pharmacy() {
  return (
    <g stroke="var(--st-trim)" strokeWidth="1.8">
      <Shophouse x={630} wall="var(--st-wall1)" shutters="var(--st-jade)" />
      <path d="M650 312H800M650 346H800" strokeWidth="3" />
      <g stroke="none">
        {[660, 680, 700, 724, 748, 770].map((bx, i) => (
          <rect key={bx} x={bx} y={i % 2 ? 294 : 298} width="12" height={i % 2 ? 18 : 14} rx="2" fill={i % 3 === 0 ? '#e9f5ef' : i % 3 === 1 ? '#f7c66d' : '#c8453b'} />
        ))}
        {[664, 690, 716, 742, 768].map(bx => (
          <rect key={bx} x={bx} y="330" width="14" height="16" rx="2" fill="#e9f5ef" />
        ))}
      </g>
      <rect x="784" y="352" width="26" height="26" rx="4" fill="var(--st-cross)" />
      <path d="M797 357V373M789 365H805" stroke="#ffffff" strokeWidth="4" />
    </g>
  );
}

function CornerShop() {
  return (
    <g stroke="var(--st-trim)" strokeWidth="1.8">
      <Shophouse x={820} wall="var(--st-wall2)" shutters="var(--st-plum)" />
      <rect x="922" y="282" width="68" height="98" fill="var(--st-door)" />
      <path d="M956 282V380" />
      <path d="M940 296L955 288L970 296" fill="none" />
      <path d="M840 314H912M840 344H912" strokeWidth="3" />
      <g stroke="none">
        {[846, 864, 882, 898].map((bx, i) => (
          <rect key={bx} x={bx} y="298" width="12" height="16" rx="2" fill={i % 2 ? '#f7c66d' : '#9b51e0'} />
        ))}
        {[846, 864, 882, 898].map((bx, i) => (
          <rect key={bx} x={bx} y="328" width="12" height="16" rx="2" fill={i % 2 ? '#27635c' : '#f59e3b'} />
        ))}
      </g>
    </g>
  );
}

function CoffeeCart() {
  return (
    <g stroke="var(--st-trim)" strokeWidth="2.2" strokeLinejoin="round">
      <path d="M1076 196V268" strokeWidth="4" />
      <path d="M1016 228Q1076 180 1136 228Z" fill="var(--st-gold)" />
      <path d="M1046 226Q1060 196 1076 188Q1092 196 1106 226" fill="none" stroke="var(--st-plum)" strokeWidth="3" />
      <rect x="1030" y="312" width="92" height="54" rx="6" fill="var(--st-wood)" />
      <path d="M1044 300h12l-2 12h-8zM1066 300h12l-2 12h-8zM1088 300h12l-2 12h-8z" fill="var(--st-ivory)" />
      <path d="M1036 330H1116" stroke="var(--st-ivory)" strokeOpacity=".6" />
      <circle cx="1044" cy="368" r="11" fill="var(--st-ivory)" />
      <circle cx="1108" cy="368" r="11" fill="var(--st-ivory)" />
    </g>
  );
}

function PostKiosk() {
  return (
    <g stroke="var(--st-trim)" strokeWidth="2.2" strokeLinejoin="round">
      <path d="M1130 272H1202V284H1130Z" fill="var(--st-red)" />
      <rect x="1136" y="284" width="60" height="96" fill="var(--st-ivory)" />
      <rect x="1144" y="292" width="44" height="40" fill="var(--st-glass)" />
      <path d="M1136 346H1196" />
      <path d="M1206 380V318Q1206 300 1222 300Q1238 300 1238 318V380Z" fill="var(--st-red)" />
      <path d="M1212 326H1232" strokeWidth="3.5" />
      <path d="M1206 350H1238" stroke="var(--st-ivory)" strokeWidth="4" />
    </g>
  );
}

function Station() {
  return (
    <g stroke="var(--st-trim)" strokeWidth="2.2" strokeLinejoin="round">
      <rect x="1256" y="120" width="24" height="260" fill="var(--st-concrete)" />
      <path d="M1300 380L1400 160V214L1340 380Z" fill="var(--st-concrete)" />
      <path d="M1312 380L1400 186" stroke="var(--st-trim)" strokeOpacity=".4" />
      {[0, 1, 2, 3, 4, 5, 6].map(i => (
        <path key={i} d={`M${String(1312 + i * 13)} ${String(354 - i * 28)}h22`} strokeWidth="1.6" />
      ))}
      <path d="M1184 34Q1292 6 1400 34V120H1184Z" fill="var(--st-concrete)" />
      <path d="M1176 34Q1292 0 1408 34" fill="none" stroke="var(--st-jade)" strokeWidth="8" />
      <rect x="1196" y="98" width="200" height="14" fill="var(--st-glass)" />
    </g>
  );
}

function Ground() {
  return (
    <>
      <rect y="380" width="1400" height="26" fill="var(--st-ground)" />
      <path d="M0 380H1400" stroke="var(--st-trim)" strokeWidth="2" />
      <rect y="406" width="1400" height="8" fill="var(--st-curb)" />
      <rect y="414" width="1400" height="46" fill="var(--st-road)" />
      <path d="M0 438H1400" stroke="var(--st-line)" strokeWidth="3" strokeDasharray="28 22" />
      <g stroke="var(--st-trim)" strokeWidth="2">
        <path d="M172 380V250" strokeWidth="4" />
        <path d="M172 252Q180 240 194 244" fill="none" strokeWidth="3" />
        <circle cx="194" cy="248" r="5" fill="var(--st-window)" />
        <path d="M600 380q-6-16 0-22h20q6 6 0 22z" fill="var(--st-basket)" />
        <path d="M610 358q-14-20 -4-34q6 10 4 34zM610 358q12-22 4-36q-8 12-4 36z" fill="var(--st-jade)" />
      </g>
    </>
  );
}

export function StreetArt({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 1400 460" aria-hidden="true" className={className} preserveAspectRatio="xMidYMid slice">
      <Sky />
      <Track />
      <TempleGate />
      <Market />
      <NoodleStall />
      <Pharmacy />
      <CornerShop />
      <CoffeeCart />
      <PostKiosk />
      <Station />
      <Ground />
    </svg>
  );
}

export const STREET_PALETTE = [
  '[--st-sky1:#eadcff] [--st-sky2:#fdf4ea] [--st-far:#ddcdef] [--st-sun:#ffd98a] [--st-stars:0]',
  '[--st-ground:#eadfcf] [--st-curb:#cdb9a5] [--st-road:#6b5f73] [--st-line:#f7e7b5]',
  '[--st-wall1:#fff1dc] [--st-wall2:#f4e1f2] [--st-trim:#49305e] [--st-gold:#f7c66d] [--st-jade:#27635c]',
  '[--st-plum:#5b3a7a] [--st-red:#c8453b] [--st-ivory:#fffbed] [--st-glass:#cde6f0] [--st-concrete:#e6dfec]',
  '[--st-window:#f7e2a8] [--st-wood:#a8673c] [--st-basket:#c99a5b] [--st-steam:#ffffff] [--st-courtyard:#f3e6c9]',
  '[--st-door:#d7ecf3] [--st-cross:#1f8a5b]',
  '[.dark_&]:[--st-sky1:#1d1530] [.dark_&]:[--st-sky2:#3a2950] [.dark_&]:[--st-far:#2c2240] [.dark_&]:[--st-sun:#f3ead2] [.dark_&]:[--st-stars:1]',
  '[.dark_&]:[--st-ground:#2e2836] [.dark_&]:[--st-curb:#3b3345] [.dark_&]:[--st-road:#141218] [.dark_&]:[--st-line:#7a6a48]',
  '[.dark_&]:[--st-wall1:#4a3b52] [.dark_&]:[--st-wall2:#45344f] [.dark_&]:[--st-trim:#0f0b14] [.dark_&]:[--st-gold:#d9a74a] [.dark_&]:[--st-jade:#2f7a70]',
  '[.dark_&]:[--st-plum:#6b4a87] [.dark_&]:[--st-red:#a8413a] [.dark_&]:[--st-ivory:#e9e0cc] [.dark_&]:[--st-glass:#30506a] [.dark_&]:[--st-concrete:#4a4256]',
  '[.dark_&]:[--st-window:#f2c66b] [.dark_&]:[--st-wood:#7a4a2c] [.dark_&]:[--st-basket:#8c6a3e] [.dark_&]:[--st-steam:#cfc4dc] [.dark_&]:[--st-courtyard:#3c3346]',
  '[.dark_&]:[--st-door:#3c5a70] [.dark_&]:[--st-cross:#2fa36f]',
].join(' ');
