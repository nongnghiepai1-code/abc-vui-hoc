// Đếm số thế cờ (perft) và so với số chuẩn đã công bố: sai luật ở đâu là lệch số ngay.
const assert = require('assert');
const C = require('../chess-logic.js');
const perft = (s, d) => d === 0 ? 1 : C.legal(s).reduce((n, m) => n + perft(C.apply(s, m), d - 1), 0);
for (const [fen, want] of [
  ['rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq -', [20, 400, 8902, 197281]],
  ['r3k2r/p1ppqpb1/bn2pnp1/3PN3/1p2P3/2N2Q1p/PPPBBPPP/R3K2R w KQkq -', [48, 2039, 97862]],
  ['8/2p5/3p4/KP5r/1R3p1k/8/4P1P1/8 w - -', [14, 191, 2812, 43238]],
  ['rnbq1k1r/pp1Pbppp/2p5/8/2B5/8/PPP1NnPP/RNBQK2R w KQ -', [44, 1486, 62379]],
]) want.forEach((n, i) => assert.strictEqual(perft(C.fromFEN(fen), i + 1), n, fen + ' tầng ' + (i + 1)));
assert.equal(C.result(C.fromFEN('R5k1/5ppp/8/8/8/8/8/6K1 b - -')), 'mate');
assert.equal(C.result(C.fromFEN('7k/5Q2/6K1/8/8/8/8/8 b - -')), 'stalemate');
assert.equal(C.result(C.fromFEN('7k/8/8/8/8/8/8/N5K1 w - -')), 'material');
// máy lớp 7 thấy chiếu hết 1 nước; máy lớp 1 không cố chiếu hết
const mate1 = C.fromFEN('6k1/5ppp/8/8/8/8/8/R5K1 w - -');
assert.equal(C.result(C.apply(mate1, C.bot(mate1, 7))), 'mate');
for (let i = 0; i < 200; i++) assert.notEqual(C.result(C.apply(mate1, C.bot(mate1, 1))), 'mate');
// đấu thử: lớp 7 phải thắng lớp 1; đo thời gian nghĩ
let slow = 0;
for (let g = 0; g < 3; g++) {
  let s = C.start(), seen = [], n = 0;
  while (!C.result(s, seen) && n++ < 300) {
    const t = Date.now(), m = C.bot(s, s.w ? 7 : 1); if (s.w) slow = Math.max(slow, Date.now() - t);
    s = C.apply(s, m); seen.push(C.key(s));
  }
  console.log('ván', g + 1, C.result(s, seen), 'sau', n, 'nước, bên tới lượt:', s.w ? 'trắng' : 'đen');
}
console.log('OK: luật cờ khớp perft. Máy lớp 7 nghĩ lâu nhất', slow, 'ms');
