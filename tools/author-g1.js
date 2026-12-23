// Authoring script for content/g1.json. Edit the data, run `node tools/author-g1.js`, then `node tools/build-audio.js`.
const fs=require('fs'),path=require('path');
const art=w=>/^[aeiou]/i.test(w)?'an':'a';
const T={see:w=>`I see ${art(w)} ${w}.`,color:w=>`It is ${w}.`,num:w=>`This is number ${w}.`,my:w=>`This is my ${w}.`,like:w=>`I like ${w}.`,can:w=>`I can ${w}.`};
// [title, Vietnamese title, icon, default template, words [en, vi, emoji, template?]]
const U=[
['Unit 1 · In the school playground','Sân chơi của trường','🏫','see',[['ball','quả bóng','⚽'],['bike','xe đạp','🚲'],['book','quyển sách','📖'],['school','trường học','🏫']]],
['Unit 2 · In the dining room','Phòng ăn','🍽️','see',[['cake','bánh ngọt','🍰'],['car','xe hơi','🚗'],['cat','con mèo','🐱'],['cup','cái cốc','☕']]],
['Unit 3 · At the street market','Chợ','🛒','see',[['apple','quả táo','🍎'],['bag','cái túi','👜'],['can','cái lon','🥫'],['hat','cái mũ','👒']]],
['Unit 4 · In the bedroom','Phòng ngủ','🛏️','see',[['bed','cái giường','🛏️'],['dog','con chó','🐶'],['door','cái cửa','🚪'],['duck','con vịt','🦆']]],
['Unit 5 · At the fish and chip shop','Tiệm cá và khoai tây chiên','🍟','like',[['chicken','thịt gà','🍗'],['chips','khoai tây chiên','🍟'],['fish','cá','🐟'],['milk','sữa','🥛']]],
['Unit 6 · In the classroom','Lớp học','🔔','see',[['bell','cái chuông','🔔'],['pen','cái bút','🖊️'],['pencil','bút chì','✏️'],['red','màu đỏ','❤️','color']]],
['Unit 7 · In the garden','Khu vườn','🌻','see',[['garden','khu vườn','🌻','my'],['girl','cô bé','👧'],['goat','con dê','🐐']]],
['Unit 8 · In the park','Công viên','🏞️','see',[['hand','bàn tay','✋','my'],['head','cái đầu','🙂','my'],['horse','con ngựa','🐴'],['park','công viên','🏞️']]],
['Unit 9 · In the shop','Cửa hàng','🏪','see',[['clock','đồng hồ','🕐'],['lock','ổ khóa','🔒'],['pot','cái nồi','🍲'],['one','số 1','1️⃣','num'],['two','số 2','2️⃣','num'],['three','số 3','3️⃣','num'],['four','số 4','4️⃣','num'],['five','số 5','5️⃣','num']]],
['Unit 10 · At the zoo','Sở thú','🐘','see',[['monkey','con khỉ','🐒'],['mango','quả xoài','🥭'],['mouse','con chuột','🐭'],['mother','mẹ','👩','my'],['zoo','sở thú','🐘']]],
['Unit 11 · At the bus stop','Trạm xe buýt','🚌','see',[['boy','cậu bé','👦'],['bus','xe buýt','🚌'],['sun','mặt trời','☀️'],['truck','xe tải','🚚'],['run','chạy','🏃','can']]],
['Unit 12 · At the lake','Bên hồ','🌊','see',[['lake','cái hồ','🌊'],['leaf','chiếc lá','🍃'],['lemon','quả chanh','🍋']]],
['Unit 13 · In the school canteen','Căng-tin trường','🍜','see',[['banana','quả chuối','🍌'],['noodles','mì','🍜','like'],['nut','hạt (quả hạch)','🥜']]],
['Unit 14 · In the toy shop','Cửa hàng đồ chơi','🧸','see',[['teddy bear','gấu bông','🧸'],['tiger','con hổ','🐯'],['turtle','con rùa','🐢']]],
['Unit 15 · At the football match','Trận bóng đá','⚽','see',[['face','khuôn mặt','😊','my'],['foot','bàn chân','🦶','my'],['father','bố','👨','my'],['football','bóng đá','🏟️']]],
['Unit 16 · At home','Ở nhà','🏠','see',[['six','số 6','6️⃣','num'],['seven','số 7','7️⃣','num'],['eight','số 8','8️⃣','num'],['nine','số 9','9️⃣','num'],['ten','số 10','🔟','num'],['window','cửa sổ','🪟'],['water','nước','💧','like'],['home','ngôi nhà','🏠','my']]]
];
const alpha=[['A','apple','🍎'],['B','ball','⚽'],['C','cat','🐱'],['D','dog','🐶'],['E','egg','🥚'],['F','fish','🐟'],['G','goat','🐐'],['H','house','🏠'],['I','ice cream','🍦'],['J','juice','🧃'],['K','kite','🪁'],['L','lemon','🍋'],['M','monkey','🐒'],['N','nose','👃'],['O','orange','🍊'],['P','pig','🐷'],['Q','queen','👑'],['R','rabbit','🐰'],['S','sun','☀️'],['T','tiger','🐯'],['U','umbrella','☂️'],['V','van','🚐'],['W','water','💧'],['X','box','📦'],['Y','yellow','💛'],['Z','zoo','🐘']];
const out={v:'2026-12-23',label:'Tiếng Anh 1 (Global Success, Kết nối tri thức)',source:'Thứ tự bài theo 16 Unit của sách. Từ vựng đối chiếu từ danh sách công khai trên mạng, bố mẹ nên đối chiếu thêm với sách giáo khoa.',
 units:U.map(([n,nv,i,t,w])=>({n,nv,i,w:w.map(([en,vi,em,tk])=>({en,vi,em,s:T[tk||t](en),sv:''}))})),alpha};
fs.mkdirSync(path.join(__dirname,'../content'),{recursive:true});
fs.writeFileSync(path.join(__dirname,'../content/g1.json'),JSON.stringify(out));
console.log('g1 words',out.units.reduce((a,u)=>a+u.w.length,0));
