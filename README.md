# IPMG Employee Training Portal

> **Indiana Professional Management Group** — Employee Training & Development LMS

A polished, client-ready demo of an LMS (Learning Management System) built for IPMG. This is a Next.js app showcasing what a full training portal would look like.

## 🚀 Live Demo Features

- **Login Page** — Branded login with IPMG colors + demo credentials
- **Employee Dashboard** — Progress overview, module cards, status badges
- **Module View** — Video player placeholder, section-by-section progress, mark complete
- **Admin Dashboard** (`/admin`) — Employee table, stats, completion tracking  
- **Certificate Page** (`/certificate/[id]`) — Professional printable certificate

## 🛠 Tech Stack

- **Next.js 16** (App Router)
- **TypeScript**
- **Tailwind CSS**
- No database — all mock data in `lib/data.ts`

## 📦 Quick Start

```bash
npm install
npm run dev
# Visit http://localhost:3000
```

## 🚢 Deploy to Vercel (Manual)

1. Push this repo to GitHub (Isaac-Walden21/ipmg-training)
2. Go to [vercel.com/new](https://vercel.com/new)
3. Import the GitHub repo
4. Click **Deploy** — Vercel auto-detects Next.js
5. Done! No environment variables needed.

Or via CLI (once logged in):
```bash
npx vercel login
npx vercel --prod
```

## 🎨 Branding

| Element | Value |
|---------|-------|
| Primary Blue | `#2ea3f2` |
| Secondary Purple | `#974df3` |
| Dark Accent | `#2d3940` |
| Font | Inter |

## 📁 Project Structure

```
app/
  page.tsx              # Login
  dashboard/page.tsx    # Employee dashboard
  module/[id]/page.tsx  # Module view
  admin/page.tsx        # Admin dashboard
  certificate/[id]/page.tsx  # Certificate
components/
  Navbar.tsx            # Shared navigation
lib/
  data.ts               # All mock data
public/
  ipmg-logo.png         # Official IPMG logo
```

## 🔐 Demo Login

- **Email:** sarah.johnson@ipmg.org  
- **Password:** anything (no real auth)

---

Built for IPMG © 2026 Indiana Professional Management Group
