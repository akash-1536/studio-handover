const test = require("node:test"), assert = require("node:assert");
const D = require("./demos.js");
test("adds up the default quotation with 18% GST", () => {
  const q = D.quote(D.ITEMS.map((i) => i[2]), false);
  assert.equal(q.subtotal, 42 * 1650 + 28 * 1450 + 56 * 1500 + 16 * 900 + 140 * 95);
  assert.equal(q.total, q.subtotal + Math.round(q.subtotal * 0.18));
});
test("leaves out empty lines and adds the counter only when approved", () => {
  assert.deepEqual(D.quote([0, 0, 0, 0, 0], false), { lines: [], subtotal: 0, gst: 0, total: 0 });
  assert.equal(D.quote([0, 0, 0, 0, 0], true).subtotal, 19500);
});
test("changes the project only when the client says yes", () => {
  assert.deepEqual(D.project([null, null]), { total: 1140000, days: 0 });
  assert.deepEqual(D.project(["yes", "no"]), { total: 1156200, days: 3 });
  assert.deepEqual(D.project(["yes", "yes"]), { total: 1194700, days: 5 });
});
test("writes amounts the Indian way", () => assert.equal(D.rupees(1194700), "₹11,94,700"));
test("splits a project into payments that add up to its value", () => {
  const p = D.payments(1140000);
  assert.equal(p.paid + p.late + p.later, 1140000);
  assert.equal(p.late, 456000);
});
test("the CRM has one client at each stage, in order", () => assert.deepEqual(D.CLIENTS.map((c) => c.stage), D.JOURNEY));
test("counts the clients still waiting", () => {
  assert.equal(D.waiting({}), 6);
  assert.equal(D.waiting({ 0: "sent", 3: "own" }), 4);
});
