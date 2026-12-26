import { NextResponse } from 'next/server';
import { getTotalApkDownloads } from '@/lib/github';

const OWNER = 'mohsinapex';
const REPO = 'ApexTunes';
const API_BASE = `https://api.github.com/repos/${OWNER}/${REPO}`;

function buildHeaders() {
  const headers: Record<string, string> = {
    Accept: 'application/vnd.github+json'
  };

  if (process.env.GITHUB_TOKEN) {
    headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  }

  return headers;
}

function parseCountFromLinkHeader(linkHeader: string | null, fallback: number) {
  if (!linkHeader) {
    return fallback;
  }

  const lastMatch = linkHeader.match(/[?&]page=(\d+)>; rel="last"/);
  if (lastMatch) {
    return Number(lastMatch[1]);
  }

  const nextMatch = linkHeader.match(/[?&]page=(\d+)>; rel="next"/);
  return nextMatch ? Number(nextMatch[1]) : fallback;
}

async function fetchGitHub(url: string) {
  const response = await fetch(url, {
    headers: buildHeaders()
  });

  if (!response.ok) {
    throw new Error(`GitHub fetch failed: ${response.status}`);
  }

  return response;
}

export async function GET() {
  try {
    const repoResponse = await fetchGitHub(API_BASE);
    const releaseResponse = await fetchGitHub(`${API_BASE}/releases/latest`);
    const releasesListResponse = await fetchGitHub(`${API_BASE}/releases?per_page=1`);
    const contributorsResponse = await fetchGitHub(`${API_BASE}/contributors?per_page=1&anon=true`);
    const totalDownloadCountPromise = getTotalApkDownloads();

    const [repoData, releaseData, totalDownloadCount] = await Promise.all([
      repoResponse.json(),
      releaseResponse.json(),
      totalDownloadCountPromise
    ]);
    const releaseCount = parseCountFromLinkHeader(releasesListResponse.headers.get('link'), 0);
    const contributorCount = parseCountFromLinkHeader(contributorsResponse.headers.get('link'), 0);
    const apkAsset = (releaseData.assets || []).find((asset: any) => asset.name.endsWith('.apk'));

    return NextResponse.json({
      stars: repoData.stargazers_count ?? 0,
      forks: repoData.forks_count ?? 0,
      watchers: repoData.subscribers_count ?? 0,
      openIssues: repoData.open_issues_count ?? 0,
      releaseCount,
      contributorCount,
      latestRelease: {
        version: releaseData.tag_name || 'v1.0.0',
        publishedAt: releaseData.published_at || null,
        body: releaseData.body || '',
        assetUrl: apkAsset?.browser_download_url || `https://github.com/${OWNER}/${REPO}/releases/latest`,
        assetSize: apkAsset ? `${(apkAsset.size / 1024 / 1024).toFixed(1)} MB` : 'Unknown',
        releaseNotes: releaseData.body || '',
        releaseUrl: releaseData.html_url || `https://github.com/${OWNER}/${REPO}/releases/latest`,
        downloadCount: apkAsset?.download_count ?? 0,
        totalDownloadCount
      }
    });
  } catch (error) {
    console.error('GitHub API proxy failed:', error);
    return NextResponse.json({ error: 'Unable to fetch GitHub data' }, { status: 500 });
  }
}
