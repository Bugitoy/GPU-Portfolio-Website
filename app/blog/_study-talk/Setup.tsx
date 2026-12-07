import Link from 'next/link';
import { LocalSetupDiagram } from './diagrams';
import { Code, Diagram, Note, SeriesNav, Toc } from './ui';

// Part 4: getting Study-Talk running on your own machine

export function StudyTalkSetup() {
  return (
    <>
      <SeriesNav current="study-talk-setup" />

      <p className="lede">
        By the end of this part you will have the whole thing running on your own machine: study rooms, quizzes,
        confessions, Talk and test-mode payments. The code is the easy part. Most of the hour goes on creating accounts
        and copying keys.
      </p>

      <Toc
        items={[
          ['map', 'What runs where'],
          ['prereqs', 'What you need installed'],
          ['accounts', 'Accounts and keys'],
          ['install', '1. Get the code'],
          ['env', '2. Environment variables'],
          ['database', '3. The database'],
          ['talk-server', '4. The Talk server'],
          ['run', '5. Start the app'],
          ['webhooks', '6. Webhooks'],
          ['admin', '7. Make yourself an admin'],
          ['smoke', 'Check that it works'],
          ['restart', 'Starting it again later'],
          ['trouble', 'When something goes wrong']
        ]}
      />

      <h2 id="map">What runs where</h2>
      <Diagram
        caption={
          <>
            Two programs run on your machine: Next.js on port 8080 and the Talk server on 3001, with Redis next to it.
            Stream and Stripe also need a way to reach your machine for their webhooks.
          </>
        }
      >
        <LocalSetupDiagram />
      </Diagram>
      <p>
        These steps follow the <code>main</code> branch as of August 2025. Every command below runs from the repository
        root unless it says otherwise.
      </p>

      <h2 id="prereqs">What you need installed</h2>
      <ul>
        <li>
          <strong>Node.js 18.18 or newer</strong> (20 LTS is a safe choice) with npm.
        </li>
        <li>
          <strong>Docker Desktop</strong>, for the Talk server and Redis.
        </li>
        <li>
          <strong>Git.</strong>
        </li>
        <li>
          <strong>The Stripe CLI</strong>, only if you want payments to work.
        </li>
        <li>
          <strong>cloudflared or ngrok</strong>, a tunnel so Stream&apos;s webhooks can reach your machine. Without it
          the rooms still work, but study time isn&apos;t recorded.
        </li>
      </ul>

      <h2 id="accounts">Accounts and keys</h2>
      <p>
        All of these have free tiers or test modes. Create them first, so the keys are ready when you fill in the
        environment files.
      </p>
      <div className="bp-table">
        <table>
          <thead>
            <tr>
              <th>Service</th>
              <th>Needed?</th>
              <th>What to set up</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>
                <strong>MongoDB Atlas</strong>
              </td>
              <td>Yes</td>
              <td>
                A free cluster, a database user, and your IP address under Network Access. Copy the connection string
                and add a database name before the <code>?</code>, for example{' '}
                <code>…mongodb.net/study-talk?retryWrites=true</code>.
              </td>
            </tr>
            <tr>
              <td>
                <strong>Kinde</strong>
              </td>
              <td>Yes</td>
              <td>
                A back-end web application. Callback URL <code>http://localhost:8080/api/auth/kinde_callback</code>,
                logout URL <code>http://localhost:8080</code>. Turn on Google under Authentication, because the sign-in
                page has a Google button.
              </td>
            </tr>
            <tr>
              <td>
                <strong>Stream</strong>
              </td>
              <td>Yes</td>
              <td>
                An app with Video &amp; Audio. Copy the API key and secret. The webhook URL comes later, in step 6.
              </td>
            </tr>
            <tr>
              <td>
                <strong>Stripe</strong>
              </td>
              <td>For payments</td>
              <td>
                Test mode. Two products, Plus and Premium, each with a monthly and a yearly price. A Payment Link for
                each of the four prices, plus one for donations. Save the Customer Portal settings once, or the
                &ldquo;manage subscription&rdquo; button fails.
              </td>
            </tr>
            <tr>
              <td>
                <strong>Gmail</strong>
              </td>
              <td>For the contact form</td>
              <td>
                An address and an app password (Google Account → Security → App passwords). The About page&apos;s form
                sends to that same address.
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <p>
        Skipping Stripe and Gmail is fine. Only two API routes load the Stripe client, so the rest of the app never
        notices it is missing.
      </p>

      <h2 id="install">1. Get the code</h2>
      <Code file="terminal">{`git clone <repository-url> study-talk
cd study-talk
npm install`}</Code>

      <h2 id="env">2. Environment variables</h2>
      <p>
        Create <code>.env</code> in the repository root. Next.js reads it when the dev server starts, and Prisma reads{' '}
        <code>DATABASE_URL</code> from it too.
      </p>
      <Code file=".env">{`# Database
DATABASE_URL="mongodb+srv://USER:PASSWORD@CLUSTER.mongodb.net/study-talk?retryWrites=true&w=majority"

# Sign-in (Kinde)
KINDE_CLIENT_ID=
KINDE_CLIENT_SECRET=
KINDE_ISSUER_URL=https://YOUR-DOMAIN.kinde.com
KINDE_SITE_URL=http://localhost:8080
KINDE_POST_LOGOUT_REDIRECT_URL=http://localhost:8080
KINDE_POST_LOGIN_REDIRECT_URL=http://localhost:8080/auth/callback

# Video (Stream)
NEXT_PUBLIC_STREAM_API_KEY=
STREAM_SECRET_KEY=
# uncomment to log every webhook, even outside development
# STREAM_WEBHOOK_DEBUG=true

# Where things run
NEXT_PUBLIC_BASE_URL=http://localhost:8080
NEXT_PUBLIC_BACKEND_URL=http://localhost:3001

# Payments (Stripe test mode, optional)
STRIPE_SECRET_KEY=
# printed by \`stripe listen\` in step 6
STRIPE_WEBHOOK_SECRET=
STRIPE_PLUS_MONTHLY_PRICE_ID=
STRIPE_PLUS_YEARLY_PRICE_ID=
STRIPE_PREMIUM_MONTHLY_PRICE_ID=
STRIPE_PREMIUM_YEARLY_PRICE_ID=
NEXT_PUBLIC_STRIPE_PLUS_MONTHLY_PLAN_LINK=
NEXT_PUBLIC_STRIPE_PLUS_YEARLY_PLAN_LINK=
NEXT_PUBLIC_STRIPE_PREMIUM_MONTHLY_PLAN_LINK=
NEXT_PUBLIC_STRIPE_PREMIUM_YEARLY_PLAN_LINK=
NEXT_PUBLIC_STRIPE_DONATION_PLAN_LINK=

# Contact form (Gmail, optional)
EMAIL_FROM=
# the app password, not your Google password
PASS=`}</Code>
      <p>
        The Talk server has its own file, <code>websocket/.env</code>:
      </p>
      <Code file="websocket/.env">{`PORT=3001
# the app's address, which the server allows through CORS
PUBLIC_WEBSOCKET_URL=http://localhost:8080

# docker-compose.yml supplies these; set them only if you run Redis yourself
# REDIS_HOST=localhost
# REDIS_PORT=6379
# REDIS_PWD=`}</Code>
      <Note label="Two things to know">
        <p>
          <code>PORT</code> is not optional: Docker Compose doesn&apos;t set it, so without this file the server picks a
          random port. And the compose file sets a fixed Redis password in two places (the <code>--requirepass</code>{' '}
          line and <code>REDIS_PWD</code>), and publishes Redis on port 6379 on every network interface of your machine.
          Change both lines, or remove Redis&apos;s <code>ports</code> entry, since only the Talk server needs to reach
          it.
        </p>
      </Note>
      <p>
        Variables starting with <code>NEXT_PUBLIC_</code> are copied into the browser bundle when the dev server starts,
        so restart <code>npm run dev</code> after changing them. Keep both files out of Git; the repository&apos;s{' '}
        <code>.gitignore</code> already does this.
      </p>

      <h2 id="database">3. The database</h2>
      <Code file="terminal">{`npx prisma generate     # the typed client, from prisma/schema.prisma
npx prisma db push      # creates the collections and unique indexes in Atlas

npm run db:seed-topics                             # the eight quiz topics
npm run db:seed-questions                          # their questions
npx tsx scripts/seed-universities-from-files.ts    # about 14,000 universities`}</Code>
      <p>
        Each seed script empties its collection before filling it, so run them once, on an empty database. Running the
        universities seed again later would cut existing confessions off from their universities. It is also the slow
        one, because it saves each university separately.
      </p>
      <p>
        Two seed commands in <code>package.json</code> are misleading. <code>npm run db:seed</code> points at a script
        that no longer exists, and <code>npm run db:seed-universities</code> loads a one-university sample. The commands
        above are the ones to use.
      </p>
      <p>
        <code>db push</code> already creates the indexes the schema declares. The{' '}
        <code>scripts/create-*-indexes.ts</code> files add extra ones for the confession feed and the university search.
        They only matter once you have a lot of data.
      </p>

      <h2 id="talk-server">4. The Talk server</h2>
      <p>
        Docker runs just this part of Study-Talk. <code>websocket/docker-compose.yml</code> starts two containers: the
        Talk server, built from <code>websocket/Dockerfile</code> (Node 18, port 3001), and Redis, which holds the list
        of people waiting for a match. That way you don&apos;t have to install Redis yourself. The compose file also
        mounts the <code>websocket</code> folder into the server&apos;s container, so a code change needs only a
        restart, not a rebuild. Everything else runs outside Docker: the Next.js app with <code>npm run dev</code>, the
        database on Atlas, and Stream, Kinde and Stripe as hosted services.
      </p>
      <Code file="terminal">{`cd websocket
docker compose up -d --build
docker compose logs -f server`}</Code>
      <p>
        Wait for <code>port running at 3001</code> and <code>database connected</code> (that is Redis). After editing
        the server&apos;s code, run <code>docker compose restart server</code>. Docker Desktop has to be open for any{' '}
        <code>docker compose</code> command to work. How to stop the containers, and start them again another day, is
        in <a href="#restart">Starting it again later</a>.
      </p>

      <h2 id="run">5. Start the app</h2>
      <Code file="terminal">{`npm run dev     # http://localhost:8080`}</Code>
      <p>
        Note the port: 8080, not Next.js&apos;s usual 3000. Every URL in Kinde and in the env files assumes it. The
        first visit to each page is slow while Next.js compiles it.
      </p>

      <h2 id="webhooks">6. Webhooks</h2>
      <p>
        Two services report events back to the app. Neither can reach <code>localhost</code> on its own.
      </p>

      <h3>Stream: rooms and study time</h3>
      <Code file="terminal">{`cloudflared tunnel --url http://localhost:8080
# or: ngrok http 8080`}</Code>
      <p>
        Copy the HTTPS address it prints. In your Stream app&apos;s webhook settings, set the URL to{' '}
        <code>https://&lt;your-tunnel&gt;/api/webhooks/stream-call-events</code> and leave the call events switched on.
        That route records study sessions, ends empty rooms, and removes banned or blocked users when they join. Free
        tunnels get a new address each time they start, so update the URL in Stream whenever you restart the tunnel.
      </p>
      <Note label="Before you deploy">
        <p>
          The route doesn&apos;t check Stream&apos;s signature on incoming requests, so anyone who finds the URL could
          send it fake events. That doesn&apos;t matter for a short-lived tunnel. Add signature verification with
          Stream&apos;s Node SDK before this runs anywhere public.
        </p>
      </Note>

      <h3>Stripe: plan changes</h3>
      <Code file="terminal">{`stripe login
stripe listen --forward-to localhost:8080/api/webhooks/stripe`}</Code>
      <p>
        <code>stripe listen</code> prints a signing secret starting with <code>whsec_</code>. Put it in{' '}
        <code>STRIPE_WEBHOOK_SECRET</code> and restart the dev server. The app handles two events:{' '}
        <code>checkout.session.completed</code> sets your plan from the price you paid, and{' '}
        <code>customer.subscription.deleted</code> puts you back on Free.
      </p>
      <p>
        The webhook finds your account by the email used at checkout. Start from the pricing page: its buttons go
        through sign-in (instant if you already are), and <code>/auth/callback</code> then forwards you to the Payment
        Link with your email filled in, so the two match. Use the test card <code>4242 4242 4242 4242</code> with any
        future date and any CVC.
      </p>

      <h2 id="admin">7. Make yourself an admin</h2>
      <p>
        Sign in once so your user exists. Then run <code>npm run db:studio</code>, which opens Prisma Studio in your
        browser, find your row in <strong>User</strong>, set <code>isAdmin</code> to <code>true</code> and save.{' '}
        <code>/admin/reports</code> and <code>/admin/reputation</code> now open for you.
      </p>

      <h2 id="smoke">Check that it works</h2>
      <p>
        Several features need a second person. Use a second account in a private window, or a different browser, so the
        two sign-ins don&apos;t share cookies.
      </p>
      <ol className="bp-steps">
        <li>
          <b>Sign in</b>Continue with Google. Kinde sends you back through <code>/auth/callback</code> to the home page,
          and you appear in Prisma Studio&apos;s User table.
        </li>
        <li>
          <b>Study room</b>Create one and join. The second account should see it listed within five seconds. Leave after
          a couple of minutes; with the Stream webhook running, today&apos;s hours go up.
        </li>
        <li>
          <b>Quiz</b>Create a quiz room with a topic, join from the second account, and start. Both screens should move
          from question to question together.
        </li>
        <li>
          <b>Confessions</b>Pick a university, post, vote, and switch tabs. The count should stay the same in every tab.
        </li>
        <li>
          <b>Talk</b>Press start in both windows. Each should see the other&apos;s camera within a few seconds.
        </li>
        <li>
          <b>Payments</b>Pricing → Plus → test card. Back on <code>/account</code>, your plan reads Plus.
        </li>
      </ol>

      <h2 id="restart">Starting it again later</h2>
      <p>
        Most of this part is one-time work. Installing packages, filling in the env files, pushing the schema and
        seeding the database never need repeating, because the data stays in Atlas. Coming back to the app another day
        takes two commands.
      </p>
      <ol className="bp-steps">
        <li>
          <b>Open Docker Desktop</b>Wait until it says the engine is running. While it is closed, every{' '}
          <code>docker compose</code> command fails.
        </li>
        <li>
          <b>Start the Talk server and Redis</b>
          <code>cd websocket &amp;&amp; docker compose up -d &amp;&amp; cd ..</code>. No <code>--build</code> this time:
          that is only needed the first time, or after <code>websocket/Dockerfile</code> or{' '}
          <code>websocket/package.json</code> changes. If the containers are already running, the command does nothing.
        </li>
        <li>
          <b>Start the app</b>
          <code>npm run dev</code>, then open <code>http://localhost:8080</code>.
        </li>
        <li>
          <b>Webhooks, if you need them</b>Start the tunnel again and paste its new address into Stream, because free
          tunnels get a new one each time. Run <code>stripe listen</code> again, and check the <code>whsec_</code>{' '}
          secret it prints still matches <code>STRIPE_WEBHOOK_SECRET</code>.
        </li>
      </ol>

      <h3>Shutting it down</h3>
      <p>
        Press Ctrl+C in the terminal running <code>npm run dev</code>. That stops the app but not
        the containers: <code>up -d</code> runs them in the background, so they keep using memory until you stop them.
        Any one of these does it:
      </p>
      <ul>
        <li>
          <strong>In Docker Desktop:</strong> open <strong>Containers</strong> and press Stop (■) on the{' '}
          <code>websocket</code> group. Avoid the trash icon, which deletes the containers instead of stopping them.
        </li>
        <li>
          <strong>In the terminal:</strong> <code>cd websocket &amp;&amp; docker compose stop &amp;&amp; cd ..</code>
        </li>
        <li>
          <strong>Quit Docker Desktop</strong> from its icon in the menu bar or system tray. That stops every container
          and frees all of Docker&apos;s memory.
        </li>
      </ul>
      <Note label="Stop or down?">
        <p>
          <code>docker compose stop</code> pauses the containers and keeps them. <code>docker compose down</code>{' '}
          deletes them, and the next <code>up -d</code> recreates them. For Study-Talk either is fine: Redis only holds
          the list of people waiting for a Talk match, and the real data lives in Atlas. The compose file doesn&apos;t
          set a restart policy, so the containers never start on their own when Docker opens. Run{' '}
          <code>docker compose up -d</code> each time.
        </p>
      </Note>

      <h2 id="trouble">When something goes wrong</h2>
      <div className="bp-table">
        <table>
          <thead>
            <tr>
              <th>Symptom</th>
              <th>Likely cause and fix</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Every page says &ldquo;Loading video client…&rdquo; after you sign in</td>
              <td>
                The Stream client couldn&apos;t start: <code>NEXT_PUBLIC_STREAM_API_KEY</code> or{' '}
                <code>STREAM_SECRET_KEY</code> is missing or wrong, and the browser console shows the error. Fix{' '}
                <code>.env</code> and restart the dev server.
              </td>
            </tr>
            <tr>
              <td>Kinde shows a redirect or callback error</td>
              <td>
                The callback URL in Kinde must be exactly <code>http://localhost:8080/api/auth/kinde_callback</code>.
                Check the port.
              </td>
            </tr>
            <tr>
              <td>Prisma error P2031, &ldquo;needs to perform transactions&rdquo;</td>
              <td>
                Prisma needs a MongoDB replica set for transactions. Every Atlas cluster is one; a plain local{' '}
                <code>mongod</code> isn&apos;t unless you start it with <code>--replSet</code>.
              </td>
            </tr>
            <tr>
              <td>Can&apos;t connect to the database at all</td>
              <td>
                Your IP address isn&apos;t on the Atlas Network Access list, or the password in the connection string
                has characters that need URL encoding.
              </td>
            </tr>
            <tr>
              <td>Study hours stay at zero</td>
              <td>
                Stream&apos;s webhook isn&apos;t reaching you. Is the tunnel running, and does Stream have its current
                address? <code>STREAM_WEBHOOK_DEBUG=true</code> logs every event that arrives.
              </td>
            </tr>
            <tr>
              <td>Talk never finds anyone</td>
              <td>
                It needs a second signed-in user pressing start. If there is one, check{' '}
                <code>docker compose logs server</code>, that <code>NEXT_PUBLIC_BACKEND_URL</code> is{' '}
                <code>http://localhost:3001</code>, and that <code>websocket/.env</code> sets <code>PORT</code>.
              </td>
            </tr>
            <tr>
              <td>The camera is blocked when testing from a phone</td>
              <td>
                Browsers allow cameras only on HTTPS or <code>localhost</code>. Open the app through the tunnel&apos;s
                HTTPS address instead. Talk also needs the socket server tunnelled, since <code>localhost:3001</code>{' '}
                means the phone itself.
              </td>
            </tr>
            <tr>
              <td>Paid, but the plan didn&apos;t change</td>
              <td>
                Is <code>stripe listen</code> running, and is <code>STRIPE_WEBHOOK_SECRET</code> the secret from this
                session? Did checkout use your sign-in email? Do the four price IDs match the prices behind the Payment
                Links?
              </td>
            </tr>
            <tr>
              <td>&ldquo;Manage subscription&rdquo; fails</td>
              <td>Save the Customer Portal settings in Stripe&apos;s test mode once.</td>
            </tr>
            <tr>
              <td>
                <code>npm run db:seed</code> can&apos;t find its script
              </td>
              <td>That script was removed. Use the three seed commands in step 3.</td>
            </tr>
          </tbody>
        </table>
      </div>

      <hr />
      <p>
        That is the whole series. To see how the pieces you just started fit together, go back to{' '}
        <Link href="/blog/study-talk#architecture">the architecture in Part 1</Link>, to{' '}
        <Link href="/blog/study-talk-codebase#traces">the request traces in Part 2</Link>, or to{' '}
        <Link href="/blog/study-talk-features">how each feature works in Part 3</Link>.
      </p>
    </>
  );
}
