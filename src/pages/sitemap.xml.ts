import type { APIRoute } from 'astro';
import { pages } from '../content/pages';
export const GET: APIRoute = ({ site }) => {
  const paths=['','curtain-cutting-planner/','contact/',...Object.keys(pages).map(p=>`${p}/`)];
  return new Response(`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${paths.map(path=>`<url><loc>${new URL(path,site).href.replace(/&/g,'&amp;')}</loc></url>`).join('')}</urlset>`,{headers:{'Content-Type':'application/xml'}});
};
