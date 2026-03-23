# IPMG Proposal Page Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a standalone proposal page for IPMG that pitches the $10K training portal project, matching the portal's corporate premium green/white aesthetic, with inline commenting and approval functionality via Supabase.

**Architecture:** Single-page static site (HTML/CSS/JS) following the proven KFD proposal pattern at `~/twenty1-media/proposals/kfd-recruitment/`. Supabase for comments and approval tracking. Deployed to Vercel as a standalone project. No framework needed.

**Tech Stack:** HTML, CSS, vanilla JS, Supabase JS client (CDN), Vercel hosting

**Spec:** `docs/superpowers/specs/2026-03-23-ipmg-lms-portal-design.md` (Proposal Page section)

**Reference:** `~/twenty1-media/proposals/kfd-recruitment/` (KFD proposal — same pattern, dark theme)

---

## File Structure

```
proposals/ipmg-training/
├── index.html          # Complete proposal page
├── styles.css          # All styling
├── app.js              # Scroll animations, Supabase comments/approval
├── vercel.json         # Deployment config
└── images/
    └── ipmg-logo.png   # Copied from public/ipmg-logo.png
```

All files live in a `proposals/ipmg-training/` directory within the ipmg repo.

---

### Task 1: Project scaffolding and asset setup

**Files:**
- Create: `proposals/ipmg-training/vercel.json`
- Create: `proposals/ipmg-training/images/` (directory)
- Copy: `public/ipmg-logo.png` → `proposals/ipmg-training/images/ipmg-logo.png`

- [ ] **Step 1: Create directory structure**

```bash
mkdir -p proposals/ipmg-training/images
```

- [ ] **Step 2: Copy logo asset**

```bash
cp public/ipmg-logo.png proposals/ipmg-training/images/ipmg-logo.png
```

- [ ] **Step 3: Create vercel.json**

Create `proposals/ipmg-training/vercel.json`:

```json
{
  "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }],
  "headers": [
    {
      "source": "/images/(.*)",
      "headers": [{ "key": "Cache-Control", "value": "public, max-age=31536000, immutable" }]
    }
  ]
}
```

- [ ] **Step 4: Commit scaffolding**

```bash
git add proposals/ipmg-training/
git commit -m "chore: scaffold IPMG proposal page structure"
```

---

### Task 2: Supabase tables for comments and approval

**Files:**
- No local files — Supabase migration via MCP or dashboard

**Note:** The proposal uses the same Supabase project as the main IPMG portal. The `proposal_comments` and `proposal_approvals` tables may already exist from the KFD proposal on the twenty1-media Supabase project. If so, they can be reused as-is since they use `proposal_id` to namespace. If this is a separate Supabase project, create the tables.

- [ ] **Step 1: Check if tables exist**

Run SQL via Supabase MCP or dashboard:

```sql
SELECT table_name FROM information_schema.tables
WHERE table_schema = 'public'
AND table_name IN ('proposal_comments', 'proposal_approvals');
```

- [ ] **Step 2: Create tables if they don't exist**

```sql
-- Comments
CREATE TABLE IF NOT EXISTS proposal_comments (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  proposal_id text NOT NULL,
  section text NOT NULL,
  author_name text NOT NULL,
  comment text NOT NULL,
  created_at timestamptz DEFAULT now()
);

-- Approvals
CREATE TABLE IF NOT EXISTS proposal_approvals (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  proposal_id text NOT NULL,
  approver_name text NOT NULL,
  created_at timestamptz DEFAULT now()
);

-- RLS: allow anonymous inserts and reads (proposal is public-facing)
ALTER TABLE proposal_comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE proposal_approvals ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can read comments" ON proposal_comments FOR SELECT USING (true);
CREATE POLICY "Anyone can insert comments" ON proposal_comments FOR INSERT WITH CHECK (true);
CREATE POLICY "Anyone can read approvals" ON proposal_approvals FOR SELECT USING (true);
CREATE POLICY "Anyone can insert approvals" ON proposal_approvals FOR INSERT WITH CHECK (true);
```

- [ ] **Step 3: Verify tables are accessible**

Test with a quick insert/select via Supabase dashboard SQL editor.

---

### Task 3: Build the complete HTML structure

**Files:**
- Create: `proposals/ipmg-training/index.html`

Reference the KFD proposal at `~/twenty1-media/proposals/kfd-recruitment/index.html` for the structural pattern. Adapt all content to IPMG. Use the corporate green/white aesthetic instead of dark theme.

- [ ] **Step 1: Create index.html with all sections**

Create `proposals/ipmg-training/index.html` with the following structure. Each section gets the `reveal` class for scroll animations. Comment forms follow the exact KFD pattern (honeypot, name input, textarea, submit button).

```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>IPMG Employee Training Portal | Proposal — Twenty One Media</title>
  <meta name="description" content="Custom employee training portal proposal for Indiana Professional Management Group by Twenty One Media.">
  <meta name="robots" content="noindex, nofollow">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=DM+Serif+Display&family=Satoshi:wght@400;500;600;700&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="styles.css">
  <noscript><style>.reveal,.timeline-node{opacity:1!important;transform:none!important;}</style></noscript>
</head>
<body>

  <!-- 1. Hero -->
  <section class="hero">
    <div class="hero-content">
      <img src="images/ipmg-logo.png" alt="IPMG" class="hero-logo">
      <h1>Employee Training Portal</h1>
      <p class="hero-subtitle">A proposal from Twenty One Media</p>
    </div>
    <div class="scroll-indicator"><span></span></div>
  </section>

  <!-- 2. The Problem -->
  <section id="problem">
    <div class="container reveal">
      <div class="section-label">The Challenge</div>
      <h2>Training shouldn't be this hard.</h2>
      <p>Right now, onboarding new employees means inconsistent training, no way to verify completion, and no system to track who's certified. Every new hire gets a different experience depending on who trains them and when. There's no single source of truth — and no proof that training actually happened.</p>
      <button class="comment-btn" onclick="toggleComment('problem')">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z"/></svg>
        Leave a note
      </button>
      <div class="comment-form" id="form-problem">
        <div class="comment-form-inner">
          <input type="text" placeholder="Your name" maxlength="100" id="name-problem" required>
          <textarea placeholder="Your thoughts..." maxlength="2000" id="comment-problem" required></textarea>
          <input type="text" class="hp-field" tabindex="-1" autocomplete="off" id="hp-problem">
          <button class="comment-submit" onclick="submitComment('problem')">Submit</button>
        </div>
      </div>
      <div class="comments-list" id="comments-problem"></div>
    </div>
  </section>

  <!-- 3. The Solution -->
  <section id="solution">
    <div class="container reveal">
      <div class="section-label">The Solution</div>
      <h2>One platform. Fully yours.</h2>
      <p>We build IPMG a custom training portal — branded, owned, and controlled entirely by your team. Professional video content filmed on-site, delivered through a platform your employees log into, complete at their own pace, and earn a certificate when they're done.</p>

      <div class="two-pillars">
        <div class="pillar-card reveal">
          <div class="pillar-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="2" y="3" width="20" height="14" rx="2"/><polyline points="8 21 16 21"/><line x1="12" y1="17" x2="12" y2="21"/></svg>
          </div>
          <h3>Professional Video Production</h3>
          <ul>
            <li>On-site filming at IPMG in Lafayette</li>
            <li>Multi-camera, cinematic quality</li>
            <li>Professional editing with graphics and lower thirds</li>
            <li>45+ minutes of polished training content</li>
            <li>Organized into 3+ focused modules</li>
          </ul>
        </div>
        <div class="pillar-card reveal">
          <div class="pillar-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
          </div>
          <h3>Custom Training Portal</h3>
          <ul>
            <li>Fully branded as IPMG — your logo, your colors</li>
            <li>Employee login with progress tracking</li>
            <li>Section-by-section video modules</li>
            <li>Admin dashboard to manage everything</li>
            <li>Automatic certification on completion</li>
          </ul>
        </div>
      </div>

      <button class="comment-btn" onclick="toggleComment('solution')">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z"/></svg>
        Leave a note
      </button>
      <div class="comment-form" id="form-solution">
        <div class="comment-form-inner">
          <input type="text" placeholder="Your name" maxlength="100" id="name-solution" required>
          <textarea placeholder="Your thoughts..." maxlength="2000" id="comment-solution" required></textarea>
          <input type="text" class="hp-field" tabindex="-1" autocomplete="off" id="hp-solution">
          <button class="comment-submit" onclick="submitComment('solution')">Submit</button>
        </div>
      </div>
      <div class="comments-list" id="comments-solution"></div>
    </div>
  </section>

  <!-- 4. Portal Features -->
  <section id="features">
    <div class="container">
      <div class="section-label reveal">Platform Capabilities</div>
      <h2 class="reveal">Everything your training program needs.</h2>

      <div class="feature-grid">
        <div class="feature-card reveal">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><polygon points="23 7 16 12 23 17 23 7"/><rect x="1" y="5" width="15" height="14" rx="2"/></svg>
          <h4>Video-Based Training</h4>
          <p>Professional video modules employees watch at their own pace.</p>
        </div>
        <div class="feature-card reveal">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><polyline points="9 11 12 14 22 4"/><path d="M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11"/></svg>
          <h4>Progress Tracking</h4>
          <p>Section-by-section completion. Employees see exactly where they are.</p>
        </div>
        <div class="feature-card reveal">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18"/><path d="M9 21V9"/></svg>
          <h4>Admin Dashboard</h4>
          <p>See who completed what. Track every employee's progress in real time.</p>
        </div>
        <div class="feature-card reveal">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><polyline points="14 2 14 8 20 8"/><path d="M12 18v-6"/><path d="M9 15l3 3 3-3"/></svg>
          <h4>Certification</h4>
          <p>Automatic certificate issued on completion. Downloadable PDF and shareable link.</p>
        </div>
        <div class="feature-card reveal">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>
          <h4>Video Management</h4>
          <p>Upload, swap, and reorder training videos. Add new modules anytime.</p>
        </div>
        <div class="feature-card reveal">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4-4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 00-3-3.87"/><path d="M16 3.13a4 4 0 010 7.75"/></svg>
          <h4>Employee Management</h4>
          <p>Invite employees by email. They set their password and start training.</p>
        </div>
        <div class="feature-card reveal">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="5" y="2" width="14" height="20" rx="2"/><line x1="12" y1="18" x2="12.01" y2="18"/></svg>
          <h4>Mobile Ready</h4>
          <p>Works on any device. Employees can train from their phone or tablet.</p>
        </div>
        <div class="feature-card reveal">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>
          <h4>Scalable</h4>
          <p>Add unlimited modules and content as your training needs grow.</p>
        </div>
      </div>

      <button class="comment-btn" onclick="toggleComment('features')">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z"/></svg>
        Leave a note
      </button>
      <div class="comment-form" id="form-features">
        <div class="comment-form-inner">
          <input type="text" placeholder="Your name" maxlength="100" id="name-features" required>
          <textarea placeholder="Your thoughts..." maxlength="2000" id="comment-features" required></textarea>
          <input type="text" class="hp-field" tabindex="-1" autocomplete="off" id="hp-features">
          <button class="comment-submit" onclick="submitComment('features')">Submit</button>
        </div>
      </div>
      <div class="comments-list" id="comments-features"></div>
    </div>
  </section>

  <!-- 5. Why This Matters -->
  <section id="value">
    <div class="container reveal">
      <div class="section-label">Why It Matters</div>
      <h2>This isn't software you rent. It's software you own.</h2>
      <div class="value-points">
        <div class="value-point">
          <div class="value-number">$200+</div>
          <p>What comparable training platforms charge <em>per month</em> — with their branding, not yours.</p>
        </div>
        <div class="value-point">
          <div class="value-number">$25</div>
          <p>Your total monthly cost after delivery. Hosting only. No per-seat fees. No licensing.</p>
        </div>
        <div class="value-point">
          <div class="value-number">100%</div>
          <p>Branded as IPMG. Your employees see your logo, your colors, your name. Not a third-party vendor.</p>
        </div>
      </div>
      <p class="value-closer">Scale your entire training operation to this platform — onboarding, compliance, professional development, all in one place. Start with these 3 modules. Add more whenever you need them.</p>
    </div>
  </section>

  <!-- 6. Investment -->
  <section id="investment">
    <div class="container reveal">
      <div class="section-label">Investment</div>
      <h2>One project. One price.</h2>

      <div class="investment-card">
        <div class="investment-price">$10,000</div>
        <div class="investment-label">One-Time Investment</div>

        <div class="investment-includes">
          <h4>Includes:</h4>
          <ul>
            <li>On-site video production — 1 day, multi-camera, Lafayette IN</li>
            <li>Full post-production — editing, graphics, lower thirds, b-roll</li>
            <li>45+ minutes of professional training content across 3+ modules</li>
            <li>Custom training portal — built, branded, and deployed</li>
            <li>Admin dashboard with full employee management</li>
            <li>Employee certification system (PDF + shareable link)</li>
            <li>Video upload and management tools</li>
            <li>Mobile-responsive design</li>
            <li>90-day delivery</li>
          </ul>
        </div>

        <div class="investment-ongoing">
          <h4>Ongoing Cost:</h4>
          <p>~$25/month hosting (Supabase + Vercel). No other fees.</p>
        </div>
      </div>

      <button class="comment-btn" onclick="toggleComment('investment')">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z"/></svg>
        Leave a note
      </button>
      <div class="comment-form" id="form-investment">
        <div class="comment-form-inner">
          <input type="text" placeholder="Your name" maxlength="100" id="name-investment" required>
          <textarea placeholder="Your thoughts..." maxlength="2000" id="comment-investment" required></textarea>
          <input type="text" class="hp-field" tabindex="-1" autocomplete="off" id="hp-investment">
          <button class="comment-submit" onclick="submitComment('investment')">Submit</button>
        </div>
      </div>
      <div class="comments-list" id="comments-investment"></div>
    </div>
  </section>

  <!-- 7. Timeline -->
  <section id="timeline">
    <div class="container">
      <div class="section-label reveal">Timeline</div>
      <h2 class="reveal">90 days from start to launch.</h2>

      <div class="timeline">
        <div class="timeline-item">
          <div class="timeline-node" style="--delay: 0"></div>
          <div class="timeline-content reveal">
            <div class="timeline-week">Weeks 1–2</div>
            <h4>Pre-Production</h4>
            <p>Planning, shot list, module structure, and scheduling the shoot day.</p>
          </div>
        </div>
        <div class="timeline-item">
          <div class="timeline-node" style="--delay: 1"></div>
          <div class="timeline-content reveal">
            <div class="timeline-week">Weeks 3–4</div>
            <h4>Production</h4>
            <p>On-site filming at IPMG in Lafayette. Multi-camera, full crew.</p>
          </div>
        </div>
        <div class="timeline-item">
          <div class="timeline-node" style="--delay: 2"></div>
          <div class="timeline-content reveal">
            <div class="timeline-week">Weeks 5–8</div>
            <h4>Post-Production</h4>
            <p>Editing, graphics, lower thirds, b-roll integration, review cycles.</p>
          </div>
        </div>
        <div class="timeline-item">
          <div class="timeline-node" style="--delay: 3"></div>
          <div class="timeline-content reveal">
            <div class="timeline-week">Weeks 6–10</div>
            <h4>Portal Development</h4>
            <p>Custom platform built in parallel with video editing. Auth, progress tracking, admin tools, certification.</p>
          </div>
        </div>
        <div class="timeline-item">
          <div class="timeline-node" style="--delay: 4"></div>
          <div class="timeline-content reveal">
            <div class="timeline-week">Weeks 11–12</div>
            <h4>Testing &amp; Delivery</h4>
            <p>QA testing, admin training, content upload, go-live.</p>
          </div>
        </div>
      </div>
    </div>
  </section>

  <!-- 8. Next Steps -->
  <section id="next-steps">
    <div class="container reveal">
      <div class="section-label">Next Steps</div>
      <h2>Ready to move forward?</h2>
      <p>Click below to approve this proposal, or leave any questions and feedback using the comment buttons throughout the page.</p>

      <button class="approve-btn" onclick="approveProposal()">Approve This Proposal</button>

      <div class="general-feedback">
        <h4>General Feedback</h4>
        <div class="comment-form open" id="form-general">
          <div class="comment-form-inner">
            <input type="text" placeholder="Your name" maxlength="100" id="name-general" required>
            <textarea placeholder="Questions, thoughts, or feedback..." maxlength="2000" id="comment-general" required></textarea>
            <input type="text" class="hp-field" tabindex="-1" autocomplete="off" id="hp-general">
            <button class="comment-submit" onclick="submitComment('general')">Submit</button>
          </div>
        </div>
        <div class="comments-list" id="comments-general"></div>
      </div>
    </div>
  </section>

  <!-- 9. Footer -->
  <footer>
    <div class="container">
      <div class="footer-brand">Twenty One Media</div>
      <p>Isaac Walden — <a href="mailto:isaac@twentyonemedia.com">isaac@twentyonemedia.com</a></p>
    </div>
  </footer>

  <script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2"></script>
  <script src="app.js"></script>
</body>
</html>
```

- [ ] **Step 2: Commit HTML**

```bash
git add proposals/ipmg-training/index.html
git commit -m "feat: add IPMG proposal page HTML structure"
```

---

### Task 4: Build the stylesheet

**Files:**
- Create: `proposals/ipmg-training/styles.css`

Corporate premium aesthetic: white background, IPMG green (`#5B9A3B`) accents, DM Serif Display headings, Satoshi body text. No gradients. Generous whitespace. Hairline borders. Soft shadows.

- [ ] **Step 1: Create styles.css**

Create `proposals/ipmg-training/styles.css` with:

**CSS variables:**
```css
:root {
  --green: #5B9A3B;
  --green-light: #e8f5e0;
  --green-dark: #3d6e28;
  --charcoal: #1E293B;
  --slate: #64748B;
  --surface: #F8FAFB;
  --white: #FFFFFF;
  --border: #E2E8F0;
  --danger: #DC2626;
  --font-heading: 'DM Serif Display', serif;
  --font-body: 'Satoshi', -apple-system, BlinkMacSystemFont, sans-serif;
}
```

**Key design rules:**
- `body`: white background, charcoal text, Satoshi font, antialiased
- `h1, h2, h3, h4`: DM Serif Display
- `.container`: max-width 900px, centered, padding 0 24px
- Sections: padding 100px 0, border-bottom 1px solid var(--border)
- `.hero`: min-height 100vh, flex center, white background. Logo 140px wide. h1 large (clamp 2.5rem to 4rem), charcoal. Subtitle in slate. Scroll indicator bounces green.
- `.section-label`: uppercase, letter-spacing 3px, font-size 0.75rem, color var(--green), font-weight 700, Satoshi, margin-bottom 12px
- `h2`: clamp(1.75rem, 4vw, 2.5rem), charcoal, margin-bottom 24px
- `.two-pillars`: 2-column grid on desktop, 1-column on mobile (breakpoint 768px)
- `.pillar-card`: white bg, 1px border, border-radius 12px, padding 40px, shadow. Icon SVG 40px in green. h3 in charcoal. ul with slate text, green bullet markers.
- `.feature-grid`: 2-column grid on desktop (768px+), 1-column mobile. 4 columns on 1200px+.
- `.feature-card`: white bg, border, border-radius 12px, padding 32px. SVG icon 32px green. h4 charcoal. p slate. Hover: border-color shifts to green, translateY -2px.
- `.value-points`: 3-column grid desktop, 1-column mobile
- `.value-point`: text-center. `.value-number` large (2.5rem), green, DM Serif Display, font-weight bold.
- `.investment-card`: white bg, 2px green border, border-radius 16px, padding 48px, centered. `.investment-price` 4rem, green, DM Serif Display. `.investment-label` slate, uppercase. Includes list with green check SVG markers.
- `.timeline`: vertical line on left (2px, border color), timeline-items positioned with nodes. `.timeline-node` 16px circle, green fill when `.lit`, border when not. Staggered animation with `--delay` custom property. `.timeline-week` green, uppercase, small. `.timeline-content` padding-left 48px.
- `.approve-btn`: green background, white text, padding 20px 48px, border-radius 8px, font-size 1.1rem, Satoshi 700. Hover: darken green. When approved: background #16a34a.
- `.comment-btn`: transparent bg, slate border, slate text, small, border-radius 6px. Hover: green border, green text. SVG 16px inline.
- `.comment-form`: max-height 0, overflow hidden, transition. `.open`: max-height 400px. Inner: padding 24px, surface bg, border-radius 8px, margin-top 16px. Input/textarea: full width, border, border-radius 6px, padding 12px, Satoshi font. Focus: green border. Submit button: green bg, white text, border-radius 6px.
- `.hp-field`: display none (honeypot)
- `.comment-item`: surface bg, border-radius 8px, padding 16px, margin-top 8px. Author: charcoal, 600 weight. Text: slate. Time: small, lighter.
- `footer`: surface bg, padding 48px 0, text-center. Brand: DM Serif Display, 1.25rem, charcoal. Link: green.
- **Scroll reveal**: `.reveal` starts opacity 0, translateY 20px, transition 0.6s ease. `.reveal.visible` opacity 1, translateY 0. Stagger with nth-child or inline delays.
- **Responsive**: At 768px switch grids to single column. Reduce section padding to 64px. Reduce font sizes.
- **Print styles**: `@media print` — hide comment forms, approve button, scroll indicator. Force white bg.

- [ ] **Step 2: Commit stylesheet**

```bash
git add proposals/ipmg-training/styles.css
git commit -m "feat: add IPMG proposal page styles — corporate premium green/white"
```

---

### Task 5: Build the JavaScript (animations + Supabase)

**Files:**
- Create: `proposals/ipmg-training/app.js`

Follow the exact pattern from `~/twenty1-media/proposals/kfd-recruitment/app.js`. Same function structure, adapted for IPMG sections and Supabase credentials.

- [ ] **Step 1: Create app.js**

Create `proposals/ipmg-training/app.js`:

```javascript
// ===== Scroll Reveal Animations =====
function initScrollReveal() {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.05, rootMargin: '0px 0px -50px 0px' });

  document.querySelectorAll('.reveal').forEach(el => {
    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight && rect.bottom > 0) {
      el.classList.add('visible');
    } else {
      observer.observe(el);
    }
  });
}

function initTimelineAnimation() {
  const nodes = document.querySelectorAll('.timeline-node');
  if (!nodes.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('lit');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' });

  nodes.forEach(node => observer.observe(node));
}

// ===== Supabase Client =====
const PROPOSAL_ID = 'ipmg-training-2026';
var sbClient = null;

try {
  // TODO: Replace with IPMG Supabase project credentials
  const SUPABASE_URL = 'REPLACE_WITH_SUPABASE_URL';
  const SUPABASE_ANON_KEY = 'REPLACE_WITH_SUPABASE_ANON_KEY';
  sbClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
} catch (e) {
  console.warn('Supabase failed to load — comments and approvals disabled.', e);
}

// ===== Comment System =====
function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

function toggleComment(section) {
  const form = document.getElementById('form-' + section);
  if (form) form.classList.toggle('open');
}

async function submitComment(section) {
  if (!sbClient) { alert('Comments are temporarily unavailable.'); return; }

  const nameInput = document.getElementById('name-' + section);
  const commentInput = document.getElementById('comment-' + section);
  const honeypot = document.getElementById('hp-' + section);

  if (honeypot && honeypot.value) return;

  const authorName = nameInput.value.trim();
  const comment = commentInput.value.trim();

  if (!authorName || !comment) {
    alert('Please fill in both your name and comment.');
    return;
  }
  if (authorName.length > 100 || comment.length > 2000) {
    alert('Name must be under 100 characters and comment under 2000.');
    return;
  }

  const btn = document.querySelector('#form-' + section + ' .comment-submit');
  btn.disabled = true;
  btn.textContent = 'Submitting...';

  const { error } = await sbClient
    .from('proposal_comments')
    .insert({
      proposal_id: PROPOSAL_ID,
      section: section,
      author_name: authorName,
      comment: comment
    });

  if (error) {
    alert('Something went wrong. Please try again.');
    console.error(error);
    btn.disabled = false;
    btn.textContent = 'Submit';
    return;
  }

  nameInput.value = '';
  commentInput.value = '';
  toggleComment(section);
  btn.disabled = false;
  btn.textContent = 'Submit';
  loadComments(section);
}

async function loadComments(section) {
  if (!sbClient) return;
  const container = document.getElementById('comments-' + section);
  if (!container) return;

  const { data, error } = await sbClient
    .from('proposal_comments')
    .select('*')
    .eq('proposal_id', PROPOSAL_ID)
    .eq('section', section)
    .order('created_at', { ascending: true });

  if (error || !data) return;

  container.innerHTML = data.map(c => `
    <div class="comment-item">
      <div class="comment-author">${escapeHtml(c.author_name)}</div>
      <div class="comment-text">${escapeHtml(c.comment)}</div>
      <div class="comment-time">${new Date(c.created_at).toLocaleString()}</div>
    </div>
  `).join('');
}

// ===== Approval System =====
function setApprovedState(approverName) {
  const btn = document.querySelector('.approve-btn');
  if (!btn) return;
  btn.textContent = approverName
    ? 'Approved by ' + escapeHtml(approverName)
    : 'Proposal Approved';
  btn.disabled = true;
  btn.style.background = '#16a34a';
  btn.style.cursor = 'default';
  btn.onclick = null;
}

async function loadApprovalStatus() {
  if (!sbClient) return;
  const { data } = await sbClient
    .from('proposal_approvals')
    .select('approver_name')
    .eq('proposal_id', PROPOSAL_ID)
    .order('created_at', { ascending: false })
    .limit(1);

  if (data && data.length > 0) {
    setApprovedState(data[0].approver_name);
  }
}

async function approveProposal() {
  if (!sbClient) { alert('Approval is temporarily unavailable.'); return; }

  const name = prompt('Please enter your name to approve this proposal:');
  if (!name || !name.trim()) return;

  if (!confirm('Are you sure you want to approve this proposal?')) return;

  const { error } = await sbClient
    .from('proposal_approvals')
    .insert({
      proposal_id: PROPOSAL_ID,
      approver_name: name.trim()
    });

  if (error) {
    alert('Something went wrong. Please try again.');
    console.error(error);
    return;
  }

  setApprovedState(name.trim());
}

// ===== Init =====
const COMMENT_SECTIONS = ['problem', 'solution', 'features', 'investment', 'general'];

document.addEventListener('DOMContentLoaded', () => {
  initScrollReveal();
  initTimelineAnimation();

  if (sbClient) {
    COMMENT_SECTIONS.forEach(loadComments);
    loadApprovalStatus();
  }
});
```

**Important:** The `SUPABASE_URL` and `SUPABASE_ANON_KEY` must be replaced with the actual IPMG Supabase project credentials before deployment. Check which Supabase project Isaac wants to use — the existing one from the KFD proposal or a new one for IPMG.

- [ ] **Step 2: Commit JavaScript**

```bash
git add proposals/ipmg-training/app.js
git commit -m "feat: add IPMG proposal page JS — scroll animations, comments, approval"
```

---

### Task 6: Wire up Supabase credentials and test locally

**Files:**
- Modify: `proposals/ipmg-training/app.js` (replace placeholder credentials)

- [ ] **Step 1: Identify Supabase project**

Check which Supabase project to use. The KFD proposal used `kyujxmakzmhnqdtjmllm.supabase.co`. If IPMG has its own Supabase project, use that. Otherwise, use the existing one (proposal tables are namespaced by `proposal_id`).

- [ ] **Step 2: Replace credentials in app.js**

Update the `SUPABASE_URL` and `SUPABASE_ANON_KEY` constants with real values.

- [ ] **Step 3: Test locally**

```bash
cd proposals/ipmg-training && python3 -m http.server 8080
```

Open `http://localhost:8080` in browser. Verify:
- All sections render correctly
- Scroll animations fire on scroll
- Timeline nodes light up
- Comment forms open/close
- Comments submit and display
- Approve button works
- Mobile layout at narrow viewport

- [ ] **Step 4: Commit credentials**

```bash
git add proposals/ipmg-training/app.js
git commit -m "feat: wire Supabase credentials for IPMG proposal"
```

---

### Task 7: Deploy to Vercel

**Files:** None (deployment only)

- [ ] **Step 1: Deploy**

Deploy the `proposals/ipmg-training/` directory to Vercel. Either:
- Use Vercel CLI: `cd proposals/ipmg-training && npx vercel --prod`
- Or push to GitHub and import from Vercel dashboard with root directory set to `proposals/ipmg-training`

- [ ] **Step 2: Verify production URL**

Open the deployed URL. Test all functionality:
- Scroll animations
- Comments (submit + display)
- Approval flow
- Mobile responsive
- Page load speed

- [ ] **Step 3: Commit any final fixes**

```bash
git add -A && git commit -m "fix: post-deployment adjustments"
```

---

### Task 8: Polish pass and visual QA

**Files:**
- Modify: `proposals/ipmg-training/styles.css` (any tweaks)
- Modify: `proposals/ipmg-training/index.html` (any content tweaks)

- [ ] **Step 1: Desktop QA**

Review at 1440px, 1280px, and 1024px widths. Check:
- Typography hierarchy is clear and readable
- Spacing between sections feels generous but not empty
- Feature grid aligns cleanly
- Investment card is centered and prominent
- Timeline line connects all nodes visually
- Green accent is used sparingly — CTAs, completion states, accents only

- [ ] **Step 2: Mobile QA**

Review at 375px (iPhone) and 768px (iPad). Check:
- Single column layouts
- Font sizes readable without zooming
- Approve button full-width on mobile
- Comment forms usable on small screens
- No horizontal overflow

- [ ] **Step 3: Content review**

Read all copy out loud. Check for:
- Typos
- Tone consistency (professional, not salesy)
- The "Why It Matters" section lands the value proposition clearly
- Investment section is clear and complete

- [ ] **Step 4: Final commit**

```bash
git add proposals/ipmg-training/
git commit -m "polish: visual QA and content refinements"
```
