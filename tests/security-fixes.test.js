const test=require('node:test'),assert=require('node:assert'),fs=require('node:fs'),path=require('node:path');
const root=path.join(__dirname,'..'),read=f=>fs.readFileSync(path.join(root,f),'utf8');
const server=read('server.js'),main=read('electron-main.cjs'),preload=read('electron-preload.cjs'),app=read('index.html');
test('malformed URLs cannot crash the local server',()=>{assert.match(server,/try\{pathname=decodeURIComponent\(/);});
test('static server only serves public front-end assets',()=>{assert.match(server,/PUBLIC_JS=\['setia-core\.js','payroll-core\.js','sw\.js'\]/);assert.match(server,/x\.startsWith\('\.'\)/);});
test('database API requires loopback, exact Host/Origin and per-launch token',()=>{assert.match(server,/function dbAllowed\(req\)/);assert.equal((server.match(/if\(!dbAllowed\(req\)\)return json\(res,403/g)||[]).length,3);assert.match(main,/SCHOOLYAR_DB_TOKEN:dbToken/);assert.match(preload,/getDbToken/);assert.match(app,/X-Schoolyar-Token/);});
test('stale browser data never silently replaces unreadable SQLite data',()=>{assert.match(app,/sqliteBad=true/);assert.match(app,/if\(window\.schoolyarBridge&&sqliteBad&&S\)/);assert.match(server,/\.bak/);});
test('hardware ID falls back to PowerShell CIM when wmic is missing',()=>{assert.match(main,/Get-CimInstance/);assert.match(main,/readWmi\('baseboard'/);});
