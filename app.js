// ============================================================
//  YOUTH VOICE COUNCIL — app.js
//  Handles: Navbar, Scroll Reveal, Counters, Forms, Team, Storage
// ============================================================

'use strict';

/* -------- STORAGE HELPERS -------- */
const DB = {
  get(key) {
    try { return JSON.parse(localStorage.getItem(key) || 'null'); }
    catch { return null; }
  },
  set(key, val) {
    try { localStorage.setItem(key, JSON.stringify(val)); return true; }
    catch { return false; }
  },
  push(key, item) {
    const arr = this.get(key) || [];
    item.id = Date.now() + Math.random().toString(36).slice(2, 7);
    item.timestamp = new Date().toISOString();
    arr.unshift(item);
    this.set(key, arr);
    return item;
  }
};

/* -------- NAVBAR -------- */
const navbar = document.getElementById('navbar');
const navToggle = document.getElementById('navToggle');
const navLinks = document.getElementById('navLinks');

window.addEventListener('scroll', () => {
  if (window.scrollY > 40) {
    navbar.classList.add('scrolled');
  } else {
    navbar.classList.remove('scrolled');
  }
}, { passive: true });

navToggle?.addEventListener('click', () => {
  const open = navLinks.classList.toggle('open');
  navToggle.classList.toggle('open', open);
});

navLinks?.querySelectorAll('a').forEach(a => {
  a.addEventListener('click', () => {
    navLinks.classList.remove('open');
    navToggle.classList.remove('open');
  });
});

/* -------- SCROLL REVEAL -------- */
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry, i) => {
    if (entry.isIntersecting) {
      const delay = entry.target.dataset.delay || 0;
      setTimeout(() => {
        entry.target.classList.add('visible');
      }, delay);
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

function initReveal() {
  document.querySelectorAll('.reveal').forEach((el, i) => {
    // stagger siblings
    const parent = el.parentElement;
    const siblings = parent ? [...parent.querySelectorAll(':scope > .reveal')] : [];
    const idx = siblings.indexOf(el);
    if (idx > 0) el.dataset.delay = idx * 80;
    revealObserver.observe(el);
  });
}

/* -------- ANIMATED COUNTERS -------- */
function animateCounter(el) {
  const target = parseInt(el.dataset.count, 10);
  const duration = 1800;
  const start = performance.now();
  const startVal = 0;

  function step(now) {
    const elapsed = now - start;
    const progress = Math.min(elapsed / duration, 1);
    // ease out
    const eased = 1 - Math.pow(1 - progress, 3);
    el.textContent = Math.round(startVal + (target - startVal) * eased);
    if (progress < 1) requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
}

const counterObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      animateCounter(entry.target);
      counterObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.5 });

document.querySelectorAll('[data-count], .counter-num').forEach(el => {
  if (el.dataset.count) counterObserver.observe(el);
});

/* -------- TEAM DATA -------- */
const DEFAULT_TEAM = [
  { name: 'Arjun Sharma', role: 'Secretary General', org: 'Youth Voice Council' },
  { name: 'Priya Nair', role: 'Deputy Secretary General', org: 'Youth Voice Council' },
  { name: 'Rohit Verma', role: 'Director of Committees', org: 'Youth Voice Council' },
  { name: 'Aisha Khan', role: 'Director of Research', org: 'Youth Voice Council' },
  { name: 'Siddharth Gupta', role: 'Head of Logistics', org: 'Youth Voice Council' },
  { name: 'Meera Iyer', role: 'Director of Communications', org: 'Youth Voice Council' },
  { name: 'Vikram Rao', role: 'Tech Lead', org: 'Youth Voice Council' },
  { name: 'Zara Ahmed', role: 'Delegate Affairs', org: 'Youth Voice Council' },
];

function renderTeam() {
  const grid = document.getElementById('teamGrid');
  if (!grid) return;
  const team = DB.get('yvc_team') || DEFAULT_TEAM;
  grid.innerHTML = '';
  team.forEach((member, i) => {
    const card = document.createElement('div');
    card.className = 'team-card';
    card.style.transitionDelay = `${i * 60}ms`;
    const initials = member.name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase();
    const colors = ['#238636','#e85d04','#1a6b28','#cc4d00','#2ea043','#ff6b00','#124d1e','#ff8c38'];
    const bg = colors[i % colors.length];
    card.innerHTML = `
      <div class="team-avatar" style="background: linear-gradient(135deg, ${bg}, ${bg}cc)">${initials}</div>
      <h4>${member.name}</h4>
      <div class="team-role">${member.role}</div>
      <div class="team-org">${member.org}</div>
    `;
    grid.appendChild(card);
    setTimeout(() => {
      const obs = new IntersectionObserver(entries => {
        if (entries[0].isIntersecting) {
          card.classList.add('visible');
          obs.disconnect();
        }
      }, { threshold: 0.1 });
      obs.observe(card);
    }, 50);
  });
}

/* -------- REGISTRATION FORM -------- */
function validateField(field) {
  const val = field.value.trim();
  if (field.required && !val) {
    field.classList.add('error');
    return false;
  }
  if (field.type === 'email' && val && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) {
    field.classList.add('error');
    return false;
  }
  if (field.type === 'tel' && val && !/^[\d\s\+\-\(\)]{7,15}$/.test(val)) {
    field.classList.add('error');
    return false;
  }
  field.classList.remove('error');
  return true;
}

const regForm = document.getElementById('registerForm');
if (regForm) {
  regForm.querySelectorAll('input, select, textarea').forEach(f => {
    f.addEventListener('blur', () => validateField(f));
    f.addEventListener('input', () => f.classList.remove('error'));
  });

  regForm.addEventListener('submit', (e) => {
    e.preventDefault();
    // honeypot check
    if (regForm.querySelector('[name="website"]')?.value) return;

    let valid = true;
    regForm.querySelectorAll('input[required], select[required], textarea[required]').forEach(f => {
      if (!validateField(f)) valid = false;
    });
    if (!valid) return;

    const btn = document.getElementById('regSubmitBtn');
    btn.disabled = true;
    btn.querySelector('span').textContent = 'Submitting…';

    const data = {};
    new FormData(regForm).forEach((v, k) => { if (k !== 'website') data[k] = v; });

    setTimeout(() => {
      DB.push('yvc_registrations', data);
      regForm.style.display = 'none';
      document.getElementById('regSuccess').style.display = 'block';
    }, 900);
  });
}

/* -------- CONTACT FORM -------- */
const contactForm = document.getElementById('contactForm');
if (contactForm) {
  contactForm.addEventListener('submit', (e) => {
    e.preventDefault();
    let valid = true;
    contactForm.querySelectorAll('[required]').forEach(f => {
      if (!validateField(f)) valid = false;
    });
    if (!valid) return;

    const btn = contactForm.querySelector('button[type="submit"]');
    btn.disabled = true;
    btn.textContent = 'Sending…';

    const data = {};
    new FormData(contactForm).forEach((v, k) => { data[k] = v; });

    setTimeout(() => {
      DB.push('yvc_messages', data);
      contactForm.style.display = 'none';
      document.getElementById('contactSuccess').style.display = 'block';
    }, 700);
  });
}

/* -------- HERO STAT COUNTERS -------- */
const heroStatNums = document.querySelectorAll('.hero-stats .stat-num');
const heroStatObs = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      animateCounter(entry.target);
      heroStatObs.unobserve(entry.target);
    }
  });
}, { threshold: 0.5 });
heroStatNums.forEach(n => { if (n.dataset.count) heroStatObs.observe(n); });

/* -------- SMOOTH ANCHOR SCROLL -------- */
document.querySelectorAll('a[href^="#"]').forEach(a => {
  a.addEventListener('click', e => {
    const target = document.querySelector(a.getAttribute('href'));
    if (target) {
      e.preventDefault();
      const offset = 70;
      const top = target.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo({ top, behavior: 'smooth' });
    }
  });
});

/* -------- ACTIVE NAV LINK -------- */
const sections = document.querySelectorAll('section[id]');
const navAnchors = document.querySelectorAll('.nav-links a[href^="#"]');

const activeObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      navAnchors.forEach(a => a.classList.remove('active'));
      const active = document.querySelector(`.nav-links a[href="#${entry.target.id}"]`);
      active?.classList.add('active');
    }
  });
}, { threshold: 0.4 });
sections.forEach(s => activeObserver.observe(s));

/* -------- INIT -------- */
document.addEventListener('DOMContentLoaded', () => {
  initReveal();
  renderTeam();

  // Seeded demo data for admin
  if (!DB.get('yvc_registrations')) {
    DB.set('yvc_registrations', [
      { id:'demo1', timestamp: new Date(Date.now()-86400000*2).toISOString(), fullName:'Ananya Singh', email:'ananya@du.ac.in', phone:'9876543210', university:'Delhi University', course:'B.A. Political Science', year:'3rd Year', city:'Delhi', package:'With Accommodation', message:'' },
      { id:'demo2', timestamp: new Date(Date.now()-86400000).toISOString(), fullName:'Karan Mehta', email:'karan@iit.ac.in', phone:'9123456789', university:'IIT Delhi', course:'B.Tech CSE', year:'2nd Year', city:'Delhi', package:'Without Accommodation', message:'Excited to participate!' },
    ]);
  }
  if (!DB.get('yvc_messages')) {
    DB.set('yvc_messages', [
      { id:'msg1', timestamp: new Date(Date.now()-3600000*5).toISOString(), name:'Riya Patel', email:'riya@college.in', phone:'', university:'Amity University', message:'When does registration close?' },
    ]);
  }
});
