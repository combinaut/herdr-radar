'use strict';

// A row whose title is only the app's name is named by the Herdr agent name.
// The IPC call is replaced here; nothing reaches a real Herdr.

const test = require('node:test');
const assert = require('node:assert/strict');

const herdr = require('../lib/herdr');
const state = require('../lib/state');

async function titleOf(t, fields) {
  t.mock.method(herdr, 'agentsAsync', async () => [
    { pane_id: 'w0:p1', agent_status: 'idle', cwd: '/home/u/src/notes', ...fields },
  ]);
  const [entry] = await state.snapshot();
  return entry.title;
}

for (const [what, agent, title] of [
  ['a bare Antigravity title', 'agy', 'Antigravity'],
  ['a bare Claude Code title', 'claude', 'Claude Code'],
  ['no title', 'agy', null],
  ['a title that is only the location', 'agy', '/home/u/src/notes: agy - agy'],
]) {
  test(`${what} shows the agent name`, async (t) => {
    assert.equal(await titleOf(t, { agent, terminal_title_stripped: title, name: 'reviewer' }), 'reviewer');
  });
}

test('a task title stays, even one that mentions the app', async (t) => {
  for (const title of ['Migrate invoices table', 'Antigravity login fails']) {
    assert.equal(await titleOf(t, { agent: 'agy', terminal_title_stripped: title, name: 'reviewer' }), title);
  }
});

test("another app's name is a title like any other", async (t) => {
  const title = await titleOf(t, { agent: 'claude', terminal_title_stripped: 'Antigravity', name: 'reviewer' });
  assert.equal(title, 'Antigravity');
});

test('an agent without a name keeps the app name', async (t) => {
  for (const name of [undefined, null, '', '  ']) {
    assert.equal(await titleOf(t, { agent: 'agy', terminal_title_stripped: 'Antigravity', name }), 'Antigravity');
  }
});

test('an agent with no app name and an empty title shows the agent name', async (t) => {
  assert.equal(await titleOf(t, { agent: 'droid', terminal_title_stripped: '', name: 'reviewer' }), 'reviewer');
});

test('an agent with no app name, no title and no agent name stays blank', async (t) => {
  assert.equal(await titleOf(t, { agent: 'droid', terminal_title_stripped: '' }), '');
});
