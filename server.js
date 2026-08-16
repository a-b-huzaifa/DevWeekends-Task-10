// CommonJS module (require/module.exports throughout this project,
// not import/export -- that's ES modules, a different system).
const http = require('http');
const router = require('./src/router');
const logger = require('./src/utils/logger');

const PORT = process.env.PORT || 3000;

const server = http.createServer(async (req, res) => {
  const start = Date.now();

  // Log once the response finishes, via the EventEmitter-based logger.
  res.on('finish', () => {
    logger.emit('log', {
      method: req.method,
      url: req.url,
      statusCode: res.statusCode,
      ms: Date.now() - start,
    });
  });

  try {
    await router(req, res);
  } catch (err) {
    console.error(err);
    res.writeHead(500, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: 'Internal server error' }));
  }
});

server.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
  eventLoopDemo();
});

// A small, runnable demonstration of the event loop ordering that you
// can point to when explaining it out loud. Run `npm start` and watch
// the console output order -- it will NOT be top-to-bottom.
function eventLoopDemo() {
  console.log('--- event loop demo: 1 (synchronous, runs first) ---');

  setTimeout(() => {
    console.log('--- event loop demo: 4 (macrotask / timer phase) ---');
  }, 0);

  Promise.resolve().then(() => {
    console.log('--- event loop demo: 3 (microtask, runs before timers) ---');
  });

  process.nextTick(() => {
    console.log('--- event loop demo: 2 (nextTick queue, runs before promises) ---');
  });
}
