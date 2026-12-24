/* chép web (thư mục gốc repo) vào www/ trước khi chạy/đóng gói */
const fs=require('fs'),path=require('path'),src=path.join(__dirname,'..','..'),dst=path.join(__dirname,'www');
const skip=new Set(['apps','.git','docs','backend','tools','node_modules','handoff.md','.gitignore']);
fs.rmSync(dst,{recursive:true,force:true}); fs.mkdirSync(dst);
for (const n of fs.readdirSync(src)){ if (skip.has(n) || /\.(zip|bat|command|txt|md)$/.test(n)) continue; fs.cpSync(path.join(src,n), path.join(dst,n), {recursive:true}); }
console.log('synced to www/');
