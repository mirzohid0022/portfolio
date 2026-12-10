/* ============================================================
   Portfolio — JavaScript
   1) Zarrachalar (particles) + sichqoncha parallaksi
   2) Scroll bo'lganda paydo bo'lish animatsiyasi (IntersectionObserver)
   3) Mobil menyu, header holati, faol menyu havolasi
   ============================================================ */

/* ---------- 1. FON: zarrachalar ---------- */
const canvas = document.getElementById('particles');
const ctx = canvas.getContext('2d');

let width = 0;
let height = 0;
let particles = [];
// Sichqoncha holati: zarrachalar shunga qarab sekin siljiydi (parallax)
const mouse = { x: 0, y: 0 };

function resizeCanvas() {
  // Ekran o'lchamiga moslab chizamiz (telefon/planshet/kompyuter)
  const ratio = window.devicePixelRatio || 1;
  width = window.innerWidth;
  height = window.innerHeight;
  canvas.width = width * ratio;
  canvas.height = height * ratio;
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  createParticles();
}

function createParticles() {
  // Kichik ekranda kamroq zarracha — telefon sekinlashmaydi
  const count = Math.min(90, Math.floor((width * height) / 16000));
  particles = Array.from({ length: count }, () => ({
    x: Math.random() * width,
    y: Math.random() * height,
    r: Math.random() * 1.8 + 0.5,          // o'lcham
    vx: (Math.random() - 0.5) * 0.22,      // tezlik
    vy: (Math.random() - 0.5) * 0.22,
    hue: Math.random() > 0.5 ? '34, 211, 238' : '139, 92, 246' // cyan yoki purple
  }));
}

function draw() {
  ctx.clearRect(0, 0, width, height);

  // Sichqoncha markazdan qanchalik uzoq bo'lsa, siljish shunchalik katta
  const offsetX = (mouse.x - width / 2) * 0.03;
  const offsetY = (mouse.y - height / 2) * 0.03;

  particles.forEach((p) => {
    // Sekin harakat
    p.x += p.vx;
    p.y += p.vy;

    // Chetga chiqsa, narigi tomondan qaytadi
    if (p.x < 0) p.x = width;
    if (p.x > width) p.x = 0;
    if (p.y < 0) p.y = height;
    if (p.y > height) p.y = 0;

    ctx.beginPath();
    ctx.arc(p.x - offsetX, p.y - offsetY, p.r, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(${p.hue}, 0.55)`;
    ctx.fill();
  });

  requestAnimationFrame(draw);
}

resizeCanvas();
draw();
window.addEventListener('resize', resizeCanvas);

/* ---------- 2. SICHQONCHA PARALLAXI: yorug'lik dog'lari ---------- */
const blobs = document.querySelectorAll('.blob');
const isTouch = window.matchMedia('(hover: none)').matches;

window.addEventListener('mousemove', (e) => {
  mouse.x = e.clientX;
  mouse.y = e.clientY;

  if (isTouch) return;
  const dx = (e.clientX / window.innerWidth - 0.5) * 40;
  const dy = (e.clientY / window.innerHeight - 0.5) * 40;
  blobs.forEach((blob, i) => {
    const power = i === 0 ? 1 : -1; // dog'lar qarama-qarshi tomonga siljiydi
    blob.style.transform = `translate(${dx * power}px, ${dy * power}px)`;
  });
});

/* ---------- 3. SCROLL ANIMATSIYASI ---------- */
// IntersectionObserver — element ekranga kirganda "visible" klassini qo'shadi
const revealItems = document.querySelectorAll('.reveal');

const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const item = entry.target;
      // Bir guruhdagi kartochkalar navbat bilan chiqadi
      const index = [...item.parentElement.children].indexOf(item);
      item.style.transitionDelay = `${Math.min(index, 5) * 80}ms`;
      item.classList.add('visible');
      revealObserver.unobserve(item); // bir marta ko'rinsa yetarli
    });
  },
  { threshold: 0.15, rootMargin: '0px 0px -60px 0px' }
);

revealItems.forEach((item) => revealObserver.observe(item));

/* ---------- 4. HEADER HOLATI ---------- */
const header = document.getElementById('header');
function updateHeader() {
  header.classList.toggle('scrolled', window.scrollY > 30);
}
updateHeader();
window.addEventListener('scroll', updateHeader, { passive: true });

/* ---------- 5. MOBIL MENYU ---------- */
const menuToggle = document.getElementById('menuToggle');
const nav = document.getElementById('nav');

function closeMenu() {
  nav.classList.remove('open');
  menuToggle.setAttribute('aria-expanded', 'false');
  menuToggle.innerHTML = '<i class="fa-solid fa-bars"></i>';
}

menuToggle.addEventListener('click', () => {
  const isOpen = nav.classList.toggle('open');
  menuToggle.setAttribute('aria-expanded', String(isOpen));
  menuToggle.innerHTML = isOpen
    ? '<i class="fa-solid fa-xmark"></i>'
    : '<i class="fa-solid fa-bars"></i>';
});

// Havola bosilganda menyu yopiladi
nav.querySelectorAll('.nav-link').forEach((link) => {
  link.addEventListener('click', closeMenu);
});

/* ---------- 6. FAOl MENYU HAVOLASI (scroll paytida) ---------- */
const sections = document.querySelectorAll('section[id]');
const navLinks = document.querySelectorAll('.nav-link');

const navObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      navLinks.forEach((link) => {
        link.classList.toggle(
          'active',
          link.getAttribute('href') === `#${entry.target.id}`
        );
      });
    });
  },
  { rootMargin: '-45% 0px -50% 0px' }
);

sections.forEach((section) => navObserver.observe(section));
