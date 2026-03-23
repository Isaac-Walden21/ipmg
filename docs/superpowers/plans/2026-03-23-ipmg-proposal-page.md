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
├── .gitignore          # Git exclusions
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

- [ ] **Step 3: Create .gitignore**

Create `proposals/ipmg-training/.gitignore`:

```
.DS_Store
.vercel
node_modules
```

- [ ] **Step 4: Create vercel.json**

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

- [ ] **Step 5: Commit scaffolding**

```bash
git add proposals/ipmg-training/
git commit -m "chore: scaffold IPMG proposal page structure"
```

---

### Task 2: Supabase tables for comments and approval

**Files:**
- No local files — Supabase migration via MCP or dashboard

**Note:** Use the existing Twenty1 Media Supabase project (`kyujxmakzmhnqdtjmllm.supabase.co`) — the same one the KFD proposal uses. The `proposal_comments` and `proposal_approvals` tables likely already exist and can be reused as-is since they use `proposal_id` to namespace records (`ipmg-training-2026` for this proposal vs `kfd-recruitment-2026` for KFD).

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
  <link href="https://fonts.googleapis.com/css2?family=DM+Serif+Display&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap" rel="stylesheet">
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

      <button class="comment-btn" onclick="toggleComment('value')">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z"/></svg>
        Leave a note
      </button>
      <div class="comment-form" id="form-value">
        <div class="comment-form-inner">
          <input type="text" placeholder="Your name" maxlength="100" id="name-value" required>
          <textarea placeholder="Your thoughts..." maxlength="2000" id="comment-value" required></textarea>
          <input type="text" class="hp-field" tabindex="-1" autocomplete="off" id="hp-value">
          <button class="comment-submit" onclick="submitComment('value')">Submit</button>
        </div>
      </div>
      <div class="comments-list" id="comments-value"></div>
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

      <button class="comment-btn" onclick="toggleComment('timeline')">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z"/></svg>
        Leave a note
      </button>
      <div class="comment-form" id="form-timeline">
        <div class="comment-form-inner">
          <input type="text" placeholder="Your name" maxlength="100" id="name-timeline" required>
          <textarea placeholder="Your thoughts..." maxlength="2000" id="comment-timeline" required></textarea>
          <input type="text" class="hp-field" tabindex="-1" autocomplete="off" id="hp-timeline">
          <button class="comment-submit" onclick="submitComment('timeline')">Submit</button>
        </div>
      </div>
      <div class="comments-list" id="comments-timeline"></div>
    </div>
  </section>

  <!-- 8. Next Steps -->
  <section id="next-steps">
    <div class="container reveal">
      <div class="section-label">Next Steps</div>
      <h2>Ready to move forward?</h2>
      <p>Click below to approve this proposal, or leave any questions and feedback using the comment buttons throughout the page.</p>
      <p class="contact-line">Questions? Reach out directly — <a href="mailto:isaac@twentyonemedia.com">isaac@twentyonemedia.com</a></p>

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

Corporate premium aesthetic: white background, IPMG green (`#5B9A3B`) accents, DM Serif Display headings, Plus Jakarta Sans body text. No gradients. Generous whitespace. Hairline borders. Soft shadows.

- [ ] **Step 1: Create styles.css**

Create `proposals/ipmg-training/styles.css` with the complete stylesheet:

```css
/* ===== Variables ===== */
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
  --font-body: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif;
}

/* ===== Reset & Base ===== */
*, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

body {
  font-family: var(--font-body);
  color: var(--charcoal);
  background: var(--white);
  line-height: 1.7;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}

h1, h2, h3, h4 {
  font-family: var(--font-heading);
  line-height: 1.2;
  font-weight: 400;
}

a { color: var(--green); text-decoration: none; }
a:hover { text-decoration: underline; }

img { max-width: 100%; display: block; }

ul { list-style: none; }

/* ===== Layout ===== */
.container {
  max-width: 900px;
  margin: 0 auto;
  padding: 0 24px;
}

section {
  padding: 100px 0;
  border-bottom: 1px solid var(--border);
}

/* ===== Hero ===== */
.hero {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  position: relative;
  background: var(--white);
  border-bottom: 1px solid var(--border);
}

.hero-logo {
  width: 140px;
  margin: 0 auto 32px;
}

.hero h1 {
  font-size: clamp(2.5rem, 5vw, 4rem);
  color: var(--charcoal);
  margin-bottom: 12px;
}

.hero-subtitle {
  font-size: 1.1rem;
  color: var(--slate);
  font-weight: 400;
}

.scroll-indicator {
  position: absolute;
  bottom: 40px;
  left: 50%;
  transform: translateX(-50%);
}

.scroll-indicator span {
  display: block;
  width: 2px;
  height: 32px;
  background: var(--green);
  border-radius: 1px;
  animation: scrollBounce 2s ease-in-out infinite;
}

@keyframes scrollBounce {
  0%, 100% { transform: translateY(0); opacity: 1; }
  50% { transform: translateY(12px); opacity: 0.4; }
}

/* ===== Section Labels & Headings ===== */
.section-label {
  text-transform: uppercase;
  letter-spacing: 3px;
  font-size: 0.75rem;
  color: var(--green);
  font-weight: 700;
  font-family: var(--font-body);
  margin-bottom: 12px;
}

h2 {
  font-size: clamp(1.75rem, 4vw, 2.5rem);
  color: var(--charcoal);
  margin-bottom: 24px;
}

section p {
  color: var(--slate);
  font-size: 1.05rem;
  max-width: 680px;
}

/* ===== Two Pillars (Solution) ===== */
.two-pillars {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 24px;
  margin-top: 48px;
}

.pillar-card {
  background: var(--white);
  border: 1px solid var(--border);
  border-radius: 12px;
  padding: 40px;
  box-shadow: 0 1px 3px rgba(0,0,0,0.06);
}

.pillar-icon svg {
  width: 40px;
  height: 40px;
  stroke: var(--green);
  margin-bottom: 20px;
}

.pillar-card h3 {
  font-size: 1.25rem;
  margin-bottom: 16px;
}

.pillar-card ul {
  list-style: disc;
  padding-left: 20px;
}

.pillar-card li {
  color: var(--slate);
  font-size: 0.95rem;
  margin-bottom: 8px;
}

.pillar-card li::marker {
  color: var(--green);
}

/* ===== Feature Grid ===== */
.feature-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
  margin-top: 48px;
  margin-bottom: 32px;
}

.feature-card {
  background: var(--white);
  border: 1px solid var(--border);
  border-radius: 12px;
  padding: 32px;
  transition: border-color 0.3s ease, transform 0.3s ease, box-shadow 0.3s ease;
}

.feature-card:hover {
  border-color: var(--green);
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0,0,0,0.08);
}

.feature-card svg {
  width: 32px;
  height: 32px;
  stroke: var(--green);
  margin-bottom: 16px;
}

.feature-card h4 {
  font-size: 1.1rem;
  margin-bottom: 8px;
}

.feature-card p {
  color: var(--slate);
  font-size: 0.9rem;
  line-height: 1.5;
}

/* ===== Value Points ===== */
.value-points {
  display: grid;
  grid-template-columns: 1fr 1fr 1fr;
  gap: 32px;
  margin: 48px 0 32px;
}

.value-point {
  text-align: center;
}

.value-number {
  font-family: var(--font-heading);
  font-size: 2.5rem;
  color: var(--green);
  margin-bottom: 8px;
}

.value-point p {
  color: var(--slate);
  font-size: 0.95rem;
  max-width: none;
}

.value-closer {
  margin-top: 16px;
  font-size: 1.05rem;
}

/* ===== Investment Card ===== */
.investment-card {
  background: var(--white);
  border: 2px solid var(--green);
  border-radius: 16px;
  padding: 48px;
  max-width: 600px;
  margin: 32px auto;
  text-align: center;
}

.investment-price {
  font-family: var(--font-heading);
  font-size: 4rem;
  color: var(--green);
  line-height: 1;
}

.investment-label {
  text-transform: uppercase;
  letter-spacing: 2px;
  font-size: 0.8rem;
  color: var(--slate);
  margin-top: 8px;
  margin-bottom: 32px;
}

.investment-includes {
  text-align: left;
  margin-bottom: 24px;
}

.investment-includes h4 {
  font-size: 1rem;
  margin-bottom: 12px;
  font-family: var(--font-body);
  font-weight: 700;
}

.investment-includes ul {
  list-style: none;
  padding: 0;
}

.investment-includes li {
  color: var(--slate);
  font-size: 0.95rem;
  padding: 6px 0 6px 28px;
  position: relative;
}

.investment-includes li::before {
  content: '';
  position: absolute;
  left: 0;
  top: 50%;
  transform: translateY(-50%);
  width: 18px;
  height: 18px;
  background: var(--green-light);
  border-radius: 50%;
  background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 24 24' fill='none' stroke='%235B9A3B' stroke-width='3' xmlns='http://www.w3.org/2000/svg'%3E%3Cpolyline points='20 6 9 17 4 12'/%3E%3C/svg%3E");
  background-size: 12px;
  background-position: center;
  background-repeat: no-repeat;
}

.investment-ongoing {
  text-align: left;
  padding-top: 24px;
  border-top: 1px solid var(--border);
}

.investment-ongoing h4 {
  font-size: 1rem;
  margin-bottom: 8px;
  font-family: var(--font-body);
  font-weight: 700;
}

.investment-ongoing p {
  color: var(--slate);
  font-size: 0.95rem;
}

/* ===== Timeline ===== */
.timeline {
  position: relative;
  margin-top: 48px;
  padding-left: 24px;
}

.timeline::before {
  content: '';
  position: absolute;
  left: 7px;
  top: 0;
  bottom: 0;
  width: 2px;
  background: var(--border);
}

.timeline-item {
  position: relative;
  padding-bottom: 40px;
}

.timeline-item:last-child {
  padding-bottom: 0;
}

.timeline-node {
  position: absolute;
  left: -24px;
  top: 4px;
  width: 16px;
  height: 16px;
  border-radius: 50%;
  border: 2px solid var(--border);
  background: var(--white);
  transition: background 0.4s ease, border-color 0.4s ease;
  transition-delay: calc(var(--delay, 0) * 200ms);
}

.timeline-node.lit {
  background: var(--green);
  border-color: var(--green);
  box-shadow: 0 0 0 4px var(--green-light);
}

.timeline-content {
  padding-left: 24px;
}

.timeline-week {
  text-transform: uppercase;
  letter-spacing: 2px;
  font-size: 0.7rem;
  color: var(--green);
  font-weight: 700;
  margin-bottom: 4px;
}

.timeline-content h4 {
  font-size: 1.15rem;
  margin-bottom: 6px;
}

.timeline-content p {
  color: var(--slate);
  font-size: 0.95rem;
}

/* ===== Approve Button ===== */
.approve-btn {
  display: inline-block;
  background: var(--green);
  color: var(--white);
  padding: 20px 48px;
  border: none;
  border-radius: 8px;
  font-size: 1.1rem;
  font-family: var(--font-body);
  font-weight: 700;
  cursor: pointer;
  transition: background 0.2s ease, transform 0.2s ease;
  margin-top: 24px;
}

.approve-btn:hover {
  background: var(--green-dark);
  transform: translateY(-1px);
}

.approve-btn:disabled {
  cursor: default;
  transform: none;
}

/* ===== Comment System ===== */
.comment-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  background: transparent;
  border: 1px solid var(--border);
  color: var(--slate);
  padding: 8px 16px;
  border-radius: 6px;
  font-size: 0.8rem;
  font-family: var(--font-body);
  cursor: pointer;
  transition: border-color 0.2s, color 0.2s;
  margin-top: 24px;
}

.comment-btn svg {
  width: 16px;
  height: 16px;
}

.comment-btn:hover {
  border-color: var(--green);
  color: var(--green);
}

.comment-form {
  max-height: 0;
  overflow: hidden;
  transition: max-height 0.4s ease;
}

.comment-form.open {
  max-height: 400px;
}

.comment-form-inner {
  padding: 24px;
  background: var(--surface);
  border-radius: 8px;
  margin-top: 16px;
}

.comment-form input[type="text"],
.comment-form textarea {
  width: 100%;
  border: 1px solid var(--border);
  border-radius: 6px;
  padding: 12px;
  font-family: var(--font-body);
  font-size: 0.9rem;
  color: var(--charcoal);
  background: var(--white);
  margin-bottom: 12px;
  transition: border-color 0.2s;
}

.comment-form input[type="text"]:focus,
.comment-form textarea:focus {
  outline: none;
  border-color: var(--green);
}

.comment-form textarea {
  min-height: 80px;
  resize: vertical;
}

.hp-field { display: none !important; }

.comment-submit {
  background: var(--green);
  color: var(--white);
  border: none;
  border-radius: 6px;
  padding: 10px 24px;
  font-family: var(--font-body);
  font-size: 0.85rem;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.2s;
}

.comment-submit:hover { background: var(--green-dark); }
.comment-submit:disabled { opacity: 0.6; cursor: not-allowed; }

.comment-item {
  background: var(--surface);
  border-radius: 8px;
  padding: 16px;
  margin-top: 8px;
}

.comment-author {
  color: var(--charcoal);
  font-weight: 600;
  font-size: 0.85rem;
  margin-bottom: 4px;
}

.comment-text {
  color: var(--slate);
  font-size: 0.9rem;
}

.comment-time {
  color: var(--slate);
  font-size: 0.75rem;
  margin-top: 8px;
  opacity: 0.7;
}

/* ===== General Feedback ===== */
.general-feedback {
  margin-top: 40px;
}

.general-feedback h4 {
  font-family: var(--font-body);
  font-weight: 700;
  margin-bottom: 8px;
}

.contact-line {
  margin-top: 8px;
  font-size: 0.95rem;
}

/* ===== Footer ===== */
footer {
  background: var(--surface);
  padding: 48px 0;
  text-align: center;
  border-top: 1px solid var(--border);
}

.footer-brand {
  font-family: var(--font-heading);
  font-size: 1.25rem;
  color: var(--charcoal);
  margin-bottom: 8px;
}

footer p {
  color: var(--slate);
  font-size: 0.9rem;
}

/* ===== Scroll Reveal ===== */
.reveal {
  opacity: 0;
  transform: translateY(20px);
  transition: opacity 0.6s ease, transform 0.6s ease;
}

.reveal.visible {
  opacity: 1;
  transform: translateY(0);
}

/* Stagger children */
.feature-card.reveal:nth-child(2) { transition-delay: 0.05s; }
.feature-card.reveal:nth-child(3) { transition-delay: 0.1s; }
.feature-card.reveal:nth-child(4) { transition-delay: 0.15s; }
.feature-card.reveal:nth-child(5) { transition-delay: 0.2s; }
.feature-card.reveal:nth-child(6) { transition-delay: 0.25s; }
.feature-card.reveal:nth-child(7) { transition-delay: 0.3s; }
.feature-card.reveal:nth-child(8) { transition-delay: 0.35s; }

/* ===== Responsive ===== */
@media (max-width: 768px) {
  section { padding: 64px 0; }

  .two-pillars { grid-template-columns: 1fr; }
  .feature-grid { grid-template-columns: 1fr; }
  .value-points { grid-template-columns: 1fr; gap: 24px; }

  .investment-card { padding: 32px 24px; }
  .investment-price { font-size: 3rem; }

  .approve-btn {
    display: block;
    width: 100%;
    text-align: center;
  }
}

@media (min-width: 1200px) {
  .feature-grid { grid-template-columns: repeat(4, 1fr); }
}

/* ===== Print ===== */
@media print {
  .comment-btn, .comment-form, .approve-btn,
  .scroll-indicator, .general-feedback, footer { display: none !important; }
  section { border-bottom: none; padding: 40px 0; }
  .reveal { opacity: 1 !important; transform: none !important; }
  body { background: white; }
}
```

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
  // Using existing Twenty1 Media Supabase project (same as KFD proposal)
  const SUPABASE_URL = 'https://kyujxmakzmhnqdtjmllm.supabase.co';
  const SUPABASE_ANON_KEY = 'REPLACE_WITH_ANON_KEY'; // Get from Supabase dashboard → Settings → API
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
const COMMENT_SECTIONS = ['problem', 'solution', 'features', 'value', 'investment', 'timeline', 'general'];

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

- [ ] **Step 1: Get anon key from Supabase dashboard**

Go to the Twenty1 Media Supabase project (`kyujxmakzmhnqdtjmllm.supabase.co`) → Settings → API → Copy the `anon` `public` key. The URL is already set in app.js.

- [ ] **Step 2: Replace anon key in app.js**

Update the `SUPABASE_ANON_KEY` constant with the actual key from the dashboard.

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
git add proposals/ipmg-training/ && git commit -m "fix: post-deployment adjustments"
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
