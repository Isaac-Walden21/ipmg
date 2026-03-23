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
  const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imt5dWp4bWFrem1obnFkdGptbGxtIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzM3ODU1NTIsImV4cCI6MjA4OTM2MTU1Mn0.f0kR_q2-hRPA5r3AkJzQQAn6lEC7dkFm-bVrjWzbUlk';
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
