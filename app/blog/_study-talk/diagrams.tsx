// hand-placed SVG diagrams for the Study-Talk posts. Colours and fonts come from .dg rules in app/styles/blog/post.css.

type XY = { x: number; y: number };

function Defs({ id }: { id: string }) {
  return (
    <defs>
      <marker
        id={`${id}-h`}
        viewBox="0 0 10 10"
        refX="9"
        refY="5"
        markerWidth="7"
        markerHeight="7"
        orient="auto-start-reverse"
      >
        <path d="M0 0L10 5L0 10z" className="head" />
      </marker>
      <marker
        id={`${id}-a`}
        viewBox="0 0 10 10"
        refX="9"
        refY="5"
        markerWidth="7"
        markerHeight="7"
        orient="auto-start-reverse"
      >
        <path d="M0 0L10 5L0 10z" className="head acc" />
      </marker>
    </defs>
  );
}

function Arrow({ id, d, acc, dash, both }: { id: string; d: string; acc?: boolean; dash?: boolean; both?: boolean }) {
  const m = `url(#${id}-${acc ? 'a' : 'h'})`;
  return (
    <path
      d={d}
      className={['ln', acc && 'acc', dash && 'dash'].filter(Boolean).join(' ')}
      markerEnd={m}
      markerStart={both ? m : undefined}
    />
  );
}

// a text label with a panel-coloured plate behind it, so it stays readable where it crosses a line
function Label({
  x,
  y,
  text,
  anchor = 'middle',
  acc
}: XY & { text: string; anchor?: 'start' | 'middle' | 'end'; acc?: boolean }) {
  const w = text.length * 6.7 + 10;
  const left = anchor === 'middle' ? x - w / 2 : anchor === 'end' ? x - w + 5 : x - 5;
  return (
    <g>
      <rect x={left} y={y - 12} width={w} height={17} fill="#121214" />
      <text x={x} y={y} textAnchor={anchor} className={acc ? 'lbl acc' : 'lbl'}>
        {text}
      </text>
    </g>
  );
}

function Box({
  x,
  y,
  w,
  h,
  title,
  lines = [],
  acc
}: XY & { w: number; h: number; title: string; lines?: string[]; acc?: boolean }) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} className={acc ? 'dg-box acc' : 'dg-box'} />
      <text x={x + 12} y={y + 21} className="h">
        {title}
      </text>
      {lines.map((l, i) => (
        <text key={i} x={x + 12} y={y + 41 + i * 17} className={i === 0 ? undefined : 's'}>
          {l}
        </text>
      ))}
    </g>
  );
}

function Row({ x, y, w, main, sub }: XY & { w: number; main: string; sub: string }) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={44} className="inner" />
      <text x={x + 10} y={y + 18}>
        {main}
      </text>
      <text x={x + 10} y={y + 35} className="s">
        {sub}
      </text>
    </g>
  );
}

/* ---------- Part 1: the whole system ---------- */

export function ArchitectureDiagram() {
  const id = 'arch';
  const rowsY = [78, 132, 186, 240, 294];
  const browser = [
    ['React pages + hooks', 'src/app, src/hooks'],
    ['Stream Video SDK', 'study + quiz rooms'],
    ['Socket.IO client', 'Talk matchmaking'],
    ['RTCPeerConnection', 'Talk video'],
    ['Kinde browser client', 'who is signed in?']
  ];
  const next = [
    ['middleware.ts', 'which pages need a login'],
    ['pages · src/app/**/page.tsx', '23 screens, mostly client components'],
    ['API routes · src/app/api/**', '75 handlers: check → db-utils'],
    ['server actions · actions/', 'Stream tokens, user sync'],
    ['lib/db-utils.ts → Prisma', 'every database query']
  ];
  const services: [string, string, number, string][] = [
    ['STREAM', 'video calls · webhooks', 60, 'token · webhooks'],
    ['KINDE', 'sign-in · sessions', 132, 'session check'],
    ['STRIPE', 'checkout · subscriptions', 204, 'portal · webhooks'],
    ['MONGODB ATLAS', '29 models via Prisma', 286, 'Prisma queries']
  ];
  return (
    <svg className="dg" viewBox="0 0 960 590" role="img" aria-labelledby="arch-t arch-d">
      <title id="arch-t">Study-Talk architecture</title>
      <desc id="arch-d">
        The browser talks to one Next.js app for pages and APIs. The app uses Stream for video, Kinde for sign-in,
        Stripe for payments and MongoDB for data. A separate Socket.IO server with Redis pairs strangers for Talk, whose
        video then flows directly between the two browsers.
      </desc>
      <Defs id={id} />

      <rect x="20" y="50" width="200" height="300" className="dg-box" />
      <text x="32" y="70" className="h">
        YOUR BROWSER
      </text>
      {browser.map(([m, s], i) => (
        <Row key={m} x={32} y={rowsY[i]} w={176} main={m} sub={s} />
      ))}

      <rect x="310" y="50" width="300" height="300" className="dg-box acc" />
      <text x="322" y="70" className="h">
        NEXT.JS APP · :8080
      </text>
      {next.map(([m, s], i) => (
        <Row key={m} x={322} y={rowsY[i]} w={276} main={m} sub={s} />
      ))}

      {services.map(([t, s, y, label]) => (
        <g key={t}>
          <Box x={740} y={y} w={200} h={52} title={t} lines={[s]} />
          <Arrow id={id} d={`M612 ${y + 26}H737`} both />
          <Label x={675} y={y + 19} text={label} />
        </g>
      ))}

      {/* browser ⇄ app */}
      <Arrow id={id} d="M222 154H307" both />
      <Label x={265} y={146} text="fetch /api" />

      {/* browser ⇄ Stream media, over the top */}
      <Arrow id={id} d="M120 50V24H840V57" acc both />
      <Label x={478} y={18} text="audio + video for study and quiz rooms run through Stream" acc />

      {/* Talk */}
      <Box
        x={300}
        y={440}
        w={200}
        h={120}
        title="TALK SERVER · :3001"
        lines={['websocket/app.js', 'Express + Socket.IO', 'pairs strangers and', 'relays WebRTC messages']}
      />
      <Box x={530} y={440} w={110} h={120} title="REDIS" lines={['list "users"', "who's waiting"]} />
      <Box x={20} y={470} w={200} h={90} title="STRANGER'S BROWSER" lines={['the same Talk page']} />
      <Arrow id={id} d="M160 352V405H360V437" both />
      <Label x={262} y={399} text="Socket.IO" />
      <Arrow id={id} d="M222 515H297" both />
      <Arrow id={id} d="M502 500H527" both />
      <Arrow id={id} d="M60 352V467" acc dash both />
      <Label x={70} y={432} text="P2P video (WebRTC)" anchor="start" acc />

      {/* legend */}
      <g transform="translate(700 470)">
        <path d="M0 6H34" className="ln" />
        <text x="46" y="10" className="s">
          request / response
        </text>
        <path d="M0 32H34" className="ln acc" />
        <text x="46" y="36" className="s">
          live audio + video
        </text>
        <path d="M0 58H34" className="ln acc dash" />
        <text x="46" y="62" className="s">
          direct, browser to browser
        </text>
      </g>
    </svg>
  );
}

/* ---------- sequence-diagram helpers ---------- */

type Lane = { x: number; title: string };
type Msg = {
  from: number;
  to: number;
  y: number;
  label: string;
  acc?: boolean;
  dash?: boolean;
  via?: number;
  both?: boolean;
};

function Sequence({
  id,
  lanes,
  msgs,
  height,
  title,
  desc,
  headW = 170
}: {
  id: string;
  lanes: Lane[];
  msgs: Msg[];
  height: number;
  title: string;
  desc: string;
  headW?: number;
}) {
  return (
    <svg className="dg" viewBox={`0 0 960 ${height}`} role="img" aria-labelledby={`${id}-t ${id}-d`}>
      <title id={`${id}-t`}>{title}</title>
      <desc id={`${id}-d`}>{desc}</desc>
      <Defs id={id} />
      {lanes.map((l) => (
        <g key={l.title}>
          <line x1={l.x} y1={60} x2={l.x} y2={height - 14} className="life" />
          <rect x={l.x - headW / 2} y={20} width={headW} height={40} className="dg-box" />
          <text x={l.x} y={45} textAnchor="middle" className="h">
            {l.title}
          </text>
        </g>
      ))}
      {msgs.map((m, i) => {
        const a = lanes[m.from].x;
        const b = lanes[m.to].x;
        const dir = b > a ? 1 : -1;
        const mid = m.via !== undefined ? lanes[m.via].x : undefined;
        return (
          <g key={i}>
            <Arrow id={id} d={`M${a + dir * 3} ${m.y}H${b - dir * 3}`} acc={m.acc} dash={m.dash} both={m.both} />
            {mid !== undefined && <circle cx={mid} cy={m.y} r={4} className="dg-dot" />}
            <Label x={(a + b) / 2} y={m.y - 7} text={m.label} acc={m.acc} />
          </g>
        );
      })}
    </svg>
  );
}

/* ---------- Part 1: study time ---------- */

export function StudyTimeDiagram() {
  return (
    <Sequence
      id="study"
      height={500}
      title="How a study session is recorded"
      desc="The browser asks the API for access, joins the Stream call, and Stream's webhooks tell the API when people join and leave; the API writes study sessions to MongoDB, and the leaderboard sums them."
      lanes={[
        { x: 110, title: 'BROWSER' },
        { x: 370, title: 'NEXT.JS API' },
        { x: 620, title: 'STREAM' },
        { x: 860, title: 'MONGODB' }
      ]}
      msgs={[
        { from: 0, to: 1, y: 104, label: 'POST /api/room/access-check' },
        { from: 1, to: 3, y: 150, label: 'blocked? banned? room full? hours left today?' },
        { from: 0, to: 2, y: 204, label: 'call.join() · camera + mic', acc: true },
        { from: 2, to: 1, y: 256, label: 'webhook: participant_joined' },
        { from: 1, to: 3, y: 300, label: 'create StudySession { joinedAt }' },
        { from: 2, to: 1, y: 358, label: 'webhook: session_ended / call.ended' },
        { from: 1, to: 3, y: 402, label: "minutes = Stream's duration, else now − joinedAt" },
        { from: 0, to: 1, y: 462, label: 'GET /api/leaderboard → sum per user' }
      ]}
    />
  );
}

/* ---------- Part 1: quiz sync ---------- */

export function QuizSyncDiagram() {
  const id = 'quiz';
  const players = [30, 102, 174];
  return (
    <svg className="dg" viewBox="0 0 960 400" role="img" aria-labelledby="quiz-t quiz-d">
      <title id="quiz-t">How a quiz stays in sync</title>
      <desc id="quiz-d">
        The host's browser writes the quiz state into the Stream call's custom data. Every player subscribes to it and
        works out the time left from the shared start time. Answers go to the API, which stores one answer per session,
        question and user in MongoDB.
      </desc>
      <Defs id={id} />
      <Box
        x={20}
        y={40}
        w={230}
        h={180}
        acc
        title="HOST'S BROWSER"
        lines={[
          'Start · Restart · Topic',
          'runs the question clock;',
          'when time runs out it',
          'moves everyone on with',
          'call.update({ custom })'
        ]}
      />

      <rect x="320" y="30" width="300" height="200" className="dg-box" />
      <text x="332" y="51" className="h">
        STREAM CALL · custom
      </text>
      {[
        '{',
        '  quizStarted: true,',
        '  sessionId: "66b2…",',
        '  currentIdx: 2,',
        '  startTime: 1756139420000,',
        '  quizEnded: false',
        '}'
      ].map((l, i) => (
        <text key={i} x={340} y={80 + i * 20} xmlSpace="preserve" style={{ whiteSpace: 'pre' }}>
          {l}
        </text>
      ))}

      <Arrow id={id} d="M252 130H317" acc />
      <Label x={285} y={122} text="write" acc />

      {players.map((y, i) => (
        <g key={y}>
          <Box x={710} y={y} w={230} h={56} title={`PLAYER ${i + 1}`} lines={['sees Q3 · 7 s left']} />
          <Arrow id={id} d={`M622 130L707 ${y + 28}`} acc />
        </g>
      ))}
      <text x="940" y="254" textAnchor="end" className="s">
        each player subscribes to call.state.custom$
      </text>
      <text x="940" y="270" textAnchor="end" className="s">
        time left = limit − (now − startTime)
      </text>

      <Box
        x={320}
        y={300}
        w={300}
        h={80}
        title="NEXT.JS API"
        lines={['POST /api/quiz-room/[id]/answer', 'GET  …/results → score per player']}
      />
      <Box x={20} y={300} w={230} h={80} title="MONGODB" lines={['QuizAnswer', 'unique per session+question+user']} />
      <Arrow id={id} d="M825 288V340H623" />
      <Label x={725} y={333} text="answers" />
      <Arrow id={id} d="M318 340H253" />
    </svg>
  );
}

/* ---------- Part 1: Talk ---------- */

export function TalkDiagram() {
  return (
    <Sequence
      id="talk"
      height={590}
      headW={160}
      title="How Talk pairs two strangers"
      desc="Both browsers ask the Talk server for a partner. The first waits in a Redis list; the second is paired with a random waiting user. The server tells each browser who its partner is and which one is polite, then relays the WebRTC offer, answer and ICE candidates. After that, audio and video flow directly between the browsers."
      lanes={[
        { x: 100, title: 'YOU' },
        { x: 310, title: 'TALK SERVER' },
        { x: 500, title: 'REDIS' },
        { x: 690, title: 'STRANGER' },
        { x: 870, title: 'GOOGLE STUN' }
      ]}
      msgs={[
        { from: 3, to: 1, y: 104, label: 'startConnection' },
        { from: 1, to: 2, y: 140, label: 'list empty → RPUSH' },
        { from: 1, to: 3, y: 176, label: 'waiting…' },
        { from: 0, to: 1, y: 222, label: 'startConnection' },
        { from: 1, to: 2, y: 258, label: 'LINDEX random → LREM' },
        { from: 1, to: 0, y: 298, label: 'getStrangerData { polite: true }' },
        { from: 1, to: 3, y: 334, label: 'getStrangerData { polite: false }' },
        { from: 0, to: 4, y: 380, label: 'what is my public address? (the stranger asks too)', dash: true },
        { from: 0, to: 3, y: 426, via: 1, label: 'message { offer } — server only forwards it' },
        { from: 3, to: 0, y: 470, via: 1, label: 'message { answer }' },
        { from: 0, to: 3, y: 514, via: 1, both: true, label: 'message { candidate } · ICE, both ways' },
        { from: 0, to: 3, y: 562, both: true, acc: true, label: 'audio + video flow directly, peer to peer' }
      ]}
    />
  );
}

/* ---------- Part 4: what runs where ---------- */

export function LocalSetupDiagram() {
  const id = 'local';
  const cloud: [string, string, number][] = [
    ['MONGODB ATLAS', 'DATABASE_URL', 20],
    ['KINDE', 'KINDE_*', 260],
    ['STREAM', 'STREAM keys', 500],
    ['STRIPE', 'test mode', 740]
  ];
  return (
    <svg className="dg" viewBox="0 0 960 480" role="img" aria-labelledby="local-t local-d">
      <title id="local-t">What runs where during local development</title>
      <desc id="local-d">
        Four cloud services sit above your machine. On your machine the browser talks to Next.js on port 8080 and to the
        Talk server on port 3001, which uses Redis on 6379. Stream's webhooks reach you through a tunnel, and Stripe's
        through the Stripe CLI.
      </desc>
      <Defs id={id} />
      {cloud.map(([t, s, x]) => (
        <Box key={t} x={x} y={20} w={200} h={56} title={t} lines={[s]} />
      ))}

      <rect x="20" y="118" width="920" height="342" className="grp" />
      <text x="36" y="142" className="h">
        YOUR MACHINE
      </text>

      <Box x={50} y={200} w={180} h={64} title="BROWSER" lines={['localhost:8080']} />
      <Box x={330} y={200} w={260} h={64} acc title="NEXT.JS" lines={['npm run dev  →  :8080']} />
      <Box x={690} y={168} w={220} h={56} title="TUNNEL" lines={['cloudflared / ngrok']} />
      <Box x={690} y={252} w={220} h={56} title="STRIPE CLI" lines={['stripe listen']} />
      <Box x={330} y={360} w={180} h={64} title="TALK SERVER" lines={['websocket/ · :3001']} />
      <Box x={560} y={360} w={150} h={64} title="REDIS" lines={['docker · :6379']} />

      <Arrow id={id} d="M232 232H327" both />
      <Arrow id={id} d="M140 266V392H327" both />
      <Label x={236} y={386} text="Socket.IO" />
      <Arrow id={id} d="M512 392H557" both />

      <Arrow id={id} d="M350 198V160H120V79" />
      <Arrow id={id} d="M440 198V79" />
      <Arrow id={id} d="M560 198V160H600V79" />
      <Label x={236} y={154} text="Prisma" />
      <Label x={440} y={140} text="sign-in" />

      <Arrow id={id} d="M680 79V136H760V165" dash />
      <Label x={720} y={110} text="webhooks" />
      <Arrow id={id} d="M925 79V280H913" dash />
      <Arrow id={id} d="M688 196H650V222H593" dash />
      <Arrow id={id} d="M688 280H650V242H593" dash />
    </svg>
  );
}

/* ---------- Part 3: joining a study room ---------- */

export function JoinRoomDiagram() {
  return (
    <Sequence
      id="join"
      height={560}
      title="What happens when you join a study room"
      desc="The browser asks the API whether you may join, and the API checks MongoDB for a block, a room ban, today's hours and the room's size. If allowed, the browser joins the Stream call. Stream's webhook then tells the API, which checks the block and ban again: if either applies it removes you through Stream, otherwise it marks you present and opens today's study session. Finally the browser updates your streak."
      lanes={[
        { x: 110, title: 'BROWSER' },
        { x: 370, title: 'NEXT.JS API' },
        { x: 620, title: 'STREAM' },
        { x: 860, title: 'MONGODB' }
      ]}
      msgs={[
        { from: 0, to: 1, y: 104, label: 'POST /api/room/access-check' },
        { from: 1, to: 3, y: 150, label: 'blocked? banned here? hours left? room full?' },
        { from: 1, to: 0, y: 196, label: 'hasAccess: true', dash: true },
        { from: 0, to: 2, y: 250, label: 'call.join() · camera + mic', acc: true },
        { from: 2, to: 1, y: 302, label: 'webhook: participant_joined' },
        { from: 1, to: 3, y: 348, label: 'blocked or banned? (checked again)' },
        { from: 1, to: 2, y: 396, label: 'if so: remove from call', dash: true },
        { from: 1, to: 3, y: 444, label: "else: mark present · open today's StudySession" },
        { from: 0, to: 1, y: 504, label: 'POST /api/user/streak' }
      ]}
    />
  );
}
