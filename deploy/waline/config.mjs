export function validateServiceConfig(env) {
  const failures = [];
  function rootURL(name) { try { const url = new URL(env[name]); if (url.protocol !== 'https:' || url.username || url.password || /[?#]/.test(url.href) || url.pathname !== '/') throw Error(); return url; } catch { failures.push(name); return null; } }
  const site = rootURL('SITE_URL'), server = rootURL('SERVER_URL');
  if (env.LOGIN !== 'force') failures.push('LOGIN');
  if (env.COMMENT_AUDIT !== 'true') failures.push('COMMENT_AUDIT');
  if (!/^[1-9]\d*$/.test(env.IPQPS || '') || Number(env.IPQPS) < 30) failures.push('IPQPS');
  if (typeof env.JWT_TOKEN !== 'string' || env.JWT_TOKEN.trim().length < 32) failures.push('JWT_TOKEN');
  if (!env.SQLITE_PATH?.trim()) failures.push('SQLITE_PATH');
  const domains = (env.SECURE_DOMAINS || '').split(',').map(value => value.trim());
  if (!site || !server || !domains.includes(site.hostname) || !domains.includes(server.hostname) || domains.includes('*')) failures.push('SECURE_DOMAINS');
  try { const admin = new URL(env.WALINE_ADMIN_MODULE_ASSET_URL); if (!server || admin.origin !== server.origin || !admin.pathname.startsWith('/admin/') || admin.username || admin.password || /[?#]/.test(admin.href)) failures.push('WALINE_ADMIN_MODULE_ASSET_URL'); } catch { failures.push('WALINE_ADMIN_MODULE_ASSET_URL'); }
  return [...new Set(failures)];
}
export function assertServiceConfig(env) { const failures = validateServiceConfig(env); if (failures.length) throw new Error('Review service configuration fields: ' + failures.join(', ')); }
