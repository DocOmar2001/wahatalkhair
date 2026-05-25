/* ===== Shared JS for all pages ===== */

// --- Navbar Scroll Effect ---
function initNavbar() {
  const navbar = document.querySelector('.navbar');
  if (!navbar || navbar.classList.contains('navbar-solid')) return;

  window.addEventListener('scroll', () => {
    if (window.scrollY > 60) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  });
}

// --- Mobile Menu ---
function initMobileMenu() {
  const toggleBtn = document.getElementById('menuToggle');
  const mobileMenu = document.getElementById('mobileMenu');
  const closeBtn = document.getElementById('menuClose');
  if (!toggleBtn || !mobileMenu) return;

  toggleBtn.addEventListener('click', () => {
    mobileMenu.classList.add('active');
    document.body.style.overflow = 'hidden';
  });

  function closeMenu() {
    mobileMenu.classList.remove('active');
    document.body.style.overflow = '';
  }

  if (closeBtn) closeBtn.addEventListener('click', closeMenu);

  mobileMenu.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', closeMenu);
  });
}

// --- Scroll Reveal (Intersection Observer) ---
function initScrollReveal() {
  const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
  };

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, observerOptions);

  document.querySelectorAll('.fade-up').forEach(el => observer.observe(el));
}

// --- Auto-playing Carousel (Hero / Detail Gallery) ---
function initCarousel(containerId, options = {}) {
  const container = document.getElementById(containerId);
  if (!container) return null;

  const track = container.querySelector('.carousel-track');
  const slides = container.querySelectorAll('.carousel-slide');
  const dotsContainer = container.querySelector('.carousel-dots');
  const prevBtn = container.querySelector('.carousel-prev');
  const nextBtn = container.querySelector('.carousel-next');

  if (!track || slides.length === 0) return null;

  let currentIndex = 0;
  const total = slides.length;
  const interval = options.interval || 4000;
  let autoplayTimer = null;

  // Build dots
  if (dotsContainer) {
    dotsContainer.innerHTML = '';
    for (let i = 0; i < total; i++) {
      const dot = document.createElement('button');
      dot.className = `carousel-dot ${i === 0 ? 'active' : ''}`;
      dot.setAttribute('aria-label', `Slide ${i + 1}`);
      dot.addEventListener('click', () => goTo(i));
      dotsContainer.appendChild(dot);
    }
  }

  function updateDots() {
    if (!dotsContainer) return;
    dotsContainer.querySelectorAll('.carousel-dot').forEach((d, i) => {
      d.classList.toggle('active', i === currentIndex);
    });
  }

  function goTo(index) {
    currentIndex = (index + total) % total;
    track.style.transform = `translateX(${currentIndex * 100}%)`;
    updateDots();
  }

  function next() { goTo(currentIndex + 1); }
  function prev() { goTo(currentIndex - 1); }

  function startAutoplay() {
    stopAutoplay();
    autoplayTimer = setInterval(next, interval);
  }

  function stopAutoplay() {
    if (autoplayTimer) clearInterval(autoplayTimer);
  }

  if (nextBtn) nextBtn.addEventListener('click', () => { next(); startAutoplay(); });
  if (prevBtn) prevBtn.addEventListener('click', () => { prev(); startAutoplay(); });

  // Touch / Swipe Support
  let startX = 0;
  let isDragging = false;

  track.addEventListener('touchstart', (e) => {
    startX = e.touches[0].clientX;
    isDragging = true;
    stopAutoplay();
  }, { passive: true });

  track.addEventListener('touchend', (e) => {
    if (!isDragging) return;
    const diffX = startX - e.changedTouches[0].clientX;
    if (Math.abs(diffX) > 50) {
      if (diffX > 0) prev(); // RTL: swipe left = previous
      else next();
    }
    isDragging = false;
    startAutoplay();
  }, { passive: true });

  startAutoplay();

  return { goTo, next, prev, startAutoplay, stopAutoplay };
}

// --- Contract Modal ---
function initContractModal() {
  const openBtns = document.querySelectorAll('[data-open-contract]');
  const modal = document.getElementById('contractModal');
  const closeBtn = modal ? modal.querySelector('.modal-close') : null;

  if (!modal || openBtns.length === 0) return;

  openBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      modal.classList.add('active');
      document.body.style.overflow = 'hidden';
    });
  });

  function closeModal() {
    modal.classList.remove('active');
    document.body.style.overflow = '';
  }

  if (closeBtn) closeBtn.addEventListener('click', closeModal);

  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeModal();
  });
}

// --- Tabs ---
function initTabs() {
  const tabBtns = document.querySelectorAll('.tab-btn');
  const tabContents = document.querySelectorAll('.tab-content');

  if (tabBtns.length === 0) return;

  tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const target = btn.getAttribute('data-tab');

      tabBtns.forEach(b => b.classList.remove('active'));
      tabContents.forEach(c => c.classList.remove('active'));

      btn.classList.add('active');
      const targetEl = document.getElementById(target);
      if (targetEl) targetEl.classList.add('active');
    });
  });
}

// --- Filter System (Listings Page) ---
function initFilters() {
  const filterBtns = document.querySelectorAll('.filter-chip');
  const landCards = document.querySelectorAll('.land-card[data-type]');

  if (filterBtns.length === 0) return;

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const filterGroup = btn.getAttribute('data-filter-group');
      const filterVal = btn.getAttribute('data-filter');

      // Toggle active within group
      document.querySelectorAll(`.filter-chip[data-filter-group="${filterGroup}"]`).forEach(b => {
        b.classList.remove('active');
      });
      btn.classList.add('active');

      applyFilters();
    });
  });

  function applyFilters() {
    const activeType = document.querySelector('.filter-chip[data-filter-group="type"].active');
    const activeIrrigation = document.querySelector('.filter-chip[data-filter-group="irrigation"].active');

    const typeVal = activeType ? activeType.getAttribute('data-filter') : 'all';
    const irrigationVal = activeIrrigation ? activeIrrigation.getAttribute('data-filter') : 'all';

    landCards.forEach(card => {
      const cardType = card.getAttribute('data-type');
      const cardIrrigation = card.getAttribute('data-irrigation');

      const matchType = (typeVal === 'all' || cardType === typeVal);
      const matchIrrigation = (irrigationVal === 'all' || cardIrrigation === irrigationVal);

      if (matchType && matchIrrigation) {
        card.style.display = '';
        card.style.animation = 'fadeInTab 0.4s ease';
      } else {
        card.style.display = 'none';
      }
    });
  }
}

// --- Infinite Gallery Duplication ---
function initInfiniteGallery() {
  const galleries = document.querySelectorAll('.infinite-gallery-track');
  galleries.forEach(track => {
    // Clone children once for seamless loop
    const children = Array.from(track.children);
    children.forEach(child => {
      const clone = child.cloneNode(true);
      track.appendChild(clone);
    });
  });
}

// --- Counter Animation ---
function initCounters() {
  const counters = document.querySelectorAll('[data-count]');
  if (counters.length === 0) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const el = entry.target;
        const target = parseInt(el.getAttribute('data-count'));
        const suffix = el.getAttribute('data-suffix') || '';
        animateCounter(el, target, suffix);
        observer.unobserve(el);
      }
    });
  }, { threshold: 0.5 });

  counters.forEach(c => observer.observe(c));
}

function animateCounter(el, target, suffix) {
  let current = 0;
  const duration = 2000;
  const step = Math.ceil(target / (duration / 16));

  function update() {
    current += step;
    if (current >= target) {
      current = target;
      el.textContent = current.toLocaleString('ar-EG') + suffix;
      return;
    }
    el.textContent = current.toLocaleString('ar-EG') + suffix;
    requestAnimationFrame(update);
  }
  requestAnimationFrame(update);
}

// --- Lands Data for Dynamic Hydration ---
const landsData = {
  1: {
    title: "أرض بيضاء مميزة للاستصلاح — ٥ فدان",
    type: "white",
    typeName: "أرض بيضاء",
    typeEmoji: "🏜️",
    irrigation: "flood",
    irrigationName: "ري غمر",
    irrigationEmoji: "🌊",
    area: 5,
    price: 50000,
    specs: ["💧 ملوحة ٢٥٠ ppm", "🌱 تربة رملية خصبة", "📐 مستوية ٩٠٪"],
    images: ["./landpics/1.jpeg", "./landpics/2.jpeg", "./landpics/4.jpeg"],
    soil: "تربة رملية خصبة مستوية بنسبة ٩٠٪ ومثالية للمشاريع الزراعية المتنوعة",
    pump: "متاح حفر بئر وتجهيز مضخة غاطسة وطاقة شمسية حسب الطلب وبأفضل المواصفات",
    waterDepth: "مياه عذبة على عمق ٢٥ متر فقط بملوحة ٢٥٠ جزء في المليون"
  },
  2: {
    title: "أرض زراعية مجهزة ببئر — ١٠ فدان",
    type: "well",
    typeName: "أرض + بئر",
    typeEmoji: "💧",
    irrigation: "flood",
    irrigationName: "ري غمر",
    irrigationEmoji: "🌊",
    area: 10,
    price: 60000,
    specs: ["💧 بئر جاهز ٥٠ حصان", "🌊 ري غمر", "📄 عقد تمليك رسمي"],
    images: ["./landpics/3.jpeg", "./landpics/7.jpeg", "./landpics/10.jpeg"],
    soil: "تربة رملية ممتازة خصبة مستوية بالكامل بنسبة ٩٠٪ ومجهزة للزراعة فورا",
    pump: "بئر جوفي مجهز بمضخة غاطس ٥٠ حصان جاهز للتشغيل والري الفوري",
    waterDepth: "بئر جوفي عذب على عمق ٢٥ متر بملوحة ممتازة ٢٥٠ جزء في المليون"
  },
  3: {
    title: "مزرعة نخيل منتجة متكاملة — ٨ فدان",
    type: "palm",
    typeName: "مزرعة نخيل",
    typeEmoji: "🌴",
    irrigation: "drip",
    irrigationName: "ري تنقيط",
    irrigationEmoji: "💧",
    area: 8,
    price: 85000,
    specs: ["🌴 نخيل صعيدي ومجدول", "💧 شبكة ري تنقيط", "☀️ طاقة شمسية"],
    images: ["./landpics/5.jpeg", "./landpics/8.jpeg", "./landpics/14.jpeg"],
    soil: "تربة رملية عالية الخصوبة مجهزة ومستصلحة بالكامل ومزروعة بأفضل أنواع النخيل",
    pump: "بئر جوفي غاطس ٥٠ حصان يعمل بنظام الطاقة الشمسية المتكاملة والنظيفة",
    waterDepth: "مياه جوفية عذبة فائقة الجودة على عمق ٢٥ متر وملوحة ٢٥٠ ppm"
  },
  4: {
    title: "أرض بيضاء واسعة للاستصلاح — ٢٠ فدان",
    type: "white",
    typeName: "أرض بيضاء",
    typeEmoji: "🏜️",
    irrigation: "drip",
    irrigationName: "ري تنقيط",
    irrigationEmoji: "💧",
    area: 20,
    price: 48000,
    specs: ["📐 مساحة واسعة للاستصلاح", "💧 ري تنقيط جاهز", "📄 تقسيط ٧ سنوات"],
    images: ["./landpics/9.jpeg", "./landpics/11.jpeg", "./landpics/12.jpeg"],
    soil: "تربة رملية بكر خصبة ومستوية وصالحة لجميع الزراعات والمحاصيل والنخيل",
    pump: "متاح تجهيز شبكة ري تنقيط حديثة وربطها بالبئر الجوفي حسب الرغبة",
    waterDepth: "خزان مائي جوفي غني على عمق ٢٥ متر بمياه عذبة ٢٥٠ جزء في المليون"
  },
  5: {
    title: "أرض مجهزة ببئر وشبكة ري — ١٥ فدان",
    type: "well",
    typeName: "أرض + بئر",
    typeEmoji: "💧",
    irrigation: "drip",
    irrigationName: "ري تنقيط",
    irrigationEmoji: "💧",
    area: 15,
    price: 65000,
    specs: ["💧 بئر جوفي حديث", "🌱 تربة رملية خصبة", "💧 ري تنقيط"],
    images: ["./landpics/10.jpeg", "./landpics/13.jpeg", "./landpics/15.jpeg"],
    soil: "تربة رملية خصبة بنسبة استواء ٩٠٪ مجهزة بالكامل لتركيب شبكات التنقيط الحديثة",
    pump: "بئر جوفي خاص مجهز بغاطس ٥٠ حصان يخدم شبكة ري تنقيط متكاملة وموفرة",
    waterDepth: "مصدر مياه جوفية عذب ونقي بعمق ٢٥ متر وملوحة ٢٥٠ جزء في المليون"
  },
  6: {
    title: "مزرعة نخيل صعيدي منتجة — ١٢ فدان",
    type: "palm",
    typeName: "مزرعة نخيل",
    typeEmoji: "🌴",
    irrigation: "flood",
    irrigationName: "ري غمر",
    irrigationEmoji: "🌊",
    area: 12,
    price: 75000,
    specs: ["🌴 نخيل صعيدي مثمر", "🌊 ري غمر مجهز", "📄 عقد تمليك رسمي"],
    images: ["./landpics/14.jpeg", "./landpics/16.jpeg", "./landpics/17.jpeg"],
    soil: "تربة رملية طميية عالية الخصوبة مجهزة لزراعة النخيل وإنتاجه الفوري والمثمر",
    pump: "بئر جوفي مجهز بمضخة غاطس ٥٠ حصان لري الغمر ويخدم المزرعة بالكامل بكفاءة",
    waterDepth: "مياه جوفية عذبة على عمق ٢٥ متر فقط وبملوحة ٢٥٠ جزء في المليون"
  },
  7: {
    title: "أرض بيضاء ممتازة للمحاصيل — ٣٠ فدان",
    type: "white",
    typeName: "أرض بيضاء",
    typeEmoji: "🏜️",
    irrigation: "flood",
    irrigationName: "ري غمر",
    irrigationEmoji: "🌊",
    area: 30,
    price: 45000,
    specs: ["📐 مساحة ٣٠ فدان", "🌊 ري غمر ممهد", "🌱 تربة رملية مستوية"],
    images: ["./landpics/16.jpeg", "./landpics/18.jpeg", "./landpics/19.jpeg"],
    soil: "تربة رملية خصبة ممتازة ومستوية بنسبة ٩٠٪، مثالية لمحاصيل البرسيم والنباتات العلفية",
    pump: "إمكانية حفر بئر مخصص أو الاشتراك في بئر جوفي عملاق لري الغمر حسب مساحة المشروع",
    waterDepth: "خزان مائي عذب وفير على عمق ٢٥ متر وبدرجة ملوحة ممتازة ٢٥٠ ppm"
  },
  8: {
    title: "أرض بالبئر والطاقة الشمسية — ٢٥ فدان",
    type: "well",
    typeName: "أرض + بئر",
    typeEmoji: "💧",
    irrigation: "drip",
    irrigationName: "ري تنقيط",
    irrigationEmoji: "💧",
    area: 25,
    price: 70000,
    specs: ["☀️ طاقة شمسية متكاملة", "💧 بئر + ري تنقيط", "📐 ٢٥ فدان"],
    images: ["./landpics/18.jpeg", "./landpics/19.jpeg", "./landpics/20.jpeg"],
    soil: "تربة رملية خصبة مستصلحة ومجهزة بالكامل بشبكة ري تنقيط حديثة وعالية الكفاءة",
    pump: "بئر جوفي خاص مجهز بمضخة غاطس ٥٠ حصان تعمل بالطاقة الشمسية النظيفة بالكامل",
    waterDepth: "خزان جوفي بمياه عذبة نقية على عمق ٢٥ متر بملوحة ٢٥٠ جزء في المليون فقط"
  },
  9: {
    title: "مزرعة نخيل مجدول فاخر — ٦ فدان",
    type: "palm",
    typeName: "مزرعة نخيل",
    typeEmoji: "🌴",
    irrigation: "drip",
    irrigationName: "ري تنقيط",
    irrigationEmoji: "💧",
    area: 6,
    price: 95000,
    specs: ["🌴 نخيل مجدول فاخر", "💧 ري تنقيط حديث", "🌱 عائد إنتاجي فوري"],
    images: ["./landpics/20.jpeg", "./landpics/2.jpeg", "./landpics/5.jpeg"],
    soil: "تربة رملية خصبة مستصلحة ومجهزة بالكامل لزراعة أفخر وأجود أنواع نخيل المجدول المثمر",
    pump: "بئر مجهز بغاطس ومحطة طاقة شمسية لري التنقيط الحديث عالي الكفاءة والموفر للمياه",
    waterDepth: "مياه عذبة فائقة الجودة على عمق ٢٥ متر وملوحة مثالية ٢٥٠ جزء في المليون"
  }
};

// --- Dynamic Detail Page Hydration ---
function initDetailDynamic() {
  const urlParams = new URLSearchParams(window.location.search);
  const landId = parseInt(urlParams.get('id')) || 1; // Default to ID 1 if not provided
  const land = landsData[landId];

  if (!land || !document.getElementById('detailTitle')) return;

  // 1. Update breadcrumb
  const breadcrumb = document.getElementById('breadcrumbCurrent');
  if (breadcrumb) breadcrumb.textContent = land.title;

  // 2. Update main title
  const titleEl = document.getElementById('detailTitle');
  if (titleEl) titleEl.textContent = land.title;

  // 3. Update badges
  const badgesEl = document.getElementById('detailBadges');
  if (badgesEl) {
    badgesEl.innerHTML = `
      <span class="spec-badge">${land.typeEmoji} ${land.typeName}</span>
      <span class="spec-badge">${land.irrigationEmoji} ${land.irrigationName}</span>
      <span class="spec-badge">💧 ملوحة ٢٥٠ ppm</span>
      <span class="spec-badge">📐 المساحة: ${land.area} فدان</span>
    `;
  }

  // 4. Update large pricing block
  const priceBigEl = document.getElementById('detailPriceBig');
  if (priceBigEl) priceBigEl.textContent = land.price.toLocaleString('ar-EG');
  const priceSubEl = document.getElementById('detailPriceSub');
  if (priceSubEl) {
    const totalVal = land.price * land.area;
    priceSubEl.textContent = `الفدان = ٤,٢٠٠ متر مربع — إجمالي السعر: ${totalVal.toLocaleString('ar-EG')} ج.م`;
  }

  // 5. Update carousel track with images
  const track = document.querySelector('#detailCarousel .carousel-track');
  if (track) {
    track.innerHTML = land.images.map((img, i) => `
      <div class="carousel-slide">
        <img src="${img}" class="w-full h-[350px] md:h-[500px] object-cover" alt="${land.title} - منظر ${i + 1}">
      </div>
    `).join('');
  }

  // 6. Update sticky sidebar price card
  const sidebarPrice = document.getElementById('sidebarPrice');
  if (sidebarPrice) {
    sidebarPrice.innerHTML = `${land.price.toLocaleString('ar-EG')} <span class="text-lg font-bold">ج.م / فدان</span>`;
  }
  const sidebarArea = document.getElementById('sidebarArea');
  if (sidebarArea) sidebarArea.textContent = `${land.area} فدان`;
  const sidebarTotal = document.getElementById('sidebarTotal');
  if (sidebarTotal) {
    const totalVal = land.price * land.area;
    sidebarTotal.textContent = `${totalVal.toLocaleString('ar-EG')} ج.م`;
  }
  const sidebarSoil = document.getElementById('sidebarSoil');
  if (sidebarSoil) sidebarSoil.textContent = land.typeName;
  const sidebarIrrigation = document.getElementById('sidebarIrrigation');
  if (sidebarIrrigation) sidebarIrrigation.textContent = land.irrigationName;

  // 7. Update technical tabs details
  const specSoil = document.getElementById('specSoil');
  if (specSoil) specSoil.textContent = land.soil;
  const specPump = document.getElementById('specPump');
  if (specPump) specPump.textContent = land.pump;
  const specWater = document.getElementById('specWater');
  if (specWater) specWater.textContent = land.waterDepth;

  // 8. Update WhatsApp message links
  const waMsg = encodeURIComponent(`مرحباً واحات الخير، أود الاستفسار عن: ${land.title} (مساحة ${land.area} فدان بسعر ${land.price.toLocaleString('ar-EG')} ج.م للفدان)`);
  const waLinks = document.querySelectorAll('a[href^="https://wa.me/"]');
  waLinks.forEach(link => {
    link.href = `https://wa.me/201033195330?text=${waMsg}`;
  });
}

// --- Init All ---
document.addEventListener('DOMContentLoaded', () => {
  initNavbar();
  initMobileMenu();
  initScrollReveal();
  initContractModal();
  initTabs();
  initFilters();
  initInfiniteGallery();
  initCounters();
  initDetailDynamic();
});
