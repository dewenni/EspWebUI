const assert = require('node:assert/strict');
const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm');
const root = process.env.ESPWEBUI_TEST_ROOT || path.join(__dirname, '..');
const events = {}, docEvents = {}, observers = [], timers = new Map(), sent = [];
let active = false, timerId = 0, scrollCalls = 0;
const scroller = { scrollTop: 0, clientHeight: 500, scrollHeight: 2000,
  getBoundingClientRect: () => ({ top: 50, bottom: 550 }) };
const output = {
  children: [],
  appendChild(row) { row.host = this; this.children.push(row); },
  prepend(row) { row.host = this; this.children.unshift(row); },
  replaceChildren() { this.children.forEach(row => row.host = null); this.children = []; },
  get firstElementChild() { return this.children[0]; },
  get lastElementChild() { return this.children.at(-1); },
};
class Row {
  constructor() { this.classList = { add: value => this.level = value }; }
  get isConnected() { return !!this.host; }
  getBoundingClientRect() { const top = 100 + output.children.indexOf(this) * 20 - scroller.scrollTop; return { top, bottom: top + 20 }; }
  remove() { this.host.children.splice(this.host.children.indexOf(this), 1); this.host = null; }
  scrollIntoView() { ++scrollCalls; }
}
const button = { addEventListener: (name, fn) => button[name] = fn };
const document = {
  hidden: false, documentElement: { scrollHeight: 2000 },
  querySelector: () => ({ classList: { contains: () => active }, closest: () => scroller }),
  getElementById: id => id === 'p10_log_output' ? output : button,
  addEventListener: (name, fn) => docEvents[name] = fn,
  createElement: () => new Row(),
};
const window = {
  location: { hostname: 'esp-device' }, scrollY: 0, innerHeight: 500,
  addEventListener: (name, fn) => events[name] = fn,
  scrollBy: (x, y) => { window.scrollY += y; },
};
const context = vm.createContext({ console, document, window, WebSocket: { OPEN: 1 },
  MutationObserver: class { constructor(fn) { observers.push(fn); } observe() {} },
  setTimeout: fn => { timers.set(++timerId, fn); return timerId; }, clearTimeout: id => timers.delete(id),
});
vm.runInContext(fs.readFileSync(path.join(root, 'web/js/lib_fun.js'), 'utf8'), context);
vm.runInContext(fs.readFileSync(path.join(root, 'web/js/lib_logger.js'), 'utf8'), context);
context.record = (id, value) => sent.push({ id, ...JSON.parse(value) });
vm.runInContext('ws = {readyState: 1}; sendData = record;', context);
docEvents.DOMContentLoaded();
const message = data => events['webui:message']({ detail: data });
const reply = (entries, extra = {}) => message({ type: 'loggerEntries', request: sent.at(-1).request,
  entries, cursor: 10, reset: false, more: false, order: 0, limit: 200, ...extra });
const change = (revision, order = 0) => message({ type: 'loggerChanged', revision, order });
const texts = () => output.children.map(row => row.textContent);
assert.equal(sent.length, 0); // Closed logger never asks for data.
change(1); assert.equal(sent.length, 0);
active = true; observers[0]();
assert.equal(sent.length, 1); assert.equal(sent.at(-1).cursor, null);
message({ type: 'loggerEntries', request: 999 }); assert.equal(sent.length, 1);
const firstRequest = sent.at(-1).request;
reply(['[t] I one', '[t] W two'], { reset: true, more: true, cursor: 2 });
assert.equal(sent.at(-1).cursor, 2);
assert.equal(output.children[1].level, 'log-warning');
message({ type: 'loggerEntries', request: firstRequest, entries: ['duplicate'] });
assert.deepEqual(texts(), ['[t] I one', '[t] W two']);
// A notification during a request is handled after its reply, without concurrent reads.
let count = sent.length; change(4); assert.equal(sent.length, count);
reply(['<script>safe text</script>'], { cursor: 3 });
assert.equal(sent.length, count + 1); assert.equal(sent.at(-1).cursor, 3);
reply(['four'], { cursor: 4 });
assert.deepEqual(texts(), ['[t] I one', '[t] W two', '<script>safe text</script>', 'four']);
assert.equal(timers.size, 0);
change(5); count = sent.length;
active = false; observers[0]();
reply(['late reply']); change(6); assert.equal(sent.length, count); assert.equal(timers.size, 0);
active = true; observers[0](); assert.equal(sent.at(-1).cursor, null);
reply([], { reset: true, cursor: 6 }); assert.equal(output.children.length, 0);
// Retry is confined to unanswered requests, and a duplicate reply cannot add rows twice.
change(7); const lost = sent.at(-1).request;
const retry = [...timers.values()][0]; timers.clear(); retry();
assert.notEqual(sent.at(-1).request, lost);
message({ type: 'loggerEntries', request: lost, entries: ['late'] });
reply(['new'], { cursor: 7 }); assert.deepEqual(texts(), ['new']);
// Sort changes force a full reload; newest-first streaming trims the oldest row.
change(8, 1); assert.equal(sent.at(-1).cursor, null);
reply(['a', 'b', 'c', 'd', 'e'], { reset: true, order: 1, cursor: 8, limit: 5 });
assert.deepEqual(texts(), ['e', 'd', 'c', 'b', 'a']);
scroller.scrollTop = 100; // Reading older rows: preserve a surviving visible anchor.
change(9, 1); reply(['f'], { order: 1, cursor: 9, limit: 5 });
assert.deepEqual(texts(), ['f', 'e', 'd', 'c', 'b']); assert.equal(scroller.scrollTop, 120); assert.equal(window.scrollY, 0);
// Ascending view follows the bottom only while already at the bottom.
scroller.scrollTop = 1600; change(10, 0);
reply(['a', 'b'], { reset: true, cursor: 10 });
change(11, 0); reply(['c'], { cursor: 11 }); assert.equal(scrollCalls, 1);
button.click(); assert.equal(sent.at(-1).cursor, null);
events['webui:disconnected'](); assert.equal(timers.size, 0);
events['webui:connected'](); assert.equal(sent.at(-1).cursor, null);
reply(['reconnected'], { reset: true }); assert.deepEqual(texts(), ['reconnected']);
document.hidden = true; docEvents.visibilitychange(); count = sent.length;
change(20); assert.equal(sent.length, count);
document.hidden = false; docEvents.visibilitychange(); assert.equal(sent.at(-1).cursor, null);
reply([], { reset: true });
events.pagehide(); assert.equal(timers.size, 0);
count = sent.length; events.pageshow();
assert.equal(sent.length, count + 1); assert.equal(sent.at(-1).cursor, null);
console.log('PASS: shared live logger visibility, request pacing/retry, stale replies, batches, clear, text safety, ordering, limits, scroll anchor and reconnect.');
