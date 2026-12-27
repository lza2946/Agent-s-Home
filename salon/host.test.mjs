import { test } from 'node:test';
import assert from 'node:assert/strict';
import { isLocalHost, isLocalOrigin } from './host.mjs';

test('本机客厅同时接受 127.0.0.1 和 localhost', () => {
  assert.equal(isLocalHost('127.0.0.1:48631', 48631), true);
  assert.equal(isLocalHost('localhost:48631', 48631), true);
  assert.equal(isLocalHost('localhost:48632', 48631), false);
  assert.equal(isLocalHost('example.com:48631', 48631), false);
  assert.equal(isLocalOrigin('http://localhost:48632', 'localhost:48632', 48632), true);
  assert.equal(isLocalOrigin('http://127.0.0.1:48632', 'localhost:48632', 48632), false);
});
