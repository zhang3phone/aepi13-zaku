import crypto from 'node:crypto';
import fs from 'node:fs/promises';

const USERNAME = /^[A-Za-z0-9][A-Za-z0-9_.-]{2,63}$/;
const HASH = /^[a-f0-9]{32}:[a-f0-9]{128}$/i;
const KEYS = new Set(['username', 'passwordHash', 'role', 'enabled']);
const invalidConfig = () => new Error('管理员登录配置无效，请检查服务器私密配置');

export async function loadAdminConfig(filename) {
  let text;
  try { text = await fs.readFile(filename, 'utf8'); }
  catch (error) { if (error.code === 'ENOENT') return []; throw invalidConfig(); }
  if (Buffer.byteLength(text) > 65536) throw invalidConfig();
  let config;
  try { config = JSON.parse(text); } catch { throw invalidConfig(); }
  if (!config || Array.isArray(config) || config.version !== 1 ||
      Object.keys(config).some(key => !['version', 'admins'].includes(key)) ||
      !Array.isArray(config.admins) || config.admins.length > 50) throw invalidConfig();
  return validateAdmins(config.admins);
}

function validateAdmins(admins) {
  if (!Array.isArray(admins) || admins.length > 50) throw invalidConfig();
  const names = new Set(['admin']);
  return admins.map(entry => {
    if (!entry || typeof entry !== 'object' || Array.isArray(entry) ||
        Object.keys(entry).some(key => !KEYS.has(key)) ||
        typeof entry.username !== 'string' || !USERNAME.test(entry.username) ||
        typeof entry.passwordHash !== 'string' || !HASH.test(entry.passwordHash) ||
        entry.role !== 'admin' || typeof entry.enabled !== 'boolean' ||
        names.has(entry.username.toLowerCase())) throw invalidConfig();
    names.add(entry.username.toLowerCase());
    return Object.freeze({ ...entry });
  });
}

export function createAdminAuthenticator(legacyHash, additionalAdmins = []) {
  if (typeof legacyHash !== 'string' || !HASH.test(legacyHash)) throw invalidConfig();
  const extra = validateAdmins(additionalAdmins);
  const accounts = new Map([
    ['admin', { username: 'admin', passwordHash: legacyHash, role: 'admin', enabled: true }],
    ...extra.map(entry => [entry.username, entry]),
  ]);
  return function authenticate(username, password) {
    const supplied = typeof password === 'string' ? password : '';
    const account = typeof username === 'string' ? accounts.get(username) : undefined;
    // Always derive a hash, including for unknown users and disabled accounts.
    const [salt, expectedHex] = (account?.passwordHash || legacyHash).split(':');
    const derived = crypto.scryptSync(supplied.slice(0, 256), salt, 64);
    const expected = Buffer.from(expectedHex, 'hex');
    const matches = crypto.timingSafeEqual(derived, expected);
    if (!account?.enabled || !matches || !supplied || supplied.length > 256) return null;
    return Object.freeze({ username: account.username, role: account.role });
  };
}
