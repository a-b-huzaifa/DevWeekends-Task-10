// CommonJS module. Demonstrates the `events` core module: instead of
// calling console.log directly inside request handlers, handlers emit
// a 'log' event and this module decides what to do with it. Anything
// else in the app could also subscribe to the same events later
// (e.g. writing to a log file) without touching the handlers.
const { EventEmitter } = require('events');

class Logger extends EventEmitter {}

const logger = new Logger();

logger.on('log', ({ method, url, statusCode, ms }) => {
  const time = new Date().toISOString();
  console.log(`[${time}] ${method} ${url} -> ${statusCode} (${ms}ms)`);
});

module.exports = logger;
