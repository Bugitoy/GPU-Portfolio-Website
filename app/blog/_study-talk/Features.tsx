import Link from 'next/link';
import type { ReactNode } from 'react';
import { JoinRoomDiagram } from './diagrams';
import { Code, Diagram, NextPart, Note, SeriesNav, Toc } from './ui';

// Part 3: every feature explained from the code, step by step, with its edge cases

function WatchOut({ children }: { children: ReactNode }) {
  return <Note label="Watch out">{children}</Note>;
}

export function StudyTalkFeatures() {
  return (
    <>
      <SeriesNav current="study-talk-features" />

      <p className="lede">
        Part 1 gave the short version of how each feature works. This part is the long version, written from the code
        itself. Each section starts with a plain-English explanation, then follows the feature step by step through the
        code, lists the files involved, and ends with the places where it behaves in ways you might not expect.
      </p>

      <Toc
        items={[
          ['sign-in', 'Signing in'],
          ['rooms', 'Study rooms'],
          ['study-time', 'The study clock, streaks and the leaderboard'],
          ['quiz', 'Quiz battles'],
          ['confessions', 'Confessions'],
          ['universities', 'The universities tab'],
          ['talk', 'Talk'],
          ['plans', 'Plans, limits and payments'],
          ['moderation', 'Reports, blocks and bans'],
          ['reputation', 'Reputation and the bot check'],
          ['limits', 'Rate limits and cleaning what people type']
        ]}
      />

      {/* ---------------------------------------------------------------- sign-in */}
      <h2 id="sign-in">Signing in</h2>
      <p>
        Kinde handles the hard part of accounts: passwords, Google sign-in and the session cookie. Study-Talk never sees
        your password. What it keeps is its own copy of you, a row in the <code>User</code> collection, and that row
        uses your Kinde id as its id. Every other record that points at a person (a vote, a study session, a report)
        stores that same id.
      </p>
      <p>
        Signing in is a round trip. You leave Study-Talk for Kinde&apos;s page, Kinde sends you back to{' '}
        <code>/auth/callback</code>, and that page makes sure your <code>User</code> row exists and is up to date before
        sending you on.
      </p>

      <h3>Step by step</h3>
      <ol>
        <li>
          <strong>Off to Kinde.</strong> The sign-in button goes to <code>/api/auth/login</code>, Kinde&apos;s own route handler,
          which redirects you to Kinde.
        </li>
        <li>
          <strong>Kinde signs you in.</strong> It checks who you are, sets its session cookies, and sends you to{' '}
          <code>/auth/callback</code>.
        </li>
        <li>
          <strong>Your row is synced.</strong> The callback page calls a server action, <code>checkAuthStatus</code>. It looks you up
          by Kinde id, then by email. If neither finds you, it creates your row; otherwise it refreshes your name, email
          and photo.
        </li>
        <li>
          <strong>On to where you were going.</strong> If you clicked a plan on the pricing page before signing in, the page finds
          that plan&apos;s Stripe link in <code>localStorage</code> and forwards you to it with your email filled in.
          Otherwise it sends you home.
        </li>
      </ol>

      <h3>Which pages need you to be signed in</h3>
      <p>
        <code>src/middleware.ts</code> runs before every page. Ten pages are open to everyone: <code>/</code>,{' '}
        <code>/about</code>, <code>/pricing</code>, <code>/account</code>, <code>/login</code>, <code>/meetups</code>, and
        the main Study Groups, leaderboard, Confessions and Compete pages. The match is exact, so anything deeper (a
        single confession, a room, the create-room forms, Talk, the admin pages) sends you to <code>/login</code> first.
      </p>
      <p>
        API routes skip the middleware. Each route that needs to know who you are asks Kinde for the session itself, with{' '}
        <code>getKindeServerSession()</code>. That is why the confession feed loads for signed-out visitors while
        posting, voting and commenting need an account.
      </p>

      <p className="bp-incode">
        <strong>In the code:</strong> <code>src/app/auth/callback/actions.ts</code>, <code>src/middleware.ts</code>, <code>src/app/api/auth/[kindeAuth]/route.js</code>
      </p>

      <WatchOut>
        <p>
          If an email address already has a row under a different id (say the Kinde account was deleted and made again),
          the callback finds the old row by email and updates its name and photo, but keeps the old id. Every other
          lookup uses the new Kinde id, so it won&apos;t find that row.
        </p>
      </WatchOut>

      {/* ---------------------------------------------------------------- rooms */}
      <h2 id="rooms">Study rooms</h2>
      <p>
        A study room is two things working together. Stream runs the video call itself, carrying everyone&apos;s camera
        and microphone. MongoDB holds what Stream doesn&apos;t know about: the room&apos;s name, who the host is, how many
        people fit, and who is banned. Study-Talk&apos;s server is the go-between that keeps the two in step.
      </p>
      <p>
        Creating a room saves its settings, creates the call on Stream and lists the room. Joining one checks four things
        first: that you aren&apos;t blocked, aren&apos;t banned from this room, haven&apos;t used up today&apos;s hours, and
        that the room isn&apos;t full. Once you are in, Stream tells the server through a webhook, and the server checks
        the first two again.
      </p>
      <Diagram
        caption={
          <>
            <b>Figure 1.</b> Joining a room. The server checks you twice: once before you join, and again when
            Stream&apos;s webhook reports that you have.
          </>
        }
      >
        <JoinRoomDiagram />
      </Diagram>

      <h3>Step by step: creating a room</h3>
      <ol>
        <li>
          <strong>Settings are checked.</strong> The form posts to <code>/api/room-settings</code>. The server checks the name (2 to
          50 characters, letters, numbers and simple punctuation, and none of a few reserved words such as
          &ldquo;admin&rdquo; or &ldquo;test&rdquo;), the mic and camera rules (on, off or flexible) and the size (5 to
          30 people, or no limit). It also checks the size against your plan: Free allows up to 5, Plus up to 30, and
          only Premium can choose no limit.
        </li>
        <li>
          <strong>The call is created.</strong> The browser creates the call on Stream with <code>call.getOrCreate()</code>, using a
          new random id.
        </li>
        <li>
          <strong>The room is listed.</strong> It posts the call id, name and your id to <code>/api/study-groups</code>, which saves
          a <code>StudyGroupRoom</code> row so the room shows up in the list.
        </li>
        <li>
          <strong>You go in.</strong> You are sent to <code>/meetups/study-groups/meeting/[id]</code>, the room itself.
        </li>
      </ol>

      <h3>Step by step: joining a room</h3>
      <ol>
        <li>
          <strong>The access check.</strong> When the room page opens, before the camera check, it asks{' '}
          <code>/api/room/access-check</code> whether you may join. The server runs its lookups in parallel: your{' '}
          <code>isBlocked</code> flag, a <code>RoomBan</code> for you in this room, today&apos;s hours against your plan
          (3 on Free, 15 on Plus, none on Premium), and the number of people marked as present against the room&apos;s
          size.
        </li>
        <li>
          <strong>A refusal says why.</strong> If any check fails, you see which one, and you don&apos;t join.
        </li>
        <li>
          <strong>You join the call.</strong> Otherwise the browser joins the Stream call, and your camera and microphone start
          flowing through Stream.
        </li>
        <li>
          <strong>Stream reports it.</strong> Stream sends a <em>participant joined</em> webhook to{' '}
          <code>/api/webhooks/stream-call-events</code>. The server checks the block and the ban again. If either
          applies, it removes you from the call through Stream&apos;s API.
        </li>
        <li>
          <strong>You are counted.</strong> If not, it marks you present and opens your study session for today (see{' '}
          <a href="#study-time">the study clock</a>). Your browser updates your streak.
        </li>
      </ol>

      <h3>How the room list stays up to date</h3>
      <p>
        The list page asks <code>/api/study-groups</code> for rooms every few seconds. The server keeps each answer for
        five seconds, so many people refreshing at once cost one round of work. For each room that MongoDB says is open,
        it asks Stream for the call and its members, and closes the room (sets <code>ended</code> in MongoDB) if:
      </p>
      <ul>
        <li>Stream says the call has ended,</li>
        <li>nobody is in it,</li>
        <li>the host isn&apos;t in it, or</li>
        <li>nothing about the call has changed for five minutes.</li>
      </ul>
      <p>Full rooms stay open but are left off the list.</p>

      <h3>Step by step: a host bans someone</h3>
      <ol>
        <li>
          <strong>The ban is saved.</strong> The host picks a person and a reason. <code>/api/room/ban</code> saves a{' '}
          <code>RoomBan</code> for that person and this room only, and removes them from the call&apos;s members on
          Stream.
        </li>
        <li>
          <strong>Their browser is told to leave.</strong> The server also writes <code>forceUserDisconnect: &lt;their id&gt;</code>{' '}
          into the call&apos;s shared <code>custom</code> data. Every browser in the room receives it; the banned
          person&apos;s browser sees its own id, leaves the call and goes back to the room list.
        </li>
        <li>
          <strong>A fallback, in case.</strong> The host&apos;s browser checks every five seconds for half a minute and calls{' '}
          <code>/api/room/force-remove</code> if the person is still there.
        </li>
        <li>
          <strong>They stay out.</strong> From then on, both the access check and the webhook turn them away from that room. Other
          rooms are unaffected.
        </li>
      </ol>

      <p className="bp-incode">
        <strong>In the code:</strong> <code>src/app/api/room/access-check/route.ts</code>, <code>src/app/api/webhooks/stream-call-events/route.ts</code>, <code>src/app/api/room-settings/route.ts</code>, <code>src/app/api/study-groups/route.ts</code>, <code>src/app/api/room/ban/route.ts</code>, <code>src/hooks/useMeetingRoom.ts</code>
      </p>

      <WatchOut>
        <ul>
          <li>
            <strong>A room can vanish from the list early.</strong> When anyone leaves, the webhook marks the room as
            ended in MongoDB. The code comment says this is for when the host leaves, but nothing checks who left. The
            call carries on for the people still in it; newcomers just can&apos;t find it.
          </li>
          <li>
            <strong>The daily limit is checked at the door.</strong> Your hours are compared with your plan when you
            join, not during the call, so a session that starts under the limit can run past it.
          </li>
        </ul>
      </WatchOut>

      {/* ---------------------------------------------------------------- study time */}
      <h2 id="study-time">The study clock, streaks and the leaderboard</h2>
      <p>
        All study time lives in one kind of record, a <code>StudySession</code>: one person, one room, one day, and how
        many minutes they spent there. The record is opened when you join and filled in when you leave. Everything you
        see about your studying is added up from these records: today&apos;s hours, the progress bar, the leaderboard.
      </p>
      <p>
        The minutes come from Stream. When you leave, Stream&apos;s webhook says so, often with how long you were in the
        call; if it doesn&apos;t say, the server counts from the moment you joined. When a whole call ends, any sessions
        still open are closed the same way.
      </p>

      <h3>Step by step</h3>
      <ol>
        <li>
          <strong>You join.</strong> The webhook calls <code>startStudySession</code>, which creates today&apos;s session for you in
          this room, or reuses it if one already exists.
        </li>
        <li>
          <strong>The room page reports too.</strong> As a backup, the page itself posts <code>start</code> and later{' '}
          <code>end</code> to <code>/api/study-sessions/stream-duration</code>, which calls the same functions. Whichever
          report fills in the minutes first wins; the other sees the session already has a duration and leaves it alone.
        </li>
        <li>
          <strong>You leave.</strong> The webhook marks you absent and writes the minutes into your session.
        </li>
        <li>
          <strong>Your hours update.</strong> <code>getDailyStudyTime</code> adds up today&apos;s sessions. The room page fetches it
          when you arrive and every five minutes, and shows it against a 10-hour goal, with badges at 1, 3, 5, 8 and 10
          hours.
        </li>
      </ol>

      <h3>Streaks</h3>
      <p>
        When you join a room, the page posts to <code>/api/user/streak</code>, which keeps one <code>UserStreak</code>{' '}
        row per person:
      </p>
      <ul>
        <li>If you already counted today, nothing changes.</li>
        <li>If your last day was yesterday, the streak goes up by one.</li>
        <li>Otherwise it starts again at one.</li>
      </ul>
      <p>The longest streak and the total number of days are kept alongside.</p>

      <h3>The leaderboard</h3>
      <p>
        <code>getLeaderboard</code> loads every finished session from today, or from the last seven days, adds up the
        minutes for each person, sorts them from most to least, and returns one page of the result. It does the adding in
        the server&apos;s memory rather than in the database, which is simple and fine at this size.
      </p>

      <p className="bp-incode">
        <strong>In the code:</strong> <code>src/lib/db-utils.ts</code>, <code>src/hooks/useStreamStudyTimeTracker.ts</code>, <code>src/app/api/user/streak/route.ts</code>, <code>src/app/api/leaderboard/route.ts</code>
      </p>

      <WatchOut>
        <ul>
          <li>
            <strong>One session per room per day.</strong> If you leave a room and rejoin it later the same day, the
            server reuses your session, which already has its minutes, and nothing overwrites them. The second stint
            isn&apos;t counted. Time in a different room is.
          </li>
          <li>
            <strong>Some paths use the whole call&apos;s length.</strong> When a call ends, and in the page&apos;s backup
            report, the duration comes from the call rather than from you. Someone who joined late can be credited with
            time from before they arrived.
          </li>
          <li>
            <strong>A streak counts joining, not studying.</strong> Joining any room for a minute keeps it going.
          </li>
          <li>
            <strong>&ldquo;Today&rdquo; is the server&apos;s today.</strong> Days start at the server&apos;s midnight,
            which on most hosting is midnight UTC, not yours.
          </li>
          <li>
            <strong>Only the first room goal ticks.</strong> The row of goals in a room (join, make a friend, write a
            message, stay 30 minutes) starts with &ldquo;join&rdquo; ticked, and nothing ticks the other three yet.
          </li>
        </ul>
      </WatchOut>

      {/* ---------------------------------------------------------------- quiz */}
      <h2 id="quiz">Quiz battles</h2>
      <p>
        A quiz room is a study-style room with a list of questions attached. The questions are copied into the room when
        the host picks a topic or one of their own quizzes, so a room always plays from its own copy. As{' '}
        <Link href="/blog/study-talk#compete">Part 1 explains</Link>, the host&apos;s browser acts as the clock and every
        player follows the state the host writes into the Stream call.
      </p>
      <p>
        Your answer is saved the moment you tap it. When time runs out, the host&apos;s browser moves everyone to the next
        question. Scores are worked out at the end on the server, by comparing each saved answer with the correct one.
      </p>

      <h3>Step by step</h3>
      <ol className="bp-steps">
        <li>
          <b>Settings</b>The host chooses 5 to 30 questions and 5 to 30 seconds per question, or no time limit.
        </li>
        <li>
          <b>Questions</b>Picking a built-in topic loads all of that topic&apos;s questions, shuffles them, and copies
          them into the room through <code>/api/quiz-room/[id]/questions</code>. That replaces the room&apos;s previous
          questions and deletes any old answers. A custom quiz is copied the same way, in the order it was written. The
          game uses the first however-many questions the host chose.
        </li>
        <li>
          <b>Start</b>The host presses start. The server creates a <code>QuizSession</code>, and the host writes its id,
          question 0 and the start time into the call.
        </li>
        <li>
          <b>Answer</b>Tapping an option posts its text to <code>/api/quiz-room/[id]/answer</code>. The database keeps one
          answer per session, question and player; sending another replaces the first.
        </li>
        <li>
          <b>Time up</b>Every browser that hasn&apos;t answered sends the answer &ldquo;blank&rdquo;. The host&apos;s
          browser writes the next question number and a new start time into the call, or <code>quizEnded</code> after
          the last question.
        </li>
        <li>
          <b>Results</b><code>/api/quiz-room/[id]/results</code> loads the questions and this session&apos;s answers,
          gives one point for each answer that matches the correct one, and lists every player&apos;s answers in
          question order.
        </li>
      </ol>

      <h3>Custom quizzes</h3>
      <p>
        Quizzes you write are saved to your library through <code>/api/user-quizzes</code>, which checks your plan first:
        Free can keep 3 quizzes and Plus 50, with no limit on Premium. Each question has four options and one correct
        answer.
      </p>

      <p className="bp-incode">
        <strong>In the code:</strong> <code>src/components/compete/CallRoom.tsx</code>, <code>src/app/api/quiz-room/[id]/</code>, <code>src/app/api/user-quizzes/route.ts</code>
      </p>

      <WatchOut>
        <ul>
          <li>
            <strong>The host&apos;s tab is the clock.</strong> Only the host&apos;s browser moves the quiz on. If the host
            closes the tab or their computer sleeps, everyone waits on the same question.
          </li>
          <li>
            <strong>No time limit means the host sets the pace.</strong> Without a timer, the quiz moves on one second
            after the host answers. Anyone who hasn&apos;t answered by then misses that question.
          </li>
          <li>
            <strong>Restarting is clean.</strong> Each start or restart makes a new session id, so old answers never mix
            into new scores.
          </li>
        </ul>
      </WatchOut>

      {/* ---------------------------------------------------------------- confessions */}
      <h2 id="confessions">Confessions</h2>
      <p>
        A confession is a title and a body, posted under your name or anonymously, and optionally tied to a university.
        Readers can believe or doubt it, comment, reply to comments, save it, share it or report it. Each post carries its
        own running totals (believes, doubts, comments, saves), so the feed can show them without counting anything.
      </p>
      <p>
        Voting is the fiddly part. Your vote shows on screen straight away, before the server has answered. On the
        server, one vote per person per post is enforced by the database, and the vote and the totals are changed
        together in a transaction, so they can&apos;t drift apart.
      </p>

      <h3>Step by step: posting</h3>
      <ol>
        <li>
          <strong>Your limit is checked.</strong> <code>/api/confessions</code> checks you are signed in, then your daily limit: 1 a
          day on Free, 15 on Plus, no limit on Premium.
        </li>
        <li>
          <strong>The text is cleaned.</strong> It cleans the title and body (see <a href="#limits">cleaning what people type</a>)
          and checks their lengths: up to 200 characters for the title and 5,000 for the body.
        </li>
        <li>
          <strong>The post is saved.</strong> If you chose a university, it finds it by name, or creates it, and adds one to its{' '}
          <code>confessionCount</code> in the same transaction that saves the post.
        </li>
        <li>
          <strong>Your reputation updates.</strong> It updates your activity counts and reputation (see{' '}
          <a href="#reputation">reputation</a>).
        </li>
      </ol>

      <h3>Step by step: voting</h3>
      <ol className="bp-steps">
        <li>
          <b>The screen changes first</b>You tap Believe or Doubt. The shared vote store, <code>useVoteState</code>,
          changes the count on screen in every tab and marks that button on that post as in flight, so a second tap on it
          is ignored until the first settles.
        </li>
        <li>
          <b>The request goes out</b>The browser posts to <code>/api/confessions/vote</code>: a vote, or an{' '}
          <em>unvote</em> if you tapped the vote you had already cast.
        </li>
        <li>
          <b>Vote and totals change together</b>In a transaction, the server creates your vote, or switches it, and moves
          the two counters to match. If another request changes the same post at the same moment, the transaction fails
          and is retried up to three times, waiting a little longer each time.
        </li>
        <li>
          <b>Scores follow</b>The server then recalculates the post&apos;s hot score and your reputation.
        </li>
        <li>
          <b>A failure rolls back</b>If the request fails, the store drops the on-screen change, and the post shows the
          server&apos;s count again.
        </li>
      </ol>

      <h3>Comments, replies and saving</h3>
      <ul>
        <li>
          <strong>Comments</strong> come in two levels: comments on the post, and replies to a comment. They are posted
          under your name, even on an anonymous confession, and each has its own like and dislike counts. Tapping the same
          button again takes your vote back.
        </li>
        <li>
          <strong>Saving</strong> adds a <code>SavedConfession</code> row and one to the post&apos;s save count, in one
          transaction. The Saved tab lists those rows.
        </li>
      </ul>

      <h3>The hot score, exactly</h3>
      <p>The Hottest tab sorts by a score stored on each post:</p>
      <Code file="src/lib/db-utils.ts · updateConfessionHotScore">{`engagement  = votes + 2 × comments            replies count as comments
controversy = 1 − |believe − doubt| / votes    0 = everyone agrees, 1 = an even split
hot score   = engagement × (1 + controversy) × e^(−hours since posting / 24)`}</Code>
      <p>
        The score is recalculated only when someone votes, takes a vote back or comments. In between, the stored score
        doesn&apos;t change, so the time decay is applied only at those moments.
      </p>

      <p className="bp-incode">
        <strong>In the code:</strong> <code>src/app/api/confessions/</code>, <code>src/hooks/useVoteState.ts</code>, <code>src/components/CommentSection.tsx</code>, <code>src/lib/db-utils.ts</code>
      </p>

      <WatchOut>
        <p>
          Because the hot score only changes when someone interacts, a post that got a burst of votes yesterday and
          nothing since keeps yesterday&apos;s score, and can stay above newer posts on the Hottest tab.
        </p>
      </WatchOut>

      {/* ---------------------------------------------------------------- universities */}
      <h2 id="universities">The universities tab</h2>
      <p>
        The Universities tab lists about 14,000 universities. Each card shows three numbers: how many confessions were
        posted under that university, how many students have it on their profile, and how many votes those students have
        cast on any confession. That last one is easy to misread: it counts votes <em>by</em> the university&apos;s
        students, not votes <em>on</em> its confessions.
      </p>

      <h3>How the numbers are worked out</h3>
      <ul>
        <li>
          <strong>Confessions:</strong> The stored <code>confessionCount</code>, which goes up by one with each new post.
        </li>
        <li>
          <strong>Students:</strong> Users whose profile university matches the card&apos;s name. Profiles store the university as
          plain text, its name, so the match is by name.
        </li>
        <li>
          <strong>Votes:</strong> Every vote is joined to the person who cast it; those whose university matches are counted per
          university.
        </li>
      </ul>
      <p>
        <code>/api/universities/stats-optimized</code> does both counts for a whole page of 50 universities in two MongoDB
        aggregation queries, instead of two queries per card. Its response may be cached for 30 minutes by the hosting
        platform, so the numbers can lag. Cards are sorted by confession count, then by whether the university is
        verified, then by name, and can be filtered by region, country and name.
      </p>

      <p className="bp-incode">
        <strong>In the code:</strong> <code>src/app/api/universities/stats-optimized/route.ts</code>, <code>src/hooks/useUniversities.ts</code>
      </p>

      <WatchOut>
        <p>
          Because students are matched by name, a profile whose university is spelled differently from the card
          isn&apos;t counted for it. And the vote count looks at every vote ever cast each time it runs, so it gets slower
          as the app grows.
        </p>
      </WatchOut>

      {/* ---------------------------------------------------------------- talk */}
      <h2 id="talk">Talk</h2>
      <p>
        <Link href="/blog/study-talk#talk">Part 1</Link> covers how two strangers are paired and how their browsers set up
        the video call. Here is what happens around that. The Talk server knows very little about you: your connection
        and your first name, which it shows to your partner. It keeps nothing once you leave. The text chat goes through
        the same server, which passes each message straight to your partner without saving it.
      </p>

      <h3>Step by step</h3>
      <ol>
        <li>
          <strong>Connect.</strong> Opening Talk connects your browser to the Talk server with Socket.IO, sending your first name. The
          server refuses connections without one.
        </li>
        <li>
          <strong>Wait or pair.</strong> Your browser sends <code>startConnection</code>. If nobody is waiting, you are added to the
          Redis list and told to wait. If someone is, the server picks one at random, removes them from the list, and
          sends each of you the other&apos;s connection id and name, marking one of you polite.
        </li>
        <li>
          <strong>Start the video.</strong> The browsers set up the video call through the server, then talk to each other directly.
        </li>
        <li>
          <strong>Chat.</strong> Chat messages go to the server as <code>private message</code> events, which it forwards to your
          partner.
        </li>
        <li>
          <strong>Next person.</strong> Pressing <em>New</em> tells your partner you left, closes the video connection, makes a fresh
          one, and puts you back in the queue.
        </li>
      </ol>

      <p className="bp-incode">
        <strong>In the code:</strong> <code>websocket/app.js</code>, <code>websocket/src/</code>, <code>src/hooks/talk/LiveChat.tsx</code>, <code>src/lib/talk/webrtc-signaling.tsx</code>
      </p>

      <WatchOut>
        <ul>
          <li>
            <strong>Leaving abruptly can leave a ghost in the queue.</strong> Closing the page tells the server to take you
            off the waiting list. If the browser crashes or the connection drops, it can&apos;t, and the next person may be
            paired with someone who has gone and wait for a video that never arrives. Pressing <em>New</em> gets them
            out.
          </li>
          <li>
            <strong>The automatic retry doesn&apos;t fire.</strong> If pairing fails, the browser is meant to try again,
            but it sends <code>startConnetion</code>, a misspelling the server doesn&apos;t listen for. Again,{' '}
            <em>New</em> is the way out.
          </li>
        </ul>
      </WatchOut>

      {/* ---------------------------------------------------------------- plans */}
      <h2 id="plans">Plans, limits and payments</h2>
      <p>
        Your plan is one field on your <code>User</code> row: free, plus or premium. Every limit in the app reads that
        field from the database at the moment it matters, so a new plan takes effect as soon as Stripe&apos;s webhook has
        saved it. Payment happens entirely on Stripe&apos;s pages, and the webhook is the only way the plan changes.
      </p>

      <h3>Where each limit is checked</h3>
      <div className="bp-table">
        <table>
          <thead>
            <tr>
              <th>Limit</th>
              <th>Free / Plus / Premium</th>
              <th>Checked by</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Study hours a day</td>
              <td>3 / 15 / none</td>
              <td>
                <code>/api/room/access-check</code>, when you join
              </td>
            </tr>
            <tr>
              <td>People per room</td>
              <td>5 / 30 / none</td>
              <td>
                <code>/api/room-settings</code>, when a room is created
              </td>
            </tr>
            <tr>
              <td>Custom quizzes</td>
              <td>3 / 50 / none</td>
              <td>
                <code>/api/user-quizzes</code>, when you save one
              </td>
            </tr>
            <tr>
              <td>Confessions a day</td>
              <td>1 / 15 / none</td>
              <td>
                <code>/api/confessions</code>, when you post
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <h3>Step by step: what the Stripe webhook does</h3>
      <ol className="bp-steps">
        <li>
          <b>Check it came from Stripe</b>It checks Stripe&apos;s signature on the request, so only Stripe can change
          plans. A request without a valid signature is rejected.
        </li>
        <li>
          <b>Find you</b>On <code>checkout.session.completed</code>, it loads the checkout with its line items and finds
          your account by the email used at checkout. The first time, it saves your Stripe customer id on your row.
        </li>
        <li>
          <b>Set your plan</b>It matches the price id against the four in the environment to get the plan and period,
          saves a <code>Subscription</code> row with a start and end date, and sets your plan.
        </li>
        <li>
          <b>Cancelling</b>On <code>customer.subscription.deleted</code>, it finds you by customer id and sets your plan
          back to free.
        </li>
      </ol>
      <p>
        The account page&apos;s &ldquo;Manage subscription&rdquo; button asks{' '}
        <code>/api/stripe/create-portal-session</code> for a link to Stripe&apos;s billing portal, where you can change or
        cancel.
      </p>

      <p className="bp-incode">
        <strong>In the code:</strong> <code>src/app/api/webhooks/stripe/route.ts</code>, <code>src/app/pricing/page.tsx</code>, <code>src/app/api/stripe/create-portal-session/route.ts</code>
      </p>

      <WatchOut>
        <ul>
          <li>
            <strong>The checkout email must match your sign-in email.</strong> The webhook finds you by email. Starting
            from the pricing page fills it in for you; paying through a Payment Link opened some other way may not.
          </li>
          <li>
            <strong>Only two events are handled.</strong> A failed renewal leaves your plan as it is until Stripe gives up
            and cancels the subscription. The end date saved on <code>Subscription</code> isn&apos;t read anywhere.
          </li>
        </ul>
      </WatchOut>

      {/* ---------------------------------------------------------------- moderation */}
      <h2 id="moderation">Reports, blocks and bans</h2>
      <p>
        There are three tools, from lightest to heaviest. Anyone can <strong>report</strong> someone, which flags them
        for an admin to look at. A room&apos;s host can <strong>ban</strong> someone, which keeps them out of that one
        room (see <a href="#rooms">study rooms</a>). An admin can <strong>block</strong> someone, which keeps them out of
        every room on the site.
      </p>

      <h3>Step by step: a report</h3>
      <ol>
        <li>
          <strong>Someone reports.</strong> The report button in a room, on a confession or in Talk asks for a type and a reason and
          saves a <code>Report</code> row, starting as pending.
        </li>
        <li>
          <strong>An admin reviews.</strong> <code>/admin/reports</code> lists reports with the person reported and, for confessions,
          the post. Admins filter by status, add notes, and mark each one resolved or dismissed.
        </li>
        <li>
          <strong>Action, if needed.</strong> An admin can block the reported person from there.
        </li>
      </ol>

      <h3>What a block actually does</h3>
      <p>
        Blocking sets <code>isBlocked</code> on the person&apos;s row and records who blocked them and why. Stream
        isn&apos;t told directly. Instead, every way into a room checks the flag: the access check refuses blocked users,
        and if one gets into a call anyway, the webhook removes them through Stream&apos;s API as soon as they join.
        Unblocking clears the flag.
      </p>
      <p>
        Admins are people whose row has <code>isAdmin</code> set to true. There is no screen for that; it is set in the
        database (<Link href="/blog/study-talk-setup#admin">Part 4 shows how</Link>).
      </p>

      <p className="bp-incode">
        <strong>In the code:</strong> <code>src/app/api/report/</code>, <code>src/app/admin/reports/page.tsx</code>, <code>src/app/api/user/block/route.ts</code>
      </p>

      {/* ---------------------------------------------------------------- reputation */}
      <h2 id="reputation">Reputation and the bot check</h2>
      <p>
        Every user has a reputation score. It is recalculated from scratch each time they post, vote or comment, from
        three parts: how active they are, how well their posts are received, and how trustworthy their history looks. The
        score sets a level, from New to Legendary, and a badge shown next to their name. Admins see the scores, and how
        they changed over time, on <code>/admin/reputation</code>.
      </p>
      <p>
        The same recalculation runs a bot check, which estimates how likely the account is to be automated. A high
        estimate would lower the score and flag the account for admins.
      </p>

      <h3>The reputation formula</h3>
      <Code file="src/lib/db-utils.ts · calculateUserReputation">{`activity = account age in days (max 365)
         + 5 per confession + 1 per vote cast + 2 per comment
         + 3 per confession in the last 7 days                     capped at 1,000

quality  = 10 × average votes received per confession
         + 200 × share of those votes that are "believe"
         + 15 × average comments received per confession
         + average confession length ÷ 10 (max 50)                 capped at 1,000

trust    = +100 with no reports filed, or −50 for each one
         + 50 if their university is verified
         + 50 if they posted in the last 30 days
         + 100 unless a simple pattern check trips                 never below 0

score    = activity + quality + trust − bot penalty`}</Code>

      <h3>Levels and badges</h3>
      <p>
        The score sets the level: New below 100, then Regular from 100, Active from 200, Trusted from 400, Expert from 600
        and Legendary from 800. The badge is &ldquo;Suspicious&rdquo; if the bot estimate is over 70%, &ldquo;New
        user&rdquo; under a score of 100, and after that &ldquo;User&rdquo; on the free plan or &ldquo;Verified&rdquo; on
        a paid one.
      </p>

      <h3>How the bot check works today</h3>
      <p>
        <code>src/lib/bot-detection.ts</code> is laid out as six groups of checks: activity, content, timing, engagement,
        devices and social patterns. Each adds points, and the total becomes a percentage. So far, two checks are filled
        in:
      </p>
      <ul>
        <li>
          <strong>Lots of activity:</strong> More than 30 actions adds 15 points; more than 50 adds 20. The counters are named
          &ldquo;daily&rdquo;, but nothing resets them, so in practice they count every action ever taken.
        </li>
        <li>
          <strong>Activity without engagement:</strong> More than 20 actions with a quality score under a tenth of that number adds
          20.
        </li>
      </ul>
      <p>
        The rest (bursts of activity, repeated content, regular timing, time zones, multiple accounts, social
        connections) are placeholders that always return zero. That caps the estimate at 40%. The score penalty starts
        above 50%, and admin flags at 60%, so for now the bot check shows up as a number on the admin dashboard and
        doesn&apos;t change anyone&apos;s score.
      </p>

      <p className="bp-incode">
        <strong>In the code:</strong> <code>src/lib/db-utils.ts</code>, <code>src/lib/bot-detection.ts</code>, <code>src/app/admin/reputation/page.tsx</code>
      </p>

      <WatchOut>
        <ul>
          <li>
            <strong>Reporting lowers your own score.</strong> The trust part counts the reports a user has{' '}
            <em>filed</em>, because that is the only link from a user to reports in the schema, not reports made against
            them.
          </li>
          <li>
            <strong>It gets slower as people do more.</strong> Every vote, post and comment reloads all of that
            person&apos;s confessions with their votes and comments, so busy accounts take longer each time.
          </li>
        </ul>
      </WatchOut>

      {/* ---------------------------------------------------------------- limits */}
      <h2 id="limits">Rate limits and cleaning what people type</h2>
      <p>
        Two small defences sit in front of most routes. Rate limits stop one visitor from sending too many requests in a
        short time. Input cleaning strips anything that looks like HTML out of what people type before it is saved, so a
        confession can&apos;t smuggle code onto other people&apos;s screens.
      </p>

      <h3>The rate limits</h3>
      <p>
        <code>src/lib/rate-limit.ts</code> counts requests per IP address in the server&apos;s memory, in a time window,
        and answers 429 &ldquo;Too many requests&rdquo; once the count reaches the route&apos;s limit:
      </p>
      <div className="bp-table">
        <table>
          <thead>
            <tr>
              <th>Route</th>
              <th>Limit</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Listing study rooms</td>
              <td>60 a minute</td>
            </tr>
            <tr>
              <td>Creating rooms</td>
              <td>30 every 5 minutes</td>
            </tr>
            <tr>
              <td>Posting confessions</td>
              <td>20 every 5 minutes</td>
            </tr>
            <tr>
              <td>Voting on confessions and comments</td>
              <td>100 every 5 minutes</td>
            </tr>
            <tr>
              <td>Compete rooms</td>
              <td>30 a minute</td>
            </tr>
          </tbody>
        </table>
      </div>
      <p>The quiz library and pinned universities have their own small per-user limiters.</p>

      <h3>Cleaning input</h3>
      <ol>
        <li>
          <strong>Tags are removed.</strong> <code>sanitizeInput</code> in <code>src/lib/security-utils.ts</code> deletes anything
          between angle brackets.
        </li>
        <li>
          <strong>Special characters are encoded.</strong> It turns <code>&amp;</code>, <code>&lt;</code>, <code>&gt;</code>, quotes
          and apostrophes into HTML codes, and trims spaces.
        </li>
        <li>
          <strong>Lengths are checked.</strong> Each route then checks lengths, and room names get the stricter rules described under{' '}
          <a href="#rooms">study rooms</a>.
        </li>
      </ol>

      <WatchOut>
        <ul>
          <li>
            <strong>All the IP limits share one counter.</strong> Every route adds to the same count for your IP, and each
            compares it with its own maximum. Polling the room list for a few minutes can use up the 20 allowed for
            posting a confession. The counts also live in one server&apos;s memory, so they reset on restart and
            aren&apos;t shared between servers.
          </li>
          <li>
            <strong>Some characters come back as codes.</strong> Text is turned into HTML codes before it is saved, and
            React escapes it again when it shows it, so an ampersand or an apostrophe can appear on screen as{' '}
            <code>&amp;amp;</code> or <code>&amp;#x27;</code>.
          </li>
        </ul>
      </WatchOut>

      <hr />
      <p>
        This part follows the code on the repository&apos;s <code>main</code> branch; where the code and the
        repository&apos;s notes disagree, it follows the code. To find any of these files, use{' '}
        <Link href="/blog/study-talk-codebase#tree">the folder tree in Part 2</Link>.
      </p>
      <NextPart to="study-talk-setup" />
    </>
  );
}
