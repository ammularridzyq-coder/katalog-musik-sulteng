const readline = require('readline/promises');
const { stdin: input, stdout: output } = require('process');
const rl = readline.createInterface({ input, output });
const base = process.env.API_URL || 'http://localhost:3000';
const apiKey = process.env.API_KEY || 'dev-api-key-change-me';
async function call(path, method='GET', body=null, token=null) {
  const headers = { 'x-api-key': apiKey };
  if (body) headers['Content-Type'] = 'application/json';
  if (token) headers.Authorization = `Bearer ${token}`;
  const r = await fetch(base + path, { method, headers, body: body ? JSON.stringify(body) : undefined });
  console.log(`HTTP ${r.status}`); console.log(await r.json());
}
(async () => {
  try {
    const username = await rl.question('Username (admin/editor): ');
    const password = await rl.question('Password: ');
    const login = await fetch(base + '/auth/login', { method:'POST', headers:{'Content-Type':'application/json','x-api-key':apiKey}, body:JSON.stringify({username,password}) });
    const data = await login.json();
    if (!login.ok) { console.log(data); return; }
    console.log('Login berhasil sebagai', data.user.role);
    await call('/v2/genre', 'GET', null, data.token);
    const lanjut = await rl.question('Tampilkan profil token? (y/n): ');
    if (lanjut.toLowerCase()==='y') await call('/auth/me','GET',null,data.token);
  } catch(e) { console.error('Gagal menghubungi API:', e.message); }
  finally { rl.close(); }
})();
