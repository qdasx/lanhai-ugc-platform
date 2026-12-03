// == Navbar ==
const navbar = document.getElementById('navbar');
const navMenu = document.getElementById('navMenu');
const hamburger = document.getElementById('hamburger');
const navLinks = document.querySelectorAll('.nav-link');

window.addEventListener('scroll', () => {
  navbar.classList.toggle('scrolled', window.scrollY > 80);
  document.getElementById('progressBar').style.width = (window.scrollY / (document.body.scrollHeight - window.innerHeight)) * 100 + '%';
});

hamburger.addEventListener('click', () => {
  hamburger.classList.toggle('active');
  navMenu.classList.toggle('open');
});

navLinks.forEach(link => {
  link.addEventListener('click', () => {
    navLinks.forEach(l => l.classList.remove('active'));
    link.classList.add('active');
    hamburger.classList.remove('active');
    navMenu.classList.remove('open');
  });
});

const sections = document.querySelectorAll('section[id]');
window.addEventListener('scroll', () => {
  let current = '';
  sections.forEach(s => {
    if (window.scrollY >= s.offsetTop - 200) current = s.id;
  });
  navLinks.forEach(l => {
    l.classList.toggle('active', l.getAttribute('href') === '#' + current);
  });
});

// == Apply site settings (siteName etc.) from DB ==
async function applySettings() {
  try {
    const s = await DB.getSettings();
    if (!s || !s.siteName) return;
    const name = s.siteName.trim();
    if (!name) return;
    const defaultName = '澜海纵横';

    const replaceName = el => {
      if (!el) return;
      const before = el.textContent;
      const after = before.split(defaultName).join(name);
      if (after !== before) el.textContent = after;
    };

    replaceName(document.querySelector('title'));
    document.querySelectorAll('.logo-text').forEach(replaceName);
    document.querySelectorAll('#join .section-title').forEach(replaceName);
    document.querySelectorAll('#about .section-title').forEach(replaceName);
    document.querySelectorAll('#cta strong').forEach(replaceName);
    document.querySelectorAll('.footer-brand p').forEach(replaceName);
    document.querySelectorAll('.footer-bottom span:first-child').forEach(replaceName);
  } catch (e) { /* offline fallback: keep hardcoded name */ }
}
applySettings();

// == Particles ==
const particlesContainer = document.getElementById('particles');
for (let i = 0; i < 30; i++) {
  const p = document.createElement('div');
  p.className = 'hero-particle';
  p.style.left = Math.random() * 100 + '%';
  p.style.width = p.style.height = (2 + Math.random() * 4) + 'px';
  p.style.animationDuration = (10 + Math.random() * 20) + 's';
  p.style.animationDelay = (Math.random() * 15) + 's';
  particlesContainer.appendChild(p);
}

// == Animated Highlight ==
const phrases = [
  "被世界看见", "日出千单", "变成爆款", "疯狂出单",
  "赚美金", "被疯抢", "全球热卖", "变成大卖",
  "流量暴涨", "订单爆了",
];
let phraseIdx = 0;
const highlightEl = document.querySelector('.hero-title .highlight');
if (highlightEl) {
  setInterval(() => {
    phraseIdx = (phraseIdx + 1) % phrases.length;
    const oldText = highlightEl.textContent;
    const newText = phrases[phraseIdx];
    let step = 0;
    const maxLen = Math.max(oldText.length, newText.length);
    const interval = setInterval(() => {
      let result = '';
      for (let i = 0; i < maxLen; i++) {
        if (i < step) { result += newText[i] || ''; }
        else if (i < oldText.length) {
          const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz中文出海爆款赚美金大卖';
          result += chars[Math.floor(Math.random() * chars.length)];
        }
      }
      highlightEl.textContent = result;
      step++;
      if (step > maxLen) { clearInterval(interval); highlightEl.textContent = newText; }
    }, 60);
  }, 3000);
}

// == Counter ==
function animateCounters() {
  document.querySelectorAll('.stat-number[data-count]').forEach(el => {
    const target = parseInt(el.dataset.count);
    let current = 0;
    const step = Math.ceil(target / 50);
    const timer = setInterval(() => {
      current += step;
      if (current >= target) { current = target; clearInterval(timer); }
      el.textContent = target >= 1000 ? (current >= 1000 ? current + '+' : current) : current + (target === 99 ? '%' : '+');
    }, 25);
  });
}
const counterObserver = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (e.isIntersecting) { animateCounters(); counterObserver.disconnect(); }
  });
}, { threshold: .5 });
const heroStats = document.getElementById('heroStats');
if (heroStats) counterObserver.observe(heroStats);

// == Render Functions (async) ==
async function renderCases() {
  const grid = document.getElementById('casesGrid');
  const cases = await DB.getCases();
  grid.innerHTML = cases.map(c => `
    <div class="case-card reveal" ${c.video ? `onclick="playVideo('${c.video}')"` : ''}>
      <div class="overlay"><div class="play-btn">&#x25B6;</div></div>
      <img src="${c.photo}" alt="${c.name}" class="thumb" loading="lazy" onerror="this.style.display='none'">
      <div class="body">
        <div class="name">${c.name}</div>
        <div class="meta">${c.country ? c.country + ' &#x7C; ' : ''}${c.type || '种草视频'}</div>
        <div class="footer">
          <div class="price">$${c.price || 39.9} <small>起</small></div>
          <span class="tag ${c.role === '影响者' ? 'influencer' : ''}">${c.role || '素人'}</span>
        </div>
      </div>
    </div>
  `).join('');
}

function playVideo(src) {
  const modal = document.getElementById('videoModal');
  const player = document.getElementById('videoPlayer');
  if (!modal) return;
  player.src = src;
  modal.classList.add('open');
  player.play().catch(function() {});
}

function closeVideo() {
  const modal = document.getElementById('videoModal');
  const player = document.getElementById('videoPlayer');
  if (!modal) return;
  player.pause();
  player.src = '';
  modal.classList.remove('open');
}

async function renderCreatorsWall() {
  const wall = document.getElementById('creatorsWall');
  const creators = await DB.getCreators();
  wall.innerHTML = creators.map(c => `
    <div class="creator-wall-card reveal">
      <img src="${c.photo}" alt="${c.name}" loading="lazy" onerror="this.style.display='none'">
      <div class="info">
        <div class="name">${c.name}</div>
        <div class="meta">${c.country} &#x7C; ${c.role} &#x7C; $${c.price}</div>
      </div>
    </div>
  `).join('');
}

async function renderFeedback() {
  const carousel = document.getElementById('feedbackCarousel');
  const dots = document.getElementById('feedbackDots');
  const feedbacks = await DB.getFeedbacks();

  carousel.innerHTML = feedbacks.map((f, i) => `
    <div class="feedback-card ${i === 0 ? 'active' : ''}">
      <div class="stars">&#x2605;&#x2605;&#x2605;&#x2605;&#x2605;</div>
      <p>"${f.text}"</p>
      <div class="author-info">
        <img src="${f.avatar}" alt="" class="author-avatar" onerror="this.style.display='none'">
        <span class="author-name">${f.author}</span>
      </div>
    </div>
  `).join('');

  dots.innerHTML = feedbacks.map((_, i) => `
    <button class="feedback-dot ${i === 0 ? 'active' : ''}" data-index="${i}"></button>
  `).join('');

  let current = 0;
  const total = feedbacks.length;
  if (total <= 1) return;

  function showSlide(idx) {
    document.querySelectorAll('.feedback-card').forEach((c, i) => c.classList.toggle('active', i === idx));
    document.querySelectorAll('.feedback-dot').forEach((d, i) => d.classList.toggle('active', i === idx));
    current = idx;
  }

  document.querySelectorAll('.feedback-dot').forEach(d => {
    d.addEventListener('click', () => showSlide(parseInt(d.dataset.index)));
  });

  setInterval(() => { showSlide((current + 1) % total); }, 4500);
}

async function renderTestimonials() {
  const grid = document.getElementById('testimonialsGrid');
  const feedbacks = await DB.getFeedbacks();
  grid.innerHTML = feedbacks.map(f => `
    <div class="testimonial-card reveal">
      <div class="stars">&#x2605;&#x2605;&#x2605;&#x2605;&#x2605;</div>
      <p>${f.text}</p>
      <div class="author">- ${f.author}</div>
    </div>
  `).join('');
}

// Init all async renders
Promise.all([
  renderCases(),
  renderCreatorsWall(),
  renderFeedback(),
  renderTestimonials(),
]).then(() => {
  // == Reveal Observer (after renders) ==
  const revealObserver = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('visible'); });
  }, { threshold: .08 });
  // Observe new elements after async render
  setTimeout(() => {
    document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));
  }, 100);
});

// == Smooth scroll ==
document.querySelectorAll('a[href^="#"]').forEach(a => {
  a.addEventListener('click', e => {
    const target = document.querySelector(a.getAttribute('href'));
    if (target) { e.preventDefault(); target.scrollIntoView({ behavior: 'smooth' }); }
  });
});

// == Image error fallback ==
document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('img').forEach(img => {
    img.addEventListener('error', function() { this.style.display = 'none'; });
  });
});

// == Creator Registration ==
let regPhotoData = null;

document.getElementById('regPhotoDrop')?.addEventListener('click', () => document.getElementById('regPhoto').click());
document.getElementById('regPhoto')?.addEventListener('change', function() {
  const file = this.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = e => {
    regPhotoData = e.target.result;
    document.getElementById('regPhotoPreview').src = regPhotoData;
    document.getElementById('regPhotoPreview').style.display = 'block';
    document.getElementById('regPhotoPlaceholder').style.display = 'none';
  };
  reader.readAsDataURL(file);
});

async function submitRegistration() {
  const name = document.getElementById('regName').value.trim();
  const email = document.getElementById('regEmail').value.trim();
  if (!name || !email) { alert('请填写姓名和邮箱'); return; }

  const data = {
    name,
    email,
    country: document.getElementById('regCountry').value,
    role: document.getElementById('regRole').value,
    wechat: document.getElementById('regWechat').value.trim(),
    phone: document.getElementById('regPhone').value.trim(),
    bio: document.getElementById('regBio').value.trim(),
    portfolio: document.getElementById('regPortfolio').value.trim(),
    photo: regPhotoData || '',
  };

  try {
    const res = await fetch(window.location.origin + '/api/creators/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    const result = await res.json();
    if (result.ok) {
      document.getElementById('joinForm').querySelector('.btn').style.display = 'none';
      document.getElementById('regSuccess').style.display = 'block';
    } else {
      alert(result.error || '提交失败，请重试');
    }
  } catch (e) {
    alert('服务器连接失败，请确认服务已启动');
  }
}
