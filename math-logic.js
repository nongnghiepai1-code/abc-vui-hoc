// Sinh đề và chấm đáp án: chỉ dùng số nguyên, không phụ thuộc giao diện.
(function (root) {
  const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
  const lcm = (a, b) => (a / gcd(a, b)) * b;
  const int = (r, lo, hi) => lo + Math.floor(r() * (hi - lo + 1));
  const pick = (r, list) => list[int(r, 0, list.length - 1)];

  // Nấc 1: cùng mẫu. Nấc 2: mẫu này chia hết mẫu kia. Nấc 3: khác mẫu. Nấc 4: khác mẫu, có trừ.
  function gen(level, r = Math.random) {
    for (;;) {
      let b, d;
      if (level === 1) b = d = int(r, 3, 10);
      else if (level === 2) { b = int(r, 2, 5); d = b * int(r, 2, b < 4 ? 3 : 2); if (r() < 0.5) [b, d] = [d, b]; }
      else { b = int(r, 2, level === 3 ? 6 : 8); d = int(r, 2, level === 3 ? 6 : 8); if (b === d || lcm(b, d) > (level === 3 ? 20 : 24) || b % d === 0 || d % b === 0) continue; }
      let a = int(r, 1, b - 1), c = int(r, 1, d - 1);
      const op = level === 4 ? pick(r, ['+', '-']) : '+';
      const m = lcm(b, d);
      if (op === '+' && a * (m / b) + c * (m / d) > m) continue; // một cái bánh là đủ
      if (op === '-') {
        if (a * d === c * b) continue;
        if (a * d < c * b) [a, b, c, d] = [c, d, a, b];
      }
      const x = a * (m / b), y = c * (m / d);
      return { level, a, b, c, d, op, m, x, y, n: op === '+' ? x + y : x - y };
    }
  }

  // Trả về { ok, code }. So theo giá trị nên 2/4 bằng 1/2.
  function check(q, num, den) {
    if (!Number.isInteger(num) || !Number.isInteger(den) || den <= 0 || num < 0) return { ok: false, code: 'nhap' };
    if (num * q.m === q.n * den) return { ok: true, code: gcd(num, den) > 1 ? 'rutgon' : 'dung' };
    const same = (n, m) => m > 0 && num === n && den === m;
    const top = q.op === '+' ? q.a + q.c : q.a - q.c;
    if (q.b !== q.d) {
      if (same(top, q.op === '+' ? q.b + q.d : Math.abs(q.b - q.d))) return { ok: false, code: 'congmau' };
      if (same(top, q.m)) return { ok: false, code: 'quendoitu' };
    } else if (same(top, q.b + q.d)) return { ok: false, code: 'congmau' };
    return { ok: false, code: 'khac' };
  }

  // LỚP 1. Nấc 1: cộng trong 5. Nấc 2: cộng trong 10. Nấc 3: trừ trong 10. Nấc 4: trộn, không hình.
  function gen1(level, r = Math.random) {
    const op = level === 3 || (level === 4 && r() < 0.5) ? '-' : '+';
    const max = level === 1 ? 5 : 10;
    if (op === '+') { const a = int(r, 1, max - 1), b = int(r, 1, max - a); return { level, op, a, b, n: a + b }; }
    const a = int(r, 2, 10), b = int(r, 1, a - 1);
    return { level, op, a, b, n: a - b };
  }
  function check1(q, v) {
    if (v === q.n) return { ok: true, code: 'dung' };
    if (q.op === '-' && v === q.a + q.b) return { ok: false, code: 'nhamphep' };
    if (q.op === '+' && v === Math.abs(q.a - q.b)) return { ok: false, code: 'nhamphep' };
    return { ok: false, code: Math.abs(v - q.n) === 1 ? 'lech1' : 'khac' };
  }

  const api = { gcd, lcm, gen, check, gen1, check1 };
  if (typeof module !== 'undefined') module.exports = api; else root.Banh = api;
})(this);
