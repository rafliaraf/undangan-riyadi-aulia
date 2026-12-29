// ============================================================
// Reusable Wedding Invitation Script
// Data klien diambil dari /data/<slug>.json (nantinya: Google Sheets)
// ============================================================

const params = new URLSearchParams(window.location.search);
const guestName = params.get('to') ? decodeURIComponent(params.get('to').replace(/\+/g, ' ')) : 'Tamu Undangan';

// Ganti baris ini kalau mau pakai client berbeda, atau load dinamis dari slug di URL
const DATA_URL = 'data/riyadi-aulia.json';

fetch(DATA_URL)
  .then(res => res.json())
  .then(data => render(data))
  .catch(err => console.error('Gagal memuat data klien:', err));

function render(data) {
  // ---- Cover & guest name ----
  document.getElementById('guest-name').textContent = guestName;
  const names = `${data.groom.name.split(' ')[0]} <span>&amp;</span> ${data.bride.name.split(' ')[0]}`;
  document.getElementById('cover-names').innerHTML = names;
  document.getElementById('hero-names').innerHTML = `${data.groom.name.split(' ')[0]} &amp; ${data.bride.name.split(' ')[0]}`;
  document.getElementById('footer-names').innerHTML = `${data.groom.name.split(' ')[0]} &amp; ${data.bride.name.split(' ')[0]}`;

  // ---- Cover & Hero ----
  document.getElementById('coverPhoto').src = data.heroPhoto;
  document.getElementById('heroPhoto').src = data.heroPhoto;
  const weddingDate = new Date(data.weddingDate);
  document.getElementById('hero-date').textContent = weddingDate.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });

  // ---- Mempelai ----
  document.getElementById('groomPhoto').src = data.groomPhoto;
  document.getElementById('groomName').textContent = data.groom.name;
  document.getElementById('groomOrder').textContent = data.groom.order;
  document.getElementById('groomParents').textContent = `Putra dari ${data.groom.parents}`;

  document.getElementById('bridePhoto').src = data.bridePhoto;
  document.getElementById('brideName').textContent = data.bride.name;
  document.getElementById('brideOrder').textContent = data.bride.order;
  document.getElementById('brideParents').textContent = `Putri dari ${data.bride.parents}`;

  // ---- Our Story ----
  const timeline = document.getElementById('storyTimeline');
  timeline.innerHTML = data.ourStory.map(item => `
    <div class="story__item">
      <p class="story__date">${item.date}</p>
      <span class="story__dot"></span>
      <p class="story__text">${item.text}</p>
    </div>
  `).join('');

  // ---- Detail Acara (semua acara tampil setara & rapi) ----
  const acaraList = document.getElementById('acaraList');
  acaraList.innerHTML = `
    <div class="acara__main">
      ${data.events.map((ev, i) => `
        <div class="acara__card">
          <span class="acara__num">${String(i + 1).padStart(2, '0')}</span>
          <h4>${ev.label}</h4>
          <p class="acara__date">${ev.dateLabel}</p>
          <p class="acara__time">Pukul ${ev.time}</p>
          <p class="acara__venue">${ev.venueName}</p>
          <p class="acara__address">${ev.address}</p>
        </div>
      `).join('')}
    </div>
  `;

  // ---- Galeri (Horizontal Auto-Scroll) ----
  const galeriGrid = document.getElementById('galeriGrid');
  const galleryImgs = data.gallery.map(src => `<img src="${src}" alt="Foto prewedding" loading="lazy">`).join('');
  galeriGrid.innerHTML = `<div class="galeri__track">${galleryImgs}${galleryImgs}</div>`;

  // ---- Wedding Gift ----
  document.getElementById('giftNote').textContent = data.gift.note;
  const giftList = document.getElementById('giftList');
  giftList.innerHTML = data.gift.accounts.map(acc => `
    <div class="gift__card">
      <div>
        <span class="gift__bank">${acc.bank}</span>
        <span class="gift__number">${acc.number}</span>
        <span class="gift__holder">a.n. ${acc.holder}</span>
      </div>
      <button type="button" onclick="copyToClipboard('${acc.number}', this)">Salin</button>
    </div>
  `).join('');

  // ---- Footer hashtag ----
  if (data.hashtag) {
    const h = document.getElementById('footerHashtag');
    h.textContent = `#${data.hashtag.replace('#', '')}`;
    h.hidden = false;
  }

  // ---- Countdown ----
  startCountdown(weddingDate);
}

function startCountdown(target) {
  function tick() {
    const now = new Date();
    let diff = Math.max(0, target - now);
    const d = Math.floor(diff / 86400000); diff -= d * 86400000;
    const h = Math.floor(diff / 3600000); diff -= h * 3600000;
    const m = Math.floor(diff / 60000); diff -= m * 60000;
    const s = Math.floor(diff / 1000);
    document.getElementById('cd-days').textContent = String(d).padStart(2, '0');
    document.getElementById('cd-hours').textContent = String(h).padStart(2, '0');
    document.getElementById('cd-mins').textContent = String(m).padStart(2, '0');
    document.getElementById('cd-secs').textContent = String(s).padStart(2, '0');
  }
  tick();
  setInterval(tick, 1000);
}

function copyToClipboard(text, btn) {
  navigator.clipboard.writeText(text).then(() => {
    const original = btn.textContent;
    btn.textContent = 'Tersalin!';
    setTimeout(() => btn.textContent = original, 1500);
  });
}

// ---- Buka Undangan (ditangani di initAestheticMotionAndMusic) ----

// ---- RSVP & Ucapan & Doa (siap Google Sheets + fallback localStorage) ----
const RSVP_API_URL = 'https://script.google.com/macros/s/AKfycbx2dlx3TDycLq7WXdkf51ArPb0wC6jcEBThwp3rL2kAQ8XQA4rG6gKAxxMoD20fg8ZEPA/exec';
const RSVP_STORAGE_KEY = 'rsvp_riyadi_aulia';

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function renderUcapan(items) {
  const list = document.getElementById('ucapanList');
  if (!list) return;
  if (!items || !items.length) {
    list.innerHTML = '<p class="ucapan__empty">Jadilah yang pertama mengirimkan ucapan &amp; doa 💌</p>';
    return;
  }
  list.innerHTML = items.map((item) => {
    const isHadir = item.kehadiran === 'hadir';
    const badgeText = isHadir ? 'Hadir' : 'Berhalangan Hadir';
    const badgeClass = isHadir ? 'ucapan__badge--hadir' : 'ucapan__badge--tidak';
    return `
      <div class="ucapan__card">
        <div class="ucapan__header">
          <strong class="ucapan__name">${escapeHtml(item.nama)}</strong>
          <span class="ucapan__badge ${badgeClass}">${badgeText}</span>
        </div>
        ${item.pesan ? `<p class="ucapan__msg">${escapeHtml(item.pesan)}</p>` : ''}
      </div>
    `;
  }).join('');
}

async function loadUcapan() {
  if (RSVP_API_URL) {
    try {
      const res = await fetch(RSVP_API_URL, { method: 'GET', redirect: 'follow' });
      const data = await res.json();
      if (Array.isArray(data)) {
        renderUcapan(data.slice().reverse());
        return;
      }
    } catch (err) {
      console.error('Gagal memuat ucapan dari Google Sheets:', err);
    }
  }
  try {
    const saved = JSON.parse(localStorage.getItem(RSVP_STORAGE_KEY) || '[]');
    renderUcapan(saved);
  } catch {
    renderUcapan([]);
  }
}

loadUcapan();

document.getElementById('rsvpForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const form = e.target;
  const btn = document.getElementById('rsvpSubmit');
  const statusEl = document.getElementById('rsvpStatus');
  const fd = new FormData(form);
  const payload = Object.fromEntries(fd.entries());

  btn.disabled = true;
  btn.textContent = 'Mengirim...';
  if (statusEl) statusEl.hidden = true;

  if (RSVP_API_URL) {
    try {
      await fetch(RSVP_API_URL, {
        method: 'POST',
        mode: 'no-cors',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
    } catch (err) {
      console.error('Gagal kirim ke Google Sheets:', err);
    }
  }

  try {
    const saved = JSON.parse(localStorage.getItem(RSVP_STORAGE_KEY) || '[]');
    saved.unshift(payload);
    localStorage.setItem(RSVP_STORAGE_KEY, JSON.stringify(saved));
    renderUcapan(saved);
  } catch (err) {
    console.error(err);
  }

  btn.disabled = false;
  btn.textContent = 'Kirim';
  if (statusEl) {
    statusEl.textContent = 'Terima kasih! Konfirmasi kehadiran Anda telah tercatat.';
    statusEl.hidden = false;
  }
  const noteEl = form.querySelector('.rsvp__note');
  if (noteEl) noteEl.hidden = true;
  form.reset();
});

// ============================================================
// Opening Animation, Scroll Reveal & Neutral Ambient Music
// ============================================================
(function initAestheticMotionAndMusic() {
  const cover = document.getElementById('cover');
  const btnOpen = document.getElementById('btnOpen');
  const mainContent = document.getElementById('mainContent');
  const musicToggle = document.getElementById('musicToggle');

  // --- Scroll-reveal observer for every section/slide ---
  const revealTargets = document.querySelectorAll('#mainContent section, #mainContent .footer');
  revealTargets.forEach((el) => el.classList.add('reveal'));

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('reveal--visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );
  revealTargets.forEach((el) => observer.observe(el));

  // --- YouTube Background Music (ZeFpigRaXbI starting at 0:46) ---
  let ytPlayer = null;
  let ytReady = false;
  let pendingPlay = false;
  let isPlaying = false;

  window.onYouTubeIframeAPIReady = function () {
    ytPlayer = new YT.Player('ytPlayer', {
      height: '1',
      width: '1',
      videoId: 'ZeFpigRaXbI',
      playerVars: {
        autoplay: 0,
        controls: 0,
        disablekb: 1,
        fs: 0,
        loop: 1,
        playlist: 'ZeFpigRaXbI',
        start: 46
      },
      events: {
        onReady: () => {
          ytReady = true;
          if (pendingPlay) {
            startMusic();
          }
        },
        onStateChange: (event) => {
          if (event.data === YT.PlayerState.ENDED) {
            ytPlayer.seekTo(46, true);
            ytPlayer.playVideo();
          }
        }
      }
    });
  };

  function startMusic() {
    if (!ytReady || !ytPlayer) {
      pendingPlay = true;
      return;
    }
    ytPlayer.seekTo(46, true);
    ytPlayer.playVideo();
    isPlaying = true;
    if (musicToggle) musicToggle.classList.add('music-toggle--playing');
  }

  function stopMusic() {
    pendingPlay = false;
    if (ytReady && ytPlayer) {
      ytPlayer.pauseVideo();
    }
    isPlaying = false;
    if (musicToggle) musicToggle.classList.remove('music-toggle--playing');
  }

  if (musicToggle) {
    musicToggle.addEventListener('click', () => {
      if (isPlaying) stopMusic();
      else {
        if (ytReady && ytPlayer) {
          ytPlayer.playVideo();
          isPlaying = true;
          musicToggle.classList.add('music-toggle--playing');
        } else {
          startMusic();
        }
      }
    });
  }

  if (btnOpen && cover && mainContent) {
    btnOpen.addEventListener('click', () => {
      // Panggil startMusic() sinkron di dalam event klik agar diizinkan iOS Safari
      startMusic();
      cover.classList.add('cover--closing');
      mainContent.hidden = false;
      if (musicToggle) musicToggle.hidden = false;
      document.documentElement.style.overflowY = 'auto';
      document.body.style.overflowY = 'auto';
      const hero = document.getElementById('hero');
      if (hero) hero.classList.add('reveal--visible');

      setTimeout(() => {
        cover.style.display = 'none';
        cover.hidden = true;
      }, 450);
    });
  }
})();

// ============================================================
// Gallery Lightbox
// ============================================================
(function initGalleryLightbox() {
  const galeriGrid = document.getElementById('galeriGrid');
  const lightbox = document.getElementById('lightbox');
  const lbImg = document.getElementById('lightboxImg');
  const lbCounter = document.getElementById('lightboxCounter');
  const lbClose = document.getElementById('lightboxClose');
  const lbPrev = document.getElementById('lightboxPrev');
  const lbNext = document.getElementById('lightboxNext');
  if (!galeriGrid || !lightbox) return;

  let photos = [];
  let currentIndex = 0;

  function showPhoto(index) {
    if (!photos.length) return;
    currentIndex = (index + photos.length) % photos.length;
    lbImg.src = photos[currentIndex];
    lbCounter.textContent = `${currentIndex + 1} / ${photos.length}`;
  }

  function openLightbox(src) {
    const imgs = Array.from(galeriGrid.querySelectorAll('.galeri__track img'));
    const half = Math.ceil(imgs.length / 2);
    photos = imgs.slice(0, half).map((img) => img.getAttribute('src'));
    const idx = photos.indexOf(src);
    showPhoto(idx >= 0 ? idx : 0);
    lightbox.hidden = false;
    document.body.style.overflow = 'hidden';
  }

  function closeLightbox() {
    lightbox.hidden = true;
    document.body.style.overflow = '';
  }

  galeriGrid.addEventListener('click', (e) => {
    const img = e.target.closest('img');
    if (img) openLightbox(img.getAttribute('src'));
  });

  lbClose.addEventListener('click', closeLightbox);
  lbPrev.addEventListener('click', () => showPhoto(currentIndex - 1));
  lbNext.addEventListener('click', () => showPhoto(currentIndex + 1));
  lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox) closeLightbox();
  });
  document.addEventListener('keydown', (e) => {
    if (lightbox.hidden) return;
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowLeft') showPhoto(currentIndex - 1);
    if (e.key === 'ArrowRight') showPhoto(currentIndex + 1);
  });
})();
