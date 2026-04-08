// ============================================================
//  YVC ADMIN PANEL — admin.js
//  Auth, Dashboard, CRUD, CSV Export
// ============================================================

'use strict';

const ADMIN_CREDS = { username: 'admin', password: 'admin123' };
const SESSION_KEY = 'yvc_admin_session';

/* -------- STORAGE -------- */
const DB = {
  get(k) { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch { return null; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } },
};

/* -------- SESSION -------- */
function isLoggedIn() { return DB.get(SESSION_KEY) === true; }
function login() { DB.set(SESSION_KEY, true); }
function logout() { DB.set(SESSION_KEY, false); }

/* -------- AUTH CHECK -------- */
if (isLoggedIn()) {
  showDashboard();
}

/* -------- LOGIN FORM -------- */
const loginForm = document.getElementById('loginForm');
loginForm?.addEventListener('submit', (e) => {
  e.preventDefault();
  const user = document.getElementById('loginUser').value.trim();
  const pass = document.getElementById('loginPass').value;
  const btn = document.getElementById('loginBtn');
  const err = document.getElementById('loginError');

  btn.textContent = 'Signing in…';
  btn.disabled = true;

  setTimeout(() => {
    if (user === ADMIN_CREDS.username && pass === ADMIN_CREDS.password) {
      login();
      showDashboard();
    } else {
      err.style.display = 'block';
      btn.textContent = 'Sign In';
      btn.disabled = false;
    }
  }, 600);
});

// Password toggle
document.getElementById('pwToggle')?.addEventListener('click', () => {
  const inp = document.getElementById('loginPass');
  inp.type = inp.type === 'password' ? 'text' : 'password';
});

/* -------- LOGOUT -------- */
document.getElementById('logoutBtn')?.addEventListener('click', () => {
  logout();
  location.reload();
});

/* -------- SHOW DASHBOARD -------- */
function showDashboard() {
  document.getElementById('loginScreen').style.display = 'none';
  document.getElementById('adminApp').style.display = 'flex';
  initDashboard();
}

/* -------- DASHBOARD INIT -------- */
function initDashboard() {
  updateClock();
  setInterval(updateClock, 60000);
  loadOverview();
  loadRegistrations();
  loadMessages();
  loadTeamAdmin();
  loadContentEditor();
  initTabNav();
}

function updateClock() {
  const el = document.getElementById('headerTime');
  if (el) el.textContent = new Date().toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' });
}

/* -------- TAB NAVIGATION -------- */
function initTabNav() {
  document.querySelectorAll('.snav-item[data-tab]').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      switchTab(btn.dataset.tab);
    });
  });
  document.querySelectorAll('[data-switch]').forEach(btn => {
    btn.addEventListener('click', () => switchTab(btn.dataset.switch));
  });
}

function switchTab(tab) {
  document.querySelectorAll('.tab-content').forEach(el => el.style.display = 'none');
  document.querySelectorAll('.snav-item').forEach(el => el.classList.remove('active'));
  const tabEl = document.getElementById(`tab-${tab}`);
  if (tabEl) tabEl.style.display = 'block';
  const navEl = document.querySelector(`.snav-item[data-tab="${tab}"]`);
  if (navEl) navEl.classList.add('active');
  const titles = { overview:'Overview', registrations:'Registrations', messages:'Messages', content:'Edit Content', team:'Team Members' };
  const subs = { overview:'Monitor registrations and messages', registrations:'Manage delegate registrations', messages:'View contact form submissions', content:'Edit website content', team:'Manage organizing committee' };
  document.getElementById('headerTitle').textContent = titles[tab] || tab;
  document.getElementById('headerSub').textContent = subs[tab] || '';
}

/* -------- OVERVIEW -------- */
function loadOverview() {
  const regs = DB.get('yvc_registrations') || [];
  const msgs = DB.get('yvc_messages') || [];
  const withAccom = regs.filter(r => r.package === 'With Accommodation').length;
  const unis = [...new Set(regs.map(r => r.university).filter(Boolean))].length;

  document.getElementById('totalReg').textContent = regs.length;
  document.getElementById('totalMsg').textContent = msgs.length;
  document.getElementById('withAccom').textContent = withAccom;
  document.getElementById('uniqueInst').textContent = unis;
  document.getElementById('regBadge').textContent = regs.length;
  document.getElementById('msgBadge').textContent = msgs.length;

  // Recent regs mini table
  const rr = document.getElementById('recentRegs');
  if (rr) {
    if (!regs.length) { rr.innerHTML = '<p class="no-data">No registrations yet</p>'; }
    else {
      rr.innerHTML = `<table class="mini-table"><thead><tr><th>Name</th><th>University</th><th>Date</th></tr></thead><tbody>
        ${regs.slice(0,5).map(r => `<tr><td>${esc(r.fullName)}</td><td>${esc(r.university)}</td><td class="td-date">${fmtDate(r.timestamp)}</td></tr>`).join('')}
      </tbody></table>`;
    }
  }

  // Recent msgs
  const rm = document.getElementById('recentMsgs');
  if (rm) {
    if (!msgs.length) { rm.innerHTML = '<p class="no-data">No messages yet</p>'; }
    else {
      rm.innerHTML = `<table class="mini-table"><thead><tr><th>Name</th><th>Email</th><th>Date</th></tr></thead><tbody>
        ${msgs.slice(0,5).map(m => `<tr><td>${esc(m.name)}</td><td>${esc(m.email)}</td><td class="td-date">${fmtDate(m.timestamp)}</td></tr>`).join('')}
      </tbody></table>`;
    }
  }
}

/* -------- REGISTRATIONS -------- */
function loadRegistrations(search = '', filter = '') {
  let regs = DB.get('yvc_registrations') || [];
  if (search) {
    const s = search.toLowerCase();
    regs = regs.filter(r =>
      (r.fullName||'').toLowerCase().includes(s) ||
      (r.email||'').toLowerCase().includes(s) ||
      (r.university||'').toLowerCase().includes(s) ||
      (r.city||'').toLowerCase().includes(s)
    );
  }
  if (filter) regs = regs.filter(r => r.package === filter);

  const tbody = document.getElementById('regTableBody');
  if (!tbody) return;
  if (!regs.length) {
    tbody.innerHTML = `<tr><td colspan="8" class="no-data">No registrations found</td></tr>`;
    return;
  }
  tbody.innerHTML = regs.map(r => `
    <tr>
      <td>${esc(r.fullName)}</td>
      <td>${esc(r.email)}</td>
      <td>${esc(r.phone)}</td>
      <td>${esc(r.university)}</td>
      <td>${esc(r.city)}</td>
      <td><span class="pkg-tag ${r.package === 'With Accommodation' ? 'pkg-with' : 'pkg-without'}">${esc(r.package||'—')}</span></td>
      <td class="td-date">${fmtDate(r.timestamp)}</td>
      <td><button class="btn-del" onclick="deleteEntry('yvc_registrations','${r.id}')">🗑 Delete</button></td>
    </tr>
  `).join('');
}

document.getElementById('regSearch')?.addEventListener('input', (e) => {
  loadRegistrations(e.target.value, document.getElementById('regFilter')?.value);
});
document.getElementById('regFilter')?.addEventListener('change', (e) => {
  loadRegistrations(document.getElementById('regSearch')?.value, e.target.value);
});
document.getElementById('exportRegBtn')?.addEventListener('click', () => {
  const regs = DB.get('yvc_registrations') || [];
  exportCSV(regs, ['fullName','email','phone','university','course','year','city','package','message','timestamp'], 'registrations.csv');
});

/* -------- MESSAGES -------- */
function loadMessages(search = '') {
  let msgs = DB.get('yvc_messages') || [];
  if (search) {
    const s = search.toLowerCase();
    msgs = msgs.filter(m =>
      (m.name||'').toLowerCase().includes(s) ||
      (m.email||'').toLowerCase().includes(s) ||
      (m.message||'').toLowerCase().includes(s)
    );
  }
  const tbody = document.getElementById('msgTableBody');
  if (!tbody) return;
  if (!msgs.length) {
    tbody.innerHTML = `<tr><td colspan="7" class="no-data">No messages found</td></tr>`;
    return;
  }
  tbody.innerHTML = msgs.map(m => `
    <tr>
      <td>${esc(m.name)}</td>
      <td>${esc(m.email)}</td>
      <td>${esc(m.phone||'—')}</td>
      <td>${esc(m.university||'—')}</td>
      <td class="td-msg" title="${esc(m.message)}">${esc(m.message)}</td>
      <td class="td-date">${fmtDate(m.timestamp)}</td>
      <td><button class="btn-del" onclick="deleteEntry('yvc_messages','${m.id}')">🗑 Delete</button></td>
    </tr>
  `).join('');
}

document.getElementById('msgSearch')?.addEventListener('input', (e) => {
  loadMessages(e.target.value);
});
document.getElementById('exportMsgBtn')?.addEventListener('click', () => {
  const msgs = DB.get('yvc_messages') || [];
  exportCSV(msgs, ['name','email','phone','university','message','timestamp'], 'messages.csv');
});

/* -------- DELETE ENTRY -------- */
let pendingDelete = null;
window.deleteEntry = function(key, id) {
  pendingDelete = { key, id };
  document.getElementById('confirmMsg').textContent = `Delete entry with ID: ${id}?`;
  document.getElementById('confirmModal').style.display = 'flex';
};
document.getElementById('confirmYes')?.addEventListener('click', () => {
  if (pendingDelete) {
    const arr = (DB.get(pendingDelete.key) || []).filter(e => e.id !== pendingDelete.id);
    DB.set(pendingDelete.key, arr);
    pendingDelete = null;
    document.getElementById('confirmModal').style.display = 'none';
    loadOverview();
    loadRegistrations();
    loadMessages();
    showToast('Entry deleted');
  }
});
document.getElementById('confirmNo')?.addEventListener('click', () => {
  document.getElementById('confirmModal').style.display = 'none';
  pendingDelete = null;
});

/* -------- CONTENT EDITOR -------- */
function loadContentEditor() {
  const content = DB.get('yvc_content') || {};
  document.getElementById('ec_badge').value = content.badge || "India's Biggest Lok Sabha Event";
  document.getElementById('ec_subtitle').value = content.subtitle || "India's Biggest Lok Sabha Youth Parliament 2026 · New Delhi";
  document.getElementById('ec_startDate').value = content.startDate || '';
  document.getElementById('ec_endDate').value = content.endDate || '';
  document.getElementById('ec_venue').value = content.venue || 'New Delhi, India';
  document.getElementById('ec_committee').value = content.committee || 'Lok Sabha';
  document.getElementById('ec_agenda').value = content.agenda || "Deliberation on the Feasibility, Constitutional Implications, and Democratic Impact of 'One Nation, One Election' in India";
  document.getElementById('ec_brochure').value = content.brochure || '';
  renderTimelineEditor(content.timeline || DEFAULT_TIMELINE);
}

window.saveContent = function() {
  const content = DB.get('yvc_content') || {};
  content.badge = document.getElementById('ec_badge').value;
  content.subtitle = document.getElementById('ec_subtitle').value;
  content.startDate = document.getElementById('ec_startDate').value;
  content.endDate = document.getElementById('ec_endDate').value;
  content.venue = document.getElementById('ec_venue').value;
  content.committee = document.getElementById('ec_committee').value;
  content.agenda = document.getElementById('ec_agenda').value;
  content.brochure = document.getElementById('ec_brochure').value;
  DB.set('yvc_content', content);
  showToast('Content saved!');
};

const DEFAULT_TIMELINE = [
  { phase: 'Phase 1', title: 'Registration Opens', desc: 'Fill out the registration form and secure your spot.' },
  { phase: 'Phase 2', title: 'Study Guide Release', desc: 'Receive your official background guide on the agenda.' },
  { phase: 'Phase 3', title: 'Preparation & Research', desc: 'Prepare your position paper and sharpen parliamentary skills.' },
  { phase: 'Phase 4', title: 'Day 1 — Arrival & Opening', desc: 'Opening ceremony and first session of debates.' },
  { phase: 'Phase 5', title: 'Day 2 — Debates & Closing', desc: 'Final debates, site visits, and award ceremony.' },
];

function renderTimelineEditor(items) {
  const wrap = document.getElementById('timelineEditor');
  if (!wrap) return;
  wrap.innerHTML = items.map((item, i) => `
    <div class="tl-edit-item">
      <input type="text" value="${esc(item.phase)}" placeholder="Phase" style="max-width:100px" data-tl-phase="${i}"/>
      <input type="text" value="${esc(item.title)}" placeholder="Title" data-tl-title="${i}"/>
      <button class="tl-remove" onclick="removeTimelineItem(${i})">✕</button>
    </div>
  `).join('');
}

window.addTimelineItem = function() {
  const content = DB.get('yvc_content') || {};
  const tl = content.timeline || DEFAULT_TIMELINE;
  tl.push({ phase: `Phase ${tl.length+1}`, title: 'New Phase', desc: '' });
  content.timeline = tl;
  DB.set('yvc_content', content);
  renderTimelineEditor(tl);
};

window.removeTimelineItem = function(idx) {
  const content = DB.get('yvc_content') || {};
  const tl = content.timeline || DEFAULT_TIMELINE;
  tl.splice(idx, 1);
  content.timeline = tl;
  DB.set('yvc_content', content);
  renderTimelineEditor(tl);
};

window.saveTimeline = function() {
  const content = DB.get('yvc_content') || {};
  const wrap = document.getElementById('timelineEditor');
  const phases = wrap.querySelectorAll('[data-tl-phase]');
  const titles = wrap.querySelectorAll('[data-tl-title]');
  const tl = [];
  phases.forEach((p, i) => {
    tl.push({ phase: p.value, title: titles[i]?.value || '', desc: '' });
  });
  content.timeline = tl;
  DB.set('yvc_content', content);
  showToast('Timeline saved!');
};

/* -------- TEAM ADMIN -------- */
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
const COLORS = ['#238636','#e85d04','#1a6b28','#cc4d00','#2ea043','#ff6b00','#124d1e','#ff8c38'];

function loadTeamAdmin() {
  const team = DB.get('yvc_team') || DEFAULT_TEAM;
  const grid = document.getElementById('teamAdminGrid');
  if (!grid) return;
  grid.innerHTML = team.map((m, i) => {
    const init = m.name.split(' ').map(w=>w[0]).join('').slice(0,2).toUpperCase();
    const bg = COLORS[i % COLORS.length];
    return `
      <div class="team-admin-card">
        <div class="tac-avatar" style="background: linear-gradient(135deg, ${bg}, ${bg}cc)">${init}</div>
        <h4>${esc(m.name)}</h4>
        <div class="tac-role">${esc(m.role)}</div>
        <div class="tac-org">${esc(m.org)}</div>
        <div class="tac-actions">
          <button class="tac-edit" onclick="editMember(${i})">Edit</button>
          <button class="tac-del" onclick="deleteMember(${i})">Delete</button>
        </div>
      </div>
    `;
  }).join('');
}

document.getElementById('addMemberBtn')?.addEventListener('click', () => {
  document.getElementById('modalTitle').textContent = 'Add Team Member';
  document.getElementById('tm_name').value = '';
  document.getElementById('tm_role').value = '';
  document.getElementById('tm_org').value = 'Youth Voice Council';
  document.getElementById('tm_edit_idx').value = '-1';
  document.getElementById('memberModal').style.display = 'flex';
});

window.editMember = function(idx) {
  const team = DB.get('yvc_team') || DEFAULT_TEAM;
  const m = team[idx];
  if (!m) return;
  document.getElementById('modalTitle').textContent = 'Edit Team Member';
  document.getElementById('tm_name').value = m.name;
  document.getElementById('tm_role').value = m.role;
  document.getElementById('tm_org').value = m.org;
  document.getElementById('tm_edit_idx').value = idx;
  document.getElementById('memberModal').style.display = 'flex';
};

window.deleteMember = function(idx) {
  const team = DB.get('yvc_team') || DEFAULT_TEAM;
  team.splice(idx, 1);
  DB.set('yvc_team', team);
  loadTeamAdmin();
  showToast('Member removed');
};

document.getElementById('saveMemberBtn')?.addEventListener('click', () => {
  const name = document.getElementById('tm_name').value.trim();
  const role = document.getElementById('tm_role').value.trim();
  const org = document.getElementById('tm_org').value.trim();
  if (!name || !role) return;
  const idx = parseInt(document.getElementById('tm_edit_idx').value, 10);
  const team = DB.get('yvc_team') || DEFAULT_TEAM;
  if (idx >= 0) { team[idx] = { name, role, org }; }
  else { team.push({ name, role, org }); }
  DB.set('yvc_team', team);
  closeModal();
  loadTeamAdmin();
  showToast(idx >= 0 ? 'Member updated' : 'Member added');
});

window.closeModal = function() {
  document.getElementById('memberModal').style.display = 'none';
};

/* -------- CSV EXPORT -------- */
function exportCSV(data, fields, filename) {
  if (!data.length) { showToast('No data to export'); return; }
  const header = fields.join(',');
  const rows = data.map(row =>
    fields.map(f => {
      const val = (row[f] || '').toString().replace(/"/g, '""');
      return `"${val}"`;
    }).join(',')
  );
  const csv = [header, ...rows].join('\r\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
  showToast(`Exported ${filename}`);
}

/* -------- TOAST -------- */
let toastTimeout;
function showToast(msg) {
  let toast = document.getElementById('saveToast');
  if (!toast) {
    toast = document.createElement('div');
    toast.className = 'save-toast';
    toast.id = 'saveToast';
    document.body.appendChild(toast);
  }
  toast.textContent = '✓ ' + msg;
  toast.classList.add('show');
  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => toast.classList.remove('show'), 2500);
}

/* -------- HELPERS -------- */
function esc(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g,'&amp;')
    .replace(/</g,'&lt;')
    .replace(/>/g,'&gt;')
    .replace(/"/g,'&quot;');
}

function fmtDate(ts) {
  if (!ts) return '—';
  try {
    return new Date(ts).toLocaleString('en-IN', { day:'2-digit', month:'short', year:'numeric', hour:'2-digit', minute:'2-digit' });
  } catch { return '—'; }
}
