# Node.js Fundamentals — HTTP Server

A basic HTTP server built with Node's core `http` module — **no
Express, no framework**. Built for the "Node.js fundamentals (videos
1–31)" roadmap task: event loop, CommonJS modules, `fs`, streams,
`events`, and a hand-rolled server.

## Run it

```bash
npm install
npm start        # node server.js
npm run dev       # nodemon server.js (auto-restart on changes)
npm test          # runs the fs-handler tests with node --test
```

Server runs at `http://localhost:3000`.

## Routes

| Method | Path | Does |
|---|---|---|
| GET | `/` | Lists available routes |
| GET | `/about` | Static HTML page, read via `fs.readFile` |
| GET | `/download` | Streams a ~440KB text file via `fs.createReadStream` |
| GET | `/notes` | All notes (from `data/notes.json`) |
| GET | `/notes/:id` | One note by id |
| POST | `/notes` | Add a note — body `{ "title": "...", "body": "..." }` |
| DELETE | `/notes/:id` | Remove a note |

Try it:
```bash
curl http://localhost:3000/notes
curl -X POST http://localhost:3000/notes \
  -H "Content-Type: application/json" \
  -d '{"title":"New note","body":"Hello"}'
```

## Project structure

```
server.js                        <- entry point, http.createServer, event loop demo
src/
  router.js                      <- manual routing (method + URL pattern matching)
  controllers/notesController.js <- request handling logic
  utils/fileHandler.js           <- fs read/write for notes.json
  utils/logger.js                <- EventEmitter-based request logger
data/notes.json                  <- the "database" (a JSON file)
public/about.html                <- served via fs.readFile
public/large-log.txt             <- served via fs.createReadStream (streams demo)
test/fileHandler.test.js         <- node:test tests for fs read/write
```

Every file uses **CommonJS** (`require` / `module.exports`), not ES
modules (`import`/`export`) — that's a separate module system, and
this task is specifically about the CommonJS one Node used by default
for years.

## The event loop, explained

Node.js runs JavaScript on a **single thread**, but it doesn't block
that thread waiting on slow things (disk I/O, network requests,
timers). Instead:

1. Your synchronous code runs first, top to bottom.
2. Anything async (an `fs` call, `setTimeout`, a network request) gets
   handed off to the system (via `libuv`), and your code moves on
   immediately — it doesn't wait.
3. When that async operation finishes, its callback doesn't run
   *immediately* — it gets queued, and the **event loop** picks queued
   callbacks up in phases once the current synchronous code has
   finished.

The phases run in a repeating cycle, roughly:

```
timers -> pending callbacks -> poll (I/O) -> check -> close callbacks
```

Between *every* phase transition, Node first drains two queues that
sit outside the phases and always run before the next phase does:
`process.nextTick()` callbacks first, then Promise microtasks
(`.then()`/`async`/`await` continuations).

**Run `npm start` and watch the console.** `server.js` includes a
small demo (`eventLoopDemo()`) that logs from four different
mechanisms — synchronous code, `process.nextTick`, a resolved
`Promise`, and `setTimeout(fn, 0)`. The output order is always:

```
1 — synchronous code
2 — process.nextTick
3 — Promise microtask
4 — setTimeout (timer phase)
```

This is the concrete, provable version of "microtasks run before
timers" — you can point at this output when asked to explain the
event loop instead of just reciting the theory.

**Why this matters for the server itself:** every route handler here
is `async` and uses `fs/promises`. While one request is waiting on a
disk read, the event loop is free to accept and start handling other
incoming requests — that's the entire reason Node can serve many
concurrent connections from one thread without spawning a thread per
request.

## npm & `package.json` scripts

`package.json`'s `scripts` field maps short names to shell commands so
you don't have to remember/retype the full command:

```json
"scripts": {
  "start": "node server.js",
  "dev": "nodemon server.js",
  "test": "node --test"
}
```

Run any of them with `npm run <name>` — `start` and `test` are special
and can drop the `run` (`npm start`, `npm test`). `nodemon` is listed
under `devDependencies` (not `dependencies`) because it's a
development convenience, not something the running server needs in
production.