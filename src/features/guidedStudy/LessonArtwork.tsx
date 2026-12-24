import type { Mission } from './missionTypes';

const ink = '#49305E';
const ivory = '#FFFBED';
const gold = '#F7C66D';
const honey = '#DE884D';
const coral = '#ED9E82';
const red = '#D47765';
const lilac = '#BBA3D0';
const purple = '#8865B1';
const jade = '#43826B';
const mint = '#87C7AD';

function Blossom({ transform }: { transform: string }) {
  return (
    <g transform={transform} fill={ivory} strokeWidth="2.4">
      <path d="M-8 -7C-15 -22 9 -25 8 -8C23 -14 25 6 12 6C20 19 1 24 -2 11C-12 23 -25 9 -13 3C-27 -3 -17 -15 -8 -7Z" />
      <circle r="5.5" fill={gold} stroke="none" />
    </g>
  );
}

function Garden() {
  return (
    <>
      <path fill="#FFEAC1" stroke="none" d="M35 143V103A85 85 0 0 1 205 103V143Z" />
      <path
        fill={ivory}
        stroke="none"
        d="M30 83Q30 72 42 72C47 55 68 58 70 72Q81 72 83 83ZM154 63Q154 52 168 52C171 32 197 34 198 51Q212 50 213 63Z"
      />
      <path
        fill={gold}
        stroke="none"
        d="M35 30Q37 43 46 44Q37 46 35 58Q33 46 24 44Q33 42 35 30M215 72Q216 81 224 83Q216 84 215 94Q213 84 206 83Q213 81 215 72"
      />
      <ellipse cx="120" cy="151" rx="105" ry="13" fill="#DBC7E9" stroke="none" />
      <ellipse cx="120" cy="152" rx="76" ry="7" fill={purple} opacity=".4" stroke="none" />
      {[false, true].map(right => (
        <g key={String(right)} transform={right ? 'translate(240 4) scale(-1 1)' : 'translate(0 -1)'} strokeWidth="2.5">
          <path fill={jade} d="M54 147Q36 127 41 94Q62 101 69 145Z" />
          <path fill={mint} d="M54 147Q24 143 17 111Q48 111 54 147Z" />
          <path d="M35 129L53 147M49 113L58 139" />
        </g>
      ))}
    </>
  );
}

function Elephant() {
  return (
    <g fill={lilac}>
      <path d="M-30 16C-50 -8 -82 8 -73 44C-68 70 -41 70 -30 47M30 16C50 -8 82 8 73 44C68 70 41 70 30 47" />
      <path
        stroke="none"
        fill="#F8B59F"
        d="M-32 33C-53 10 -73 19 -62 42Q-51 63 -32 45M32 33C53 10 73 19 62 42Q51 63 32 45"
      />
      <path fill={purple} d="M-31 59Q-49 75 -44 99Q-44 106 -36 106H36Q44 106 44 99Q49 75 31 59Z" />
      <path d="M-31 80L-32 98Q-33 107 -25 107H-15Q-7 107 -8 99V84M31 80L32 98Q33 107 25 107H15Q7 107 8 99V84" />
      <path fill="#CEB8E5" d="M-40 34Q-38 -3 0 -3Q38 -3 40 34C50 66 29 79 7 76H-7C-29 79 -50 66 -40 34Z" />
      <path
        stroke="none"
        fill={coral}
        d="M-36 55a9 6 0 1 0 18 0a9 6 0 1 0 -18 0M18 55a9 6 0 1 0 18 0a9 6 0 1 0 -18 0"
      />
      <path fill="#CEB8E5" d="M-10 55V75C-10 102 22 100 27 78Q28 69 19 70C13 70 16 79 10 78Q8 77 10 55" />
      <path strokeWidth="2.3" d="M-9 63L-2 64M-9 71L-3 72M-26 44Q-21 36 -16 44M16 44Q21 36 26 44" />
      <path fill={jade} d="M-31 8Q0 -12 31 8Q22 22 0 29Q-22 22 -31 8Z" />
      <path d="M-22 7L0 20L22 7" stroke={gold} strokeWidth="4" />
      <path fill={gold} d="M0 1L8 11L0 21L-8 11Z" strokeWidth="2.4" />
    </g>
  );
}

function Greetings() {
  return (
    <>
      <g transform="translate(108 46)">
        <Elephant />
      </g>
      <path
        fill={ivory}
        transform="translate(4 -5)"
        d="M168 51C142 20 189 5 210 22C228 38 212 59 188 56L168 59L174 54Z"
      />
      <path
        fill={red}
        stroke="none"
        transform="translate(4 -5)"
        d="M190 47C153 24 187 21 190 33C196 20 224 26 190 47Z"
      />
      <Blossom transform="translate(57 143) scale(.78)" />
    </>
  );
}

function Family() {
  return (
    <>
      <g transform="translate(92 43)">
        <Elephant />
      </g>
      <g transform="translate(176 89) scale(-.64 .64)" strokeWidth="4.8">
        <Elephant />
      </g>
      <path transform="translate(6 -9)" fill={coral} d="M172 66C129 43 163 27 172 45C181 26 210 45 172 66Z" />
      <Blossom transform="translate(42 144) scale(.7)" />
    </>
  );
}

function Coin({ transform }: { transform: string }) {
  return (
    <g transform={transform}>
      <circle r="30" fill={honey} />
      <circle cy="-3" r="28" fill={gold} />
      <circle cy="-3" r="21" stroke={honey} strokeWidth="2" />
      <path d="M-6 -15H2C13 -15 13 -4 3 -4H-6H3C15 -4 13 9 2 9H-6ZM0 -19V13" />
      <path d="M-21 -14Q-18 -21 -10 -24" stroke={ivory} />
    </g>
  );
}

function Money() {
  return (
    <>
      <path
        fill={jade}
        d="M87 64L76 40Q102 24 127 35Q141 41 155 38L144 66C159 78 184 101 176 127Q171 150 138 151H89Q57 151 54 123Q51 98 87 64Z"
      />
      <path fill={mint} stroke="none" d="M90 70L120 69Q88 113 114 143Q61 152 62 115Q64 92 90 70Z" />
      <path d="M88 67L78 82M100 66L97 76M137 64L147 80M98 41L105 58M133 46L129 58" />
      <rect x="81" y="55" width="68" height="13" rx="6.5" fill={gold} />
      <path
        fill={coral}
        d="M59 103L78 114L95 100L113 114L130 100L146 114L171 101L176 118L147 132L130 119L113 132L95 119L78 132L55 120Z"
      />
      <path stroke={gold} d="M151 65Q175 72 172 90" strokeWidth="6" />
      <Coin transform="translate(164 121) rotate(13)" />
      <Coin transform="translate(76 137) rotate(-14) scale(.72)" />
    </>
  );
}

function Food() {
  return (
    <>
      <path fill={gold} d="M118 94L186 21Q191 17 194 22L125 101ZM129 104L210 39Q215 37 216 43L136 110Z" />
      <path stroke={red} strokeWidth="4" d="M78 63C61 44 87 45 77 30M100 52C90 41 103 39 102 30" />
      <rect x="88" y="133" width="64" height="19" rx="7" fill={jade} />
      <ellipse cx="120" cy="94" rx="75" ry="19" fill={honey} />
      <path fill={gold} d="M62 95Q62 80 80 80C87 63 102 65 109 70Q133 46 150 75Q176 71 181 96Z" />
      <path d="M118 83Q137 51 155 94M131 85Q137 73 144 89" stroke={ivory} strokeWidth="5" />
      <path fill={ivory} d="M71 98C63 82 81 85 83 71C87 54 120 56 119 77Q131 91 117 99Z" />
      <circle fill={gold} cx="100" cy="80" r="12" />
      <path fill={mint} d="M146 90A24 24 0 0 1 185 63Z" />
      <path stroke={ivory} strokeWidth="2" d="M164 75L152 69M164 75L165 61M164 75L177 66" />
      <path fill={red} d="M117 99Q142 94 157 80C173 69 183 90 155 96L134 101Z" />
      <path stroke={jade} strokeWidth="5" d="M170 79Q180 74 185 80" />
      <path fill={ivory} d="M45 94Q120 105 195 94Q184 144 120 144Q56 144 45 94Z" />
      <path fill={mint} d="M48 103Q120 115 192 103L186 114Q120 126 54 114Z" />
      <path d="M82 124Q120 135 158 124" stroke={jade} />
      <Blossom transform="translate(187 142) scale(.77)" />
    </>
  );
}

function Drinks() {
  return (
    <>
      <path fill={mint} d="M123 71L151 16L162 22L135 74Z" />
      <path fill={ivory} d="M75 60L85 143Q86 154 123 153Q160 154 161 143L171 60Z" />
      <path fill={coral} stroke="none" d="M81 77H165L157 142Q125 152 89 142Z" />
      <path fill="#954F53" stroke="none" d="M81 75H165L161 103Q147 126 122 108T85 109Z" />
      <path fill="#F9CAA4" stroke={red} d="M90 84L107 72L120 89L103 101ZM131 75L153 80L148 99L126 95Z" />
      <path fill={ivory} d="M76 57Q80 34 113 42Q149 35 169 57Z" />
      <rect fill={jade} x="67" y="54" width="110" height="16" rx="7" />
      <path d="M78 60H120M94 110L97 135" stroke={ivory} />
      <circle fill={jade} cx="125" cy="114" r="23" />
      <Blossom transform="translate(125 114) scale(.84)" />
      <g transform="translate(71 134) rotate(-30)" fill="#9E6057">
        <ellipse rx="15" ry="20" />
        <path d="M0 -19C-13 -4 10 4 0 19" />
      </g>
      <Blossom transform="translate(172 140)" />
    </>
  );
}

function TukTuk() {
  return (
    <>
      <path d="M48 131V47H168L193 129Z" fill={ivory} />
      <path d="M59 58H123V117H59ZM133 58H161L176 94H133Z" fill="#C9E9DB" />
      <path d="M139 80L151 67M153 79L158 74" stroke={ivory} strokeWidth="5" />
      <path d="M116 45V112M59 87H112M142 98L137 86L144 84" strokeWidth="5" />
      <rect x="50" y="93" width="56" height="18" rx="7" fill={red} />
      <path d="M35 51Q34 31 61 31H148Q169 31 180 51Z" fill={jade} />
      <path d="M39 44H174" stroke={mint} />
      <path d="M44 52H113V62Q102 73 91 62Q79 73 68 62Q56 73 44 62Z" fill={gold} />
      <path d="M68 54H91V62Q79 73 68 62Z" fill={coral} />
      <path d="M42 95H110V119H128V93H181L191 131H42Q37 110 42 95Z" fill={coral} />
      <path d="M47 103H105M136 103H166" stroke={gold} strokeWidth="7" />
      <path d="M41 131V117H94L102 126H141L153 111H184L191 131Z" fill={jade} />
      {[76, 173].map(x => (
        <g key={x}>
          <circle cx={x} cy="134" r="22" fill={ink} />
          <circle cx={x} cy="134" r="14" fill={ivory} />
          <circle cx={x} cy="134" r="6" fill={gold} />
        </g>
      ))}
      <path
        d="M45 132C46 98 104 98 105 132H96Q75 102 54 132ZM145 130Q145 107 171 106Q197 106 202 128H192Q172 104 153 130Z"
        fill={red}
      />
      <circle cx="184" cy="97" r="12" fill={gold} />
      <circle cx="187" cy="94" r="5" fill={ivory} stroke="none" />
      <path d="M171 76L189 72" />
      <ellipse cx="191" cy="68" rx="6" ry="9" fill={mint} />
    </>
  );
}

function Hotel() {
  return (
    <>
      <path d="M98 33Q120 16 142 33M107 41Q120 31 133 41" stroke={purple} strokeWidth="5.5" />
      <circle cx="120" cy="48" r="4" fill={purple} stroke="none" />
      <path fill={red} d="M55 106V69Q55 52 72 52Q120 65 168 52Q185 52 185 69V106Z" />
      <path fill={honey} d="M48 129V151H64L68 139H172L176 151H192V129Z" />
      {[65, 123].map(x => (
        <rect key={x} x={x} y="68" width="52" height="30" rx="10" fill={ivory} />
      ))}
      <path fill={mint} d="M59 88H181L199 118V135H41V118Z" />
      <path fill={ivory} d="M59 86H181L187 96H53Z" />
      <rect x="40" y="114" width="160" height="24" rx="7" fill={jade} />
      <path d="M49 126H191" stroke={gold} />
      {[72, 104, 136, 168].map(x => (
        <path
          key={x}
          transform={`translate(${String(x)} 126)`}
          d="M-10 0L0 -8L10 0L0 8Z"
          fill={gold}
          strokeWidth="2.5"
        />
      ))}
      <Blossom transform="translate(173 105) scale(.75)" />
    </>
  );
}

function Clock() {
  return (
    <>
      <path
        d="M94 119L77 151H89L108 124M146 119L163 151H151L132 124M120 51V24M110 24H130M67 52L80 65M173 52L160 65"
        strokeWidth="6"
        fill={gold}
      />
      <path d="M51 63C32 36 68 8 91 32ZM189 63C208 36 172 8 149 32Z" fill={coral} />
      <circle cx="120" cy="91" r="58" fill={jade} />
      <circle cx="120" cy="91" r="48" fill={ivory} />
      {Array.from({ length: 12 }, (_, i) => (
        <path
          key={i}
          transform={`rotate(${String(30 * i)} 120 91)`}
          d={i % 3 ? 'M120 50V53' : 'M120 50V57'}
          stroke={i % 3 ? lilac : purple}
          strokeWidth="4"
        />
      ))}
      <path d="M100 80L120 91L143 67" strokeWidth="7" />
      <circle cx="120" cy="91" r="7" fill={gold} />
      <Blossom transform="translate(175 137) rotate(20)" />
    </>
  );
}

function Help() {
  return (
    <>
      <path fill={purple} d="M85 62V42Q85 28 101 28H139Q155 28 155 42V62H142V44Q142 40 137 40H103Q98 40 98 44V62Z" />
      <rect x="49" y="55" width="142" height="96" rx="19" fill={jade} />
      <rect x="49" y="55" width="142" height="87" rx="19" fill={mint} />
      <path d="M50 84Q121 98 190 84V96Q120 110 50 96Z" fill={jade} />
      {[66, 160].map(x => (
        <rect key={x} x={x} y="78" width="14" height="22" rx="4" fill={gold} />
      ))}
      <circle cx="120" cy="98" r="33" fill={ivory} />
      <path d="M120 118C110 109 92 97 99 86Q108 73 120 86Q132 73 141 86C148 97 130 109 120 118Z" fill={coral} />
      <g transform="translate(172 136) rotate(-35)" fill={gold}>
        <rect x="-33" y="-10" width="66" height="20" rx="10" />
        <rect x="-9" y="-10" width="18" height="20" fill={ivory} />
        <path d="M-21 0H-20M20 0H21" />
      </g>
    </>
  );
}

function Pencil() {
  return (
    <g transform="translate(198 53) rotate(24)">
      <rect x="-10" y="-9" width="20" height="96" rx="7" fill={coral} />
      <path fill={gold} d="M-10 13H10V83L0 105L-10 83Z" />
      <path d="M-3 19V75" stroke={ivory} />
      <path d="M-10 6H10M-10 82H10" />
      <path d="M-4 96H4L0 104Z" fill={ink} />
    </g>
  );
}

function Consonants() {
  return (
    <>
      <g transform="rotate(-8 117 92)">
        <rect x="65" y="36" width="112" height="114" rx="11" fill={red} />
        <rect x="59" y="28" width="113" height="114" rx="11" fill={ivory} />
        <path d="M83 29V141M85 54H170M85 111H170" stroke="#E4D9F1" />
        <path d="M53 45H68M53 71H68M53 97H68M53 123H68" strokeWidth="6" />
        <path d="M108 105V88L117 81L106 76Q110 60 128 60Q149 60 149 79V105" strokeWidth="8" />
      </g>
      <Pencil />
      <g transform="translate(-10 3)">
        <path d="M76 115C57 99 74 89 81 102C82 85 101 91 94 106C110 98 113 116 98 118Z" fill={red} />
        <path d="M81 139Q88 161 102 148L108 138" fill={red} />
        <path d="M48 145C72 134 56 108 84 108Q104 108 104 130Q104 163 48 145Z" fill={gold} />
        <path d="M103 123L116 131L104 135Z" fill={coral} />
        <circle cx="91" cy="124" r="3.4" fill={ink} stroke="none" />
        <path d="M65 134Q75 134 79 127" stroke={honey} />
      </g>
    </>
  );
}

function Vowels() {
  return (
    <>
      <path d="M34 70Q78 52 120 81Q162 52 206 70L214 148Q158 136 132 154H108Q76 136 26 148Z" fill={jade} />
      <path d="M42 53Q84 41 120 65Q156 41 198 53L205 136Q151 124 120 148Q85 124 35 136Z" fill={ivory} />
      <path
        d="M120 66V146M50 72Q79 65 109 78M131 78Q160 65 190 72M50 122Q79 116 109 129M131 129Q160 116 190 122"
        stroke="#E4D9F1"
      />
      <path d="M81 112V96L86 91L79 88Q83 78 92 78Q104 78 104 90V112" strokeWidth="6" />
      <path d="M135 87Q138 79 147 79Q158 79 158 89V112" stroke={red} strokeWidth="6" />
      <path d="M169 52L184 51L186 86L178 80L171 87Z" fill={coral} />
      <path d="M73 113H109M132 113H163" stroke={gold} strokeWidth="3" />
      <path d="M120 44V25M102 46L92 33M138 46L148 33" stroke={honey} strokeWidth="5" />
      <Blossom transform="translate(184 140) scale(.92)" />
    </>
  );
}

function Listening() {
  return (
    <>
      <path d="M49 104V90C49 2 191 2 191 90V104H175V90C175 22 65 22 65 90V104Z" fill={purple} />
      <path d="M64 54C87 15 154 15 176 54" stroke={ink} strokeWidth="24" />
      <path d="M64 54C87 15 154 15 176 54" stroke={coral} strokeWidth="17" />
      <path d="M66 49Q94 19 128 26" stroke={ivory} />
      <path d="M74 139Q74 158 117 153T163 130" strokeWidth="5" />
      {[false, true].map(right => (
        <g key={String(right)} transform={right ? 'translate(240 0) scale(-1 1)' : undefined}>
          <rect x="39" y="91" width="36" height="45" rx="16" fill={gold} />
          <rect x="55" y="81" width="24" height="62" rx="11" fill={purple} />
          <path d="M63 92V117" stroke={lilac} strokeWidth="6" />
        </g>
      ))}
      <path stroke={jade} d="M93 100V110M106 89V121M120 73V137M134 87V123M147 97V113" strokeWidth="7" />
    </>
  );
}

function Review() {
  return (
    <>
      <path d="M86 56H48Q43 100 94 102M154 56H192Q197 100 146 102" strokeWidth="15" />
      <path d="M86 56H48Q43 100 94 102M154 56H192Q197 100 146 102" strokeWidth="8" stroke={gold} />
      <path d="M109 106Q114 133 88 135L88 145H152L152 135Q126 133 131 106Z" fill={honey} />
      <path d="M70 46Q73 119 120 119Q167 119 170 46Z" fill={gold} />
      <path d="M81 58Q85 87 96 95" stroke={ivory} strokeWidth="6" />
      <rect x="63" y="34" width="114" height="17" rx="8.5" fill={gold} />
      <path d="M74 40H134" stroke={ivory} />
      <path d="M120 62C156 78 139 108 120 108C101 108 84 78 120 62Z" fill={jade} />
      <path d="M109 86L117 94L132 78" stroke={ivory} strokeWidth="5" />
      <rect x="80" y="136" width="80" height="16" rx="5" fill={purple} />
      <Blossom transform="translate(66 140) rotate(-16)" />
      <Blossom transform="translate(173 140) rotate(16)" />
    </>
  );
}

const scenes = new Map<string, typeof Greetings>();
function assign(scene: typeof Greetings, ...missions: (number | string)[]) {
  for (const mission of missions) {
    const id = typeof mission === 'number' ? `thai-day-${String(mission).padStart(2, '0')}` : mission;
    scenes.set(id, scene);
  }
}

assign(Greetings, 1, 3, 23, 34, 41, 42, 'greetings');
assign(Listening, 2, 11, 'recovery', 'tone-clues', 'tone-live', 'tone-marks');
assign(Money, 4, 6, 9, 14, 26, 32, 39, 'digits', 'prices', 'market');
assign(Food, 7, 8, 24, 44, 'reading');
assign(Drinks, 19, 'coffee');
assign(TukTuk, 12, 13, 27, 43, 'taxi');
assign(Hotel, 38);
assign(Clock, 16, 17, 31, 36, 37);
assign(Family, 18);
assign(Help, 21, 22, 'emergency');
assign(
  Consonants,
  33,
  'mid-common',
  'low-sonorants',
  'high-common',
  'low-paired',
  'mid-rare',
  'high-rare',
  'low-rare-a',
  'low-rare-b',
  'clusters',
);
assign(
  Vowels,
  28,
  29,
  'first-words',
  'finals',
  'vowel-a-i-u',
  'vowel-front',
  'vowel-back',
  'vowel-diphthongs',
  'vowel-special',
  'vowel-loan',
);
assign(Review, 5, 10, 15, 20, 25, 30, 35, 40, 45, 'checkpoint');

const fallback = { conversation: Greetings, script: Consonants, tones: Listening };

export function LessonArtwork({
  track,
  missionId = '',
  className = '',
}: {
  track: Mission['track'];
  missionId?: string;
  className?: string;
}) {
  const Scene = scenes.get(missionId) ?? fallback[track];
  return (
    <svg
      viewBox="0 0 240 180"
      aria-hidden="true"
      className={className}
      fill="none"
      stroke={ink}
      strokeWidth="3.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <Garden />
      <Scene />
    </svg>
  );
}
