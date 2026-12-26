import type { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: '/'
    },
    sitemap: 'https://apextunes.eu.cc/sitemap.xml',
    host: 'https://apextunes.eu.cc'
  };
}
