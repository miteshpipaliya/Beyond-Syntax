# BeyondSyntax

**Every level earned.** A browser-based engineering study group with guided work, gated checkpoints, team projects and an Engineering Passport.

This repository contains a local frontend demo. Use fictional information. Anyone with access to the same browser profile can switch learners and inspect the shared data. A private Passport controls what appears in the UI. It does not provide account security.

## Run locally

Use Node.js 24 and npm. In the repository root run

```sh
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000). No environment file, cloud account, database server or API key is needed. Explore demo opens the illustrated Mitesh profile with sample projects, posts and a year of demo practice. Sample practice in the heatmap is separate from first passes, XP and streaks. Start fresh keeps other learners intact. Click **Local demo** in the app to switch identities, load the 50-day reward scenario, simulate a failed chat send or reset all local data. Reset affects every tab on that origin.

### Check startup after an update

Stop the existing server with Ctrl+C. From your checkout on `main`, run `git pull --ff-only origin main` and restart with `npm run dev`. Use `npm ci` first if dependencies are missing or the lockfile changed. In Chrome open [localhost:3000](http://localhost:3000) and press Ctrl+Shift+R.

- The landing page should show **Every level earned.** even before local storage is ready. Interactive lessons require JavaScript.
- Choose **Start fresh**, enter a display name and create a local profile. Refresh the roadmap and open Home to confirm your name is still there.
- If opening or reading the local database takes longer than 3.5 seconds, the app shows **Memory only**. Changes in that session are temporary. Copy any new work before refreshing. Close other tabs for this site, check browser storage permissions and reload to retry. Clearing site data would remove saved work.
- If the page still shows the old loading screen, try a private window to isolate cached files and extensions. That window has separate local data.

## Explore the new workspace

- From Home, check an item in the weekly plan and select **Resume lesson** to explore the Rust factory. Selecting a station opens its objectives. A locked station links to the first unfinished lesson. Use the chapter selector or **List view** for all six checkpoints.
- Open **Learn** and scroll to **Hands-on practice**, or press Ctrl+K and search for **Linux terminal** or **Two Sum**.
- In [Linux terminal](http://localhost:3000/workspace/fde-0), run `mkdir engineering`, `cd engineering`, `touch main.py`, `ls` and `pwd` one line at a time. Check the exercise and submit. The sample profile already has this pass. Choose a new learner to earn it.
- In [Two Sum](http://localhost:3000/workspace/two-sum), run the example, edit it, try both languages and submit. The active file is interpreted locally with a step limit and a small subset of Python or JavaScript. There are three example tests and three more on submission. The editor accepts one function using integers, arrays, lookup tables, conditions, for loops and returns. Imports, arbitrary runtime calls and cross-file execution are unavailable.
- Community supports posting, filters, copying snippets, saving and replies. Open Passport to inspect activity and evidence or preview visibility. Chat and notifications use local browser storage.

## Try a lesson with two tabs

1. In tab A choose **Start fresh**, enter a fictional name, choose Rust and create the profile. Try **Moves** on the map. Its prerequisite takes you to **Borrow a String**.
2. Open the workspace. Select **It retains ownership**, choose `String` and `&name`, then choose **Ask the community**. Enter a title and question and publish. The answer is kept separate from your post.
3. In tab B open the same origin in the same browser profile. Click **Local demo**, choose **Noah Kim**, open Community, find the question and reply. Different devices, browsers and private browsing sessions do not share this data.
4. In A open the bell, click Noah's reply, accept it and return to the task. Submit the stored choices. Review the feedback and change `String` to `&str`. Check exercise previews the result. Submit work grants the first pass and opens the next stop.
5. Reload and inspect Passport. The pass counts once for 100 XP. Other passes on the same local calendar date add XP and preserve a single activity day. A missed calendar day breaks the consecutive streak, including unscheduled study days. The current day has until midnight in the chosen time zone.
6. To try chat, open **Chat → Campus** in both tabs, join if needed, and send a message. To try a project, create a one-seat listing in A, apply in B, accept in A and open the team room in both tabs.

## What runs here

| Area | In the browser | Future work |
| --- | --- | --- |
| Curriculum | Six playable samples in each of Forward Deployed Engineering, Agentic AI Engineering and Rust. The 9, 6 and 8 month estimates describe the planned journeys. | Full course material, instructor tooling and trusted grading |
| Workspace | CodeMirror, plain text, saved attempts, exercises and hints. Acorn parses JavaScript syntax. JSON.parse checks JSON. Both show error locations where available. The JS mapping task takes a numeric answer in JSON array notation. | Sandboxed language runtimes, arbitrary programs and server tests |
| Other languages | Rust edits, Python output prediction, Git ordering and other guided answer checks. The Linux simulator supports mkdir, cd, touch, pwd, ls, clear, history and help. It has no host access. | Real compilers and terminal sessions |
| Community and chat | Local Markdown discussions, study groups, direct requests, project rooms, typing, unread markers and images up to 1 MB. Reports stay local. | Verified identities, network delivery, moderation and secure media storage |
| Notifications | Inbox, foreground reminder checks, optional browser alerts while open, quiet hours and preferences | Reliable push to a closed browser or phone |
| Projects and Passport | Application review, team membership, opt-in sharing of peer-confirmed contributions, badges, print and same-browser links. Repository URLs are self-reported. | Verification of external work and public hosting |
| Rankings and rewards | Opt-in leaderboard, illustrative milestones, simulated referral count and claims. The fixture adds synthetic records to the active profile. | Fraud controls, validated referrals and physical fulfillment |

## Checks

Stop the development server before building. In one terminal run

```sh
npm run typecheck
npm run lint
npm test
npm run build
npm start
```

In a second terminal run

```sh
npx playwright install chromium
npm run e2e
```

The browser tests use an isolated context per test. Set `BASE_URL` to point to a different local port or `CHROME_PATH` to use an installed Chromium executable. The suite includes the two-tab exercise above, all 18 passes, chat retry, project capacity, privacy, storage fallback, notification handling and responsive route checks from 360 to 1440 px. Automated checks do not cover every combination of browser, keyboard, assistive technology or offline state.

## Customization and architecture

- Edit `app/config.ts` to rename the product, change the tagline, description, navigation, lime accent, XP and cumulative or consecutive reward rule. Keep the browser storage keys stable. Journey settings and milestone thresholds are in `app/domain.ts`. The remaining dark and light design tokens live in `app/style.css`.
- `app/[[...path]]/page.tsx` loads the app for deep links. `app/App.tsx` owns the shell, local navigation, search, home, and demo controls. Inter ships through the bundled font package. Scene artwork and the fictional runner are local SVG in `app/Scene.tsx`.
- `app/Learn.tsx` contains the sample syllabus, lesson state, roadmap and assessment UI. `app/Editor.tsx` loads on demand. `app/diagnostics.ts` parses text without executing it.
- `app/Social.tsx` handles conversations, community posts and the inbox. `app/People.tsx` handles projects, evidence, profiles, rewards and rankings.
- `app/store.tsx` reads and updates a versioned IndexedDB snapshot inside transactions. Session storage selects a learner per tab. BroadcastChannel signals committed changes, with a storage event fallback for data updates. Images are encoded inside the snapshot. Disabled storage falls back to volatile memory. Already-loaded screens can work offline. An offline cold start is not supported.
- The snapshot favors a small demo dataset. Before expanding, replace the local mutation adapter with authenticated commands and authorized queries. Split attachments and paginated history out of the snapshot. Move the pass ledger, unique award keys, roster checks and access decisions to trusted storage. Revalidate all client input on that boundary. All client-side checks are inspectable.
