import { spawnSync } from 'node:child_process';
import assert from 'node:assert/strict';
for (const [origin,expected] of [['http://localhost:4321','real HTTPS origin'],['https://example.com','publisher and contact']]) {
  const child=spawnSync(process.execPath,['--input-type=module','-e',"import('./astro.config.mjs')"],{env:{...process.env,PUBLIC_LAUNCH_READY:'true',PUBLIC_SITE_ORIGIN:origin,PUBLIC_OWNER_NAME:'',PUBLIC_CONTACT_EMAIL:''},encoding:'utf8'});
  assert.notEqual(child.status,0);
  assert.ok(child.stderr.includes(expected),child.stderr);
}
console.log('Public-launch origin and publisher identity guards passed.');
