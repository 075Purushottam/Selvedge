import { readdir,readFile,stat } from 'node:fs/promises';
import path from 'node:path';
import assert from 'node:assert/strict';
const root=path.resolve('dist');
async function files(dir){const out=[];for(const name of await readdir(dir)){const f=path.join(dir,name);if((await stat(f)).isDirectory())out.push(...await files(f));else out.push(f);}return out;}
const htmlFiles=(await files(root)).filter(f=>f.endsWith('.html'));
const titles=new Set();
for(const file of htmlFiles){const html=await readFile(file,'utf8');const title=html.match(/<title>(.*?)<\/title>/s)?.[1];assert.ok(title,`Missing title ${file}`);assert.ok(!titles.has(title),`Duplicate title ${title}`);titles.add(title);assert.match(html,/<meta name="description" content="[^"]+"/);assert.match(html,/<link rel="canonical" href="https?:\/\//);assert.match(html,/<html lang="en-GB"/);assert.ok(!/<script[^>]+src="https?:/.test(html),'Unexpected external script');if(process.env.PUBLIC_LAUNCH_READY!=='true')assert.match(html,/<meta name="robots" content="noindex,follow"/);for(const match of html.matchAll(/(?:href|src)="(\/[^"?#]*)(?:[?#][^"]*)?"/g)){const href=match[1];if(href.startsWith('//'))throw new Error('Unexpected remote asset');const target=path.join(root,decodeURIComponent(href));let resolved=target;try{if((await stat(target)).isDirectory())resolved=path.join(target,'index.html');await stat(resolved);}catch{throw new Error(`Broken internal link ${href} in ${file}`);}}}
assert.equal(htmlFiles.length,11,'Expected ten pages plus 404');
await stat(path.join(root,'robots.txt'));const xml=await readFile(path.join(root,'sitemap.xml'),'utf8');assert.equal([...xml.matchAll(/<loc>/g)].length,10);assert.ok(!xml.includes('404'));
console.log(`Build checks passed: ${htmlFiles.length} HTML pages, unique metadata, canonical URLs, internal assets/links, staging noindex and ten sitemap entries.`);
