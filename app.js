/* =========================================================
   三幕回声 / THREE ECHOES — interactions
   Vanilla JS, no dependencies.
   ========================================================= */
(() => {
  'use strict';

  const data = window.ECHO_DATA;
  if (!data) { console.error('ECHO_DATA missing'); return; }

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const pad2 = n => String(n).padStart(2, '0');
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const escAttr = esc;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  const A = {
    arrow: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 13L13 3M5 3h8v8" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    arrowRight: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2 8h11M9 3.5L13.5 8 9 12.5" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    play: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M5 3.2v9.6L13 8z" fill="currentColor"/></svg>',
  };

  /* ---------- normalise data ---------- */
  const artists = data.artists || [];
  const artistByKey = {};
  const albumById = {};
  const allAlbums = [];
  const allSongs = [];
  artists.forEach((artist, ai) => {
    artist.ai = ai;
    artistByKey[artist.key] = artist;
    artist.albums = artist.albums || [];
    artist.songs = artist.songs || [];
    artist.videos = artist.videos || [];
    artist.albums.forEach((album, i) => {
      album.artist = artist;
      album.artistKey = artist.key;
      album.id = album.id || `${artist.key}-album-${i}`;
      album.index = i;
      album.tracks = album.tracks || [];
      albumById[album.id] = album;
      allAlbums.push(album);
    });
    artist.songs.forEach((song, i) => {
      song.artist = artist;
      song.artistKey = artist.key;
      song.id = song.id || `${artist.key}-song-${i}`;
      song.index = i;
      const album = artist.albums.find(a => a.title === song.album);
      song.cover = song.cover || (album && album.cover) || artist.preview || '';
      allSongs.push(song);
    });
    artist.videos.forEach((video, i) => {
      video.artist = artist;
      video.artistKey = artist.key;
      video.id = video.id || `${artist.key}-video-${i}`;
      video.index = i;
    });
  });

  const songRecord = song => ({
    kind: 'song',
    id: song.id,
    title: song.title,
    album: song.album,
    year: song.year,
    cover: song.cover,
    note: song.note,
    url: song.neteaseUrl,
    artistKey: song.artistKey,
    artistName: song.artist.nameZh,
    artistNameEn: song.artist.nameEn,
    artistAnchor: `#${song.artistKey}`,
    accent: song.artist.accents ? song.artist.accents.dock : '#d8b06a',
    meta: `${song.artist.nameZh} · 《${song.album}》· ${song.year}`,
    artist: song.artist,
  });

  /* ---------- 1. Render dynamic collections ---------- */
  function renderAlbums(artist) {
    const grid = $(`.album-grid[data-artist="${artist.key}"]`);
    if (!grid) return;
    grid.removeAttribute('data-reveal');
    grid.innerHTML = artist.albums.map((album, i) => `
      <article class="album" data-reveal style="--rd:${(i % 3) * 90}ms">
        <button class="album__open" type="button" data-album="${escAttr(album.id)}" aria-label="展开《${escAttr(album.title)}》唱片内页">
          <span class="album__art">
            <span class="album__disc" aria-hidden="true"></span>
            <img class="album__cover" src="${escAttr(album.cover)}" alt="《${escAttr(album.title)}》专辑封面" width="900" height="900" loading="lazy" decoding="async">
            <span class="album__hover"><span>翻开内页 ${A.arrow}</span></span>
          </span>
          <span class="album__head">
            <span class="album__no">${pad2(i + 1)}</span>
            <span><span class="album__title">${esc(album.title)}</span><span class="album__en">${esc(album.titleEn || '')}</span></span>
            <span class="album__year">${esc(album.year)}</span>
          </span>
        </button>
        <p class="album__note">${esc(album.note || '')}</p>
        <div class="album__meta">
          <span class="album__label">${esc(album.label || '')}</span>
          <a class="album__link" href="${escAttr(album.neteaseUrl)}" target="_blank" rel="noopener noreferrer" aria-label="在网易云音乐打开《${escAttr(album.title)}》专辑">网易云专辑 ${A.arrow}</a>
        </div>
      </article>`).join('');
  }

  function renderSongs(artist) {
    const list = $(`.track-list[data-artist="${artist.key}"]`);
    if (!list) return;
    list.removeAttribute('data-reveal');
    list.innerHTML = artist.songs.map((song, i) => {
      const rec = songRecord(song);
      return `
      <a class="track" href="${escAttr(song.neteaseUrl)}" target="_blank" rel="noopener noreferrer"
         data-song="${escAttr(song.id)}" data-artist="${escAttr(artist.key)}"
         data-title="${escAttr(rec.title)}" data-meta="${escAttr(rec.meta)}" data-cover="${escAttr(rec.cover)}"
         data-url="${escAttr(rec.url)}" data-accent="${escAttr(rec.accent)}"
         aria-label="在网易云音乐播放 ${escAttr(artist.nameZh)}《${escAttr(song.title)}》"
         data-reveal style="--rd:${Math.min(i, 5) * 55}ms">
        <span class="track__no">${pad2(i + 1)}</span>
        <span class="track__thumb"><img src="${escAttr(rec.cover)}" alt="" width="104" height="104" loading="lazy" decoding="async"></span>
        <span class="track__main">
          <span class="track__top">
            <span class="track__title">${esc(song.title)}</span>
            <span class="track__album">《${esc(song.album)}》· ${esc(song.year)}</span>
          </span>
          <span class="track__note">${esc(song.note || '')}</span>
        </span>
        <span class="track__dur">${esc(song.duration || '')}</span>
        <span class="track__cta" aria-hidden="true"><span class="track__cta-long">网易云播放</span><span class="track__cta-short">网易云</span>${A.arrow}</span>
      </a>`;
    }).join('');
  }

  function renderVideos(artist) {
    const grid = $(`.video-grid[data-artist="${artist.key}"]`);
    if (!grid) return;
    grid.removeAttribute('data-reveal');
    grid.innerHTML = artist.videos.map((video, i) => `
      <a class="video" href="${escAttr(video.url)}" target="_blank" rel="noopener noreferrer"
         data-video="${escAttr(video.id)}" data-artist="${escAttr(artist.key)}"
         aria-label="在哔哩哔哩观看：${escAttr(video.title)}"
         data-reveal style="--rd:${i * 90}ms">
        <span class="video__thumb">
          <img src="${escAttr(video.cover)}" alt="${escAttr(video.title)} 视频封面" width="1280" height="720" loading="lazy" decoding="async">
          <span class="video__badge"><i></i>BILIBILI</span>
          <span class="video__play" aria-hidden="true">${A.play}</span>
          <span class="video__dur">${esc(video.duration || '')}</span>
        </span>
        <span class="video__body">
          <span class="video__meta"><span>影像 ${pad2(i + 1)}</span><span class="sep"></span><span class="up">UP / ${esc(video.author || '')}</span></span>
          <span class="video__title">${esc(video.title)}</span>
          <span class="video__note">${esc(video.note || '')}</span>
          <span class="video__go">在哔哩哔哩观看 ${A.arrow}</span>
        </span>
      </a>`).join('');
  }

  function renderCatalogue() {
    const grid = $('#catalogueGrid');
    if (!grid) return;
    grid.innerHTML = artists.map((artist, ai) => `
      <div class="cat-col" data-artist="${escAttr(artist.key)}" data-reveal style="--rd:${ai * 90}ms">
        <div class="cat-col__top">
          <div>
            <span class="cat-col__no">ACT ${pad2(ai + 1)}</span>
            <h4 class="cat-col__name">${esc(artist.nameZh)}</h4>
            <span class="cat-col__en">${esc(artist.nameEn)}</span>
          </div>
          <a class="cat-col__link" href="${escAttr(artist.neteaseArtist)}" target="_blank" rel="noopener noreferrer">网易云主页 ↗</a>
        </div>
        <div class="cat-col__list">
          ${artist.albums.map(album => `
            <button class="cat-album" type="button" data-album="${escAttr(album.id)}" aria-label="展开《${escAttr(album.title)}》唱片内页">
              <span class="cat-album__year">${esc(album.year)}</span>
              <span class="cat-album__title">${esc(album.title)}</span>
              <span class="cat-album__arrow">↗</span>
            </button>`).join('')}
        </div>
      </div>`).join('');
  }

  function renderCredits() {
    const body = $('#creditsBody');
    if (!body) return;
    const items = data.credits || [];
    body.innerHTML = items.map(item => {
      if (typeof item === 'string') return `<p>${esc(item)}</p>`;
      const label = item.label ? `<span class="credit-label">${esc(item.label)}</span>` : '';
      const link = item.url ? `<a href="${escAttr(item.url)}" target="_blank" rel="noopener noreferrer">${esc(item.text || item.url)}</a>` : esc(item.text || '');
      return `<p>${label}${link}</p>`;
    }).join('');
  }

  function setIndexPreviews() {
    $$('.index-row').forEach(row => {
      const artist = artistByKey[row.dataset.artist];
      if (!artist) return;
      row.dataset.preview = artist.preview || '';
      row.dataset.previewTag = artist.previewTag || '';
      row.dataset.previewName = artist.nameZh;
    });
  }

  /* ---------- 2. Dock ---------- */
  const dock = $('#dock');
  const dockState = { current: null, labelTimer: null };
  const dockUI = { modal: false, menu: false, tucked: false, lastY: 0 };
  function syncDock() {
    if (!dock) return;
    dock.classList.toggle('is-hidden', dockUI.modal || dockUI.menu || dockUI.tucked);
  }
  function revealDock() {
    if (!dock) return;
    dockUI.tucked = false;
    syncDock();
  }

  function findSong(key, title) {
    return allSongs.find(s => s.artistKey === key && s.title === title) || null;
  }
  function defaultDockRecord() {
    const s = findSong('faye', '浮躁') || allSongs[0];
    return s ? songRecord(s) : null;
  }
  function updateDock(record, opts = {}) {
    if (!dock || !record) return;
    const { animate = true, flash = false, label = '' } = opts;
    dockState.current = record;
    revealDock();
    const title = $('#dockTitle');
    const artist = $('#dockArtist');
    const cover = $('#dockCover');
    const link = $('#dockLink');
    const coverLink = $('#dockCoverLink');
    title.textContent = record.title;
    artist.textContent = record.meta;
    cover.src = record.cover;
    cover.alt = `《${record.album}》专辑封面`;
    link.href = record.url;
    link.setAttribute('aria-label', `在网易云音乐播放 ${record.artistName}《${record.title}》`);
    coverLink.href = record.url;
    coverLink.setAttribute('aria-label', `${record.artistName}《${record.title}》— 在网易云音乐播放`);
    dock.dataset.artist = record.artistKey;
    dock.style.setProperty('--dock-accent', record.accent || '#d8b06a');
    $$('.track.is-current').forEach(el => el.classList.remove('is-current'));
    const row = $(`.track[data-song="${CSS.escape(record.id)}"]`);
    if (row) row.classList.add('is-current');
    if (animate && !reduced) {
      dock.classList.remove('is-changing');
      void dock.offsetWidth;
      dock.classList.add('is-changing');
      clearTimeout(dockState.changeTimer);
      dockState.changeTimer = setTimeout(() => dock.classList.remove('is-changing'), 520);
    }
    if (flash) {
      dock.classList.add('is-flashing');
      clearTimeout(dockState.flashTimer);
      dockState.flashTimer = setTimeout(() => dock.classList.remove('is-flashing'), 900);
    }
    if (label) {
      const labelEl = $('.dock__label', dock);
      if (labelEl) {
        labelEl.textContent = label;
        clearTimeout(dockState.labelTimer);
        dockState.labelTimer = setTimeout(() => { labelEl.textContent = '选曲台 / NOW QUEUED'; }, 1600);
      }
    }
  }
  function initDock() {
    if (!dock) return;
    const initial = defaultDockRecord();
    if (initial) updateDock(initial, { animate: false });
    const previewRow = row => {
      if (!row) return;
      revealDock();
      if (dockState.current && dockState.current.id === row.dataset.song) return;
      const song = allSongs.find(s => s.id === row.dataset.song);
      if (song) updateDock(songRecord(song), { animate: true });
    };
    // All track lists (there are three) — attach to each
    $$('.track-list').forEach(tl => {
      tl.addEventListener('pointerover', e => previewRow(e.target.closest('.track')));
      tl.addEventListener('focusin', e => previewRow(e.target.closest('.track')));
    });
    const shuffle = $('#dockShuffle');
    if (shuffle) {
      shuffle.addEventListener('click', () => {
        if (!allSongs.length) return;
        let pool = allSongs;
        if (dockState.current) pool = allSongs.filter(s => s.id !== dockState.current.id);
        const pick = pool[Math.floor(Math.random() * pool.length)] || allSongs[0];
        updateDock(songRecord(pick), { animate: true, flash: true, label: '已选入 / QUEUED' });
        shuffle.classList.remove('is-spinning');
        void shuffle.offsetWidth;
        shuffle.classList.add('is-spinning');
        setTimeout(() => shuffle.classList.remove('is-spinning'), 650);
      });
    }
  }

  /* ---------- 3. Album dialog ---------- */
  const dialog = $('#albumDialog');
  let lastFocused = null;

  function openAlbum(id) {
    const album = albumById[id];
    if (!album || !dialog) return;
    const artist = album.artist;
    lastFocused = document.activeElement;
    dialog.dataset.artist = artist.key;
    $('#albumDialogCover').src = album.cover;
    $('#albumDialogCover').alt = `《${album.title}》专辑封面`;
    $('#albumDialogStamp').textContent = `RECORD ${pad2(album.index + 1)} / ${pad2(artist.albums.length)} — ${album.year}`;
    $('#albumDialogKicker').innerHTML = `<span class="kicker__dot"></span>${esc(artist.nameZh)} · 唱片内页 / SLEEVE NOTES`;
    $('#albumDialogTitle').textContent = album.title;
    const enEl = $('#albumDialogEn');
    enEl.textContent = album.titleEn || '';
    enEl.hidden = !album.titleEn;
    const metaParts = [album.year, album.label, `${album.trackCount || album.tracks.length} 首`].filter(Boolean);
    $('#albumDialogMeta').innerHTML = metaParts.map((m, i) => `${i ? '<span class="dot">·</span>' : ''}<span>${esc(m)}</span>`).join('');
    $('#albumDialogNote').textContent = album.note || '';
    const essential = new Set(artist.songs.map(s => s.title));
    const tracks = album.tracks || [];
    $('#albumDialogTrackCount').textContent = tracks.length ? `选录 ${tracks.length} 首 / 全辑 ${album.trackCount || tracks.length} 首 · 金点为页面精选` : '';
    $('#albumDialogTracks').innerHTML = tracks.map((t, i) => {
      const title = typeof t === 'string' ? t : t.title;
      const duration = typeof t === 'string' ? '' : (t.duration || '');
      const key = essential.has(title);
      return `<li class="${key ? 'is-key' : ''}"><span class="tr-no">${pad2(i + 1)}</span><span class="tr-name">${esc(title)}</span><span class="tr-dur">${esc(duration)}</span></li>`;
    }).join('');
    const tracksWrap = $('.album-dialog__tracks');
    if (tracksWrap) tracksWrap.hidden = tracks.length === 0;
    const link = $('#albumDialogLink');
    link.href = album.neteaseUrl;
    link.setAttribute('aria-label', `在网易云音乐收听《${album.title}》整张专辑`);
    $('#albumDialogCover').width = 900;
    $('#albumDialogCover').height = 900;
    $('#albumDialogClose').setAttribute('aria-label', `关闭《${album.title}》唱片内页`);
    if (typeof dialog.showModal === 'function') {
      try { dialog.showModal(); } catch { dialog.setAttribute('open', ''); }
    } else {
      dialog.setAttribute('open', '');
    }
    document.documentElement.classList.add('modal-open');
    dockUI.modal = true;
    syncDock();
    closeMenu();
    // Reset content scroll
    const content = $('.album-dialog__content');
    if (content) content.scrollTop = 0;
    const inner = $('.album-dialog__inner');
    if (inner) inner.scrollTop = 0;
  }
  function closeAlbum() {
    if (!dialog || !dialog.hasAttribute('open')) return;
    if (typeof dialog.close === 'function') dialog.close(); else dialog.removeAttribute('open');
    onDialogClosed();
  }
  function onDialogClosed() {
    document.documentElement.classList.remove('modal-open');
    dockUI.modal = false;
    syncDock();
    if (lastFocused && typeof lastFocused.focus === 'function') {
      setTimeout(() => { try { lastFocused.focus({ preventScroll: true }); } catch {} }, 30);
    }
  }
  function initDialog() {
    if (!dialog) return;
    $('#albumDialogClose')?.addEventListener('click', closeAlbum);
    dialog.addEventListener('click', e => { if (e.target === dialog) closeAlbum(); });
    dialog.addEventListener('close', onDialogClosed);
    dialog.addEventListener('cancel', () => { /* native close triggers 'close' */ });
    document.addEventListener('click', e => {
      const trigger = e.target.closest('[data-album]');
      if (!trigger) return;
      const id = trigger.getAttribute('data-album');
      if (!id || !albumById[id]) return;
      e.preventDefault();
      openAlbum(id);
    });
  }

  /* ---------- 4. Random picker ---------- */
  const randomState = { currentId: null };
  function randomRecord(song) {
    const rec = songRecord(song);
    rec.default = rec;
    return rec;
  }
  function setRandom(song, opts = {}) {
    if (!song) return;
    const { animate = true } = opts;
    const rec = songRecord(song);
    randomState.currentId = song.id;
    const wrap = $('#randomCoverWrap');
    const cover = $('#randomCover');
    const info = $('.random__info');
    const swap = () => {
      cover.src = rec.cover;
      cover.alt = `《${rec.album}》专辑封面`;
      $('#randomTitleText').textContent = rec.title;
      $('#randomMeta').textContent = rec.meta;
      $('#randomNote').textContent = rec.note || '';
      $('#randomLink').href = rec.url;
      $('#randomLink').setAttribute('aria-label', `在网易云音乐播放 ${rec.artistName}《${rec.title}》`);
      const artistLink = $('#randomArtistLink');
      artistLink.href = rec.artistAnchor;
      artistLink.innerHTML = `去听「${esc(rec.artistName)}」的全部曲目 <span class="link-underline__arrow">→</span>`;
      const idx = allSongs.findIndex(s => s.id === rec.id);
      $('#randomNo').textContent = `TRACK ${pad2(idx + 1)} / ${pad2(allSongs.length)}`;
      if (info) {
        info.classList.remove('is-swapping');
        void info.offsetWidth;
        info.classList.add('is-swapping');
      }
    };
    if (animate && !reduced && wrap) {
      cover.src = rec.cover;
      wrap.classList.remove('is-flipping');
      void wrap.offsetWidth;
      wrap.classList.add('is-flipping');
      setTimeout(swap, 170);
      setTimeout(() => wrap.classList.remove('is-flipping'), 700);
    } else {
      swap();
    }
  }
  function initRandom() {
    const btn = $('#randomBtn');
    if (!btn || !allSongs.length) return;
    $('#randomCount').textContent = `${pad2(allSongs.length)} TRACKS IN THE POOL`;
    const initial = findSong('faye', '红豆') || allSongs[0];
    setRandom(initial, { animate: false });
    btn.addEventListener('click', () => {
      const pool = allSongs.filter(s => s.id !== randomState.currentId);
      const pick = pool[Math.floor(Math.random() * pool.length)] || allSongs[0];
      setRandom(pick, { animate: true });
      btn.classList.remove('is-spinning');
      void btn.offsetWidth;
      btn.classList.add('is-spinning');
      $('#randomBtnText').textContent = '再抽一首';
      setTimeout(() => btn.classList.remove('is-spinning'), 700);
    });
  }

  /* ---------- 5. Hero triptych ---------- */
  function initTriptych() {
    const triptych = $('#triptych');
    if (!triptych) return;
    const cards = $$('.tcard', triptych);
    const activate = card => {
      if (!card || card.classList.contains('is-active')) return;
      cards.forEach(c => c.classList.toggle('is-active', c === card));
    };
    cards.forEach(card => {
      card.addEventListener('mouseenter', () => { if (finePointer) activate(card); });
      card.addEventListener('focus', () => activate(card));
      card.addEventListener('click', () => activate(card));
    });
    // Hero spotlight follows the pointer
    const hero = $('.hero');
    if (hero && finePointer && !reduced) {
      let raf = 0;
      hero.addEventListener('pointermove', e => {
        if (raf) return;
        raf = requestAnimationFrame(() => {
          raf = 0;
          const r = hero.getBoundingClientRect();
          hero.style.setProperty('--mx', `${e.clientX - r.left}px`);
          hero.style.setProperty('--my', `${e.clientY - r.top}px`);
        });
      });
    }
  }

  /* ---------- 6. Prologue index preview ---------- */
  function initIndexPreview() {
    const rows = $('.index__rows');
    const preview = $('#indexPreview');
    const img = $('#indexPreviewImg');
    const tag = $('#indexPreviewTag');
    if (!rows || !preview) return;
    if (!finePointer || reduced) { preview.style.display = 'none'; return; }
    let visible = false;
    let x = 0, y = 0, tx = 0, ty = 0, raf = 0;
    const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
    function place() {
      const w = 224, h = 284;
      const px = clamp(tx + 26, 12, innerWidth - w - 12);
      const py = clamp(ty - 150, 12, innerHeight - h - 12);
      x += (px - x) * 0.16;
      y += (py - y) * 0.16;
      preview.style.transform = `translate3d(${x}px, ${y}px, 0) rotate(-4deg) scale(1)`;
      if (visible) raf = requestAnimationFrame(place);
    }
    function show(row, e) {
      const artist = artistByKey[row?.dataset.artist];
      if (!artist) return;
      if (img && artist.preview) img.src = artist.preview;
      if (tag) tag.textContent = artist.previewTag || '';
      tx = e.clientX; ty = e.clientY;
      if (!visible) {
        x = clamp(tx + 26, 12, innerWidth - 236);
        y = clamp(ty - 150, 12, innerHeight - 296);
        visible = true;
        preview.classList.add('is-visible');
        preview.style.transform = `translate3d(${x}px, ${y}px, 0) rotate(-4deg) scale(.94)`;
        setTimeout(() => { preview.style.transform = `translate3d(${x}px, ${y}px, 0) rotate(-4deg) scale(1)`; }, 20);
        raf = requestAnimationFrame(place);
      }
    }
    function hide() {
      visible = false;
      preview.classList.remove('is-visible');
      cancelAnimationFrame(raf);
    }
    rows.addEventListener('pointerenter', e => {
      const row = e.target.closest('.index-row');
      if (row) show(row, e);
    });
    rows.addEventListener('pointermove', e => {
      const row = e.target.closest('.index-row');
      if (!row) return;
      if (!visible) show(row, e);
      tx = e.clientX; ty = e.clientY;
    });
    rows.addEventListener('pointerleave', hide);
    rows.addEventListener('focusin', e => {
      const row = e.target.closest('.index-row');
      if (!row) return;
      const artist = artistByKey[row.dataset.artist];
      if (artist && img) img.src = artist.preview || '';
    });
  }

  /* ---------- 7. Navigation, menu, scroll state ---------- */
  const nav = $('#nav');
  let navTicking = false;
  function updateScrollUI() {
    const doc = document.documentElement;
    const max = doc.scrollHeight - innerHeight;
    const sy = window.scrollY || doc.scrollTop || 0;
    const progress = max > 0 ? Math.min(1, Math.max(0, sy / max)) : 0;
    const bar = $('#progressBar');
    if (bar) bar.style.width = `${(progress * 100).toFixed(2)}%`;
    if (nav) {
      nav.classList.toggle('is-scrolled', sy > 18);
      let tone = 'dark';
      const probe = 46;
      $$('[data-tone]').forEach(el => {
        const r = el.getBoundingClientRect();
        if (r.top <= probe && r.bottom > probe) tone = el.dataset.tone;
      });
      nav.dataset.tone = tone;
    }
    // Tuck the listening dock away while reading downward; bring it back on scroll-up or track hover.
    if (dock) {
      const delta = sy - dockUI.lastY;
      if (sy < 150) dockUI.tucked = false;
      else if (delta > 7) dockUI.tucked = true;
      else if (delta < -7) dockUI.tucked = false;
      dockUI.lastY = sy;
      syncDock();
    }
    // active nav link
    const links = $$('.nav__links a');
    let active = '';
    ['prologue', 'faye', 'hua', 'floyd', 'outro'].forEach(id => {
      const el = document.getElementById(id);
      if (!el) return;
      if (sy + Math.min(innerHeight * 0.38, 320) >= el.offsetTop) active = id;
    });
    links.forEach(a => a.classList.toggle('is-active', a.dataset.nav === active));
  }
  function onScroll() {
    if (navTicking) return;
    navTicking = true;
    requestAnimationFrame(() => { navTicking = false; updateScrollUI(); });
  }

  const menu = $('#mobileMenu');
  const menuBtn = $('#menuBtn');
  let menuOpen = false;
  function openMenu() {
    if (!menu || menuOpen) return;
    menuOpen = true;
    menu.classList.add('is-open');
    menu.setAttribute('aria-hidden', 'false');
    menuBtn?.setAttribute('aria-expanded', 'true');
    document.body.classList.add('menu-open');
    dockUI.menu = true;
    syncDock();
    setTimeout(() => $('#menuClose')?.focus({ preventScroll: true }), 60);
  }
  function closeMenu() {
    if (!menu || !menuOpen) return;
    menuOpen = false;
    menu.classList.remove('is-open');
    menu.setAttribute('aria-hidden', 'true');
    menuBtn?.setAttribute('aria-expanded', 'false');
    document.body.classList.remove('menu-open');
    dockUI.menu = false;
    syncDock();
  }
  function initNav() {
    menuBtn?.addEventListener('click', () => (menuOpen ? closeMenu() : openMenu()));
    $('#menuClose')?.addEventListener('click', () => { closeMenu(); menuBtn?.focus({ preventScroll: true }); });
    $$('[data-menu-link]').forEach(a => a.addEventListener('click', () => closeMenu()));
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && menuOpen) { closeMenu(); menuBtn?.focus({ preventScroll: true }); }
    });
    window.addEventListener('resize', () => { if (innerWidth > 900 && menuOpen) closeMenu(); });
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    updateScrollUI();
  }

  /* ---------- 8. Reveal on scroll ---------- */
  let revealObserver = null;
  function initReveals() {
    const all = $$('[data-reveal]');
    // hero is driven by the is-loaded class
    const heroEls = all.filter(el => el.closest('.hero'));
    heroEls.forEach((el, i) => {
      const order = [0, 110, 190, 280, 360, 430, 230];
      el.style.setProperty('--rd', `${order[Math.min(i, order.length - 1)]}ms`);
    });
    if (!('IntersectionObserver' in window) || reduced) {
      all.forEach(el => el.classList.add('is-in'));
      return;
    }
    revealObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-in');
        revealObserver.unobserve(entry.target);
      });
    }, { rootMargin: '0px 0px -7% 0px', threshold: 0.06 });
    all.forEach(el => {
      if (el.closest('.hero')) return;
      revealObserver.observe(el);
    });
  }

  /* ---------- 9. Preloader ---------- */
  function initPreloader() {
    const html = document.documentElement;
    const pre = $('#preloader');
    const count = $('#preloaderCount');
    const bar = $('#preloaderBar');
    if (!pre) { html.classList.add('is-loaded'); return; }
    let finished = false;
    const started = performance.now();
    const duration = reduced ? 0 : 950;
    function tick(now) {
      if (finished) return;
      const t = duration ? Math.min(1, (now - started) / duration) : 1;
      const eased = 1 - Math.pow(1 - t, 3);
      if (count) count.textContent = pad2(Math.round(eased * 100));
      if (bar) bar.style.width = `${(eased * 100).toFixed(1)}%`;
      if (t < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
    function finish() {
      if (finished) return;
      finished = true;
      if (count) count.textContent = '100';
      if (bar) bar.style.width = '100%';
      html.classList.add('is-loaded');
    }
    if (reduced) { finish(); return; }
    const ready = Promise.all([
      new Promise(res => {
        if (document.readyState === 'complete') res(); else window.addEventListener('load', res, { once: true });
      }),
      document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve(),
    ]);
    const safety = setTimeout(finish, reduced ? 0 : 2400);
    ready.then(() => {
      const wait = Math.max(0, (reduced ? 0 : 700) - (performance.now() - started));
      setTimeout(() => { clearTimeout(safety); finish(); }, wait);
    }).catch(() => { clearTimeout(safety); finish(); });
    const skip = () => { if (!finished) { clearTimeout(safety); finish(); } };
    pre.addEventListener('click', skip);
    window.addEventListener('keydown', e => {
      if (!finished && (e.key === 'Escape' || e.key === ' ' || e.key === 'Enter')) skip();
    });
  }

  /* ---------- 10. Custom cursor ---------- */
  function initCursor() {
    if (!finePointer || reduced) return;
    const dot = $('#cursorDot');
    const ring = $('#cursorRing');
    if (!dot || !ring) return;
    document.documentElement.classList.add('has-cursor');
    let mx = innerWidth / 2, my = innerHeight / 2, rx = mx, ry = my;
    let raf = 0;
    let active = false;
    function loop() {
      rx += (mx - rx) * 0.18;
      ry += (my - ry) * 0.18;
      dot.style.transform = `translate3d(${mx}px, ${my}px, 0) translate(-50%, -50%)`;
      ring.style.transform = `translate3d(${rx}px, ${ry}px, 0) translate(-50%, -50%)`;
      raf = requestAnimationFrame(loop);
    }
    document.addEventListener('pointermove', e => {
      if (e.pointerType === 'touch') return;
      mx = e.clientX; my = e.clientY;
      if (!active) {
        active = true;
        rx = mx; ry = my;
        document.documentElement.classList.add('cursor-is-active');
        if (!raf) loop();
      }
    }, { passive: true });
    document.addEventListener('pointerdown', () => document.documentElement.classList.add('cursor-is-down'));
    document.addEventListener('pointerup', () => document.documentElement.classList.remove('cursor-is-down'));
    document.addEventListener('pointerover', e => {
      const hit = e.target.closest('a, button, summary, [role="button"], .tcard, .album__open, .album__link');
      document.documentElement.classList.toggle('cursor-is-hover', !!hit);
    });
    document.addEventListener('pointerout', e => {
      if (!e.relatedTarget) document.documentElement.classList.remove('cursor-is-hover');
    });
    document.documentElement.addEventListener('mouseleave', () => document.documentElement.classList.add('cursor-is-hidden'));
    document.documentElement.addEventListener('mouseenter', () => document.documentElement.classList.remove('cursor-is-hidden'));
  }

  /* ---------- 11. Floyd starfield ---------- */
  function initStarfield() {
    const canvas = $('#starfield');
    const hero = $('.act-hero--floyd');
    if (!canvas || !hero) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    let w = 0, h = 0, dpr = 1, stars = [], raf = 0, visible = true, t = 0;
    function resize() {
      const r = hero.getBoundingClientRect();
      w = Math.max(1, Math.round(r.width));
      h = Math.max(1, Math.round(r.height));
      dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      canvas.style.width = w + 'px';
      canvas.style.height = h + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.min(190, Math.max(70, Math.round((w * h) / 9500)));
      stars = Array.from({ length: count }, (_, i) => ({
        x: Math.random() * w,
        y: Math.random() * h,
        r: Math.random() * 1.2 + 0.35,
        a: Math.random() * 0.55 + 0.2,
        ph: Math.random() * Math.PI * 2,
        sp: Math.random() * 0.004 + 0.001,
        drift: Math.random() * 0.05 + 0.01,
        hue: Math.random() < 0.18 ? 'blue' : Math.random() < 0.12 ? 'warm' : 'white',
      }));
      draw();
    }
    function draw() {
      ctx.clearRect(0, 0, w, h);
      for (const s of stars) {
        const tw = 0.62 + 0.38 * Math.sin(s.ph + t * s.sp * 22);
        const alpha = s.a * tw;
        if (s.hue === 'blue') ctx.fillStyle = `rgba(168,190,255,${alpha})`;
        else if (s.hue === 'warm') ctx.fillStyle = `rgba(255,226,184,${alpha})`;
        else ctx.fillStyle = `rgba(245,240,229,${alpha})`;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    function frame() {
      if (!visible || reduced || document.hidden) { raf = 0; return; }
      t += 1;
      for (const s of stars) {
        s.y += s.drift;
        if (s.y > h + 2) s.y = -2;
      }
      draw();
      raf = requestAnimationFrame(frame);
    }
    function start() {
      if (reduced || raf) return;
      raf = requestAnimationFrame(frame);
    }
    function stop() {
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
    }
    resize();
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver(entries => {
        visible = entries[0].isIntersecting;
        if (visible) start(); else stop();
      }, { threshold: 0.02 });
      io.observe(hero);
    } else {
      start();
    }
    let rt = 0;
    window.addEventListener('resize', () => {
      clearTimeout(rt);
      rt = setTimeout(resize, 150);
    }, { passive: true });
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) stop();
      else if (visible) start();
    });
  }

  /* ---------- 12. Footer details, misc ---------- */
  function initMisc() {
    // Pause heavy hover effects on anchor focus; no-op.
    // Make the album dialog close when navigating via hash (rare)
    window.addEventListener('hashchange', () => { if (dialog && dialog.hasAttribute('open')) closeAlbum(); });
    // Details open animation is native.
  }

  /* ---------- boot ---------- */
  function init() {
    artists.forEach(artist => {
      renderAlbums(artist);
      renderSongs(artist);
      renderVideos(artist);
    });
    renderCatalogue();
    renderCredits();
    setIndexPreviews();
    initDock();
    initDialog();
    initRandom();
    initTriptych();
    initIndexPreview();
    initNav();
    initReveals();
    initCursor();
    initStarfield();
    initMisc();
    initPreloader();
    // Keep reveal safety for elements inserted after initial observer setup
    window.addEventListener('load', () => { onScroll(); }, { once: true });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }
})();
