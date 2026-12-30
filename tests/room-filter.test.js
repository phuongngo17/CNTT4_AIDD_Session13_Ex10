import {after, before, describe, it} from 'node:test';
import assert from 'node:assert/strict';
import {INVALID_CAPACITY_MESSAGE, parseMinCapacity} from '../src/roomFilter.js';
import {startServer} from './server-helper.js';

describe('parseMinCapacity', () => {
  it('treats empty or whitespace values as no filter', () => {
    assert.deepEqual(parseMinCapacity(null), {valid: true, value: null, error: ''});
    assert.deepEqual(parseMinCapacity(undefined), {valid: true, value: null, error: ''});
    assert.deepEqual(parseMinCapacity(''), {valid: true, value: null, error: ''});
    assert.deepEqual(parseMinCapacity('   '), {valid: true, value: null, error: ''});
  });

  it('parses valid positive integers', () => {
    assert.deepEqual(parseMinCapacity('1'), {valid: true, value: 1, error: ''});
    assert.deepEqual(parseMinCapacity('8'), {valid: true, value: 8, error: ''});
    assert.deepEqual(parseMinCapacity(' 12 '), {valid: true, value: 12, error: ''});
  });

  it('rejects negative numbers, zero, decimals, and non-numeric text', () => {
    for (const invalid of ['-1', '-8', '0', '3.5', 'abc', '8a', '1e2']) {
      assert.deepEqual(parseMinCapacity(invalid), {
        valid: false,
        value: null,
        error: INVALID_CAPACITY_MESSAGE,
      });
    }
  });
});

describe('GET /api/rooms minCapacity filter', () => {
  let server;

  before(async () => {
    server = await startServer();
  });

  after(async () => {
    await server.stop();
  });

  it('returns all rooms when minCapacity is omitted or empty', async () => {
    const allRes = await server.api('/api/rooms?date=2027-03-15');
    assert.equal(allRes.status, 200);
    assert.equal(allRes.body.length, 3);

    const emptyRes = await server.api('/api/rooms?date=2027-03-15&minCapacity=');
    assert.equal(emptyRes.status, 200);
    assert.equal(emptyRes.body.length, 3);
  });

  it('returns only rooms with capacity >= minCapacity', async () => {
    const res = await server.api('/api/rooms?date=2027-03-15&minCapacity=8');
    assert.equal(res.status, 200);
    assert.deepEqual(
      res.body.map((room) => room.name),
      ['Phòng Trúc', 'Phòng Mai'],
    );
    assert.ok(res.body.every((room) => room.capacity >= 8));
    assert.ok(Array.isArray(res.body[0].bookedSlots));
  });

  it('returns an empty list when no rooms meet the capacity requirement', async () => {
    const res = await server.api('/api/rooms?date=2027-03-15&minCapacity=50');
    assert.equal(res.status, 200);
    assert.deepEqual(res.body, []);
  });

  it('returns 400 with a Vietnamese error message for negative or non-numeric minCapacity', async () => {
    for (const invalid of ['-5', '0', 'abc', '8.5']) {
      const res = await server.api(`/api/rooms?date=2027-03-15&minCapacity=${encodeURIComponent(invalid)}`);
      assert.equal(res.status, 400);
      assert.equal(res.body.error, INVALID_CAPACITY_MESSAGE);
    }
  });
});
