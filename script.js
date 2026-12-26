const dots = document.querySelectorAll('.dot');
const screenshots = document.querySelectorAll('.screenshot-card');
const faqItems = document.querySelectorAll('.faq-item');
const scrollTop = document.getElementById('scrollTop');
const screenshotStage = document.querySelector('.screenshot-stage');
const repoStars = document.getElementById('repo-stars');
const downloadCount = document.getElementById('download-count');
const releaseCount = document.getElementById('release-count');
const contributorCount = document.getElementById('contributor-count');
const latestVersion = document.getElementById('latest-version');
const releaseSize = document.getElementById('release-size');
const latestReleaseSummary = document.getElementById('latest-release-summary');
const releaseNotes = document.getElementById('release-notes');
const apkDownloadButton = document.getElementById('apk-download-button');
const heroDownloadButton = document.getElementById('hero-download-button');
const repoStatus = document.getElementById('repo-status');
// Use the exact release APK URL requested by the user so clicks start a direct download.
let apkDownloadUrl = 'https://github.com/mohsinapex/ApexTunes/releases/download/v1.0.0/ApexTunes.apk';

let activeIndex = 0;

function setScreenshot(index) {
  const count = screenshots.length;
  if (!count) return;
  activeIndex = ((index % count) + count) % count;
  const spread = screenshotStage ? Math.min(screenshotStage.clientWidth * 0.28, 145) : 120;

  screenshots.forEach((card) => {
    const cardIndex = Number(card.dataset.index);
    const isActive = cardIndex === activeIndex;
    const middle = Math.floor(count / 2);
    const offset = ((cardIndex - activeIndex + count + middle) % count) - middle;
    const distance = Math.abs(offset);
    const sign = Math.sign(offset);
    const x = distance === 1 ? spread * sign : distance === 2 ? spread * 1.28 * sign : 0;
    const y = distance === 1 ? 12 : distance === 2 ? 25 : distance === 0 ? 0 : -20;
    const scale = distance === 0 ? 1 : distance === 1 ? 0.8 : distance === 2 ? 0.62 : 0.48;
    const opacity = distance === 0 ? 1 : distance === 1 ? 0.88 : distance === 2 ? 0.58 : 0.2;

    card.classList.toggle('active', isActive);
    card.setAttribute('aria-pressed', String(isActive));
    card.setAttribute('aria-hidden', String(!isActive));
    card.tabIndex = isActive ? 0 : -1;
    card.style.setProperty('--card-x', `${x}px`);
    card.style.setProperty('--card-y', `${y}px`);
    card.style.setProperty('--card-scale', String(scale));
    card.style.setProperty('--card-rotate', `${offset * 6}deg`);
    card.style.setProperty('--card-opacity', String(opacity));
    card.style.setProperty('--card-z', String(count - distance));
  });
  dots.forEach((dot) => {
    const isActive = Number(dot.dataset.index) === activeIndex;
    dot.classList.toggle('active', isActive);
    dot.setAttribute('aria-pressed', String(isActive));
  });
  if (screenshotStage) {
    const activeCard = screenshots[activeIndex];
    screenshotStage.setAttribute('aria-label', `ApexTunes screenshots. ${activeCard.getAttribute('aria-label')}. Drag to browse, or use the arrow keys.`);
  }
}

dots.forEach((button) => {
  button.addEventListener('click', () => setScreenshot(Number(button.dataset.index)));
});

screenshots.forEach((button) => {
  button.addEventListener('click', () => setScreenshot(Number(button.dataset.index)));
});

if (screenshotStage) {
  let pointerStart = null;
  let pressedIndex = null;
  let dragged = false;

  screenshotStage.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
      event.preventDefault();
      setScreenshot(activeIndex + (event.key === 'ArrowRight' ? 1 : -1));
    }
  });

  screenshotStage.addEventListener('pointerdown', (event) => {
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    pointerStart = event.clientX;
    pressedIndex = event.target.closest('.screenshot-card')
      ? Number(event.target.closest('.screenshot-card').dataset.index)
      : null;
    dragged = false;
    screenshotStage.dataset.held = 'true';
    screenshotStage.setPointerCapture(event.pointerId);
  });

  screenshotStage.addEventListener('pointermove', (event) => {
    if (pointerStart !== null && Math.abs(event.clientX - pointerStart) > 8) dragged = true;
  });

  const finishPointer = (event) => {
    if (pointerStart === null) return;
    const distance = event.clientX - pointerStart;
    screenshotStage.dataset.held = 'false';
    if (dragged && Math.abs(distance) > 35) {
      setScreenshot(activeIndex + (distance < 0 ? 1 : -1));
    } else if (pressedIndex !== null) {
      setScreenshot(pressedIndex);
    }
    pointerStart = null;
    pressedIndex = null;
  };

  screenshotStage.addEventListener('pointerup', finishPointer);
  screenshotStage.addEventListener('pointercancel', () => {
    pointerStart = null;
    pressedIndex = null;
    screenshotStage.dataset.held = 'false';
  });

  window.addEventListener('resize', () => setScreenshot(activeIndex));
  setScreenshot(activeIndex);
}

function nextScreenshot() {
  const nextIndex = (activeIndex + 1) % screenshots.length;
  setScreenshot(nextIndex);
}

if (screenshots.length > 1) {
  setInterval(nextScreenshot, 5200);
}

faqItems.forEach((item) => {
  const button = item.querySelector('.faq-question');
  button.addEventListener('click', () => {
    const isOpen = item.classList.contains('active');
    faqItems.forEach((other) => other.classList.remove('active'));
    if (!isOpen) item.classList.add('active');
  });
});

window.addEventListener('scroll', () => {
  if (window.scrollY > 360) {
    scrollTop.classList.add('visible');
  } else {
    scrollTop.classList.remove('visible');
  }
});

scrollTop.addEventListener('click', () => {
  window.scrollTo({ top: 0, behavior: 'smooth' });
});

async function fetchJson(url) {
  const response = await fetch(url, {
    mode: 'cors',
    headers: {
      Accept: 'application/vnd.github+json'
    }
  });

  if (!response.ok) {
    throw new Error(`HTTP ${response.status} ${response.statusText}`);
  }

  return response.json();
}

async function fetchResponse(url) {
  const response = await fetch(url, {
    mode: 'cors',
    headers: {
      Accept: 'application/vnd.github+json'
    }
  });

  if (!response.ok) {
    throw new Error(`HTTP ${response.status} ${response.statusText}`);
  }

  return response;
}

function parseCountFromLinkHeader(linkHeader, fallback) {
  if (!linkHeader) {
    return fallback;
  }
  // Accept either ?page= or &page= patterns used in GitHub Link headers
  const lastMatch = linkHeader.match(/[?&]page=(\d+)>; rel="last"/);
  if (lastMatch) {
    return Number(lastMatch[1]);
  }

  const nextMatch = linkHeader.match(/&page=(\d+)>; rel="next"/);
  return nextMatch ? Number(nextMatch[1]) : fallback;
}

async function fetchViaFallback(url) {
  const proxyUrl = `https://api.allorigins.win/get?url=${encodeURIComponent(url)}`;
  const response = await fetch(proxyUrl, { mode: 'cors' });
  if (!response.ok) {
    throw new Error(`Fallback HTTP ${response.status} ${response.statusText}`);
  }
  const wrapper = await response.json();
  return JSON.parse(wrapper.contents);
}

function setFallbackValues() {
  repoStatus.textContent = 'Live GitHub data is unavailable; showing fallback values.';
  repoStars.textContent = '100+';
  downloadCount.textContent = '1K+';
  releaseCount.textContent = '4';
  contributorCount.textContent = '3';
  latestVersion.textContent = 'v1.0.0';
  releaseSize.textContent = '19.7 MB';
  latestReleaseSummary.textContent = 'v1.0.0 — Aug 3, 2026';
  releaseNotes.textContent = 'Open the site from a web server or update this page to use a server-side proxy for live GitHub data.';
  // Fallback to the requested release APK URL.
  apkDownloadUrl = 'https://github.com/mohsinapex/ApexTunes/releases/download/v1.0.0/ApexTunes.apk';
}

function startApkDownload() {
  if (!apkDownloadUrl) {
    repoStatus.textContent = 'APK download is not ready yet. Please try again shortly.';
    return;
  }

  const anchor = document.createElement('a');
  anchor.href = apkDownloadUrl;
  anchor.target = '_blank';
  anchor.rel = 'noreferrer noopener';
  anchor.style.display = 'none';

  if (/\.apk$/i.test(apkDownloadUrl)) {
    anchor.setAttribute('download', 'ApexTunes-latest.apk');
  }

  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
}

if (apkDownloadButton) {
  apkDownloadButton.addEventListener('click', startApkDownload);
}

if (heroDownloadButton) {
  heroDownloadButton.addEventListener('click', startApkDownload);
}

async function fetchGitHubRelease() {
  const repoUrl = 'https://api.github.com/repos/mohsinapex/ApexTunes';
  const releaseUrl = 'https://api.github.com/repos/mohsinapex/ApexTunes/releases/latest';
  const releaseListUrl = `${repoUrl}/releases?per_page=100`;
  const contributorsUrl = `${repoUrl}/contributors?per_page=100&anon=true`;
  const useFallback = window.location.protocol === 'file:';

  // Show loading state and note when previewing from disk
  repoStatus.textContent = 'Loading GitHub data...';
  latestVersion.textContent = 'Loading...';
  releaseSize.textContent = 'Loading...';
  downloadCount.textContent = 'Loading...';
  repoStars.textContent = 'Loading...';
  releaseCount.textContent = 'Loading...';
  contributorCount.textContent = 'Loading...';

  if (useFallback) {
    repoStatus.textContent = 'Previewing from disk; live GitHub API may be blocked. Trying proxy fallback.';
    console.info('Running in file: preview mode, will try proxy fallback for GitHub requests');
  }

  try {
    let repoData;
    let releaseData;
    let releaseCountValue = '—';
    let contributorCountValue = '—';

    try {
      if (useFallback) {
        throw new Error('Using fallback proxy for local preview');
      }

      repoData = await fetchJson(repoUrl);
      releaseData = await fetchJson(releaseUrl);
      console.debug('GitHub repoData:', repoData);
      console.debug('GitHub releaseData:', releaseData);

      const releaseListData = await fetchJson(releaseListUrl);
      releaseCountValue = Array.isArray(releaseListData) ? releaseListData.length : '—';

      const contributorsData = await fetchJson(contributorsUrl);
      contributorCountValue = Array.isArray(contributorsData) ? contributorsData.length : '—';

      console.debug('releaseList length:', releaseCountValue, 'contributors length:', contributorCountValue);

      repoStatus.textContent = 'Loaded live data from GitHub.';
    } catch (primaryError) {
      console.warn('Primary GitHub fetch failed:', primaryError);
      repoStatus.textContent = 'Direct GitHub fetch failed; using proxy fallback.';
      // Attempt to load via proxy fallback for local previews or CORS failures
      repoData = await fetchViaFallback(repoUrl);
      releaseData = await fetchViaFallback(releaseUrl);

      const releaseListData = await fetchViaFallback(releaseListUrl);
      releaseCountValue = Array.isArray(releaseListData) ? releaseListData.length : '—';

      const contributorsData = await fetchViaFallback(contributorsUrl);
      contributorCountValue = Array.isArray(contributorsData) ? contributorsData.length : '—';

      console.debug('Proxy fallback repoData:', repoData);
      repoStatus.textContent = 'Loaded GitHub data through proxy.';
    }

    const apkAsset = (releaseData.assets || []).find((asset) => asset.name.endsWith('.apk'));

    // Try to fetch the full release list to compute aggregated APK downloads and accurate release count
    let releaseListAll = [];
    try {
      releaseListAll = await fetchJson(releaseListUrl);
    } catch (listErr) {
      try {
        releaseListAll = await fetchViaFallback(releaseListUrl);
      } catch (fallbackErr) {
        console.warn('Could not fetch full release list for totals:', listErr, fallbackErr);
        releaseListAll = [];
      }
    }

    // Sum download counts for all APK assets across releases when available
    const totalApkDownloads = Array.isArray(releaseListAll) && releaseListAll.length > 0
      ? releaseListAll.reduce((acc, rel) => {
          const assets = Array.isArray(rel.assets) ? rel.assets : [];
          const apkSum = assets.reduce((s, a) => s + (a.name && a.name.endsWith('.apk') ? (a.download_count || 0) : 0), 0);
          return acc + apkSum;
        }, 0)
      : (apkAsset ? (apkAsset.download_count || 0) : 0);

    // If we couldn't determine release count earlier, try to use the full list length
    if (releaseCountValue === '—' && Array.isArray(releaseListAll)) {
      releaseCountValue = releaseListAll.length;
    }

    // Populate UI with data fetched from GitHub
    repoStars.textContent = (repoData.stargazers_count || 0).toLocaleString();
    downloadCount.textContent = (totalApkDownloads || 0).toLocaleString();
    releaseCount.textContent = releaseCountValue;
    contributorCount.textContent = contributorCountValue;
    latestVersion.textContent = releaseData.tag_name || 'Unknown';
    releaseSize.textContent = apkAsset ? `${(apkAsset.size / 1024 / 1024).toFixed(1)} MB` : 'Unknown';
    latestReleaseSummary.textContent = `${releaseData.tag_name || 'Latest'} — ${releaseData.published_at ? new Date(releaseData.published_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : 'Date unavailable'}`;
    releaseNotes.textContent = releaseData.body ? releaseData.body.slice(0, 160) + '...' : 'Release notes are not available.';
    // Keep the user-specified static APK URL as the primary download target.
    // Only override if no static URL is set and an APK asset is present.
    if ((!apkDownloadUrl || apkDownloadUrl.trim() === '') && apkAsset) {
      apkDownloadUrl = apkAsset.browser_download_url;
    }

    repoStatus.textContent = 'GitHub data loaded.';
  } catch (error) {
    console.error('GitHub data fetch failed:', error);
    setFallbackValues();
  }
}

fetchGitHubRelease();
