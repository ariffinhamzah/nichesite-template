#!/usr/bin/env node
const fs = require('fs');
const path = require('path');

const dbPath = path.join(__dirname, '..', 'db.js');
const dbContent = fs.readFileSync(dbPath, 'utf8');

// Extract SITE_CONFIG domain if available
let siteDomain = process.env.SITE_DOMAIN || '';
if (!siteDomain) {
    const configMatch = dbContent.match(/const SITE_CONFIG\s*=\s*(\{[\s\S]*?\});/);
    if (configMatch) {
        try {
            const config = eval('(' + configMatch[1] + ')');
            if (config.website) siteDomain = config.website;
        } catch (e) {}
    }
}
if (!siteDomain) siteDomain = 'https://example.com';

// Extract articles
const match = dbContent.match(/const articles = (\[[\s\S]*?\]);/);
if (!match) { console.error('No articles found in db.js'); process.exit(1); }
const articles = eval(match[1]);

const months = { 'Jan':1,'Feb':2,'Mac':3,'Apr':4,'Mei':5,'Jun':6,'Jul':7,'Ogos':8,'Sep':9,'Okt':10,'Nov':11,'Dis':12 };
const parseDate = (d) => {
  const parts = String(d || '').trim().split(' ');
  if (parts.length !== 3) return new Date().toISOString().slice(0, 10);
  return `${parts[2]}-${String(months[parts[1]] || 1).padStart(2,'0')}-${parts[0].padStart(2,'0')}`;
};

let xml = '<?xml version="1.0" encoding="UTF-8"?>\n';
xml += '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n';
xml += `  <url><loc>${siteDomain}/</loc><changefreq>weekly</changefreq><priority>1.0</priority></url>\n`;
articles.forEach(a => {
  xml += `  <url><loc>${siteDomain}/post.html?slug=${encodeURIComponent(a.slug)}</loc><lastmod>${parseDate(a.date)}</lastmod><changefreq>monthly</changefreq><priority>0.8</priority></url>\n`;
});
xml += '</urlset>\n';

const outPath = path.join(__dirname, '..', 'sitemap.xml');
fs.writeFileSync(outPath, xml);
console.log(`sitemap.xml written (${articles.length + 1} URLs, domain: ${siteDomain})`);
