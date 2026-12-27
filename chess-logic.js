/* Luật cờ vua + máy đánh, không phụ thuộc giao diện. Kiểm thử: node tools/test-chess.js
   Ô 0 = a8, ô 63 = h1. Quân trắng viết hoa, quân đen viết thường. */
(function (root) {
  const isW = p => p === p.toUpperCase();
  const N_ = [[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]];
  const DIAG = [[-1,-1],[-1,1],[1,-1],[1,1]], LINE = [[-1,0],[1,0],[0,-1],[0,1]], ALL = DIAG.concat(LINE);
  const at = (r, c) => r >= 0 && r < 8 && c >= 0 && c < 8 ? r * 8 + c : -1;

  function fromFEN(fen) {
    const [rows, turn, castle, ep] = fen.split(' '), b = [];
    for (const ch of rows) { if (ch === '/') continue; if (/\d/.test(ch)) for (let i = 0; i < +ch; i++) b.push(''); else b.push(ch); }
    return { b, w: turn === 'w', c: castle === '-' ? '' : castle, ep: !ep || ep === '-' ? -1 : (8 - +ep[1]) * 8 + 'abcdefgh'.indexOf(ep[0]), half: 0 };
  }
  const start = () => fromFEN('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq -');

  /* ô i có bị bên byW tấn công không */
  function attacked(b, i, byW) {
    const r = i >> 3, c = i & 7, is = (j, t) => j >= 0 && b[j] === (byW ? t : t.toLowerCase());
    const pr = byW ? r + 1 : r - 1;
    if (is(at(pr, c - 1), 'P') || is(at(pr, c + 1), 'P')) return true;
    if (N_.some(([y, x]) => is(at(r + y, c + x), 'N'))) return true;
    if (ALL.some(([y, x]) => is(at(r + y, c + x), 'K'))) return true;
    const ray = (dirs, t) => dirs.some(([y, x]) => {
      for (let k = 1; ; k++) { const j = at(r + y * k, c + x * k); if (j < 0) return false; if (b[j]) return is(j, t) || is(j, 'Q'); }
    });
    return ray(DIAG, 'B') || ray(LINE, 'R');
  }
  const inCheck = (s, w = s.w) => attacked(s.b, s.b.indexOf(w ? 'K' : 'k'), !w);

  function pseudo(s) {
    const out = [], { b, w } = s;
    const add = (f, t, extra) => out.push(Object.assign({ f, t }, extra));
    for (let i = 0; i < 64; i++) {
      const p = b[i]; if (!p || isW(p) !== w) continue;
      const r = i >> 3, c = i & 7, t = p.toUpperCase();
      if (t === 'P') {
        const d = w ? -1 : 1, last = w ? 0 : 7, home = w ? 6 : 1;
        const push = (j, extra) => { if ((j >> 3) === last) for (const q of 'qrbn') add(i, j, { ...extra, p: w ? q.toUpperCase() : q }); else add(i, j, extra); };
        const one = at(r + d, c);
        if (one >= 0 && !b[one]) { push(one); const two = at(r + 2 * d, c); if (r === home && !b[two]) add(i, two, { dbl: true }); }
        for (const x of [-1, 1]) { const j = at(r + d, c + x); if (j < 0) continue; if (b[j] && isW(b[j]) !== w) push(j); else if (j === s.ep) add(i, j, { ep: true }); }
        continue;
      }
      const slide = t === 'B' || t === 'R' || t === 'Q';
      for (const [y, x] of t === 'N' ? N_ : t === 'B' ? DIAG : t === 'R' ? LINE : ALL) {
        for (let k = 1; ; k++) {
          const j = at(r + y * k, c + x * k); if (j < 0) break;
          if (!b[j]) add(i, j); else { if (isW(b[j]) !== w) add(i, j); break; }
          if (!slide) break;
        }
      }
      if (t === 'K' && i === (w ? 60 : 4) && !attacked(b, i, !w)) {
        const R = w ? 'R' : 'r';
        if (s.c.includes(w ? 'K' : 'k') && b[i + 3] === R && !b[i + 1] && !b[i + 2] && !attacked(b, i + 1, !w)) add(i, i + 2, { castle: [i + 3, i + 1] });
        if (s.c.includes(w ? 'Q' : 'q') && b[i - 4] === R && !b[i - 1] && !b[i - 2] && !b[i - 3] && !attacked(b, i - 1, !w)) add(i, i - 2, { castle: [i - 4, i - 1] });
      }
    }
    return out;
  }

  function apply(s, m) {
    const b = s.b.slice(), p = b[m.f], taken = b[m.t];
    b[m.t] = m.p || p; b[m.f] = '';
    if (m.ep) b[m.t + (s.w ? 8 : -8)] = '';
    if (m.castle) { b[m.castle[1]] = b[m.castle[0]]; b[m.castle[0]] = ''; }
    let c = s.c;
    if (p === 'K') c = c.replace(/[KQ]/g, ''); if (p === 'k') c = c.replace(/[kq]/g, '');
    for (const [sq, k] of [[63, 'K'], [56, 'Q'], [7, 'k'], [0, 'q']]) if (m.f === sq || m.t === sq) c = c.replace(k, '');
    return { b, w: !s.w, c, ep: m.dbl ? (m.f + m.t) / 2 : -1, half: p.toUpperCase() === 'P' || taken || m.ep ? 0 : s.half + 1 };
  }

  const legal = s => pseudo(s).filter(m => !inCheck(apply(s, m), s.w));
  const key = s => s.b.map(p => p || '.').join('') + (s.w ? 'w' : 'b') + s.c + s.ep;

  /* 'mate' | 'stalemate' | 'material' | 'fifty' | 'repeat' | null */
  function result(s, seen = []) {
    if (!legal(s).length) return inCheck(s) ? 'mate' : 'stalemate';
    const rest = s.b.filter(p => p && p.toUpperCase() !== 'K');
    if (!rest.length || (rest.length === 1 && /[bn]/i.test(rest[0]))) return 'material';
    if (s.half >= 100) return 'fifty';
    const k = key(s); if (seen.filter(x => x === k).length >= 3) return 'repeat';
    return null;
  }

  const VAL = { P: 100, N: 320, B: 330, R: 500, Q: 900, K: 0 };
  /* điểm nhìn từ bên đang đi */
  function score(s) {
    let v = 0;
    for (let i = 0; i < 64; i++) {
      const p = s.b[i]; if (!p) continue;
      const t = p.toUpperCase(), w = isW(p), r = i >> 3, c = i & 7;
      const centre = 6 - Math.abs(r - 3.5) - Math.abs(c - 3.5);
      let x = VAL[t] + (t === 'N' || t === 'B' ? centre * 8 : t === 'P' ? centre * 3 + (w ? 6 - r : r - 1) * 6 : 0);
      v += w ? x : -x;
    }
    return s.w ? v : -v;
  }
  const gain = (s, m) => (s.b[m.t] ? VAL[s.b[m.t].toUpperCase()] * 10 - VAL[s.b[m.f].toUpperCase()] : 0) + (m.p ? VAL[m.p.toUpperCase()] : 0);
  const order = (s, ms) => ms.sort((a, b) => gain(s, b) - gain(s, a));

  /* tìm tiếp các nước ăn quân để không bị "hớ" ở cuối tầm nhìn */
  function quiet(s, a, b, d) {
    const stand = score(s);
    if (stand >= b || d === 0) return stand;
    if (stand > a) a = stand;
    for (const m of order(s, pseudo(s).filter(m => s.b[m.t] || m.p))) {
      const n = apply(s, m); if (inCheck(n, s.w)) continue;
      const v = -quiet(n, -b, -a, d - 1);
      if (v >= b) return v;
      if (v > a) a = v;
    }
    return a;
  }
  function search(s, d, a, b, ply) {
    if (d === 0) return quiet(s, a, b, 4);
    const ms = legal(s);
    if (!ms.length) return inCheck(s) ? -100000 + ply : 0;
    for (const m of order(s, ms)) {
      const v = -search(apply(s, m), d - 1, -b, -a, ply + 1);
      if (v >= b) return v;
      if (v > a) a = v;
    }
    return a;
  }
  function best(s, depth, r = Math.random) {
    let top = -Infinity, pick = null;
    for (const m of order(s, legal(s))) {
      const n = apply(s, m);
      let v = -search(n, depth - 1, -Infinity, -(top - 12), 1) + r() * 10;
      if (result(n) === 'stalemate' && score(s) > 200) v -= 5000; /* đang hơn thì đừng làm hòa */
      if (v > top) { top = v; pick = m; }
    }
    return pick;
  }

  /* Sức máy theo lớp */
  function bot(s, grade, r = Math.random) {
    const ms = legal(s); if (!ms.length) return null;
    const any = list => list[Math.floor(r() * list.length)];
    if (String(grade) === '1') {
      /* đi gần như ngẫu nhiên, thỉnh thoảng ăn quân, không cố chiếu hết bé */
      const soft = ms.filter(m => result(apply(s, m)) !== 'mate'), pool = soft.length ? soft : ms;
      const eat = pool.filter(m => s.b[m.t]);
      return eat.length && r() < 0.3 ? any(eat) : any(pool);
    }
    if (String(grade) === '5') return r() < 0.25 ? any(ms) : best(s, 1, r);
    return best(s, 3, r);
  }

  const api = { fromFEN, start, legal, apply, inCheck, result, key, best, bot, isW };
  if (typeof module !== 'undefined') module.exports = api; else root.Co = api;
})(this);
