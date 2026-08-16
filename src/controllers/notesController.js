// CommonJS module. Controllers only know how to read a request body /
// write a JSON response -- they don't touch the raw http server setup.
const { readNotes, addNote, deleteNote } = require('../utils/fileHandler');

function sendJson(res, statusCode, data) {
  res.writeHead(statusCode, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(data));
}

// Reads and parses a JSON request body. The http module gives you the
// body as a stream of chunks -- there's no req.body like in Express,
// so this is the manual version of what body-parsing middleware does.
function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', (chunk) => {
      raw += chunk;
    });
    req.on('end', () => {
      try {
        resolve(raw ? JSON.parse(raw) : {});
      } catch (err) {
        reject(err);
      }
    });
    req.on('error', reject);
  });
}

async function getNotes(req, res) {
  const notes = await readNotes();
  sendJson(res, 200, notes);
}

async function getNoteById(req, res, id) {
  const notes = await readNotes();
  const note = notes.find((n) => n.id === id);
  if (!note) return sendJson(res, 404, { error: `Note ${id} not found` });
  sendJson(res, 200, note);
}

async function createNote(req, res) {
  let body;
  try {
    body = await readJsonBody(req);
  } catch {
    return sendJson(res, 400, { error: 'Invalid JSON body' });
  }

  if (!body.title || !body.body) {
    return sendJson(res, 400, { error: 'title and body are required' });
  }

  const note = await addNote(body);
  sendJson(res, 201, note);
}

async function removeNote(req, res, id) {
  const found = await deleteNote(id);
  if (!found) return sendJson(res, 404, { error: `Note ${id} not found` });
  sendJson(res, 200, { deleted: id });
}

module.exports = { getNotes, getNoteById, createNote, removeNote, sendJson };
