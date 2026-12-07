import { LocChart } from './charts';
import { FileTree } from './FileTree';
import { Code, NextPart, Note, SeriesNav, Toc } from './ui';

// Part 2: a map of the repository, the layers, the data model, and three requests traced end to end

export function StudyTalkCodebase() {
  return (
    <>
      <SeriesNav current="study-talk-codebase" />

      <p className="lede">
        Part 1 covered what Study-Talk does. This part is the map: where each thing lives, how the layers hand work to
        each other, and three requests followed from the button you press to the database row they change.
      </p>
      <p>
        If you have the repository cloned, keep it open alongside; every path below is clickable in your editor&apos;s
        file search.
      </p>

      <Toc
        items={[
          ['shape', 'The shape of it'],
          ['numbers', 'By the numbers'],
          ['tree', 'The folder tree'],
          ['routes', 'Pages and API routes'],
          ['providers', 'The provider stack'],
          ['data', 'The data model'],
          ['traces', 'Three requests, end to end'],
          ['gotchas', 'Conventions and gotchas'],
          ['docs', 'Further reading in the repo']
        ]}
      />

      <h2 id="shape">The shape of it</h2>
      <p>Nearly every feature takes the same path through the code, from the screen down to the database:</p>
      <ol className="bp-stack">
        <li>
          <span className="l">Page</span>
          <span className="w">src/app/**/page.tsx</span>
          <span className="bs-desc">A screen. Mostly client components that lay out components and call hooks.</span>
        </li>
        <li>
          <span className="l">Component</span>
          <span className="w">src/components/**</span>
          <span className="bs-desc">
            Pieces of UI grouped by feature (meeting-room/, compete/, talk/) plus the generated ui/ kit.
          </span>
        </li>
        <li>
          <span className="l">Hook</span>
          <span className="w">src/hooks/**</span>
          <span className="bs-desc">
            Fetches data, keeps it in state, and exposes actions such as voteOnConfession() or startTracking(). Most
            data work lives here, so pages stay short.
          </span>
        </li>
        <li>
          <span className="l">API route</span>
          <span className="w">src/app/api/**/route.ts</span>
          <span className="bs-desc">
            Checks who you are with Kinde, applies a rate limit, validates and sanitises input, then calls the data
            layer.
          </span>
        </li>
        <li>
          <span className="l">Data layer</span>
          <span className="w">src/lib/db-utils.ts</span>
          <span className="bs-desc">
            Plain async functions around Prisma: createConfession, startStudySession, getLeaderboard and about a hundred
            more.
          </span>
        </li>
        <li>
          <span className="l">Database</span>
          <span className="w">prisma/schema.prisma → MongoDB</span>
          <span className="bs-desc">29 models. Prisma generates the typed client from this one file.</span>
        </li>
      </ol>
      <p>
        Two things sit outside that path. <code>actions/</code> holds server actions, functions the browser can call
        that run on the server (used for the Stream token). And <code>websocket/</code> is a separate program
        altogether: the Talk server.
      </p>

      <h2 id="numbers">By the numbers</h2>
      <p>
        About 47,000 lines of TypeScript, JavaScript and Prisma, not counting the university data. The pages are the
        biggest slice because most screens are client components with their layout written inline in Tailwind. The
        scripts folder is bigger than you might expect: seeding, building indexes, and a lot of one-off checks and fixes
        written while I chased data bugs.
      </p>
      <LocChart />

      <h2 id="tree">The folder tree</h2>
      <p>
        Open any folder to see what is inside. The three you will spend the most time in are <code>src/app</code>,{' '}
        <code>src/hooks</code> and
        <code> src/lib</code>.
      </p>
      <FileTree />

      <h2 id="routes">Pages and API routes</h2>
      <p>
        The App Router maps folders to URLs: <code>src/app/meetups/talk/page.tsx</code> is <code>/meetups/talk</code>,
        and a folder in square brackets, like <code>[id]</code>, is a parameter.
      </p>
      <div className="bp-table">
        <table>
          <thead>
            <tr>
              <th>URL</th>
              <th>What you see</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>
                <code>/</code>
              </td>
              <td>Landing page</td>
            </tr>
            <tr>
              <td>
                <code>/login</code>
              </td>
              <td>Sign-in, in front of Kinde</td>
            </tr>
            <tr>
              <td>
                <code>/meetups</code>
              </td>
              <td>The hub with the four feature cards</td>
            </tr>
            <tr>
              <td>
                <code>/meetups/study-groups</code>
              </td>
              <td>Live rooms, your streak and today&apos;s hours</td>
            </tr>
            <tr>
              <td>
                <code>…/study-groups/create-room</code>
              </td>
              <td>New study room</td>
            </tr>
            <tr>
              <td>
                <code>…/study-groups/meeting/[id]</code>
              </td>
              <td>Camera check, then the study room</td>
            </tr>
            <tr>
              <td>
                <code>…/study-groups/leaderboard</code>
              </td>
              <td>Hours studied, today or this week</td>
            </tr>
            <tr>
              <td>
                <code>/meetups/compete</code>
              </td>
              <td>Live quiz rooms, join at random</td>
            </tr>
            <tr>
              <td>
                <code>…/compete/create-room</code> → <code>choose-topic</code>
              </td>
              <td>Quiz settings, then the topic</td>
            </tr>
            <tr>
              <td>
                <code>…/compete/create-quiz</code>, <code>quiz-library</code>
              </td>
              <td>Write and manage your own quizzes</td>
            </tr>
            <tr>
              <td>
                <code>…/compete/room/[id]</code>
              </td>
              <td>The quiz room</td>
            </tr>
            <tr>
              <td>
                <code>/meetups/confessions</code>
              </td>
              <td>The feed and its tabs</td>
            </tr>
            <tr>
              <td>
                <code>…/confessions/post/[id]</code>
              </td>
              <td>One confession, shareable</td>
            </tr>
            <tr>
              <td>
                <code>…/confessions/university/[id]</code>
              </td>
              <td>One university&apos;s confessions</td>
            </tr>
            <tr>
              <td>
                <code>/meetups/talk</code>
              </td>
              <td>Random video chat</td>
            </tr>
            <tr>
              <td>
                <code>/pricing</code>, <code>/about</code>, <code>/account</code>
              </td>
              <td>Plans, the story and contact form, your subscription</td>
            </tr>
            <tr>
              <td>
                <code>/admin/reports</code>, <code>/admin/reputation</code>
              </td>
              <td>Moderation dashboards</td>
            </tr>
            <tr>
              <td>
                <code>/auth/callback</code>
              </td>
              <td>Where Kinde returns you after sign-in</td>
            </tr>
          </tbody>
        </table>
      </div>
      <p>
        The 75 API routes under <code>src/app/api</code> follow the same folder-per-resource pattern, and each{' '}
        <code>route.ts</code> exports a function per HTTP method. By size:
      </p>
      <div className="bp-table">
        <table>
          <thead>
            <tr>
              <th>Folder</th>
              <th>Routes</th>
              <th>Covers</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>
                <code>universities/</code>
              </td>
              <td>10</td>
              <td>Search, regions and countries, stats, pins</td>
            </tr>
            <tr>
              <td>
                <code>confessions/</code>
              </td>
              <td>9</td>
              <td>Feed, posts, votes, comments and their votes, saves, reports</td>
            </tr>
            <tr>
              <td>
                <code>admin/</code>
              </td>
              <td>9</td>
              <td>Reputation and bot-detection stats, per-user history and flags</td>
            </tr>
            <tr>
              <td>
                <code>user/</code>
              </td>
              <td>8</td>
              <td>Profile, streak, block and unblock, university, post count</td>
            </tr>
            <tr>
              <td>
                <code>quiz-room/</code>
              </td>
              <td>6</td>
              <td>Rooms, sessions, questions, answers, results</td>
            </tr>
            <tr>
              <td>
                <code>room/</code>, <code>room-settings/</code>
              </td>
              <td>7</td>
              <td>Access checks, bans, force-remove, room settings</td>
            </tr>
            <tr>
              <td>
                <code>report/</code>, <code>logging/</code>
              </td>
              <td>7</td>
              <td>Reports and their status; security event logs</td>
            </tr>
            <tr>
              <td>
                <code>study-groups/</code>, <code>compete-rooms/</code>, <code>study-sessions/</code>
              </td>
              <td>7</td>
              <td>Room lists and study time</td>
            </tr>
            <tr>
              <td>
                <code>webhooks/</code>
              </td>
              <td>2</td>
              <td>Stream call events and Stripe</td>
            </tr>
            <tr>
              <td>everything else</td>
              <td>10</td>
              <td>Custom quizzes, topics, questions, leaderboard, auth, billing portal, email, debugging</td>
            </tr>
          </tbody>
        </table>
      </div>
      <p>Most handlers look like this one, which records a vote:</p>
      <Code file="src/app/api/confessions/vote/route.ts (simplified)">{`export async function POST(req: NextRequest) {
  // 1. who is asking?
  const { getUser } = getKindeServerSession();
  const user = await getUser();
  if (!user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  // 2. not too often: 100 votes per 5 minutes
  const limited = createRateLimit({ maxAttempts: 100, windowMs: 5 * 60 * 1000 })(req);
  if (limited) return limited; // a 429 response

  // 3. validate, then hand over to the data layer
  const { confessionId, voteType, action } = await req.json();
  if (!confessionId) return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });

  const result = action === 'unvote'
    ? await removeVoteOnConfession({ userId: user.id, confessionId })
    : await voteConfession(confessionId, user.id, voteType);
  return NextResponse.json({ success: true, result });
}`}</Code>
      <p>
        Note that the user id comes from the server-side session, never from the request body, so nobody can vote as
        someone else by editing a request.
      </p>

      <h2 id="providers">The provider stack</h2>
      <p>
        <code>src/app/layout.tsx</code> wraps every page in a stack of providers. Anything a page renders can reach them
        through hooks such as
        <code> useStreamVideoClient()</code> and <code>useSocket()</code>.
      </p>
      <div className="bp-nest" role="group" aria-label="Providers in src/app/layout.tsx, outermost first">
        <div>
          <b>ErrorBoundary</b>
          <span>Catches rendering errors and shows a fallback instead of a blank page.</span>
          <div>
            <b>ReactQueryProvider</b>
            <span>One React Query client for cached requests.</span>
            <div>
              <b>TooltipProvider</b>
              <span>Shared settings for shadcn/ui tooltips.</span>
              <div>
                <b>StreamVideoProvider</b>
                <span>
                  Waits for Kinde to report who is signed in, then creates the Stream video client with a token from the
                  server action. Signed-out visitors simply get the page.
                </span>
                <div>
                  <b>SocketProvider</b>
                  <span>Opens the Socket.IO connection to the Talk server, identified by your first name.</span>
                  <div className="page">
                    Toaster · Sonner · <b>the page</b>
                    <span>Two toast systems (one from shadcn/ui, one from Sonner), then whatever page you opened.</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <Note label="Something to fix">
        <p>
          Because <code>SocketProvider</code> lives in the root layout, every signed-in visitor opens a Talk connection
          on every page, though only <code>/meetups/talk</code> uses it. Moving it into a layout for the Talk route
          would save a connection per user.
        </p>
      </Note>

      <h2 id="data">The data model</h2>
      <p>
        <code>prisma/schema.prisma</code> defines 29 models. Grouped by feature:
      </p>
      <div className="bp-models bp-wide">
        <section>
          <h4>People</h4>
          <ul>
            <li>
              User<span>Kinde id, plan, university, reputation, admin and blocked flags</span>
            </li>
            <li>
              Subscription<span>Plan, monthly or yearly, start and end dates</span>
            </li>
            <li>
              UserStreak<span>Current and longest streak, last study day</span>
            </li>
            <li>
              ReputationHistory<span>Every change to a reputation score, and why</span>
            </li>
            <li>
              PinnedUniversity<span>Universities you keep at the top</span>
            </li>
          </ul>
        </section>
        <section>
          <h4>Study rooms</h4>
          <ul>
            <li>
              StudyGroupRoom<span>Stream call id, name, host, ended</span>
            </li>
            <li>
              RoomSetting<span>Mic and camera rules, size, quiz options</span>
            </li>
            <li>
              StudySession<span>One person in one call on one day, in minutes</span>
            </li>
            <li>
              CallSession · CallParticipant<span>Who is in which call right now</span>
            </li>
            <li>
              RoomBan<span>One row per user per room</span>
            </li>
          </ul>
        </section>
        <section>
          <h4>Quizzes</h4>
          <ul>
            <li>
              CompeteRoom<span>The quiz room&apos;s Stream call and host</span>
            </li>
            <li>
              QuizRoom · QuizQuestion<span>A room&apos;s question set and timer</span>
            </li>
            <li>
              QuizSession<span>One round; a restart starts a new one</span>
            </li>
            <li>
              QuizAnswer<span>Unique per session, question and user</span>
            </li>
            <li>
              Topic · TopicQuestion<span>The eight built-in sets</span>
            </li>
            <li>
              UserQuiz · UserQuizQuestion<span>Your quiz library</span>
            </li>
          </ul>
        </section>
        <section>
          <h4>Confessions</h4>
          <ul>
            <li>
              University<span>Name, domain, region, country, confession count</span>
            </li>
            <li>
              Confession<span>Title, body, anonymous flag, vote counts, hot score</span>
            </li>
            <li>
              ConfessionVote<span>BELIEVE or DOUBT, one per user per post</span>
            </li>
            <li>
              ConfessionComment<span>Replies thread through parentId</span>
            </li>
            <li>
              CommentVote · SavedConfession<span>Comment votes and bookmarks</span>
            </li>
          </ul>
        </section>
        <section>
          <h4>Moderation</h4>
          <ul>
            <li>
              Report<span>Who reported whom, why, and its status</span>
            </li>
            <li>
              UserReport<span>The record behind a site-wide block</span>
            </li>
            <li>
              Room<span>An early leftover that nothing uses</span>
            </li>
          </ul>
        </section>
      </div>
      <p>Two details make the model easier to read:</p>
      <ul>
        <li>
          <strong>There are two kinds of id.</strong> Users are keyed by their Kinde id, a plain string, so every field
          that points at a user is a <code>String</code>. Everything else uses MongoDB ObjectIds, marked{' '}
          <code>@db.ObjectId</code>.
        </li>
        <li>
          <strong>Unique keys do real work.</strong> <code>@@unique([userId, confessionId])</code> on votes means one
          vote per person per post, enforced by the database rather than by trusting the browser. The same trick stops
          double answers in quizzes and duplicate bans.
        </li>
      </ul>

      <h2 id="traces">Three requests, end to end</h2>

      <h3>1. Tapping &ldquo;Believe&rdquo; on a confession</h3>
      <ol className="bp-steps">
        <li>
          <b>src/app/meetups/confessions/page.tsx</b>The button calls{' '}
          <code>voteOnConfession(id, &apos;BELIEVE&apos;)</code> from <code>useUnifiedConfessions</code>, the hook
          behind all four tabs.
        </li>
        <li>
          <b>src/hooks/useVoteState.ts</b>If a vote on this post is already in flight, the tap is ignored. Otherwise the
          shared store updates, so every tab shows the new count at once.
        </li>
        <li>
          <b>src/app/api/confessions/vote/route.ts</b>Signed in? Under the rate limit? A confession id? (The handler
          shown above.)
        </li>
        <li>
          <b>src/lib/db-utils.ts → voteConfession</b>A transaction writes the <code>ConfessionVote</code> and adjusts
          the post&apos;s counters together, then the post&apos;s hot score and the voter&apos;s activity are updated.
        </li>
        <li>
          <b>Back in the hook</b>Success clears the in-flight flag. Failure rolls the count back in every tab.
        </li>
      </ol>

      <h3>2. Joining a study room</h3>
      <ol className="bp-steps">
        <li>
          <b>src/app/meetups/study-groups/page.tsx</b>
          <code>useStudyGroups</code> polls <code>GET /api/study-groups</code> every five seconds; the route checks each
          room against Stream before listing it.
        </li>
        <li>
          <b>…/meeting/[id]/page.tsx</b>
          <code>useGetCallById</code> loads the Stream call, then <code>POST /api/room/access-check</code> checks
          blocks, bans, room size and your hours left today.
        </li>
        <li>
          <b>src/components/MeetingSetup.tsx</b>Camera and mic check. Join calls <code>call.join()</code>.
        </li>
        <li>
          <b>MeetingRoom.tsx, meeting-room/*, hooks/useMeetingRoom.ts</b>The room itself. The hook starts study tracking
          and records today in your streak.
        </li>
        <li>
          <b>src/app/api/webhooks/stream-call-events/route.ts</b>Stream reports the join.{' '}
          <code>handleParticipantJoined</code> re-checks bans and calls <code>startStudySession</code>; when the call
          ends, the same file closes the session with its duration.
        </li>
      </ol>

      <h3>3. Finding someone on Talk</h3>
      <ol className="bp-steps">
        <li>
          <b>src/app/SocketProvider.tsx</b>Already done at sign-in: a Socket.IO connection to{' '}
          <code>NEXT_PUBLIC_BACKEND_URL</code>, sending your first name.
        </li>
        <li>
          <b>src/app/meetups/talk/page.tsx → hooks/talk/LiveChat.tsx</b>Emits <code>startConnection</code> and listens
          for <code>getStrangerData</code> and <code>strangerLeftTheChat</code>.
        </li>
        <li>
          <b>websocket/src/socketRoutes.js → userController/</b>The Redis waiting list and <code>makePair</code>, which
          also decides who is polite.
        </li>
        <li>
          <b>src/lib/talk/startWebRtcNegotiation.tsx</b>Once there is a partner, adds your camera and mic tracks to the{' '}
          <code>RTCPeerConnection</code> and wires up the negotiation callbacks.
        </li>
        <li>
          <b>src/lib/talk/webrtc-signaling.tsx, pcInstance.tsx</b>Perfect negotiation over the socket&apos;s{' '}
          <code>message</code> event, and the STUN server setting.
        </li>
        <li>
          <b>src/components/talk/videoCall/remoteVideo.tsx</b>The connection&apos;s <code>track</code> event drops the
          stranger&apos;s stream into the video element.
        </li>
      </ol>

      <h2 id="gotchas">Conventions and gotchas</h2>
      <ul>
        <li>
          <strong>
            <code>@/</code> means <code>src/</code>.
          </strong>{' '}
          The exception is <code>actions/</code>, which sits at the repository root and is imported as{' '}
          <code>actions/stream.actions</code>.
        </li>
        <li>
          <strong>Two ports.</strong> Next.js runs on 8080 (<code>next dev -p 8080</code>), not 3000. The Talk server
          runs on 3001.
        </li>
        <li>
          <strong>Most pages are client components.</strong> They lean on Kinde&apos;s and Stream&apos;s browser hooks,
          so server-only work happens in route handlers and server actions.
        </li>
        <li>
          <strong>
            <code>components/ui/</code> is generated.
          </strong>{' '}
          Those files come from shadcn/ui; restyle them through <code>tailwind.config.ts</code> and the CSS variables in{' '}
          <code>globals.css</code>.
        </li>
        <li>
          <strong>
            The custom colours live under <code>thanodi</code>.
          </strong>{' '}
          The pastels (cream, yellow, blue, peach and their lighter versions) are defined in{' '}
          <code>tailwind.config.ts</code> and used as classes such as <code>bg-thanodi-peach</code>.
        </li>
        <li>
          <strong>
            <code>CLAUDE.md</code> describes the template.
          </strong>{' '}
          It documents the original Vite starter, not this app.
        </li>
        <li>
          <strong>
            <code>npm run db:seed</code> is broken.
          </strong>{' '}
          It points at a script that doesn&apos;t exist; run the individual seed scripts instead (Part 4).
        </li>
        <li>
          <strong>Webhook logging.</strong> Set <code>STREAM_WEBHOOK_DEBUG=true</code> to see Stream&apos;s webhook
          traffic outside development.
        </li>
      </ul>

      <h2 id="docs">Further reading in the repo</h2>
      <p>I wrote design notes as I went. They sit at the repository root:</p>
      <div className="bp-table">
        <table>
          <tbody>
            <tr>
              <td>
                <code>STREAM_DURATION_TRACKING.md</code>
              </td>
              <td>How study time is measured from Stream&apos;s call durations</td>
            </tr>
            <tr>
              <td>
                <code>USER_BLOCKING_IMPLEMENTATION.md</code>
              </td>
              <td>Site-wide blocks and per-room bans</td>
            </tr>
            <tr>
              <td>
                <code>VOTE_RACE_CONDITION_FIX.md</code>
              </td>
              <td>The cross-tab double-vote bug and the shared vote store</td>
            </tr>
            <tr>
              <td>
                <code>REPUTATION_SYSTEM.md</code>
              </td>
              <td>The reputation score, its levels and its weights</td>
            </tr>
            <tr>
              <td>
                <code>BOT_DETECTION_SYSTEM.md</code>
              </td>
              <td>The signals that make an account look automated</td>
            </tr>
            <tr>
              <td>
                <code>SECURITY_IMPLEMENTATION.md</code>
              </td>
              <td>Sanitising, validation and rate limits</td>
            </tr>
            <tr>
              <td>
                <code>PERFORMANCE_OPTIMIZATIONS.md</code>
              </td>
              <td>Making the quiz editor fast</td>
            </tr>
            <tr>
              <td>
                <code>ACCESSIBILITY_IMPLEMENTATION.md</code>
              </td>
              <td>Keyboard and screen-reader work</td>
            </tr>
            <tr>
              <td>
                <code>UNIVERSITY_*.md</code>
              </td>
              <td>The university API and its statistics</td>
            </tr>
          </tbody>
        </table>
      </div>

      <hr />
      <NextPart to="study-talk-features" />
    </>
  );
}
