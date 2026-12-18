import { defineConfig } from 'astro/config';
import { existsSync } from 'node:fs';
// Node's loader preserves already-set host environment values.
if (existsSync('.env')) process.loadEnvFile('.env');
const origin = process.env.PUBLIC_SITE_ORIGIN || 'http://localhost:4321';
const url = new URL(origin);
if (!['http:', 'https:'].includes(url.protocol) || url.pathname !== '/' || url.search || url.hash) throw new Error('PUBLIC_SITE_ORIGIN must be an origin without a path.');
if (process.env.PUBLIC_LAUNCH_READY === 'true' && (url.protocol !== 'https:' || ['localhost', '127.0.0.1'].includes(url.hostname))) throw new Error('Public launch needs a real HTTPS origin.');
if (process.env.PUBLIC_LAUNCH_READY === 'true' && (!process.env.PUBLIC_OWNER_NAME?.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(process.env.PUBLIC_CONTACT_EMAIL || ''))) throw new Error('Public launch needs real publisher and contact details.');
export default defineConfig({ site: url.origin, output: 'static', trailingSlash: 'always' });
