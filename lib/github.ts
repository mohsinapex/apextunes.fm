const OWNER = 'mohsinapex';
const REPO = 'ApexTunes';
const API_BASE = `https://api.github.com/repos/${OWNER}/${REPO}`;

function formatBytes(value: number) {
  const units = ['B', 'KB', 'MB', 'GB'];
  let size = value;
  let unitIndex = 0;

  while (size >= 1024 && unitIndex < units.length - 1) {
    size /= 1024;
    unitIndex += 1;
  }

  return `${size.toFixed(1)} ${units[unitIndex]}`;
}

function buildHeaders() {
  const headers: Record<string, string> = {
    Accept: 'application/vnd.github+json',
    'User-Agent': 'ApexTunes Website'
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

async function fetchJson(url: string) {
  const response = await fetch(url, {
    headers: buildHeaders(),
    next: { revalidate: 900 }
  });

  if (!response.ok) {
    throw new Error(`GitHub fetch failed: ${response.status}`);
  }

  return response;
}

export async function getTotalApkDownloads() {
  const firstPageResponse = await fetchJson(`${API_BASE}/releases?per_page=100`);
  const firstPage = await firstPageResponse.json();
  const lastPage = parseCountFromLinkHeader(firstPageResponse.headers.get('link'), 1);
  const remainingPages = await Promise.all(
    Array.from({ length: Math.max(0, lastPage - 1) }, (_, index) =>
      fetchJson(`${API_BASE}/releases?per_page=100&page=${index + 2}`).then((response) => response.json())
    )
  );
  const releases = [firstPage, ...remainingPages].flat();

  return releases.reduce((total, release) => {
    const apkDownloads = (release.assets || [])
      .filter((asset: { name: string }) => asset.name.toLowerCase().endsWith('.apk'))
      .reduce((sum: number, asset: { download_count: number }) => sum + asset.download_count, 0);

    return total + apkDownloads;
  }, 0);
}

export async function getLatestRelease() {
  try {
    const [response, totalDownloadCount] = await Promise.all([
      fetchJson(`${API_BASE}/releases/latest`),
      getTotalApkDownloads()
    ]);
    const release = await response.json();
    const apkAsset = (release.assets || []).find((asset: any) => asset.name.endsWith('.apk'));

    return {
      version: release.tag_name || 'v1.0.0',
      publishedAt: release.published_at || null,
      body: release.body || 'ApexTunes brings a premium music player experience with offline support, ad-free playback, and privacy-first controls.',
      assetUrl: apkAsset?.browser_download_url || `https://github.com/${OWNER}/${REPO}/releases/latest`,
      assetName: apkAsset?.name || 'ApexTunes.apk',
      assetSize: apkAsset ? formatBytes(apkAsset.size) : '18.5 MB',
      releaseNotes: release.body || 'Release notes are loading from GitHub.',
      releaseUrl: release.html_url || `https://github.com/${OWNER}/${REPO}/releases/latest`,
      downloadCount: apkAsset?.download_count ?? 0,
      totalDownloadCount
    };
  } catch {
    return {
      version: 'v1.0.0',
      publishedAt: null,
      body: 'ApexTunes brings a premium music player experience with offline support, ad-free playback, and privacy-first controls.',
      assetUrl: `https://github.com/${OWNER}/${REPO}/releases/latest`,
      assetName: 'ApexTunes.apk',
      assetSize: '18.5 MB',
      releaseNotes: 'Release notes are currently unavailable. Check the GitHub release page for the latest update.',
      releaseUrl: `https://github.com/${OWNER}/${REPO}/releases/latest`,
      downloadCount: 0,
      totalDownloadCount: 0
    };
  }
}

export async function getRepoStats() {
  try {
    const repoResponse = await fetchJson(API_BASE);
    const releasesResponse = await fetchJson(`${API_BASE}/releases?per_page=1`);
    const contributorsResponse = await fetchJson(`${API_BASE}/contributors?per_page=1&anon=true`);

    const data = await repoResponse.json();
    const releasesData = await releasesResponse.json();
    const contributorsData = await contributorsResponse.json();

    const releaseCount = parseCountFromLinkHeader(releasesResponse.headers.get('link'), releasesData.length === 0 ? 0 : releasesData.length);
    const contributorCount = parseCountFromLinkHeader(contributorsResponse.headers.get('link'), contributorsData.length === 0 ? 0 : contributorsData.length);

    return {
      stars: data.stargazers_count ?? 0,
      forks: data.forks_count ?? 0,
      watchers: data.subscribers_count ?? 0,
      openIssues: data.open_issues_count ?? 0,
      releaseCount,
      contributorCount
    };
  } catch {
    return {
      stars: 0,
      forks: 0,
      watchers: 0,
      openIssues: 0,
      releaseCount: 0,
      contributorCount: 0
    };
  }
}

export async function getDeveloperInfo() {
  try {
    const response = await fetch(`https://api.github.com/users/${OWNER}`, {
      headers: buildHeaders(),
      next: { revalidate: 3600 }
    });
    if (!response.ok) return null;
    const data = await response.json();
    return {
      name: data.name || 'Mohsin Raza',
      bio: data.bio || 'Software Engineer & Open Source Contributor',
      avatarUrl: data.avatar_url || `https://github.com/${OWNER}.png`
    };
  } catch {
    return {
      name: 'Mohsin Raza',
      bio: 'Software Engineer & Open Source Contributor',
      avatarUrl: `https://github.com/${OWNER}.png`
    };
  }
}
