(() => {
  'use strict';

  const OWNER = 'mohsinapex';
  const REPO = 'ApexTunes';
  const API = `https://api.github.com/repos/${OWNER}/${REPO}`;
  const RELEASES_URL = `https://github.com/${OWNER}/${REPO}/releases/latest`;
  const AUDIO_FALLBACK_DURATION = 294.426;

  const formatTime = (seconds) => {
    if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
    const wholeSeconds = Math.floor(seconds);
    return `${Math.floor(wholeSeconds / 60)}:${String(wholeSeconds % 60).padStart(2, '0')}`;
  };

  const formatNumber = (number) => Number(number || 0).toLocaleString();

  const formatBytes = (bytes) => {
    if (!Number.isFinite(bytes) || bytes <= 0) return '24.1 MB';
    const units = ['B', 'KB', 'MB', 'GB'];
    let size = bytes;
    let unit = 0;
    while (size >= 1024 && unit < units.length - 1) {
      size /= 1024;
      unit += 1;
    }
    return `${size.toFixed(1)} ${units[unit]}`;
  };

  const setText = (selector, value) => {
    document.querySelectorAll(selector).forEach((element) => {
      element.textContent = value;
    });
  };

  function initMobileMenu() {
    const button = document.querySelector('.menu-button');
    const menu = document.querySelector('#mobile-nav');
    if (!button || !menu) return;

    const close = () => {
      button.setAttribute('aria-expanded', 'false');
      button.setAttribute('aria-label', 'Open navigation menu');
      menu.hidden = true;
    };

    button.addEventListener('click', () => {
      const isOpen = button.getAttribute('aria-expanded') === 'true';
      button.setAttribute('aria-expanded', String(!isOpen));
      button.setAttribute('aria-label', isOpen ? 'Open navigation menu' : 'Close navigation menu');
      menu.hidden = isOpen;
    });

    menu.querySelectorAll('a').forEach((link) => link.addEventListener('click', close));
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') close();
    });
    document.addEventListener('click', (event) => {
      if (!menu.hidden && !menu.contains(event.target) && !button.contains(event.target)) close();
    });
  }

  function initPlayer() {
    const audio = document.querySelector('[data-audio]');
    const playButton = document.querySelector('[data-play]');
    const progress = document.querySelector('.progress');
    const currentTime = document.querySelector('[data-current-time]');
    const totalTime = document.querySelector('[data-total-time]');
    const likeButton = document.querySelector('.player-like');
    if (!audio || !playButton || !progress || !currentTime || !totalTime) return;

    let duration = AUDIO_FALLBACK_DURATION;

    const updateDuration = () => {
      if (Number.isFinite(audio.duration) && audio.duration > 0) duration = audio.duration;
      progress.max = String(duration);
      totalTime.textContent = formatTime(duration);
      progress.setAttribute('aria-valuetext', `${formatTime(audio.currentTime)} of ${formatTime(duration)}`);
      updateProgress();
    };

    const updateProgress = () => {
      const now = Number.isFinite(audio.currentTime) ? audio.currentTime : 0;
      currentTime.textContent = formatTime(now);
      progress.value = String(Math.min(now, duration));
      const percent = duration > 0 ? Math.min(100, (now / duration) * 100) : 0;
      progress.style.setProperty('--played', `${percent}%`);
      progress.setAttribute('aria-valuetext', `${formatTime(now)} of ${formatTime(duration)}`);
    };

    const updatePlaybackButton = () => {
      const playing = !audio.paused && !audio.ended;
      playButton.classList.toggle('is-playing', playing);
      playButton.setAttribute('aria-pressed', String(playing));
      playButton.setAttribute('aria-label', playing ? 'Pause preview' : 'Play preview');
    };

    playButton.addEventListener('click', async () => {
      if (audio.paused) {
        try {
          await audio.play();
        } catch {
          updatePlaybackButton();
        }
      } else {
        audio.pause();
      }
    });

    document.querySelector('[data-restart]')?.addEventListener('click', () => {
      audio.currentTime = 0;
      updateProgress();
    });

    document.querySelector('[data-end]')?.addEventListener('click', () => {
      audio.currentTime = duration;
      updateProgress();
    });

    progress.addEventListener('input', () => {
      audio.currentTime = Number(progress.value);
      updateProgress();
    });

    audio.addEventListener('loadedmetadata', updateDuration);
    audio.addEventListener('durationchange', updateDuration);
    audio.addEventListener('timeupdate', updateProgress);
    audio.addEventListener('play', updatePlaybackButton);
    audio.addEventListener('pause', updatePlaybackButton);
    audio.addEventListener('ended', updatePlaybackButton);

    likeButton?.addEventListener('click', () => {
      const liked = likeButton.getAttribute('aria-pressed') === 'true';
      likeButton.setAttribute('aria-pressed', String(!liked));
      likeButton.setAttribute('aria-label', liked ? 'Add to favourites' : 'Remove from favourites');
    });

    updateDuration();
    updatePlaybackButton();
  }

  function initLyrics() {
    const lines = [
      'The winner takes it all (takes it all)',
      'The loser has to fall (has to fall)',
      "It's simple, and it's plain (yes, it's plain)",
      'Why should I complain? (Why complain?)'
    ];
    const container = document.querySelector('.lyrics-lines');
    if (!container) return;

    let activeLine = 1;
    let activeWord = 0;

    const render = () => {
      container.replaceChildren(...lines.map((line, lineIndex) => {
        const paragraph = document.createElement('p');
        if (lineIndex === activeLine) paragraph.classList.add('active');
        else if (lineIndex < activeLine) paragraph.classList.add('passed');
        const words = line.split(' ');
        words.forEach((word, wordIndex) => {
          const span = document.createElement('span');
          span.className = 'word';
          span.textContent = word;
          if (lineIndex === activeLine && wordIndex < activeWord) span.classList.add('sung');
          if (lineIndex === activeLine && wordIndex === activeWord) span.classList.add('singing');
          paragraph.append(span);
        });
        return paragraph;
      }));
    };

    render();
    window.setInterval(() => {
      activeWord = 0;
      activeLine = (activeLine + 1) % lines.length;
      render();
    }, 4600);
    window.setInterval(() => {
      const wordCount = lines[activeLine].split(' ').length;
      if (activeWord < wordCount) {
        activeWord += 1;
        render();
      }
    }, 480);
  }

  function initScreenshotGallery() {
    const gallery = document.querySelector('[data-gallery]');
    if (!gallery) return;
    const move = (direction) => {
      const firstCard = gallery.querySelector('figure');
      const gap = Number.parseFloat(getComputedStyle(gallery).columnGap) || 14;
      gallery.scrollBy({ left: direction * ((firstCard?.getBoundingClientRect().width || 220) + gap), behavior: 'smooth' });
    };
    document.querySelector('[data-gallery-prev]')?.addEventListener('click', () => move(-1));
    document.querySelector('[data-gallery-next]')?.addEventListener('click', () => move(1));
  }

  function initFaqTextAnimation() {
    document.querySelectorAll('.faq-list details p').forEach((paragraph) => {
      const walker = document.createTreeWalker(paragraph, NodeFilter.SHOW_TEXT);
      const textNodes = [];
      while (walker.nextNode()) textNodes.push(walker.currentNode);

      let wordIndex = 0;
      textNodes.forEach((textNode) => {
        const parts = textNode.textContent.match(/\s+|\S+/g);
        if (!parts) return;

        const fragment = document.createDocumentFragment();
        parts.forEach((part) => {
          if (/^\s+$/.test(part)) {
            fragment.append(document.createTextNode(part));
            return;
          }

          const word = document.createElement('span');
          word.className = 'faq-word';
          word.style.setProperty('--word-delay', `${wordIndex * 24}ms`);
          word.textContent = part;
          fragment.append(word);
          wordIndex += 1;
        });
        textNode.parentNode.replaceChild(fragment, textNode);
      });
    });
  }

  function initCursor() {
    const pointerMedia = window.matchMedia('(hover: hover) and (pointer: fine)');
    const cursor = document.querySelector('.custom-cursor');
    if (!pointerMedia.matches || !cursor) return;
    document.documentElement.classList.add('custom-cursor-enabled');

    window.addEventListener('pointermove', (event) => {
      if (event.pointerType !== 'mouse') return;
      cursor.style.setProperty('--cursor-x', `${event.clientX}px`);
      cursor.style.setProperty('--cursor-y', `${event.clientY}px`);
      cursor.dataset.visible = 'true';
      const target = event.target instanceof Element ? event.target : null;
      cursor.dataset.hovering = String(Boolean(target?.closest('a, button, [role="button"], input, select, textarea, summary, [data-cursor-hover]')));
    }, { passive: true });

    const leave = () => {
      cursor.dataset.visible = 'false';
      cursor.dataset.hovering = 'false';
      cursor.dataset.pressed = 'false';
    };
    window.addEventListener('pointerleave', leave);
    window.addEventListener('pointerdown', (event) => {
      if (event.pointerType === 'mouse') cursor.dataset.pressed = 'true';
    }, { passive: true });
    window.addEventListener('pointerup', () => { cursor.dataset.pressed = 'false'; }, { passive: true });
  }

  async function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return;
    }
    const input = document.createElement('textarea');
    input.value = text;
    input.setAttribute('readonly', '');
    input.style.position = 'fixed';
    input.style.opacity = '0';
    document.body.append(input);
    input.select();
    const copied = document.execCommand('copy');
    input.remove();
    if (!copied) throw new Error('Clipboard copy is unavailable');
  }

  function initCopyLink() {
    const button = document.querySelector('[data-copy-link]');
    if (!button) return;
    const label = button.querySelector('span');
    const status = document.querySelector('.copy-status');
    let resetTimer;

    button.addEventListener('click', async () => {
      const link = document.querySelector('[data-apk-link]')?.href || RELEASES_URL;
      try {
        await copyText(link);
        button.classList.add('copied');
        if (label) label.textContent = 'Copied!';
        if (status) status.textContent = 'Download link copied to clipboard.';
      } catch {
        if (status) status.textContent = 'Could not copy the link. Open the release page to download.';
      }
      window.clearTimeout(resetTimer);
      resetTimer = window.setTimeout(() => {
        button.classList.remove('copied');
        if (label) label.textContent = 'Copy direct link';
        if (status) status.textContent = '';
      }, 1800);
    });
  }

  function countFromLinkHeader(header, fallback) {
    if (!header) return fallback;
    const lastPage = header.match(/[?&]page=(\d+)[^>]*>;\s*rel="last"/);
    const nextPage = header.match(/[?&]page=(\d+)[^>]*>;\s*rel="next"/);
    return Number(lastPage?.[1] || nextPage?.[1] || fallback);
  }

  async function fetchJson(url) {
    const response = await fetch(url, { headers: { Accept: 'application/vnd.github+json' } });
    if (!response.ok) throw new Error(`GitHub request failed (${response.status})`);
    return response;
  }

  async function initGithubData() {
    const results = await Promise.allSettled([
      fetchJson(`${API}/releases?per_page=100`),
      fetchJson(API),
      fetchJson(`${API}/contributors?per_page=1&anon=true`),
      fetchJson(`https://api.github.com/users/${OWNER}`)
    ]);

    const [releasesResult, repoResult, contributorsResult, userResult] = results;
    let apkUrl = RELEASES_URL;
    let releaseUrl = RELEASES_URL;
    let version = 'v1.0.1';

    if (releasesResult.status === 'fulfilled') {
      const response = releasesResult.value;
      try {
        const releases = await response.json();
        const latest = releases.find((release) => !release.draft && !release.prerelease) || releases[0];
        const apkAssets = releases.flatMap((release) => release.assets || []).filter((asset) => asset.name.toLowerCase().endsWith('.apk'));
        const latestApk = (latest?.assets || []).find((asset) => asset.name.toLowerCase().endsWith('.apk')) || apkAssets[0];
        const totalDownloads = apkAssets.reduce((sum, asset) => sum + (asset.download_count || 0), 0);

        if (latest) {
          version = latest.tag_name || version;
          releaseUrl = latest.html_url || RELEASES_URL;
          apkUrl = latestApk?.browser_download_url || releaseUrl;
          document.querySelectorAll('[data-version]').forEach((element) => { element.textContent = version; });
          document.querySelectorAll('[data-release-link]').forEach((element) => { element.href = releaseUrl; });
          document.querySelectorAll('[data-apk-link]').forEach((element) => { element.href = apkUrl; });
          if (latestApk) setText('[data-package-size]', formatBytes(latestApk.size));
          setText('[data-latest-downloads]', formatNumber(latestApk?.download_count || 0));
          setText('[data-stat="downloads"]', formatNumber(totalDownloads));
          setText('[data-stat="releases"]', formatNumber(countFromLinkHeader(response.headers.get('link'), releases.length)));
        }
      } catch {
        // Keep the release values embedded in the page when GitHub returns unexpected data.
      }
    }

    if (repoResult.status === 'fulfilled') {
      try {
        const repo = await repoResult.value.json();
        setText('[data-stat="stars"]', formatNumber(repo.stargazers_count));
      } catch { /* The static page keeps its last saved value. */ }
    }

    if (contributorsResult.status === 'fulfilled') {
      try {
        const response = contributorsResult.value;
        const contributors = await response.json();
        setText('[data-stat="contributors"]', formatNumber(countFromLinkHeader(response.headers.get('link'), contributors.length)));
      } catch { /* The static page keeps its last saved value. */ }
    }

    if (userResult.status === 'fulfilled') {
      try {
        const user = await userResult.value.json();
        if (user.name) setText('[data-developer-name]', user.name);
        if (user.bio) setText('[data-developer-bio]', user.bio);
        const avatar = document.querySelector('.developer-section img');
        if (avatar && user.avatar_url) avatar.src = user.avatar_url;
      } catch { /* The static page keeps its saved developer details. */ }
    }

    const schema = document.querySelector('#app-schema');
    if (schema) {
      try {
        const data = JSON.parse(schema.textContent);
        data.downloadUrl = apkUrl;
        data.softwareVersion = version;
        schema.textContent = JSON.stringify(data);
      } catch { /* Keep the valid schema embedded in the document. */ }
    }
  }

  initMobileMenu();
  initPlayer();
  initLyrics();
  initScreenshotGallery();
  initFaqTextAnimation();
  initCursor();
  initCopyLink();
  initGithubData();
})();
