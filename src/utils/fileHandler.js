// CommonJS module. Wraps fs/promises so the rest of the app doesn't
// repeat JSON.parse/stringify or error handling in every route.
const fs = require('fs/promises');
const path = require('path');

const NOTES_PATH = path.join(__dirname, '..', '..', 'data', 'notes.json');

async function readNotes() {
  const raw = await fs.readFile(NOTES_PATH, 'utf-8');
  return JSON.parse(raw);
}

async function writeNotes(notes) {
  // Pretty-printed so the file stays readable if you open it by hand.
  await fs.writeFile(NOTES_PATH, JSON.stringify(notes, null, 2), 'utf-8');
}

async function addNote({ title, body }) {
  const notes = await readNotes();
  const nextId = notes.length > 0 ? Math.max(...notes.map((n) => n.id)) + 1 : 1;
  const note = { id: nextId, title, body };
  notes.push(note);
  await writeNotes(notes);
  return note;
}

async function deleteNote(id) {
  const notes = await readNotes();
  const filtered = notes.filter((n) => n.id !== id);
  const found = filtered.length !== notes.length;
  if (found) await writeNotes(filtered);
  return found;
}

module.exports = { readNotes, writeNotes, addNote, deleteNote };
