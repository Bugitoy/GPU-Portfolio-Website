// an explorable folder tree built from native <details>, so it works without JavaScript and with the keyboard

type Node = { n: string; d?: string; open?: boolean; c?: Node[] };

const TREE: Node[] = [
  {
    n: 'actions/',
    d: 'Server actions that run only on the server',
    c: [
      {
        n: 'stream.actions.ts',
        d: 'Mints a one-hour Stream video token for the signed-in user, so the Stream secret never reaches the browser'
      }
    ]
  },
  {
    n: 'prisma/',
    c: [{ n: 'schema.prisma', d: '29 models on MongoDB: users, rooms, study time, quizzes, confessions, moderation' }]
  },
  {
    n: 'scripts/',
    d: 'One-off TypeScript jobs, run with tsx',
    c: [
      { n: 'seed-topics.ts · seed-questions.ts', d: 'The built-in quiz topics and their questions' },
      { n: 'seed-universities-from-files.ts', d: 'Loads the university list into MongoDB' },
      { n: 'universities_by_country/', d: '185 files, one per country, about 14,000 universities in all' },
      { n: 'create-*-indexes.ts', d: 'MongoDB indexes for the busiest queries' },
      { n: 'cleanup-orphan-calls.ts', d: 'Ends Stream calls whose host has gone' },
      { n: 'check-* · fix-* · test-*', d: 'Debugging and data-repair scripts written while building' }
    ]
  },
  {
    n: 'src/',
    open: true,
    c: [
      {
        n: 'middleware.ts',
        d: 'Runs before every page: lets public pages through, sends signed-out users to /login for the rest'
      },
      {
        n: 'app/',
        d: 'App Router: every folder with a page.tsx is a URL',
        open: true,
        c: [
          { n: 'layout.tsx', d: 'Wraps every page in the providers (see below)' },
          { n: 'page.tsx', d: 'The landing page, /' },
          { n: 'login/', d: 'The custom sign-in page in front of Kinde' },
          {
            n: 'auth/callback/',
            d: 'Where Kinde sends you after login: creates or updates your user row, then resumes a checkout if one was waiting'
          },
          {
            n: 'meetups/',
            d: 'The hub and the four features',
            open: true,
            c: [
              { n: 'page.tsx', d: '/meetups, the four feature cards' },
              { n: 'study-groups/', d: 'Room list, create-room, meeting/[id], leaderboard' },
              { n: 'compete/', d: 'Room list, create-room, choose-topic, create-quiz, quiz-library, room/[id]' },
              { n: 'confessions/', d: 'The feed, post/[id], university/[id]' },
              { n: 'talk/', d: 'Random one-to-one video chat' }
            ]
          },
          { n: 'pricing/ · about/ · account/', d: 'Plans, the story and contact form, subscription management' },
          { n: 'admin/', d: 'Report and reputation dashboards, admins only' },
          {
            n: 'api/',
            d: '75 route handlers, one folder per resource',
            c: [
              { n: 'confessions/', d: 'Feed, posts, votes, comments, saves, reports' },
              {
                n: 'quiz-room/ · user-quizzes/ · questions/ · topics/',
                d: 'Quiz rooms, sessions, answers, results, custom quizzes'
              },
              {
                n: 'study-groups/ · compete-rooms/ · room-settings/ · room/',
                d: 'Create and list rooms, check access, ban, force-remove'
              },
              { n: 'study-sessions/ · leaderboard/', d: 'Study time' },
              { n: 'universities/', d: 'Search, filters by region and country, stats, pins' },
              { n: 'user/', d: 'Profile, streak, block and unblock, university, daily post count' },
              { n: 'admin/ · report/ · logging/', d: 'Moderation and security logs' },
              { n: 'webhooks/', d: 'stream-call-events and stripe: the two ways outside services call in' },
              { n: 'auth/[kindeAuth]/', d: "Kinde's login, logout and callback handler" },
              { n: 'stripe/ · send-email/', d: 'Billing portal link, contact form' }
            ]
          },
          { n: 'StreamClientProvider.tsx', d: 'Creates the Stream video client once Kinde says who you are' },
          { n: 'SocketProvider.tsx', d: 'Opens the Socket.IO connection used by Talk' },
          { n: 'providers.tsx', d: 'The React Query client' }
        ]
      },
      {
        n: 'components/',
        d: 'UI pieces, grouped by feature',
        c: [
          { n: 'ui/', d: 'shadcn/ui primitives (button, dialog, select…), generated rather than hand-written' },
          { n: 'meeting-room/', d: 'The study room in parts: layout, controls, goals bar, ban and report dialogs' },
          { n: 'compete/', d: 'CallRoom.tsx (the quiz room), CallSetup, topic and quiz cards' },
          { n: 'talk/', d: 'Local and remote video, camera picker, chat box' },
          { n: 'MeetingRoom.tsx · MeetingSetup.tsx', d: 'Study room shell and the camera check before joining' },
          { n: 'CommentSection.tsx · InfiniteScrollContainer.tsx', d: 'Confessions building blocks' },
          { n: 'NextLayout.tsx', d: 'The top bar and gradient background most pages share' }
        ]
      },
      {
        n: 'hooks/',
        d: 'One hook per data need; pages stay thin',
        c: [
          { n: 'useUnifiedConfessions.ts · useInfiniteConfessions.ts', d: 'Confession feeds with cursor paging' },
          { n: 'useVoteState.ts', d: 'Vote state shared by every tab, so a vote can only be in flight once' },
          { n: 'useMeetingRoom.ts', d: 'Study-room state: tracking, goals, bans, layout' },
          { n: 'useStreamStudyTimeTracker.ts · useStreak.ts', d: "Today's hours and the streak" },
          { n: 'useQuizRoom.ts · useQuizResults.ts', d: 'Quiz room data and scores' },
          { n: 'talk/', d: 'LiveChat.tsx (socket events) and usePeerConnection.tsx' }
        ]
      },
      {
        n: 'lib/',
        d: 'Plain TypeScript, no React',
        c: [
          { n: 'db-utils.ts', d: 'The data layer: nearly every Prisma query lives here (about 3,200 lines)' },
          { n: 'security-utils.ts', d: 'Sanitising and validating user input' },
          { n: 'rate-limit.ts', d: 'Per-IP request limits, kept in memory' },
          { n: 'bot-detection.ts', d: 'Scores accounts for bot-like behaviour' },
          { n: 'stream-duration-utils.ts', d: 'Reads call durations from Stream' },
          { n: 'stripe.ts · stripe-utils.ts', d: 'Stripe client and customer-id helpers' },
          { n: 'talk/', d: 'WebRTC: peer connection, camera, signalling' }
        ]
      },
      { n: 'db/prisma.ts', d: 'One shared Prisma client, reused across hot reloads' }
    ]
  },
  {
    n: 'websocket/',
    d: 'The separate Talk server',
    c: [
      { n: 'app.js', d: 'Express + Socket.IO; refuses sockets without a username' },
      { n: 'src/socketRoutes.js', d: 'Every socket event in one place' },
      { n: 'src/userController/', d: 'The Redis waiting list and the pairing logic' },
      { n: 'docker-compose.yml', d: 'Runs the server and Redis together' }
    ]
  },
  {
    n: '*.md',
    d: 'Design notes: reputation, bot detection, the vote race fix, security, performance, study-time tracking'
  }
];

function Item({ node }: { node: Node }) {
  if (!node.c) {
    return (
      <li className="bt-file">
        <span className="n">{node.n}</span>
        {node.d && <span className="d">{node.d}</span>}
      </li>
    );
  }
  return (
    <li>
      <details open={node.open}>
        <summary>
          <span className="n">{node.n}</span>
          {node.d && <span className="d">{node.d}</span>}
        </summary>
        <ul>
          {node.c.map((c) => (
            <Item key={c.n} node={c} />
          ))}
        </ul>
      </details>
    </li>
  );
}

export function FileTree() {
  return (
    <div className="bp-tree bp-wide" role="group" aria-label="Study-Talk folder structure">
      <ul>
        <li className="bt-file">
          <span className="n" style={{ color: 'var(--accent)' }}>
            study-talk/
          </span>
        </li>
        {TREE.map((n) => (
          <Item key={n.n} node={n} />
        ))}
      </ul>
    </div>
  );
}
