const {app, BrowserWindow} = require('electron'); const path = require('path');
function win(){ const w = new BrowserWindow({width:520,height:900,minWidth:380,title:'ABC vui học',backgroundColor:'#F4F2FF',webPreferences:{contextIsolation:true,nodeIntegration:false,sandbox:true}});
  w.setMenuBarVisibility(false); w.loadFile(path.join(__dirname,'www','index.html')); }
app.whenReady().then(win); app.on('window-all-closed',()=>app.quit());
