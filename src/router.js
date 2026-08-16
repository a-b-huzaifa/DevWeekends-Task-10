// CommonJS module. Hand-rolled routing: parse the URL, match against
// known patterns, call the right controller. This is exactly the kind
// of thing Express normally does for you -- writing it manually is
// the point of this task.
const fs = require('fs');
const path = require('path');
const {
  getNotes,
  getNoteById,
  createNote,
  removeNote,
  sendJson,
} = require('./controllers/notesController');

const PUBLIC_DIR = path.join(__dirname, '..', 'public');

async function router(req, res) {
  const url = new URL(req.url, `http://${req.headers.host}`);
  const { pathname } = url;
  const { method } = req;

  // GET /
  if (method === 'GET' && pathname === '/') {
    return sendJson(res, 200, {
      message: 'Node.js fundamentals HTTP server',
      routes: [
        'GET /',
        'GET /about',
        'GET /download',
        'GET /notes',
        'GET /notes/:id',
        'POST /notes',
        'DELETE /notes/:id',
      ],
    });
  }

  // GET /about -- served from disk with fs.readFile
  if (method === 'GET' && pathname === '/about') {
    return fs.readFile(path.join(PUBLIC_DIR, 'about.html'), (err, content) => {
      if (err) return sendJson(res, 500, { error: 'Could not read about.html' });
      res.writeHead(200, { 'Content-Type': 'text/html' });
      res.end(content);
    });
  }

  // GET /download -- served with a STREAM instead of reading the
  // whole file into memory first. For a large file this keeps memory
  // usage flat instead of scaling with file size.
  if (method === 'GET' && pathname === '/download') {
    const filePath = path.join(PUBLIC_DIR, 'large-log.txt');
    res.writeHead(200, {
      'Content-Type': 'text/plain',
      'Content-Disposition': 'attachment; filename="large-log.txt"',
    });
    const stream = fs.createReadStream(filePath);
    stream.pipe(res);
    stream.on('error', () => {
      res.writeHead(500);
      res.end('Stream error');
    });
    return;
  }

  // Notes API
  if (pathname === '/notes' && method === 'GET') {
    return getNotes(req, res);
  }

  if (pathname === '/notes' && method === 'POST') {
    return createNote(req, res);
  }

  const noteMatch = pathname.match(/^\/notes\/(\d+)$/);
  if (noteMatch) {
    const id = Number(noteMatch[1]);
    if (method === 'GET') return getNoteById(req, res, id);
    if (method === 'DELETE') return removeNote(req, res, id);
  }

  // No route matched
  sendJson(res, 404, { error: `No route for ${method} ${pathname}` });
}

module.exports = router;
