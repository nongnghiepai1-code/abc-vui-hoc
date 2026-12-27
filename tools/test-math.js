// Tính lại đáp án bằng cách độc lập (quy đồng theo tích hai mẫu).
const assert = require('assert');
const { gen, check } = require('../math-logic.js');
let s = 1; const r = () => (s = (s * 48271) % 2147483647) / 2147483647;
for (let level = 1; level <= 4; level++) for (let i = 0; i < 5000; i++) {
  const q = gen(level, r);
  const num = q.op === '+' ? q.a * q.d + q.c * q.b : q.a * q.d - q.c * q.b, den = q.b * q.d;
  assert(num > 0 && num <= den, 'ngoai pham vi');
  assert(check(q, num, den).ok && check(q, q.n, q.m).ok, 'cham sai dap an dung');
  assert(!check(q, num + 1, den).ok, 'nhan dap an sai');
  if (level === 1) assert(q.b === q.d);
  if (level === 2) assert(q.b !== q.d && (q.b % q.d === 0 || q.d % q.b === 0));
  if (level > 2) assert(q.b !== q.d);
}
const q = { a: 1, b: 2, c: 1, d: 3, op: '+', m: 6, n: 5 };
assert.equal(check(q, 5, 6).code, 'dung');
assert.equal(check(q, 10, 12).code, 'rutgon');
assert.equal(check(q, 2, 5).code, 'congmau');
assert.equal(check(q, 2, 6).code, 'quendoitu');
assert.equal(check(q, NaN, 6).code, 'nhap');
assert.equal(check(q, 5, 0).code, 'nhap');
// Lớp 1: tính lại bằng cách đếm từng đơn vị.
const { gen1, check1 } = require('../math-logic.js');
for (let level = 1; level <= 4; level++) for (let i = 0; i < 5000; i++) {
  const q = gen1(level, r);
  let n = q.a; for (let k = 0; k < q.b; k++) n += q.op === '+' ? 1 : -1;
  assert(q.a >= 1 && q.b >= 1 && n >= 1 && n <= (level === 1 ? 5 : 10) && q.a <= 10, 'ngoai pham vi');
  assert(check1(q, n).ok && !check1(q, n + 1).ok && !check1(q, n - 1).ok);
  if (level <= 2) assert(q.op === '+');
  if (level === 3) assert(q.op === '-');
}
assert.equal(check1({ a: 7, b: 2, op: '-', n: 5 }, 9).code, 'nhamphep');
assert.equal(check1({ a: 3, b: 4, op: '+', n: 7 }, 8).code, 'lech1');
console.log('OK: 40000 de (lop 5 va lop 1), moi dap an da tinh lai');
