import { NextResponse } from 'next/server';

const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>https://apextunes.eu.cc/</loc>
    <priority>1.0</priority>
  </url>
</urlset>`;

export function GET() {
  return new NextResponse(sitemapXml, {
    headers: {
      'Content-Type': 'application/xml'
    }
  });
}
