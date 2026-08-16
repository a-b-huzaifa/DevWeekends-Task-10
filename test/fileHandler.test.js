// Uses Node's built-in test runner (node:test) -- no extra npm
// package needed, which is itself part of demonstrating what's
// available in core Node without external dependencies.
const test = require('node:test');
const assert = require('node:assert');
const { readNotes, addNote, deleteNote } = require('../src/utils/fileHandler');

test('readNotes returns an array', async () => {
  const notes = await readNotes();
  assert.ok(Array.isArray(notes));
});

test('addNote then deleteNote round-trips cleanly', async () => {
  const before = await readNotes();
  const created = await addNote({ title: 'test note', body: 'temporary' });
  assert.strictEqual(created.title, 'test note');

  const afterAdd = await readNotes();
  assert.strictEqual(afterAdd.length, before.length + 1);

  const deleted = await deleteNote(created.id);
  assert.strictEqual(deleted, true);

  const afterDelete = await readNotes();
  assert.strictEqual(afterDelete.length, before.length);
});
