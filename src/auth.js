const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { AppError } = require('./errors');
const FILE = path.join(__dirname, '..', 'data', 'users.json');
const secret = process.env.TOKEN_SECRET || 'development-only-change-this-secret-32chars';
const ttl = Number(process.env.TOKEN_TTL_SECONDS || 3600);
 
function readUsers() { return JSON.parse(fs.readFileSync(FILE, 'utf8') || '[]'); }
function writeUsers(users) { fs.writeFileSync(FILE, JSON.stringify(users, null, 2)); }
function hashPassword(password, salt = crypto.randomBytes(16).toString('hex')) {
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return { salt, hash };
}
function seedUsers() {
  if (fs.existsSync(FILE) && readUsers().length) return;
  fs.mkdirSync(path.dirname(FILE), { recursive: true });
  const admin = hashPassword('Admin123!');
  const editor = hashPassword('Editor123!');
  writeUsers([
    { id: 1, username: 'admin', role: 'admin', ...admin },
    { id: 2, username: 'editor', role: 'editor', ...editor }
  ]);
}
function safeEqual(a, b) {
  const aa = Buffer.from(String(a)); const bb = Buffer.from(String(b));
  return aa.length === bb.length && crypto.timingSafeEqual(aa, bb);
}
function login(username, password) {
  if (typeof username !== 'string' || typeof password !== 'string' || !username || !password) throw new AppError(401, 'Username atau password salah');
  const user = readUsers().find(x => x.username === username);
  if (!user || !safeEqual(hashPassword(password, user.salt).hash, user.hash)) {
    throw new AppError(401, 'Username atau password salah');
  }
  const now = Math.floor(Date.now() / 1000);
  const payload = Buffer.from(JSON.stringify({ sub: user.id, username: user.username, role: user.role, iat: now, exp: now + ttl })).toString('base64url');
  const signature = crypto.createHmac('sha256', secret).update(payload).digest('base64url');
  return { token: `${payload}.${signature}`, tokenType: 'Bearer', expiresIn: ttl, user: { id: user.id, username: user.username, role: user.role } };
}
function verifyToken(req) {
  const header = req.headers.authorization || '';
  const [scheme, token] = header.split(' ');
  if (scheme !== 'Bearer' || !token) throw new AppError(401, 'Token Bearer wajib disertakan');
  const [payload, signature] = token.split('.');
  if (!payload || !signature) throw new AppError(401, 'Token tidak valid');
  const expected = crypto.createHmac('sha256', secret).update(payload).digest('base64url');
  if (!safeEqual(signature, expected)) throw new AppError(401, 'Tanda tangan token tidak valid');
  let data;
  try { data = JSON.parse(Buffer.from(payload, 'base64url').toString()); } catch { throw new AppError(401, 'Token tidak valid'); }
  if (data.exp <= Math.floor(Date.now() / 1000)) throw new AppError(401, 'Token sudah kedaluwarsa');
  return data;
}
function requireRole(user, roles) {
  if (!user) throw new AppError(401, 'Login diperlukan');
  if (!roles.includes(user.role)) throw new AppError(403, 'Role tidak memiliki izin untuk operasi ini');
}
module.exports = { seedUsers, login, verifyToken, requireRole };
