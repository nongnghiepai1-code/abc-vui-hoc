/* Cầu nối giữa trợ lý trong game và Claude (Cloudflare Workers, miễn phí).
   Khoá API KHÔNG nằm trong code web: đặt ở biến bí mật ANTHROPIC_API_KEY của Worker.
   Triển khai: xem docs/CLAUDE-BO-NAO.md */
const ALLOW = ['https://nongnghiepai1-code.github.io'];   // thêm tên miền riêng của chú vào đây
const SYSTEM = 'Bạn là trợ lý học tiếng Anh thân thiện cho trẻ em Việt Nam (lớp 1–9). Trả lời bằng tiếng Việt đơn giản, ngắn (tối đa 4 câu), có ví dụ tiếng Anh khi cần. Chỉ nói về học tập, an toàn, phù hợp trẻ em. Không hỏi hay lưu thông tin cá nhân. Nếu được hỏi chuyện khác, nhẹ nhàng đưa về chủ đề học.';
export default {
  async fetch(req, env) {
    const origin = req.headers.get('Origin') || '';
    const cors = {'Access-Control-Allow-Origin': ALLOW.includes(origin) ? origin : ALLOW[0], 'Access-Control-Allow-Headers': 'Content-Type', 'Vary': 'Origin'};
    if (req.method === 'OPTIONS') return new Response(null, {headers: cors});
    if (req.method !== 'POST' || !ALLOW.includes(origin)) return new Response('forbidden', {status: 403, headers: cors});
    let body; try { body = await req.json(); } catch { return new Response('bad', {status: 400, headers: cors}); }
    const msgs = (body.messages || []).slice(-8).map(m => ({role: m.role === 'assistant' ? 'assistant' : 'user', content: String(m.content || '').slice(0, 500)}));
    if (!msgs.length || msgs[msgs.length - 1].role !== 'user') return new Response('bad', {status: 400, headers: cors});
    const ctx = JSON.stringify(body.context || {}).slice(0, 800);
    const r = await fetch('https://api.anthropic.com/v1/messages', {method: 'POST',
      headers: {'x-api-key': env.ANTHROPIC_API_KEY, 'anthropic-version': '2023-06-01', 'content-type': 'application/json'},
      body: JSON.stringify({model: env.MODEL || 'claude-haiku-5-5', max_tokens: 400, system: SYSTEM + '\nSố liệu học của bé (chỉ để tham khảo): ' + ctx, messages: msgs})});
    if (!r.ok) return new Response(JSON.stringify({reply: ''}), {status: 502, headers: cors});
    const j = await r.json();
    return new Response(JSON.stringify({reply: (j.content || []).map(c => c.text || '').join('').trim()}), {headers: {...cors, 'Content-Type': 'application/json'}});
  }
};
