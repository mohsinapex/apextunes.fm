(() => {
  'use strict';

  const OWNER = 'mohsinapex';
  const REPO = 'ApexTunes';
  const API = `https://api.github.com/repos/${OWNER}/${REPO}`;
  const RELEASES_URL = `https://github.com/${OWNER}/${REPO}/releases/latest`;
  const AUDIO_FALLBACK_DURATION = 294.426;
  const statValues = new WeakMap();
  const statFrames = new WeakMap();
  const statTargets = new WeakMap();
  const startedCounters = new WeakSet();

  const formatTime = (seconds) => {
    if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
    const wholeSeconds = Math.floor(seconds);
    return `${Math.floor(wholeSeconds / 60)}:${String(wholeSeconds % 60).padStart(2, '0')}`;
  };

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

  function animateCount(element, target) {
    const end = Number(target);
    if (!Number.isFinite(end)) return;

    const previousFrame = statFrames.get(element);
    if (previousFrame) cancelAnimationFrame(previousFrame);

    const start = statValues.get(element) ?? (Number(element.textContent.replace(/,/g, '')) || 0);
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduceMotion || start === end) {
      element.textContent = Math.round(end).toLocaleString('en-US');
      statValues.set(element, end);
      return;
    }

    const beganAt = performance.now();
    const duration = 1250;
    const frame = (now) => {
      const progress = Math.min(1, (now - beganAt) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      const value = start + (end - start) * eased;
      element.textContent = Math.round(value).toLocaleString('en-US');
      statValues.set(element, value);

      if (progress < 1) statFrames.set(element, requestAnimationFrame(frame));
      else {
        element.textContent = Math.round(end).toLocaleString('en-US');
        statValues.set(element, end);
        statFrames.delete(element);
      }
    };

    statFrames.set(element, requestAnimationFrame(frame));
  }

  function animateCountFor(selector, target) {
    document.querySelectorAll(selector).forEach((element) => {
      const value = Number(target);
      if (!Number.isFinite(value)) return;
      statTargets.set(element, value);
      if (startedCounters.has(element)) animateCount(element, value);
    });
  }

  function initCountUpStats() {
    document.querySelectorAll('[data-stat], [data-latest-downloads]').forEach((element) => {
      const fallback = Number(element.textContent.replace(/,/g, '')) || 0;
      element.textContent = '0';
      statValues.set(element, 0);
      statTargets.set(element, fallback);
    });

    const groups = [
      { section: document.querySelector('#stats'), selector: '[data-stat]' },
      { section: document.querySelector('#download'), selector: '[data-latest-downloads]' }
    ].filter(({ section }) => section);

    const startGroup = ({ section, selector }) => {
      section.querySelectorAll(selector).forEach((element) => {
        if (startedCounters.has(element)) return;
        startedCounters.add(element);
        animateCount(element, statTargets.get(element) ?? 0);
      });
    };

    if (!('IntersectionObserver' in window)) {
      groups.forEach(startGroup);
      return;
    }

    const groupBySection = new Map(groups.map((group) => [group.section, group]));
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const group = groupBySection.get(entry.target);
        if (group) startGroup(group);
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.25 });

    groups.forEach(({ section }) => observer.observe(section));
  }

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
    const trackTitle = document.querySelector('[data-track-title]');
    const trackArtist = document.querySelector('[data-track-artist]');
    const cover = document.querySelector('.player-cover');
    if (!audio || !playButton || !progress || !currentTime || !totalTime) return;

    const tracks = [
      { title: 'The Winner Takes It All', artist: 'ABBA', file: 'assets/ABBA_-_Winner_take_it_all_(mp3.pm).mp3', duration: 294.426, cover: 'assets/echoes-of-silence-cover.png' },
      { title: 'TU', artist: 'Talwiinder & Sanjoy', file: 'assets/TU (Official Music Video) TALWIINDER  JACKIE SHROFF  NEELAM KOTHARI  SANJOY  BHUSHAN KUMAR.mp3', duration: 132.101, artworkQuery: 'TU Talwiinder Sanjoy' },
      { title: 'Mere Mehboob Qayamat Hogi', artist: 'Kishore Kumar', file: 'assets/Mere Mehboob Qayamat Hogi(KoshalWorld.Com).mp3', duration: 228.774, artworkQuery: 'Mere Mehboob Qayamat Hogi Kishore Kumar' },
      { title: 'Airtel Phonk', artist: 'Mashuq Haque', file: 'assets/MASHUQ HAQUE - AIRTEL PHONK _ A. R. RAHMAN (PHONK).mp3', duration: 92.082, artworkQuery: 'Airtel Phonk Mashuq Haque' },
      { title: 'IYKYK', artist: 'Jxggi, Dishant & Sickboi', file: 'assets/IYKYK (Visualizer) - Jxggi, Dishant, Sickboi  Inferno.mp3', duration: 155.533, artworkQuery: 'IYKYK Jxggi Dishant Sickboi Inferno' },
      { title: 'As It Was', artist: 'Harry Styles', file: 'assets/Harry Styles - As It Was (Official Video).mp3', duration: 165.721, artworkQuery: 'As It Was Harry Styles' },
      { title: 'Birds of a Feather (Am I Remix)', artist: 'Billie Eilish', file: 'assets/Billie_Eilish_-_Birds_Of_Feather_Am_l_Remix_(mp3.pm).mp3', duration: 311.824, artworkQuery: 'Birds of a Feather Billie Eilish' },
      { title: 'Jhol', artist: 'Maanu & Annural Khalid', file: 'assets/Annural_Khalid_Maanu_-_Jhol_(mp3.pm).mp3', duration: 265.874, artworkQuery: 'Jhol Maanu Annural Khalid' },
      { title: 'Guzarish', artist: 'Satinder Sartaaj', file: 'assets/Guzarish - Satinder Sartaaj.mp3', duration: 288.078, artworkQuery: 'Guzarish Satinder Sartaaj' },
      { title: 'Blinding Lights', artist: 'The Weeknd', file: 'assets/The_Weeknd_-_Blinding_Lights_2019_(mp3.pm).mp3', duration: 201.665, artworkQuery: 'Blinding Lights The Weeknd' },
      { title: 'Straight Up', artist: 'Karan Aujla & MXRCI', file: 'assets/Straight Up(KoshalWorld.Com).mp3', duration: 214.753, artworkArtist: 'Karan Aujla', artworkQuery: 'Straight Up Karan Aujla MXRCI AUJLA SZN 1' }
    ];
    if (cover) cover.crossOrigin = 'anonymous';

    let activeIndex = 0;
    let duration = tracks[0].duration || AUDIO_FALLBACK_DURATION;
    const artworkCache = new Map([[0, tracks[0].cover]]);

    const updateProgress = () => {
      const now = Number.isFinite(audio.currentTime) ? audio.currentTime : 0;
      currentTime.textContent = formatTime(now);
      progress.value = String(Math.min(now, duration));
      progress.style.setProperty('--played', `${duration > 0 ? Math.min(100, (now / duration) * 100) : 0}%`);
      progress.setAttribute('aria-valuetext', `${formatTime(now)} of ${formatTime(duration)}`);
    };

    const updateDuration = () => {
      if (Number.isFinite(audio.duration) && audio.duration > 0) duration = audio.duration;
      progress.max = String(duration);
      totalTime.textContent = formatTime(duration);
      updateProgress();
    };

    const updatePlaybackButton = () => {
      const playing = !audio.paused && !audio.ended;
      playButton.classList.toggle('is-playing', playing);
      playButton.setAttribute('aria-pressed', String(playing));
      playButton.setAttribute('aria-label', playing ? 'Pause preview' : 'Play preview');
    };

    const loadArtwork = async (index) => {
      if (!cover || artworkCache.has(index)) {
        if (cover && artworkCache.has(index)) cover.src = artworkCache.get(index);
        return;
      }
      const track = tracks[index];
      try {
        const response = await fetch(`https://itunes.apple.com/search?term=${encodeURIComponent(track.artworkQuery)}&entity=song&limit=8`);
        if (!response.ok) throw new Error('Artwork lookup failed');
        const result = await response.json();
        const items = Array.isArray(result.results) ? result.results : [];
        const normalize = (value) => value?.toLowerCase().replace(/[^a-z0-9]/g, '') || '';
        const normalizedTitle = normalize(track.title);
        const titleMatches = items.filter((item) => normalize(item.trackName).includes(normalizedTitle));
        const match = track.artworkArtist
          ? titleMatches.find((item) => normalize(item.artistName).includes(normalize(track.artworkArtist)))
          : titleMatches[0] || items[0];
        if (!match?.artworkUrl100) return;
        const artwork = match.artworkUrl100.replace(/\d+x\d+bb\./, '600x600bb.');
        artworkCache.set(index, artwork);
        if (index === activeIndex) {
          cover.crossOrigin = 'anonymous';
          cover.src = artwork;
        }
      } catch {
        if (index === activeIndex) cover.src = 'assets/appicon-no-bg.png';
      }
    };

    const selectTrack = (index, autoplay = false) => {
      activeIndex = (index + tracks.length) % tracks.length;
      const track = tracks[activeIndex];
      audio.pause();
      audio.src = track.file;
      duration = track.duration || AUDIO_FALLBACK_DURATION;
      progress.value = '0';
      progress.max = String(duration);
      progress.style.setProperty('--played', '0%');
      currentTime.textContent = '0:00';
      totalTime.textContent = formatTime(duration);
      progress.setAttribute('aria-label', `Seek through ${track.title}`);
      if (trackTitle) trackTitle.textContent = track.title;
      if (trackArtist) trackArtist.textContent = track.artist;
      if (cover) {
        cover.alt = `${track.title} artwork`;
        cover.src = artworkCache.get(activeIndex) || 'assets/appicon-no-bg.png';
      }
      audio.load();
      void loadArtwork(activeIndex);
      updatePlaybackButton();
      if (autoplay) audio.play().catch(updatePlaybackButton);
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

    document.querySelector('[data-previous]')?.addEventListener('click', () => selectTrack(activeIndex - 1, true));
    document.querySelector('[data-next]')?.addEventListener('click', () => selectTrack(activeIndex + 1, true));
    progress.addEventListener('input', () => {
      audio.currentTime = Number(progress.value);
      updateProgress();
    });
    audio.addEventListener('loadedmetadata', updateDuration);
    audio.addEventListener('durationchange', updateDuration);
    audio.addEventListener('timeupdate', updateProgress);
    audio.addEventListener('play', updatePlaybackButton);
    audio.addEventListener('pause', updatePlaybackButton);
    audio.addEventListener('ended', () => selectTrack(activeIndex + 1, true));
    audio.addEventListener('error', () => {
      duration = tracks[activeIndex].duration || AUDIO_FALLBACK_DURATION;
      progress.max = String(duration);
      totalTime.textContent = formatTime(duration);
      updateProgress();
      console.error(`Could not load player audio: ${audio.currentSrc}`);
    });

    likeButton?.addEventListener('click', () => {
      const liked = likeButton.getAttribute('aria-pressed') === 'true';
      likeButton.setAttribute('aria-pressed', String(!liked));
      likeButton.setAttribute('aria-label', liked ? 'Add to favourites' : 'Remove from favourites');
    });

    updateDuration();
    updatePlaybackButton();
  }

  function initCoverGlow() {
    const cover = document.querySelector('.player-cover');
    const glow = document.querySelector('[data-player-glow]');
    if (!cover || !glow) return;

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let palette = [];
    let colorIndex = 0;
    let cycleTimer;

    const paint = ({ r, g, b }) => {
      glow.style.backgroundColor = `rgba(${r}, ${g}, ${b}, .62)`;
      glow.style.boxShadow = `0 0 90px 24px rgba(${r}, ${g}, ${b}, .34)`;
    };

    const extractPalette = () => {
      if (!cover.naturalWidth || !cover.naturalHeight) return;
      try {
        const canvas = document.createElement('canvas');
        canvas.width = 36;
        canvas.height = 36;
        const context = canvas.getContext('2d', { willReadFrequently: true });
        if (!context) return;
        context.drawImage(cover, 0, 0, canvas.width, canvas.height);
        const pixels = context.getImageData(0, 0, canvas.width, canvas.height).data;
        const buckets = new Map();

        for (let index = 0; index < pixels.length; index += 8) {
          const r = pixels[index];
          const g = pixels[index + 1];
          const b = pixels[index + 2];
          const lightness = (r * .2126 + g * .7152 + b * .0722) / 255;
          if (lightness < .13 || lightness > .94) continue;
          const maximum = Math.max(r, g, b);
          const minimum = Math.min(r, g, b);
          const saturation = maximum ? (maximum - minimum) / maximum : 0;
          const key = `${Math.round(r / 32)}-${Math.round(g / 32)}-${Math.round(b / 32)}`;
          const bucket = buckets.get(key) || { r: 0, g: 0, b: 0, count: 0, score: 0 };
          bucket.r += r;
          bucket.g += g;
          bucket.b += b;
          bucket.count += 1;
          bucket.score += saturation > .18 ? 1 + saturation : .4;
          buckets.set(key, bucket);
        }

        const candidates = [...buckets.values()]
          .map((bucket) => ({
            r: Math.round(bucket.r / bucket.count),
            g: Math.round(bucket.g / bucket.count),
            b: Math.round(bucket.b / bucket.count),
            score: bucket.score
          }))
          .sort((a, b) => b.score - a.score);

        palette = [];
        for (const candidate of candidates) {
          if (palette.every((color) => Math.hypot(candidate.r - color.r, candidate.g - color.g, candidate.b - color.b) > 48)) {
            palette.push(candidate);
          }
          if (palette.length === 4) break;
        }
        if (!palette.length) palette = [{ r: 244, g: 125, b: 102 }];

        colorIndex = 0;
        paint(palette[colorIndex]);
        window.clearInterval(cycleTimer);
        if (!reduceMotion && palette.length > 1) {
          cycleTimer = window.setInterval(() => {
            colorIndex = (colorIndex + 1) % palette.length;
            paint(palette[colorIndex]);
          }, 1800);
        }
      } catch {
        paint({ r: 244, g: 125, b: 102 });
      }
    };

    cover.addEventListener('load', extractPalette);
    if (cover.complete) extractPalette();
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

    const render = (activeLine, activeWord) => {
      container.replaceChildren(...lines.map((line, lineIndex) => {
        const paragraph = document.createElement('p');
        if (lineIndex === activeLine) paragraph.classList.add('active');
        else if (lineIndex < activeLine) paragraph.classList.add('passed');
        line.split(' ').forEach((word, wordIndex) => {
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

    const advance = () => {
      const wordCount = lines[activeLine].split(' ').length;
      activeWord += 1;
      if (activeWord >= wordCount) {
        activeLine = (activeLine + 1) % lines.length;
        activeWord = 0;
      }
      render(activeLine, activeWord);
    };

    render(activeLine, activeWord);
    window.setInterval(advance, 520);
  }

  function initScreenshotGallery() {
    const gallery = document.querySelector('[data-gallery]');
    if (!gallery) return;
    const scrollByCard = (direction) => {
      const card = gallery.querySelector('figure');
      const gap = Number.parseFloat(getComputedStyle(gallery).columnGap) || 0;
      const distance = card ? card.getBoundingClientRect().width + gap : gallery.clientWidth;
      gallery.scrollBy({ left: direction * distance, behavior: 'smooth' });
    };
    document.querySelector('[data-gallery-prev]')?.addEventListener('click', () => scrollByCard(-1));
    document.querySelector('[data-gallery-next]')?.addEventListener('click', () => scrollByCard(1));
  }

  function initFaqTextAnimation() {
    document.querySelectorAll('.faq-list details p').forEach((paragraph) => {
      const walker = document.createTreeWalker(paragraph, NodeFilter.SHOW_TEXT);
      const textNodes = [];
      while (walker.nextNode()) textNodes.push(walker.currentNode);
      let wordIndex = 0;
      textNodes.forEach((node) => {
        const fragment = document.createDocumentFragment();
        node.textContent.match(/\s+|\S+/g)?.forEach((part) => {
          if (/^\s+$/.test(part)) {
            fragment.append(document.createTextNode(part));
            return;
          }
          const word = document.createElement('span');
          word.className = 'faq-word';
          word.style.animationDelay = `${wordIndex * 18}ms`;
          word.textContent = part;
          fragment.append(word);
          wordIndex += 1;
        });
        node.replaceWith(fragment);
      });
    });
  }

  function initCursor() {
    const cursor = document.querySelector('.custom-cursor');
    if (!cursor) return;

    let pointerX = -100;
    let pointerY = -100;
    let ringX = -100;
    let ringY = -100;
    let ringFrame = 0;

    const setRingPosition = () => {
      cursor.style.setProperty('--ring-x', `${ringX}px`);
      cursor.style.setProperty('--ring-y', `${ringY}px`);
    };

    const followPointer = () => {
      ringX += (pointerX - ringX) * 0.2;
      ringY += (pointerY - ringY) * 0.2;
      setRingPosition();

      if (Math.abs(pointerX - ringX) + Math.abs(pointerY - ringY) > 0.5) {
        ringFrame = requestAnimationFrame(followPointer);
      } else {
        ringX = pointerX;
        ringY = pointerY;
        setRingPosition();
        ringFrame = 0;
      }
    };

    let currentTheme = '';
    const updateCursorTheme = (target) => {
      let theme = 'coral';
      if (target?.closest('.hero-backdrop, .player-cover, .screenshot-gallery img')) {
        theme = 'lilac';
      } else {
        let element = target;
        while (element && element !== document.documentElement) {
          const components = getComputedStyle(element).backgroundColor.match(/[\d.]+/g)?.map(Number);
          if (components?.length >= 3 && (components.length < 4 || components[3] > 0.05)) {
            const linear = components.slice(0, 3).map((component) => {
              const channel = component / 255;
              return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
            });
            const luminance = linear[0] * 0.2126 + linear[1] * 0.7152 + linear[2] * 0.0722;
            theme = luminance > 0.3 ? 'ink' : luminance > 0.12 ? 'lilac' : 'coral';
            break;
          }
          element = element.parentElement;
        }
      }

      if (theme !== currentTheme) {
        cursor.dataset.theme = theme;
        currentTheme = theme;
      }
    };

    window.addEventListener('pointermove', (event) => {
      if (event.pointerType !== 'mouse') return;
      document.documentElement.classList.add('custom-cursor-enabled');
      pointerX = event.clientX;
      pointerY = event.clientY;
      cursor.style.setProperty('--cursor-x', `${pointerX}px`);
      cursor.style.setProperty('--cursor-y', `${pointerY}px`);

      if (cursor.dataset.visible !== 'true') {
        ringX = pointerX;
        ringY = pointerY;
        setRingPosition();
      } else if (!ringFrame) {
        ringFrame = requestAnimationFrame(followPointer);
      }

      cursor.dataset.visible = 'true';
      const target = event.target instanceof Element ? event.target : null;
      updateCursorTheme(target);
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
          animateCountFor('[data-latest-downloads]', latestApk?.download_count || 0);
          animateCountFor('[data-stat="downloads"]', totalDownloads);
          animateCountFor('[data-stat="releases"]', countFromLinkHeader(response.headers.get('link'), releases.length));
        }
      } catch {
        // Keep the release values embedded in the page when GitHub returns unexpected data.
      }
    }

    if (repoResult.status === 'fulfilled') {
      try {
        const repo = await repoResult.value.json();
        animateCountFor('[data-stat="stars"]', repo.stargazers_count);
      } catch { /* The static page keeps its last saved value. */ }
    }

    if (contributorsResult.status === 'fulfilled') {
      try {
        const response = contributorsResult.value;
        const contributors = await response.json();
        animateCountFor('[data-stat="contributors"]', countFromLinkHeader(response.headers.get('link'), contributors.length));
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
  initCoverGlow();
  initLyrics();
  initScreenshotGallery();
  initFaqTextAnimation();
  initCursor();
  initCopyLink();
  initCountUpStats();
  initGithubData();
})();
