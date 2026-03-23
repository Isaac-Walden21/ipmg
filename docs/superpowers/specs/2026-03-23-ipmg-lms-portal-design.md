# IPMG Employee Training Portal — Design Spec

## Overview

A production-grade Learning Management System for Indiana Professional Management Group (Lafayette, IN). Employees watch training videos organized into modules and sections, mark sections as complete, and receive a certificate upon finishing all content. Admins manage employees, modules, videos, and track progress.

This is a Twenty1 Media client deliverable. The portal must look premium and sell itself.

## Aesthetic Direction

**Corporate premium. No gradients. Clean authority.**

### Palette

| Token | Value | Usage |
|-------|-------|-------|
| `--green` | `#5B9A3B` | Primary accent: CTAs, completion states, active nav, progress bars |
| `--plum` | `#6B3A6B` | Secondary: status indicators, subtle highlights |
| `--charcoal` | `#1E293B` | Primary text |
| `--slate` | `#64748B` | Secondary text |
| `--surface` | `#F8FAFB` | Card backgrounds, alternate surfaces |
| `--white` | `#FFFFFF` | Page backgrounds |
| `--border` | `#E2E8F0` | Hairline borders |
| `--danger` | `#DC2626` | Destructive actions, errors |

No gradients anywhere. Green is used sparingly — it means "action" or "done."

### Typography

- **Headings:** Distinctive serif (Instrument Serif or DM Serif Display) — professional, not startup-y
- **Body:** Clean sans-serif (Plus Jakarta Sans — geometric, professional, available on Google Fonts)
- **Monospace:** Certificate numbers, IDs

### Visual Language

- Generous whitespace
- Hairline borders (`1px solid var(--border)`)
- Soft, tight shadows (`0 1px 3px rgba(0,0,0,0.06)`)
- Large rounded corners on cards (`12px`), small on buttons (`8px`)
- Monochrome Lucide iconography
- IPMG logo used at full size on login, compact in nav

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 16 (App Router, server components) |
| Language | TypeScript |
| Styling | Tailwind CSS 4 |
| Animation | Framer Motion |
| Database | Supabase Postgres |
| Auth | Supabase Auth (invite flow) |
| Storage | Supabase Storage (video files, avatars) |
| Icons | Lucide React |
| PDF | Client-side PDF generation (jsPDF or similar) |
| Deployment | Vercel |

## Roles

- **Admin** — full CRUD on employees, modules, sections, videos. View all progress. Issue certificates.
- **Employee** — view modules, watch videos, mark sections complete, view/download certificate.

## Database Schema

### `profiles`

Extends Supabase `auth.users`. Created automatically via database trigger on user creation.

| Column | Type | Notes |
|--------|------|-------|
| id | uuid | PK, FK to auth.users |
| full_name | text | |
| role | text | `admin` or `employee`, default `employee` |
| avatar_url | text | nullable, Supabase Storage path |
| created_at | timestamptz | default now() |

### `modules`

| Column | Type | Notes |
|--------|------|-------|
| id | uuid | PK |
| title | text | |
| description | text | |
| sort_order | int | for ordering |
| published | boolean | default false, only published modules visible to employees |
| created_at | timestamptz | default now() |
| updated_at | timestamptz | default now(), auto-updated via trigger |

### `sections`

| Column | Type | Notes |
|--------|------|-------|
| id | uuid | PK |
| module_id | uuid | FK to modules |
| title | text | |
| description | text | |
| video_url | text | Supabase Storage path |
| duration_seconds | int | |
| sort_order | int | for ordering within module |
| created_at | timestamptz | default now() |

### `progress`

| Column | Type | Notes |
|--------|------|-------|
| id | uuid | PK |
| user_id | uuid | FK to auth.users |
| section_id | uuid | FK to sections |
| completed | boolean | default false |
| completed_at | timestamptz | nullable |

Unique constraint on `(user_id, section_id)`.

### `certificates`

| Column | Type | Notes |
|--------|------|-------|
| id | uuid | PK |
| user_id | uuid | FK to auth.users |
| certificate_number | text | generated, unique |
| issued_at | timestamptz | default now() |

Created via application logic in the server action that handles "mark as complete." When the final section is marked done, the server action checks total completion and inserts the certificate row.

### Storage Buckets

- `videos` — admin-only upload, authenticated read
- `avatars` — user upload for own profile, public read

### Row-Level Security

- Employees read their own `profiles` and `progress` rows only
- Employees insert/update their own `progress` rows
- Admins read/write all tables
- `modules` and `sections` readable by all authenticated users
- `certificates` readable by the owning user and admins; the shareable public URL bypasses auth via the certificate number (public read on that specific record)

## Auth Flow

1. Admin navigates to `/admin/employees`, clicks "Invite Employee"
2. Modal: enter employee email and full name
3. App calls `supabase.auth.admin.inviteUserByEmail()` — this must be done server-side (service role key)
4. Employee receives email with magic link
5. Employee clicks link, lands on `/set-password`, sets their password
6. On first auth event, database trigger creates `profiles` row with `role: employee`
7. Admin can promote an employee to admin via the employee detail view

## Routes

### Public

| Route | Page |
|-------|------|
| `/` | Login |
| `/set-password` | Set password from invite link |
| `/reset-password` | Reset password from forgot-password email |
| `/certificate/[cert-number]` | Public shareable certificate view |

### Employee (auth required, role: employee)

| Route | Page |
|-------|------|
| `/dashboard` | Welcome, progress overview, module cards |
| `/module/[id]` | Video player + section sidebar |
| `/certificate` | View own certificate (redirects to `/certificate/[cert-number]`). If not yet earned, shows progress summary with remaining modules and encouragement message. |

### Admin (auth required, role: admin)

| Route | Page |
|-------|------|
| `/admin` | Overview dashboard |
| `/admin/employees` | Employee table, invite, remove |
| `/admin/modules` | Module list, create, reorder |
| `/admin/modules/[id]` | Module editor: sections, video upload |
| `/admin/certificates` | All issued certificates |

## Page Designs

### Login (`/`)

Centered card on white/light gray background. IPMG logo large at top center. Email and password fields. Green "Sign In" button. "Forgot Password?" link below the button (triggers Supabase `resetPasswordForEmail`). Subtle fade-in on load. No extraneous elements.

### Set Password (`/set-password`)

Centered card matching login styling. IPMG logo at top. "Set Your Password" heading. Password field + confirm password field. Minimum 8 characters validation. Green "Set Password" button. On success, redirect to `/dashboard`. This page is reached via the invite email magic link.

### Reset Password (`/reset-password`)

Same layout as Set Password. "Reset Your Password" heading. New password + confirm fields. Reached via forgot-password email link. On success, redirect to `/dashboard`.

### Employee Dashboard (`/dashboard`)

- Top: welcome with employee name, overall progress as a thin horizontal bar
- Module cards stacked vertically. Each shows: title, section count, total duration, completion fraction ("3/5 sections"), progress bar, status badge (Not Started / In Progress / Completed)
- Completed modules show green checkmark
- Click card to navigate to `/module/[id]`
- When all modules complete: certificate banner at top with CTA to view/download

### Module View (`/module/[id]`)

- Desktop: two-column — video player (70%) + section sidebar (30%)
- Video: custom-styled native `<video>` element. Green progress bar, clean play/pause. Prominently placed.
- Below video: section title, description
- "Mark as Complete" button — toggles to green completed state with checkmark. Persists to Supabase.
- Section sidebar: scrollable list. Completed = green check, current = highlighted, all sections accessible (no locking)
- Previous/Next section nav below video
- Mobile: single column, video on top, sections collapse into expandable list

### Admin Dashboard (`/admin`)

- Stat cards: total employees, avg completion %, certificates issued, active this week
- Recent activity table: who completed what, when
- Quick links to employee and module management

### Admin Employees (`/admin/employees`)

- Table: name, email, role, modules completed, progress bar, last active, certificate status
- "Invite Employee" button — modal with email + name fields
- Click row for detailed per-section progress view
- Remove employee with confirmation dialog. Removal disables the Supabase Auth account but preserves progress and certificate data for audit purposes.

### Admin Modules (`/admin/modules`)

- Module list with up/down reorder controls
- Each card: title, section count, total duration
- "Create Module" button
- Click to edit: navigates to `/admin/modules/[id]`

### Admin Module Editor (`/admin/modules/[id]`)

- Edit module title and description
- Section list: each section has title, description, video upload area
- Video upload: drag-and-drop or file picker. Upload progress bar. Preview thumbnail after upload.
- Add/remove/reorder sections
- Save button

### Certificate View (`/certificate/[cert-number]`)

- Public URL, no auth required
- Professional layout: IPMG logo, employee name, "has successfully completed the IPMG Employee Training Program", module list, date, certificate number
- "Download PDF" button (client-side generation)
- Print-friendly CSS
- On first view: subtle scale-up reveal animation (0.95 to 1.0)

## Layout

- **Desktop:** Collapsible left sidebar navigation. IPMG logo at top, nav items below, user menu at bottom.
- **Mobile:** Bottom tab bar navigation.
- **Navbar:** IPMG logo, role indicator badge ("Admin" or "Employee"), user avatar + dropdown (settings, sign out).
- Admin and employee share the shell layout but see different nav items based on role.
- Admins can also access the employee dashboard and complete training. They see both admin and employee nav items. This allows admins to test the training flow and take courses themselves.
- **Responsive breakpoint:** `md` (768px per Tailwind defaults). Below `md` = mobile layout, above = desktop.

## Animations

All animations via Framer Motion. Restrained and purposeful.

### Page Load

Staggered fade-up: heading first, then content items in sequence. 50ms delay between items. Opacity 0 to 1, translateY 12px to 0. Duration 400ms, ease-out.

### Progress

- Progress bars animate width from 0 to actual value over 600ms on mount
- Section completion: checkmark scales in with spring animation, sidebar progress updates smoothly

### Navigation

- Active sidebar item: green left-border slides in
- Buttons: lift -1px on hover with shadow increase
- Cards: border-color shifts to green on hover

### Admin

- Table rows fade in staggered on load
- Video upload progress bar animates in real-time
- Module/section reorder has smooth position transitions

### Certificate

- First-view reveal: fade + scale from 0.95 to 1.0

### Not Doing

- No page-to-page slide transitions
- No parallax, floating elements, particle effects
- No loading skeletons
- No gradient animations or color shifts

## Server Actions

All mutations use Next.js Server Actions (not API routes). These require the Supabase service role key for admin operations:

- `inviteEmployee(email, fullName)` — calls `supabase.auth.admin.inviteUserByEmail()`
- `removeEmployee(userId)` — disables auth account, preserves data
- `promoteToAdmin(userId)` — updates `profiles.role`
- `createModule(title, description)` — inserts module row
- `updateModule(id, data)` — updates module fields
- `deleteModule(id)` — deletes module and cascaded sections
- `reorderModules(orderedIds)` — batch update `sort_order`
- `createSection(moduleId, data)` — inserts section row
- `updateSection(id, data)` — updates section fields, including `video_url` after upload
- `deleteSection(id)` — deletes section and associated progress rows
- `markSectionComplete(sectionId)` — upserts progress row, checks for full completion, issues certificate if earned
- `resetPasswordEmail(email)` — calls `supabase.auth.resetPasswordForEmail()`

## Empty & Error States

- **Employee dashboard (new user, zero progress):** All module cards show "Not Started" badge, progress bar at 0%. Welcome message encourages them to begin.
- **Employee dashboard (no modules published):** Message: "No training modules are available yet. Check back soon."
- **Module view (video not uploaded):** Placeholder area with message: "Video content coming soon." Section can still be viewed but not marked complete until video is present.
- **Video playback failure:** Fallback message over the player area: "Unable to load video. Please try again or contact your administrator."
- **Upload failure:** Error toast with retry option. Upload progress bar resets.
- **Certificate page (not yet earned):** Shows overall progress summary — modules completed vs. remaining. Encouragement message. No certificate layout rendered.
- **Admin dashboard (no employees):** Stat cards show zeros. Table shows empty state with "Invite your first employee" CTA.
- **Network errors:** Toast notification with error description. No silent failures.

## Video Upload Flow

1. Admin navigates to module editor, clicks upload on a section
2. File picker or drag-and-drop accepts `.mp4`, `.mov`, `.webm` (max 500 MB per file, `.mp4` recommended)
3. File uploads to Supabase Storage `videos` bucket via signed upload URL
4. Progress bar shows upload percentage in real-time
5. On completion, `video_url` is saved to the section record
6. Thumbnail auto-generated client-side from the first video frame via canvas on upload completion

## Certificate Generation

### Automatic Issuance

When a user marks their final incomplete section as complete:
1. Application checks if all sections across all modules are now complete
2. If yes, generates a unique certificate number (format: `IPMG-YYYY-XXXXX`)
3. Inserts row into `certificates` table
4. Dashboard shows certificate banner on next load

### PDF Generation

Client-side using jsPDF or html2canvas + jsPDF:
- Renders the certificate page to PDF
- Matches the on-screen design
- Includes IPMG logo, employee name, modules, date, certificate number

## Proposal Page

A standalone pitch page sent to IPMG via email to win the project. Matches the portal's corporate premium green/white aesthetic so the proposal itself is a preview of the brand experience. Deployed separately on Vercel.

### Tech

Static HTML/CSS/JS (same approach as the KFD recruitment proposal). Supabase integration for comments and approval tracking. No framework — fast, lightweight, single file.

### Aesthetic

- White background, IPMG green (`#5B9A3B`) accents
- Same typography as the portal (serif headings, sans-serif body)
- No gradients, no dark theme
- Scroll-reveal animations on sections
- Clean, generous whitespace — feels like a premium document, not a website

### Sections

1. **Hero** — IPMG logo + "Employee Training Portal" title. "A proposal from Twenty1 Media" subtitle. Scroll indicator.

2. **The Problem** — Brief framing of what IPMG is dealing with: onboarding is manual, training is inconsistent, no way to track completion, no certification system. 2-3 sentences max.

3. **The Solution** — Overview of what we're building. Two pillars:
   - **Professional Video Production** — cinematic training content filmed on-site at IPMG. Multi-camera, professional editing, graphics, lower thirds. 45 minutes of polished content across 3+ modules.
   - **Custom Training Portal** — branded IPMG platform where employees log in, watch training videos, track progress, and earn a certificate. Admin dashboard to manage everything. Fully owned by IPMG, not a rental.

4. **Portal Features** — Feature cards highlighting key capabilities:
   - Video-based training modules
   - Section-by-section progress tracking
   - Employee certification with PDF download
   - Admin dashboard with full employee oversight
   - Video management (upload, swap, reorder)
   - Employee invite system
   - Mobile-friendly responsive design
   - Scalable — add unlimited modules and training content over time

5. **Why This Matters** — The sell. Key points:
   - "A comparable training platform costs $200+/month from a SaaS vendor — with their branding, not yours."
   - "This is fully branded as IPMG. Your employees see your logo, your colors, your name."
   - "You own it. No per-seat licensing. No monthly software fees beyond $25/mo hosting."
   - "Scale your entire training operation to this platform — onboarding, compliance, professional development, all in one place."

6. **Investment** — Single card, clean layout:
   - **$10,000** — one-time investment
   - Includes: on-site video production (1 day, multi-camera), post-production (editing, graphics, lower thirds, b-roll), custom training portal (built and deployed), admin dashboard, employee certification system, 90-day delivery
   - Ongoing cost: ~$25/month hosting (Supabase + Vercel)

7. **Timeline** — 90-day visual timeline:
   - **Weeks 1-2:** Pre-production (planning, shot list, module structure)
   - **Weeks 3-4:** Production (on-site filming at IPMG, Lafayette)
   - **Weeks 5-8:** Post-production (editing, graphics, review cycles)
   - **Weeks 6-10:** Portal development (built in parallel with editing)
   - **Weeks 11-12:** Testing, training, delivery, go-live

8. **Next Steps** — "Approve This Proposal" button. Feedback form for questions/comments. Contact info for Isaac.

9. **Footer** — Twenty1 Media branding, contact info.

### Supabase Tables (proposal-specific)

Uses the same Supabase project. Two tables:

- `proposal_comments` — proposal_id, section, author_name, comment, created_at
- `proposal_approvals` — proposal_id, approver_name, created_at

### Inline Comments

Each major section has a "Leave a note" button that expands a comment form. Client can leave feedback on specific sections without needing email back-and-forth. Same pattern as the KFD proposal.

## Scale Considerations

- ~20 employees per year, ~45 min of video content
- Supabase Pro ($25/mo) required from day one — 45 min of HD video is 1-3 GB, exceeding the free tier's 1 GB storage limit
- No CDN needed at this scale
- Video files served directly from Supabase Storage with authenticated URLs
- No caching layer needed

## Deployment

- Vercel for Next.js hosting (free tier works for this scale)
- Supabase project for backend services
- Environment variables: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY` (server-side only for admin invite flow)
- Custom domain if IPMG wants one (e.g., `training.ipmg.org`)
