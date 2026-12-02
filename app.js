document.addEventListener('DOMContentLoaded', () => {
  // 1. HERO SPLIT-SCREEN TOGGLE
  const heroStage = document.getElementById('hero-stage');
  const toggleBtn = document.getElementById('toggle-blender-btn');
  const closeBtn = document.getElementById('close-blender-btn');
  const btnLabel = document.getElementById('btn-label');
  const blenderWindow = document.getElementById('blender-window');

  function setBlenderPreview(isOpen) {
    heroStage.classList.toggle('split-active', isOpen);
    toggleBtn.setAttribute('aria-expanded', String(isOpen));
    blenderWindow.setAttribute('aria-hidden', String(!isOpen));
    btnLabel.textContent = isOpen ? 'Tutup Tampilan 3D' : '3D Models';

    setTimeout(() => {
      window.dispatchEvent(new Event('resize'));
    }, 760);
  }

  toggleBtn.addEventListener('click', () => {
    const currentlyOpen = heroStage.classList.contains('split-active');
    setBlenderPreview(!currentlyOpen);
  });

  closeBtn.addEventListener('click', () => setBlenderPreview(false));

  // 2. SCROLL-TRIGGERED POP-UP ANIMATIONS (free scrolling, no snap)
  const revealElements = document.querySelectorAll('.reveal-up');
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
        }
      });
    },
    { threshold: 0.14 }
  );

  revealElements.forEach((el) => revealObserver.observe(el));

  // 3. TOP NAV DOTS
  const slides = Array.from(document.querySelectorAll('.slide'));
  const dots = Array.from(document.querySelectorAll('.dot'));

  const slideObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const index = slides.indexOf(entry.target);
          if (index !== -1) {
            dots.forEach((d, i) => d.classList.toggle('active', i === index));
          }
        }
      });
    },
    { threshold: 0.45 }
  );

  slides.forEach((slide) => slideObserver.observe(slide));

  dots.forEach((dot) => {
    dot.addEventListener('click', () => {
      const target = document.getElementById(dot.dataset.target);
      if (target) target.scrollIntoView({ behavior: 'smooth' });
    });
  });

  // 4. PHOTO DOCUMENTATION SLIDER (8 Photos total: 4 original + 4 added)
  const photos = [
    {
      src: 'anuan rido.jpeg',
      title: 'Render 3d Model (Rido)',
      desc: 'promosi celana ecoprint dengan menampilkan model 3d yang dibuat oleh Rido'
    },
    {
      src: 'celanaDepan.jpeg',
      title: 'Tampilan Depan Celana Ecoprint',
      desc: 'Beginilah wujud penampakan celana ecoprint jika dilihat dari depan'
    },
    {
      src: 'Celanabelakang.jpeg',
      title: 'Tampilan Belakang Celana Ecoprint',
      desc: 'Beginilah wujud penampakan celana ecoprint jika dilihat dari belakang'
    },
    {
      src: 'foto.jpeg',
      title: 'Foto Dokumentasi Proses Ecoprint',
      desc: 'Foto dokumentasi proses ecoprint saat masih mendesain motif dan menata daun di atas kain'
    },
    {
      src: 'natandepan.jpeg',
      title: 'Foto Tampilan Depan Celana Ecoprint dipegang oleh Nathan',
      desc: 'Foto tampilan depan celana ecoprint dipegang oleh Nathan saat setelah selesai proses penumbukan motif daun di atas kain'
    },
    {
      src: 'natanbelakang.jpeg',
      title: 'Foto Tampilan Belakang Celana Ecoprint dipegang oleh Nathan',
      desc: 'Foto tampilan belakang celana ecoprint dipegang oleh Nathan saat setelah selesai proses penumbukan motif daun di atas kain'
    },
    {
      src: 'gagaldepan.png',
      title: 'Proses pembuatan Celana Ecoprint Percobaan Pertama (Gagal)',
      desc: 'Foto tampilan pembuatan celana ecoprint percobaan pertama'
    },
    {
      src: 'gagalbelakang.png',
      title: 'Proses pembuatan Celana Ecoprint Percobaan Pertama (Gagal)',
      desc: 'Foto tampilan pembuatan celana ecoprint percobaan pertama'
    }
  ];

  let photoIdx = 0;
  const galleryImg = document.getElementById('gallery-img');
  const photoCounter = document.getElementById('photo-counter');
  const photoTitle = document.getElementById('photo-title');
  const photoDesc = document.getElementById('photo-desc');
  const thumbsContainer = document.getElementById('gallery-thumbs');

  photos.forEach((photo, idx) => {
    const btn = document.createElement('button');
    btn.className = 'thumb-btn' + (idx === 0 ? ' active' : '');
    btn.innerHTML = `<img src="${photo.src}" alt="Thumbnail ${idx + 1}" />`;
    btn.addEventListener('click', () => updateGallery(idx));
    thumbsContainer.appendChild(btn);
  });

  function updateGallery(index) {
    photoIdx = (index + photos.length) % photos.length;
    const item = photos[photoIdx];

    galleryImg.style.opacity = '0.2';
    setTimeout(() => {
      galleryImg.src = item.src;
      photoCounter.textContent = `Photo 0${photoIdx + 1} / 0${photos.length}`;
      photoTitle.textContent = item.title;
      photoDesc.textContent = item.desc;
      galleryImg.style.opacity = '1';
    }, 150);

    document.querySelectorAll('.thumb-btn').forEach((btn, i) => {
      btn.classList.toggle('active', i === photoIdx);
    });
  }

  document.getElementById('prev-photo').addEventListener('click', () => updateGallery(photoIdx - 1));
  document.getElementById('next-photo').addEventListener('click', () => updateGallery(photoIdx + 1));
});