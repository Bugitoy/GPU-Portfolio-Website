import { CommitsChart, HotScoreExplorer } from './charts';
import { ArchitectureDiagram, QuizSyncDiagram, StudyTimeDiagram, TalkDiagram } from './diagrams';
import { Code, Diagram, Gallery, HowItWorks, NextPart, SeriesNav, Shot, Stats, Toc } from './ui';

// Part 1: what Study-Talk is, a tour with screenshots, and how each feature works

export function StudyTalkOverview() {
  return (
    <>
      <SeriesNav current="study-talk" />

      <p className="lede">
        Study-Talk is a website where students meet online to study together, quiz each other, post about campus life
        (anonymously, if they choose) and video-chat with strangers. I built it on my own over the summer of 2025, and
        it became the biggest thing I had made: a Next.js app with 75 API routes and 29 database models, three outside
        services, and a separate realtime server.
      </p>
      <p>
        This first part is a tour of what it does, followed by a plain-language look at how each piece works. Part 2
        maps the codebase folder by folder, Part 3 explains every feature in full, straight from the code, and Part 4
        walks through running it on your own machine.
      </p>

      <Stats
        items={[
          ['4', 'features in one app'],
          ['75', 'API routes'],
          ['29', 'database models'],
          ['179', 'commits in eight weeks'],
          ['~14k', 'universities seeded']
        ]}
      />

      <Toc
        items={[
          ['what', 'What it is'],
          ['tour', 'A tour of the app'],
          ['architecture', 'The architecture in one picture'],
          ['sign-in', 'Signing in'],
          ['study-rooms', 'Study rooms and the study clock'],
          ['compete', 'Quiz battles without a game server'],
          ['confessions', 'Confessions and the hot score'],
          ['talk', 'Talk: introducing strangers'],
          ['payments', 'Plans and payments'],
          ['safety', 'Keeping it safe'],
          ['timeline', 'How it came together'],
          ['lessons', "What I'd change"]
        ]}
      />

      <h2 id="what">What it is</h2>
      <p>
        The idea is simple: studying is easier with other people around. After you sign in, the Meetups hub offers four
        ways in.
      </p>
      <ul>
        <li>
          <strong>Study Groups.</strong> Drop into a video room with other students and keep each other on task. Your
          hours count toward a daily goal, a streak and a leaderboard.
        </li>
        <li>
          <strong>Compete.</strong> A video room with a live multiple-choice quiz, on a built-in topic or one you wrote
          yourself.
        </li>
        <li>
          <strong>Confessions.</strong> A feed of campus confessions, with the option to post anonymously, filterable by
          university, where readers vote <em>believe</em> or <em>doubt</em>.
        </li>
        <li>
          <strong>Talk.</strong> A random one-to-one video chat with another student, with a text chat beside it.
        </li>
      </ul>
      <Shot
        name="meetups"
        alt="The Meetups hub: a greeting with the time and date above four cards for Study Groups, Read Confessions, Compete and Talk"
      >
        <b>/meetups</b> · the hub. Each card opens one of the four features.
      </Shot>

      <h2 id="tour">A tour of the app</h2>

      <h3>Landing and sign-in</h3>
      <p>
        The landing page explains the four features. Accounts are handled by Kinde: you continue with Google or create
        an account, and Kinde sends you back to the site signed in.
      </p>
      <Gallery>
        <Shot name="home" alt="The landing page with the headline Study Smarter, Connect Better and six feature cards">
          <b>/</b> · the landing page
        </Shot>
        <Shot
          name="sign-in"
          alt="The Kinde sign-in box with a Continue with Google button over a pixel-art illustration of a student at a desk at night"
        >
          <b>Kinde</b> · sign-in
        </Shot>
      </Gallery>
      <HowItWorks id="sign-in" label="How signing in works" />

      <h3>Study Groups</h3>
      <p>
        The study-groups page lists live rooms, refreshing every few seconds, alongside your streak and today&apos;s
        hours against a 10-hour goal. Creating a room sets its name, the mic and camera rules, whether it&apos;s public,
        and how many people fit; free accounts can contain have rooms with up to 5 individuals.
      </p>
      <Gallery>
        <Shot
          name="study-groups"
          alt="The Join a study group page with Leaderboard, Join a room and Create a room buttons, a 1 day streak badge and a 0m of 10h studied today bar"
        >
          <b>/meetups/study-groups</b> · rooms, streak and today&apos;s hours
        </Shot>
        <Shot
          name="create-study-group"
          alt="The Create a Study Group form with room name, mic and camera on, off or flexible, availability and number of people"
        >
          <b>create-room</b> · room settings
        </Shot>
      </Gallery>
      <p>
        Before joining you get a camera check. The room itself shows the video tiles, a row of small goals (join, make a
        friend, write a message, stay 30 minutes), your progress toward today&apos;s goal, and call controls, including
        a report button and, for the host, ban and end-for-everyone.
      </p>
      <Gallery>
        <Shot name="call-setup" alt="The Setup screen with a camera preview and a Join button">
          <b>setup</b> · camera check before joining
        </Shot>
        <Shot
          name="meeting-room"
          alt="A study room named TheBookHunters with four goals across the top, one video tile, a Daily Progress bar and the call controls"
        >
          <b>meeting/[id]</b> · the study room
        </Shot>
      </Gallery>
      <Shot
        name="leaderboard"
        alt="The leaderboard with Today and This Week tabs, ranking students by hours studied this week"
      >
        <b>leaderboard</b> · hours studied, today or this week
      </Shot>
      <HowItWorks id="rooms" label="How study rooms work" />
      <HowItWorks id="study-time" label="How study time, streaks and the leaderboard work" />

      <h3>Compete</h3>
      <p>
        A compete room adds a quiz to the video call. The host chooses how many questions (5 to 30), the seconds per
        question, the mic and camera rules and the room size, then a topic: one of eight built-in sets, from American
        History to Minecraft, or a quiz of their own.
      </p>
      <Gallery>
        <Shot
          name="compete-create-room"
          alt="The Create Room form for a quiz room: number of questions, time per question, mic, camera, number of people and availability"
        >
          <b>compete/create-room</b> · quiz settings
        </Shot>
        <Shot
          name="choose-topic"
          alt="The Choose a Topic page with eight illustrated topic cards: American History, Minecraft, Rare Animals, Calculus, K-12, MCAT, Cars and Countries"
        >
          <b>choose-topic</b> · eight built-in topics
        </Shot>
      </Gallery>
      <p>
        Custom quizzes are written in the app and kept in a personal library. In the room, the host starts the quiz from
        the call controls, everyone gets the same question and countdown, and the results list each player&apos;s score
        with the right answers.
      </p>
      <Gallery>
        <Shot
          name="create-quiz"
          alt="The Create Quiz editor with a title, a description, and a question with options A to D and a correct-answer picker"
        >
          <b>create-quiz</b> · writing your own
        </Shot>
        <Shot
          name="quiz-room"
          alt="A quiz room named StudyBros before starting, with the host's Start, Restart and Topic controls"
        >
          <b>room/[id]</b> · waiting for the host
        </Shot>
        <Shot
          name="quiz-question"
          alt="Question 3 of 5 asking what bees drop in Minecraft, with four answer cards and 5 seconds left"
        >
          <b>room/[id]</b> · a question in play
        </Shot>
        <Shot
          name="quiz-results"
          alt="The Results panel listing a player's score and, for each question, their answer and the correct answer"
        >
          <b>room/[id]</b> · results
        </Shot>
      </Gallery>
      <HowItWorks id="quiz" label="How quiz battles work" />

      <h3>Confessions</h3>
      <p>
        Confessions is a feed of short posts. Posting anonymously is an option, a checkbox on the new-post form. Tabs
        show the newest or the hottest posts, browse by university, or list what you saved and wrote. Every post can be
        believed or doubted, commented on, shared, saved or reported.
      </p>
      <Gallery>
        <Shot
          name="confessions"
          alt="The Confessions feed with Posts, Hottest and Universities tabs and posts showing believer counts, comments, share, save and report"
        >
          <b>/meetups/confessions</b> · the feed
        </Shot>
        <Shot
          name="new-confession"
          alt="The Create a confession dialog with title and body fields and a Post anonymously checkbox"
        >
          <b>new post</b> · with the option to post anonymously
        </Shot>
        <Shot
          name="confession-comments"
          alt="A confession with its comment thread open and a reply with its own like and dislike counts"
        >
          <b>comments</b> · threaded, with their own votes
        </Shot>
        <Shot
          name="universities"
          alt="The Universities tab showing 14,091 universities found, each card with confession, student and vote counts"
        >
          <b>universities</b> · about 14,000, worldwide
        </Shot>
      </Gallery>
      <HowItWorks id="confessions" label="How confessions and votes work" />
      <HowItWorks id="universities" label="How the universities tab works" />

      <h3>Talk</h3>
      <p>
        Talk pairs you with a random student for a video call, with a text chat beside it. <em>New</em> skips to the
        next person and
        <em> Report</em> flags them to the admins.
      </p>
      <Shot
        name="talk"
        alt="The Talk page with your camera on the left, an empty stranger video while it says Looking for stranger, and a chat box with new and send buttons"
      >
        <b>/meetups/talk</b> · waiting for a stranger
      </Shot>
      <HowItWorks id="talk" label="How Talk works" />

      <h3>Plans</h3>
      <p>Every feature works on the free plan, within daily limits. Plus raises them and Premium removes them.</p>
      <div className="bp-table">
        <table>
          <thead>
            <tr>
              <th></th>
              <th>Free</th>
              <th>Plus</th>
              <th>Premium</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Price</td>
              <td>$0</td>
              <td>$9.99/mo or $99/yr</td>
              <td>$19.99/mo or $180/yr</td>
            </tr>
            <tr>
              <td>Study time a day</td>
              <td>3 h</td>
              <td>15 h</td>
              <td>no limit</td>
            </tr>
            <tr>
              <td>People per room</td>
              <td>5</td>
              <td>30</td>
              <td>no limit</td>
            </tr>
            <tr>
              <td>Custom quizzes</td>
              <td>3</td>
              <td>50</td>
              <td>no limit</td>
            </tr>
            <tr>
              <td>Questions per quiz</td>
              <td>20</td>
              <td>50</td>
              <td>no limit</td>
            </tr>
            <tr>
              <td>Confessions a day</td>
              <td>1</td>
              <td>15</td>
              <td>no limit</td>
            </tr>
          </tbody>
        </table>
      </div>
      <Shot name="pricing" alt="The pricing page with Free, Plus and Premium cards and a monthly or annual toggle">
        <b>/pricing</b> · three plans, monthly or yearly
      </Shot>
      <HowItWorks id="plans" label="How plans, limits and payments work" />

      <h2 id="architecture">The architecture in one picture</h2>
      <p>
        Almost everything is one Next.js app. Its pages run in the browser; its API routes and server actions run on the
        server, and they are the only code that touches the database or holds secret keys. Rather than build video,
        accounts and payments myself, I used three services for them: <strong>Stream</strong> carries the audio and
        video for study and quiz rooms, <strong>Kinde</strong> handles sign-in and sessions, and <strong>Stripe</strong>{' '}
        takes payments. Data lives in <strong>MongoDB</strong>, reached through
        <strong> Prisma</strong>, which turns one schema file into typed queries.
      </p>
      <Diagram
        caption={
          <>
            <b>Figure 1.</b> Solid grey lines are ordinary requests. Lime lines carry live audio and video: through
            Stream for rooms, and straight between browsers for Talk.
          </>
        }
      >
        <ArchitectureDiagram />
      </Diagram>
      <p>
        The odd one out is Talk. Pairing strangers needs a connection that stays open while you wait, and a Next.js API
        route answers one request and is done. So Talk has its own small Node server, Socket.IO on top of Express, with
        Redis holding the list of people waiting. Once two people are paired, their video goes straight from one browser
        to the other, so that server only ever passes short messages.
      </p>
      <div className="bp-table">
        <table>
          <thead>
            <tr>
              <th>Layer</th>
              <th>What I used</th>
              <th>What it does here</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Framework</td>
              <td>Next.js 15 (App Router), React 18, TypeScript</td>
              <td>Pages, API routes and server actions in one project</td>
            </tr>
            <tr>
              <td>Styling</td>
              <td>Tailwind CSS, shadcn/ui</td>
              <td>The pastel look; ready-made dialogs, selects and toasts</td>
            </tr>
            <tr>
              <td>Data</td>
              <td>MongoDB Atlas, Prisma 6</td>
              <td>29 models in one schema file, typed queries</td>
            </tr>
            <tr>
              <td>Accounts</td>
              <td>Kinde</td>
              <td>Google and email sign-in, server-side sessions</td>
            </tr>
            <tr>
              <td>Video rooms</td>
              <td>Stream Video (React and Node SDKs)</td>
              <td>Study and quiz calls, participant events, webhooks</td>
            </tr>
            <tr>
              <td>Random chat</td>
              <td>Socket.IO, Redis, WebRTC</td>
              <td>Matchmaking, signalling, peer-to-peer video</td>
            </tr>
            <tr>
              <td>Payments</td>
              <td>Stripe</td>
              <td>Payment Links, webhooks, the billing portal</td>
            </tr>
            <tr>
              <td>Email</td>
              <td>Nodemailer</td>
              <td>The contact form on the about page</td>
            </tr>
          </tbody>
        </table>
      </div>

      <h2 id="sign-in">Signing in</h2>
      <p>
        Kinde runs the login screens. When it sends you back, you land on <code>/auth/callback</code>, which calls a
        server action,
        <code> checkAuthStatus</code>, that creates your row in the <code>User</code> collection or refreshes your name
        and photo. Your Kinde id becomes your user id everywhere: in MongoDB, in Stream, and in every model that points
        at a user.
      </p>
      <p>
        <code>middleware.ts</code> decides what needs a login. Browsing is mostly open, so you can read confessions or
        the pricing page signed out, but Talk and the admin pages send you to <code>/login</code> first.
      </p>
      <p>
        Video needs one more step. The Stream SDK in the browser needs a token that proves who you are, and making one
        requires Stream&apos;s secret key, which must never reach the browser. So the browser asks a server action for
        it:
      </p>
      <Code file="actions/stream.actions.ts (trimmed)">{`'use server';

export const tokenProvider = async () => {
  const { getUser } = getKindeServerSession();
  const user = await getUser();
  if (!user) throw new Error('User is not authenticated');

  const client = new StreamClient(apiKey, apiSecret); // the secret stays on the server
  await client.upsertUsers([{ id: user.id, name, image: user.picture }]);

  const exp = Math.floor(Date.now() / 1000) + 3600; // valid for one hour
  const issued = Math.floor(Date.now() / 1000) - 60; // dated a minute back, for clock drift
  return client.createToken(user.id, exp, issued);
};`}</Code>
      <p>
        Why only an hour? The token lives in the browser, where it could leak, and anyone holding it can act as you on
        Stream until it expires. A short life limits that, and once you sign out of Study-Talk you can&apos;t get a new
        one. You never notice the limit, because <code>StreamClientProvider.tsx</code> hands the SDK this function, not
        a token. When a token runs out, the SDK calls <code>tokenProvider()</code> again, which checks your Kinde
        session and returns a fresh one, so a three-hour study session quietly uses three tokens. The{' '}
        <code>issued</code> line dates the token a minute back. Stream rejects a token issued &ldquo;in the
        future&rdquo;, and if the server&apos;s clock runs a few seconds ahead of Stream&apos;s, a brand-new token would
        look exactly like that. The minute of slack absorbs the difference without shortening the token&apos;s hour.
      </p>

      <h2 id="study-rooms">Study rooms and the study clock</h2>
      <p>
        A study room is a Stream call plus a row in MongoDB. Creating one makes the call with Stream&apos;s SDK (
        <code>client.call(&apos;default&apos;, id).getOrCreate()</code>), saves its name, host and settings, and sends
        you to
        <code> /meetups/study-groups/meeting/[id]</code>. Joining is guarded by a single request,{' '}
        <code>/api/room/access-check</code>, which looks up four things at once: whether you are blocked site-wide,
        whether you are banned from this room, whether the room is full, and whether you have used up today&apos;s hours
        on your plan.
      </p>
      <p>
        The interesting part is counting study time. My first attempt timed sessions in the browser, and a browser
        can&apos;t be trusted to report back when a tab closes or the connection drops. So I let Stream tell me instead:
        Stream sends <em>webhooks</em>, HTTP requests to my API, whenever someone joins or leaves a call, and the server
        records study sessions from those.
      </p>
      <Diagram
        caption={
          <>
            <b>Figure 2.</b> Recording a study session. The browser only asks permission and joins; Stream&apos;s
            webhooks drive everything that gets saved.
          </>
        }
      >
        <StudyTimeDiagram />
      </Diagram>
      <p>
        Each finished session becomes minutes on a <code>StudySession</code> row. The leaderboard adds them up per
        person for today or the last seven days, and a streak counts the days in a row you have studied. The webhook
        also re-checks bans: if a blocked or banned user slips into a call, the handler removes them through
        Stream&apos;s API.
      </p>
      <p>
        Rooms need tidying too. Before showing a room, the list endpoint asks Stream about it and closes it if the host
        has left, it is empty, or it has been idle for five minutes. A script,{' '}
        <code>scripts/cleanup-orphan-calls.ts</code>, sweeps up anything left over.
      </p>

      <h2 id="compete">Quiz battles without a game server</h2>
      <p>
        A live quiz needs everyone to see the same question at the same moment. The usual answer is a game server. I
        used something that was already in the room: every Stream call carries a small <code>custom</code> object, and
        when the host changes it, every other participant receives the change in real time.
      </p>
      <p>
        So the host&apos;s browser acts as the quiz clock. Starting a quiz creates a <code>QuizSession</code> in MongoDB
        and writes the quiz state into the call; each player&apos;s browser subscribes and redraws.
      </p>
      <Diagram
        caption={
          <>
            <b>Figure 3.</b> The quiz state lives in the Stream call itself. The host writes it; everyone else follows
            it.
          </>
        }
      >
        <QuizSyncDiagram />
      </Diagram>
      <Code file="src/components/compete/CallRoom.tsx (simplified)">{`// host: start the quiz
await call.update({
  custom: { quizStarted: true, sessionId, currentIdx: 0, startTime: Date.now(), quizEnded: false },
});

// every player: follow along
call.state.custom$.subscribe((custom) => {
  if (typeof custom.currentIdx === 'number') setCurrentIdx(custom.currentIdx);
  if (typeof custom.startTime === 'number') {
    const elapsed = Math.floor((Date.now() - custom.startTime) / 1000);
    setTimeLeft(Math.max(0, timePerQuestion - elapsed));
  }
  if (custom.quizEnded) setQuizEnded(true);
});`}</Code>
      <p>
        Sharing a start time rather than a countdown is what keeps it fair: a player who joins late, or whose tab was
        asleep, works out the true time left from the shared clock instead of starting a fresh one. When time runs out,
        each browser submits its answer (or a blank) and the host moves everyone to the next question.
      </p>
      <p>
        Answers are stored with a unique key on session, question and user, so nobody can answer twice, and scores are
        counted on the server from the stored answers. Every round gets a new session id, so restarting a quiz never
        mixes old answers with new ones.
      </p>

      <h2 id="confessions">Confessions and the hot score</h2>
      <p>
        The feed loads 20 posts at a time and fetches more as you near the bottom. It pages with a <em>cursor</em>{' '}
        rather than page numbers: each response ends with a marker made from the last post (its time or hot score, plus
        its id), and the next request asks for posts after that marker. Unlike &ldquo;page 3&rdquo;, that never skips or
        repeats posts when new ones arrive. Every 30 seconds the page checks for new posts and offers a &ldquo;new
        confessions&rdquo; banner instead of shuffling the feed under your thumb.
      </p>
      <p>The Hottest tab ranks posts by a score that is recalculated whenever someone votes or comments:</p>
      <Code file="src/lib/db-utils.ts · updateConfessionHotScore">{`engagement  = votes + 2 × comments
controversy = 1 − |believe − doubt| / votes        0 = everyone agrees, 1 = an even split
hot score   = engagement × (1 + controversy) × e^(−hours since posting / 24)`}</Code>
      <p>
        So a comment is worth two votes, and views don&apos;t count. A post that splits its readers scores up to twice
        as much as one with the same engagement where everyone agrees. And the exponential decay leaves a post with 37%
        of its score after a day and 5% after three. The decay only applies when the score is recalculated, so a post
        that goes quiet keeps its last score until someone votes or comments again. The explorer shows the score a post
        would get if it were recalculated at each hour. Try it:
      </p>
      <HotScoreExplorer />
      <p>
        Votes had a subtle bug. Voting is <em>optimistic</em>: the count changes the moment you tap, and the request
        follows. Each tab (Posts, Hottest, Saved, My Posts) kept its own copy of the feed, so you could vote on Posts,
        switch to Hottest before the request finished, and vote again. The server counted one vote; the screen showed
        two. The fix, <code>useVoteState</code>, keeps one vote store shared by every tab plus a set of votes still in
        flight. A second tap on the same button of the same post is ignored until the first settles, and a failed
        request rolls the count
        back.
      </p>
      <p>
        The universities tab was the other big job: about 14,000 universities in 185 countries, seeded from one file per
        country. Counting each university&apos;s confessions on every page load was slow, so each{' '}
        <code>University</code> row now keeps its own
        <code> confessionCount</code>, bumped when a post is created, and the heavy queries run as MongoDB aggregation
        pipelines with indexes behind them.
      </p>

      <h2 id="talk">Talk: introducing strangers</h2>
      <p>
        Talk is the one feature that doesn&apos;t use Stream. Its video goes directly between the two browsers using
        WebRTC, the browser&apos;s built-in peer-to-peer video, so there is no media server to pay for. The catch is
        that two browsers can&apos;t find each other on their own: something has to introduce them and carry their first
        few messages. That is the Talk server&apos;s job.
      </p>
      <Diagram
        caption={
          <>
            <b>Figure 4.</b> Pairing and the WebRTC handshake. The server passes messages along without reading them;
            once the call connects, it is out of the picture.
          </>
        }
      >
        <TalkDiagram />
      </Diagram>
      <p>
        Matching uses a Redis list called <code>users</code>. When you press start, the server checks the list. If
        it&apos;s empty you are added and wait; if not, it picks a random waiting person, removes them, and tells you
        both who your partner is.
      </p>
      <Code file="websocket/src/userController/UserController.js (simplified)">{`const waiting = await client.lLen('users');

if (waiting === 0) {
  await client.rPush('users', JSON.stringify({ socketId: socket.id, username: socket.username }));
  io.to(socket.id).emit('waiting', 'Waiting for another user to join');
} else {
  const pair = await makePair(waiting, socket); // LINDEX a random entry, then LREM it
  pair.forEach((user) => io.to(user.socketId).emit('getStrangerData', user));
}`}</Code>
      <p>
        Then the browsers set up the call. Each asks Google&apos;s public STUN server for its public address, and they
        swap an
        <em> offer</em>, an <em>answer</em> and a stream of <em>ICE candidates</em> (possible network routes), all
        passed through the server with <code>io.to(partnerId).emit(&apos;message&apos;, …)</code>.
      </p>
      <p>
        There is a classic trap here: if both browsers send an offer at the same moment, the handshake deadlocks. The
        code uses WebRTC&apos;s
        <em> perfect negotiation</em> pattern. The server marks one partner <em>polite</em> and the other not, and when
        offers collide, the impolite side ignores the incoming offer while the polite side gives way and answers it.
      </p>
      <Code file="src/lib/talk/webrtc-signaling.tsx">{`const offerCollision =
  description.type === 'offer' && (makingOffer || pc.signalingState !== 'stable');

ignoreOffer = !polite && offerCollision;
if (ignoreOffer) return;

await pc.setRemoteDescription(description);
if (description.type === 'offer') {
  await pc.setLocalDescription(); // builds our answer
  socket.emit('message', { description: pc.localDescription, to: strangerId });
}`}</Code>
      <p>
        Pressing <em>New</em> tells your partner you have left, throws away the old peer connection and puts you back in
        the queue.
      </p>

      <h2 id="payments">Plans and payments</h2>
      <p>Card details never touch my code. The whole flow is Stripe&apos;s pages plus one webhook:</p>
      <ol className="bp-steps">
        <li>
          <b>Pick a plan.</b> Each pricing button is a Stripe Payment Link. Clicking it saves the link in{' '}
          <code>localStorage</code> and sends you through sign-in.
        </li>
        <li>
          <b>Come back signed in.</b> <code>/auth/callback</code> syncs your account, finds the saved link and forwards
          you to Stripe with your email filled in.
        </li>
        <li>
          <b>Pay on Stripe.</b> Checkout happens entirely on Stripe&apos;s site.
        </li>
        <li>
          <b>Stripe calls back.</b> A <code>checkout.session.completed</code> webhook arrives. The handler checks
          Stripe&apos;s signature, matches the price id to Plus or Premium, monthly or yearly, and saves a{' '}
          <code>Subscription</code> row and your new plan.
        </li>
        <li>
          <b>Limits follow the plan.</b> Every limit check reads the plan from the database. Cancelling sends{' '}
          <code>customer.subscription.deleted</code>, which puts you back on Free; the account page links to
          Stripe&apos;s billing portal for changes.
        </li>
      </ol>

      <h2 id="safety">Keeping it safe</h2>
      <p>
        An app that puts strangers on camera together needs moderation from day one. Study-Talk has four layers of it.
      </p>
      <ul>
        <li>
          <strong>Reports.</strong> People can be reported from Talk, from study and quiz rooms, and from any
          confession. Reports land on an admin page.
        </li>
        <li>
          <strong>Blocks and bans.</strong> An admin can block someone site-wide; a host can ban someone from one room. Both are checked before you join and again by the webhook when you do.
        </li>
        <li>
          <strong>Limits.</strong> Per-IP rate limits on the busy endpoints, daily posting limits per plan, and
          sanitising of everything users type.
        </li>
        <li>
          <strong>Reputation and bots.</strong> Each user has a reputation score built from their activity, the votes
          their posts get and their report history. A bot check estimates how likely an account is to be automated; so
          far only two of its checks, on how much an account does and how much engagement it gets, are filled in.
          Admins see both on a dashboard.
        </li>
      </ul>
      <HowItWorks id="moderation" label="How reports, blocks and bans work" />
      <HowItWorks id="reputation" label="How reputation and the bot check work" />
      <HowItWorks id="limits" label="How rate limits and input cleaning work" />

      <h2 id="timeline">How it came together</h2>
      <p>
        The repository starts on 16 June 2025 from a UI template I had been using for Thanodi, my Setswana–English
        language site, so the first week is mostly moving that onto Next.js. The project was called Lets Study at first
        and became Study-Talk along the way. Feature work starts in July: Talk first, then quiz rooms, study groups and
        confessions, then three weeks of limits, polish and performance.
      </p>
      <CommitsChart />

      <h2 id="lessons">What I&apos;d change</h2>
      <p>Looking back at it now, these are the things I would fix first.</p>
      <ul>
        <li>
          <strong>Verify Stream&apos;s webhooks.</strong> The Stripe handler checks that each webhook really came from
          Stripe; the Stream handler doesn&apos;t yet, so anyone who found the URL could post fake join and leave
          events. Stream signs its webhooks, so the check is a few lines.
        </li>
        <li>
          <strong>Move rate limits into Redis.</strong> The limiter keeps its counters in memory, so they reset on every
          restart and aren&apos;t shared between server instances. Redis is already running for Talk.
        </li>
        <li>
          <strong>Don&apos;t hang the quiz on one tab.</strong> Making the host&apos;s browser the quiz clock kept
          things simple, but if that tab sleeps or closes mid-question, the quiz stalls. A server-side timer, or letting
          any player advance once time is up, would fix it.
        </li>
        <li>
          <strong>
            Split <code>db-utils.ts</code>.
          </strong>{' '}
          One file with nearly every query was handy early on; at 3,200 lines, a file per feature would be easier to
          work in.
        </li>
        <li>
          <strong>Put plan limits in one place.</strong> Rules like &ldquo;free gets 3 hours, Plus gets 15&rdquo; are
          checked in several routes. One limits module would keep them from drifting apart.
        </li>
        <li>
          <strong>Write real tests.</strong> The <code>check-*</code>, <code>fix-*</code> and <code>test-*</code>{' '}
          scripts show how much debugging happened against the live database. Automated tests around votes, quiz scoring
          and the webhooks would catch regressions sooner.
        </li>
        <li>
          <strong>Trim the template.</strong> Several dependencies from the starting template, such as three.js,
          Recharts and Framer Motion, are never imported.
        </li>
      </ul>

      <hr />
      <NextPart to="study-talk-codebase" />
    </>
  );
}
