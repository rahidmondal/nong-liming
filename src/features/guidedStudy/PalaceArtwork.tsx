const ivory = '#FFFBED';
const gold = '#F7C66D';
const jade = '#27635C';
const plum = '#49305E';

function Pillar({ x, y = 0 }: { x: number; y?: number }) {
  return (
    <g transform={`translate(${String(x)} ${String(y)})`}>
      <path fill={ivory} d="M-4 142H4L6 203H-6Z" />
      <path fill="#CEAED4" stroke="none" d="M1 145H4L5 200H1Z" />
      <path fill={gold} d="M-8 140H8L5 153H-5ZM-7 194H7L9 203H-9Z" />
    </g>
  );
}

function Gable() {
  return (
    <>
      <path d="M-91 134Q-23 102 0 45Q23 102 91 134L86 142H-86Z" fill={jade} />
      <path fill={plum} stroke={gold} strokeWidth="3" d="M-55 128Q-20 104 0 71Q20 104 55 128Z" />
      <path
        fill={gold}
        stroke="none"
        d="M0 86Q-17 108 0 119Q17 108 0 86M-21 104Q-21 121 -3 121Q-9 108 -21 104M21 104Q21 121 3 121Q9 108 21 104M-34 117L-28 122L-34 126L-40 122ZM34 117L28 122L34 126L40 122Z"
      />
      <path fill={gold} d="M-4 50Q-2 32 9 26Q4 37 5 51Z" />
      {[false, true].map(right => (
        <g key={String(right)} transform={right ? 'scale(-1 1)' : undefined}>
          <path
            fill={gold}
            d="M-1 42Q-19 83 -38 91L-43 80Q-45 94 -57 105L-64 93Q-63 109 -83 119L-97 107Q-96 135 -79 135Q-26 111 3 51Z"
          />
          <path fill="none" d="M-87 123Q-83 130 -70 122Q-22 92 0 49" stroke={ivory} strokeWidth="3" />
        </g>
      ))}
      <path d="M-84 134H84" stroke={gold} strokeWidth="4" />
    </>
  );
}

export function PalaceArtwork({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 320 260"
      fill="none"
      aria-hidden="true"
      className={className}
      stroke={plum}
      strokeWidth="2.6"
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      <ellipse cx="159" cy="229" rx="148" ry="22" fill="#351A51" opacity=".32" stroke="none" />
      <path
        fill="#FFE6A0"
        stroke="none"
        d="M50 31Q51 44 61 45Q51 46 50 60Q48 46 38 45Q48 44 50 31M270 45Q271 56 280 58Q271 59 270 70Q268 59 259 58Q268 56 270 45M241 21L246 28L241 35L236 28Z"
      />
      <g transform="matrix(1 .085 0 1 125 10)">
        <path d="M-112 219L-39 184H182V196L112 231H-112Z" fill="#BE9ECF" />
        <path d="M-112 219H112V231H-112Z" fill={ivory} />
        <path d="M-112 219L-39 184H182L112 219Z" fill="#E5D2E8" />
        <path d="M-102 211H102L170 179V189L102 221H-102Z" fill={gold} />
        <path d="M-97 201L-34 171H161V182L97 213H-97Z" fill="#CEAED4" />
        <path d="M-97 201H97V213H-97Z" fill={ivory} />
        <path d="M-97 201L-34 171H161L97 201Z" fill="#E5D2E8" />
        <path d="M58 127L136 95V171L58 198Z" fill="#8865B1" />
        <path d="M-65 136H65V196H-65Z" fill="#F0DCEF" />
        {[-44, 44].map(x => (
          <g key={x} transform={`translate(${String(x)} 0)`}>
            <path d="M-11 158L0 144L11 158V190H-11Z" fill={gold} />
            <path d="M-5 162L0 155L5 162V185H-5Z" fill={plum} />
          </g>
        ))}
        <path d="M-26 201V167Q-26 152 0 135Q26 152 26 167V201Z" fill={gold} />
        <path d="M-17 201V167Q-17 158 0 146Q17 158 17 167V201Z" fill={plum} />
        <path d="M0 159V199M-6 176V184M6 176V184" stroke={gold} />
        {[-75, -29, 29, 75].map(x => (
          <Pillar key={x} x={x} />
        ))}
        {[1, 2, 3].map(i => (
          <Pillar key={i} x={75 + i * 19} y={-i * 9} />
        ))}
        <path d="M-27 201H27L44 231H-44Z" fill={ivory} />
        <path d="M-32 210H32M-37 220H37" />
        <path d="M-46 229L-30 200M46 229L30 200" stroke={gold} strokeWidth="5" />
        <path fill={jade} d="M75 131L150 96V111L75 144Z" />
        <path d="M-91 130L-24 99Q31 77 66 15Q87 76 151 98L164 84Q161 106 152 108L85 140Z" fill={gold} />
        <path fill="#D47765" d="M0 47L67 15Q90 70 150 101L84 133Z" />
        <path d="M62 118L129 86L140 94L74 126Z" fill={jade} stroke={gold} />
        <path fill="#ED9E82" d="M18 28L55 10Q77 67 133 86L96 104Z" />
        <path d="M54 10Q73 58 126 83L137 71Q137 93 125 94L95 108L86 101Z" fill={gold} />
        <path fill="#D47765" d="M18 28L54 10Q76 65 122 86L87 103Z" />
        <path d="M35 25Q53 69 100 94M46 20Q64 65 111 89" stroke="#F7A581" strokeWidth="4" />
        <path d="M18 28L54 10" stroke={gold} strokeWidth="7" />
        <g transform="translate(18 -13) scale(.88 .88)">
          <Gable />
        </g>
        <Gable />
      </g>
    </svg>
  );
}
