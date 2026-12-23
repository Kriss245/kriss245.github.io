// Tahun otomatis di footer
document.getElementById('year').textContent = new Date().getFullYear();

// Menu navigasi responsif
const toggle = document.getElementById('menuToggle');
const nav = document.getElementById('nav');

toggle.addEventListener('click', () => {
  const open = nav.classList.toggle('open');
  toggle.classList.toggle('open', open);
  toggle.setAttribute('aria-expanded', open);
});

nav.querySelectorAll('a').forEach(link => {
  link.addEventListener('click', () => {
    nav.classList.remove('open');
    toggle.classList.remove('open');
    toggle.setAttribute('aria-expanded', 'false');
  });
});

// Menu aktif = menu yang terakhir diklik
const navLinks = document.querySelectorAll('.nav a');

const setActive = target => {
  navLinks.forEach(a => a.classList.toggle('active', a === target));
};

// Klik: langsung pindahkan bold dan garis, sebelum halaman berpindah
navLinks.forEach(a => a.addEventListener('click', () => setActive(a)));

// Landing page: saat dibuka dengan #kontak atau #beranda, tandai menu yang sesuai
const path = window.location.pathname;
if ((path === '/' || path.endsWith('/index.html')) && location.hash) {
  const target = [...navLinks].find(a => a.getAttribute('href').endsWith(location.hash));
  if (target) setActive(target);
}

// Slider Sertifikat: Auto-scroll + Drag + Swipe
document.addEventListener('DOMContentLoaded', () => {
  const slider = document.querySelector('.certificate-slider');
  if (!slider) return;

  const track = slider.querySelector('.certificate-track');
  if (!track) return;

  // Gandakan konten untuk infinite loop
  track.innerHTML += track.innerHTML;

  const speed = 0.6;

  let paused = false;
  let isDown = false;
  let startX = 0;
  let startScroll = 0;
  let moved = false;
  let resumeTimer;
  let animationId;

  // Auto-scroll
  function loop() {
    const half = track.scrollWidth / 2;

    if (!paused && !isDown && half > 0) {
      slider.scrollLeft += speed;

      if (slider.scrollLeft >= half) {
        slider.scrollLeft -= half;
      }
    }

    animationId = requestAnimationFrame(loop);
  }

  animationId = requestAnimationFrame(loop);

  // Hentikan sementara auto-scroll
  function pauseAutoScroll() {
    paused = true;
    clearTimeout(resumeTimer);
  }

  // Jalankan kembali setelah interaksi selesai
  function resumeAutoScroll() {
    clearTimeout(resumeTimer);

    resumeTimer = setTimeout(() => {
      if (!isDown) {
        paused = false;
      }
    }, 1500);
  }

  // Mulai drag / swipe
  function startDrag(e) {
    if (e.pointerType === 'mouse' && e.button !== 0) return;

    pauseAutoScroll();

    isDown = true;
    moved = false;

    startX = e.clientX;
    startScroll = slider.scrollLeft;

    slider.classList.add('dragging');

    if (e.pointerType === 'mouse') {
      slider.setPointerCapture(e.pointerId);
    }
  }

  // Gerakkan slider
  function moveDrag(e) {
    if (!isDown) return;

    const dx = e.clientX - startX;

    if (Math.abs(dx) > 5) {
      moved = true;
    }

    if (moved) {
      slider.scrollLeft = startScroll - dx;
    }
  }

  // Selesaikan drag / swipe
  function endDrag() {
    if (!isDown) return;

    isDown = false;

    slider.classList.remove('dragging');

    resumeAutoScroll();
  }

  // Pointer Events untuk mouse dan touchscreen
  slider.addEventListener('pointerdown', startDrag);
  slider.addEventListener('pointermove', moveDrag);
  slider.addEventListener('pointerup', endDrag);
  slider.addEventListener('pointercancel', endDrag);
  slider.addEventListener('lostpointercapture', endDrag);

  // Pause saat mouse berada di atas slider
  slider.addEventListener('mouseenter', pauseAutoScroll);
  slider.addEventListener('mouseleave', () => {
    if (!isDown) {
      resumeAutoScroll();
    }
  });

  // Cegah klik setelah drag
  slider.addEventListener('click', e => {
    if (moved) {
      e.preventDefault();
      e.stopPropagation();
      moved = false;
    }
  }, true);
});

// Transisi halus saat pindah halaman
document.querySelectorAll('a[href]').forEach(link => {
  const url = new URL(link.href, window.location.href);

  const samePage =
    url.pathname === window.location.pathname && url.hash !== '';

  // Lewati: anchor satu halaman, email, link luar, tab baru
  if (
    samePage ||
    link.getAttribute('href').startsWith('#') ||
    link.protocol === 'mailto:' ||
    link.target === '_blank' ||
    url.hostname !== window.location.hostname
  ) return;

  link.addEventListener('click', e => {
    e.preventDefault();
    document.body.classList.add('page-leave');
    setTimeout(() => { window.location.href = link.href; }, 300);
  });
});

window.addEventListener('pageshow', e => {
  if (e.persisted) document.body.classList.remove('page-leave');
});

// Tombol kembali ke atas
const backToTop = document.getElementById('backToTop');

if (backToTop) {
  window.addEventListener('scroll', () => {
    backToTop.classList.toggle('show', window.scrollY > 300);
  });

  backToTop.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}

// Highlight menu aktif saat scroll
const sections = document.querySelectorAll('main section[id]');
const links = document.querySelectorAll('.nav a');

const spy = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      links.forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + entry.target.id));
    }
  });
}, { rootMargin: '-45% 0px -50% 0px' });

sections.forEach(s => spy.observe(s));

// Animasi muncul saat scroll
const reveal = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      reveal.unobserve(entry.target);
    }
  });
}, { threshold: 0.15 });

document.querySelectorAll('.reveal').forEach(el => reveal.observe(el));

// Popup gambar: buka saat diklik, tutup hanya dengan tombol X
const lightbox = document.getElementById('lightbox');

if (lightbox) {
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxClose = document.getElementById('lightboxClose');

  const show = img => {
    lightboxImg.src = img.src;
    lightboxImg.alt = img.alt;
    lightbox.classList.add('open');
    lightbox.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  };

  const hide = () => {
    lightbox.classList.remove('open');
    lightbox.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  };

  document.addEventListener('click', e => {
    const img = e.target.closest('.gcard img, .certificate-item img, .cert-thumb img, .card-thumb img');
    if (img) show(img);
  });

  if (lightboxClose) lightboxClose.addEventListener('click', hide);
}

// Popup video: buka saat tombol diklik, tutup dengan tombol X
const videoModal = document.getElementById('videoModal');

if (videoModal) {
  const videoFrame = document.getElementById('videoFrame');
  const videoClose = document.getElementById('videoClose');

  const openVideo = url => {
    videoFrame.src = url;
    videoModal.classList.add('open');
    videoModal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  };

  const closeVideo = () => {
    videoModal.classList.remove('open');
    videoModal.setAttribute('aria-hidden', 'true');
    videoFrame.src = '';              
    document.body.style.overflow = '';
  };

  document.querySelectorAll('[data-video]').forEach(btn => {
    btn.addEventListener('click', () => openVideo(btn.dataset.video));
  });

  videoClose.addEventListener('click', closeVideo);
}

// Filter Berdasarkan Kategori Sertifikat
document.addEventListener('DOMContentLoaded', () => {
  const bar = document.getElementById('filterBar');
  const cards = document.querySelectorAll('.cert-card');

  // Pastikan elemen filter tersedia
  if (!bar) {
    console.error('Elemen #filterBar tidak ditemukan!');
    return;
  }

  // Daftar kategori utama
  const categories = [
    { id: 'all', name: 'All' },
    { id: 'sertifikasi', name: 'Sertifikasi' },
    { id: 'akademik', name: 'Akademik & Bahasa' },
    { id: 'magang', name: 'Magang & Kepanitiaan' },
    { id: 'pelatihan', name: 'Pelatihan & Workshop' },
    { id: 'seminar', name: 'Seminar & Webinar' }
  ];

  // Buat tombol filter
  categories.forEach(cat => {
    const btn = document.createElement('button');

    btn.type = 'button';
    btn.className = 'filter-btn' + (cat.id === 'all' ? ' active' : '');
    btn.textContent = cat.name;
    btn.dataset.filter = cat.id;

    bar.appendChild(btn);
  });

  // Filter saat diklik
  bar.addEventListener('click', e => {
    const btn = e.target.closest('.filter-btn');

    if (!btn || btn.classList.contains('active')) return;

    bar.querySelectorAll('.filter-btn').forEach(b => {
      b.classList.remove('active');
    });

    btn.classList.add('active');

    cards.forEach(card => {
      const show =
        btn.dataset.filter === 'all' ||
        card.dataset.category === btn.dataset.filter;

      card.classList.remove('filter-enter');
      card.classList.toggle('hide', !show);

      if (show) {
        void card.offsetWidth;
        card.classList.add('filter-enter');
      }
    });
  });
});

// Zoom layar gambar saat klik di sertifikat
const certificateItems = document.querySelectorAll('.certificate-item img');
const popup = document.querySelector('.certificate-popup');
const popupImage = popup.querySelector('img');
const closePopup = document.querySelector('.popup-close');

certificateItems.forEach(img => {
  img.addEventListener('click', () => {
    popupImage.src = img.src;
    popup.classList.add('active');
  });
});

closePopup.addEventListener('click', () => {
  popup.classList.remove('active');
});

popup.addEventListener('click', e => {
  if (e.target === popup) {
    popup.classList.remove('active');
  }
});

// Form kontak: membuka aplikasi email
document.getElementById('contactForm').addEventListener('submit', e => {
  e.preventDefault();
  const nama = document.getElementById('nama').value;
  const email = document.getElementById('email').value;
  const pesan = document.getElementById('pesan').value;
  const subject = encodeURIComponent('Pesan dari ' + nama);
  const body = encodeURIComponent(pesan + '\n\nDari: ' + nama + ' (' + email + ')');
  window.location.href = 'mailto:kristianabel20@gmail.com?subject=' + subject + '&body=' + body;
});