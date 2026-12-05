# One Good Label

Label one short message a day. A correct answer earns 20 practice points and advances a daily streak. You can do the same task in English or Hindi.

[Open the live demo](https://neha222222.github.io/one-good-label/)

## Run locally

Clone the repository and serve it with Python 3. The app has no build step or dependencies to install.

```sh
git clone https://github.com/neha222222/one-good-label.git
cd one-good-label
python3 -m http.server 8767 --bind 127.0.0.1
```

Open [the local app](http://127.0.0.1:8767/). Use Node.js 20 or newer to run the tests.

```sh
node --test progress.test.mjs
```

The browser caches the app after the first online visit. GitHub Pages serves it over HTTPS, and localhost supports the same behavior during development. Increment the cache version in `sw.js` when changing the cached files.

## Product decisions

The daily task asks a contributor to distinguish a request, a question, and an update. The messages are short, the controls fit a thumb, and the interface uses system fonts. A wrong answer gives a hint and an immediate retry. The page has no account setup, tracking, or remote data calls.

A correct answer writes one completion key for the current day. Both languages share that key, so switching languages, reloading, or using two tabs cannot add a second award. The next task unlocks at midnight India Standard Time. Yesterday’s streak stays visible until a contributor misses the current day. Practice points have no cash value.

## Deliberate limits

The example deck uses synthetic messages and rotates through a small set of tasks. Progress is local to one browser, and the answer key ships with the app. Real rewards would require a server-side ledger, reviewed labels, and a way to reconcile progress across devices. A useful next test would be to watch Hindi-first readers complete one task on a low-end phone and ask them to explain what the labels and feedback mean.

## Verify the build

1. On a narrow screen, switch to Hindi and check that the task and choices stay readable.
2. Choose a wrong label to see a hint. Then choose the right one. The feedback should receive focus, the score should rise by 20, and a fresh browser should show a one-day streak.
3. Reload and switch languages again. The score should stay at 20 and the day should remain complete.
4. After the first successful visit, reload once so the service worker can take control. Disconnect the network and reload again. The task and locally saved progress should remain available.

## AI contribution

Codex drafted the concept, English and Hindi examples, interface, code, and tests. Codex also ran the automated tests and checked the browser interactions. The deck has yet to be tested with Hindi-first contributors.
