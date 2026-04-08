# Youth Voice Council — Website Setup Guide

## Overview
Complete professional website for Youth Voice Council (YVC) Youth Parliament 2026, including a secure admin dashboard.

---

## Project Files

```
yvc-website/
├── index.html        ← Main website (all sections)
├── style.css         ← Main website styles
├── app.js            ← Main website JavaScript
├── admin.html        ← Admin panel
├── admin.css         ← Admin panel styles
├── admin.js          ← Admin panel JavaScript
└── README.md         ← This file
```

---

## How to Run Locally

### Option 1 — Simple (No install needed)
Just open `index.html` in your browser. All features work via localStorage (no server needed).

### Option 2 — With Live Server (Recommended for development)
```bash
# Install VS Code extension: Live Server
# Right-click index.html → "Open with Live Server"
```

### Option 3 — Node.js HTTP Server
```bash
npm install -g http-server
cd yvc-website
http-server -p 3000
# Open: http://localhost:3000
```

### Option 4 — Python
```bash
cd yvc-website
python3 -m http.server 3000
# Open: http://localhost:3000
```

---

## Admin Panel

### Access
- URL: `admin.html` (from same folder)
- Or click "Admin" in the navbar

### Default Credentials
```
Username: admin
Password: admin123
```

### Features
- **Overview Dashboard** — Registration count, message count, stats
- **Registrations Table** — Search, filter by package, export CSV, delete
- **Messages Table** — Search, export CSV, delete
- **Edit Content** — Hero text, event dates, agenda, brochure link, timeline
- **Team Members** — Add, edit, remove organizing committee members

---

## Registration & Contact Forms
All form submissions are saved to browser localStorage and appear in the admin dashboard. Data persists across sessions.

To export registrations:
1. Go to Admin → Registrations
2. Click "Export CSV" button

---

## How to Deploy

### Option A — Netlify (Free, Easiest)
1. Go to [netlify.com](https://netlify.com)
2. Drag the `yvc-website` folder into Netlify Drop
3. Site goes live instantly at a `*.netlify.app` URL

### Option B — GitHub Pages (Free)
```bash
git init
git add .
git commit -m "Initial commit"
git remote add origin https://github.com/YOUR_USERNAME/yvc-website.git
git push -u origin main
# Enable GitHub Pages in repo Settings → Pages → main branch
```

### Option C — Vercel (Free)
```bash
npm install -g vercel
cd yvc-website
vercel
```

### Option D — Shared Hosting (cPanel/FTP)
Upload all files to `public_html/` folder via FTP or File Manager.

---

## Customization

### Colors
Edit `style.css` top variables:
```css
:root {
  --green-700: #1a6b28;   /* Primary green */
  --orange-400: #ff6b00;  /* Primary orange */
}
```

### Team Members
Edit via Admin Panel → Team Members, or update `DEFAULT_TEAM` in `app.js`

### Event Content
Edit via Admin Panel → Edit Content

### Registration Fields
Edit the form HTML in `index.html` around `id="registerForm"`

---

## Notes
- All data uses browser `localStorage` — no backend server required
- For production with a real database, replace `DB` functions in `app.js` with API calls to your backend (Node.js/Express + MongoDB, or Firebase, etc.)
- Admin credentials are hardcoded for demo; in production use a secure backend auth system

---

## Tech Stack
- Pure HTML5, CSS3, Vanilla JavaScript
- Google Fonts: Syne, Fraunces, DM Sans
- No frameworks, no build tools required
- Fully responsive (mobile + tablet + desktop)
