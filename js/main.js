/* ==========================================================
   Layan Chamalka portfolio: behaviour
   1. Settings and project data
   2. Helpers
   3. Dark/light theme toggle
   4. Project cards and details modal
   5. GitHub API repositories
   ========================================================== */
'use strict';

/* 1. SETTINGS: put your GitHub username here to load your repositories */
const GITHUB_USERNAME = 'ntlayn-2007';

const PROJECTS = [
  {
    title: 'iCET Student Management System',
    type: 'Java console application',
    summary: 'My final coursework project for Programming Fundamentals (viva result: A+). It manages students, batches, marks and reports through a simple menu.',
    features: [
      'Student registration, updating, viewing and deletion',
      'Batch management and batch-wise reports',
      'PRF and DBMS marks management',
      'GPA calculation on the iCET grading scale',
      'Industry training eligibility reports',
      'Validation for unique student IDs and duplicate NIC numbers'
    ],
    challenge: 'Built with native Java 1D and 2D arrays only, with no Collection Framework classes such as ArrayList.',
    tech: ['Java', 'OOP', 'Git', 'GitHub'],
    link: 'https://github.com/ntlayn-2007/PRF-Final-Course-Work' 
  },
  {
    title: 'GigChill',
    type: 'Mobile app prototype',
    summary: 'A heat-safety app for outdoor gig workers such as delivery riders and tuk-tuk drivers. I led Team Silicon Phantoms to 2nd Runner-Up in the School Category at CryptX 2.0.',
    features: [
      'Personalised onboarding based on work type and exertion',
      'Real-time heat index, heat advisories and break timers',
      'Hydration and UV exposure logs',
      'Cool spots map with community crowdsourcing',
      'Customisable thresholds and an AI mode'
    ],
    challenge: 'Designed to work offline, because riders on the road often have limited connectivity.',
    tech: ['UI/UX', 'Mobile app', 'Hackathon', 'Team leadership'],
    link: null
  }
];

/* 2. HELPERS: create elements with textContent (never innerHTML) so API data stays safe */
const el = (tag, cls, text) => {
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  if (text !== undefined) node.textContent = text;
  return node;
};
const $ = (id) => document.getElementById(id);

/* 3. THEME TOGGLE: remembers the choice, defaults to the system setting */
const root = document.documentElement;
const toggle = $('themeToggle');

function applyTheme(theme) {
  root.setAttribute('data-bs-theme', theme);
  toggle.setAttribute('aria-pressed', String(theme === 'dark'));
  try { localStorage.setItem('theme', theme); } catch (e) { /* storage unavailable */ }
}
let saved = null;
try { saved = localStorage.getItem('theme'); } catch (e) { /* storage unavailable */ }
applyTheme(saved || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'));
toggle.addEventListener('click', () => applyTheme(root.getAttribute('data-bs-theme') === 'dark' ? 'light' : 'dark'));

// Close the mobile menu after choosing a link
document.querySelectorAll('#mainNav .nav-link').forEach((link) =>
  link.addEventListener('click', () => bootstrap.Collapse.getInstance($('mainNav'))?.hide())
);

/* 4. PROJECT CARDS AND MODAL */
function openProject(index) {
  const p = PROJECTS[index];
  $('projectModalTitle').textContent = p.title;
  const features = el('ul');
  p.features.forEach((f) => features.append(el('li', '', f)));
  $('projectModalBody').replaceChildren(
    el('p', '', p.summary), el('h4', 'h6', 'Key features'), features,
    el('h4', 'h6', 'Challenge'), el('p', 'mb-0', p.challenge)
  );
  const link = $('projectModalLink');
  link.hidden = !p.link;
  if (p.link) link.href = p.link;
  bootstrap.Modal.getOrCreateInstance($('projectModal')).show();
}

PROJECTS.forEach((p, i) => {
  const card = el('article', 'project-card');
  const tags = el('ul', 'tags mt-auto mb-0');
  p.tech.forEach((t) => tags.append(el('li', 'tag', t)));
  const button = el('button', 'btn btn-outline-accent align-self-start mt-3', 'View details');
  button.type = 'button';
  button.setAttribute('aria-label', `View details for ${p.title}`);
  button.addEventListener('click', () => openProject(i));
  card.append(el('h3', 'h4', p.title), el('p', 'text-body-secondary mb-2', p.type), el('p', '', p.summary), tags, button);
  const col = el('div', 'col-md-6');
  col.append(card);
  $('projectGrid').append(col);
});

/* 5. GITHUB API: lists your most recently updated public repositories */
async function loadRepos() {
  const status = $('repoStatus');
  $('githubLink').href = `https://github.com/${GITHUB_USERNAME}`;
  if (GITHUB_USERNAME === 'YOUR_GITHUB_USERNAME') {
    status.textContent = 'Add your GitHub username in js/main.js to show your repositories here.';
    return;
  }
  try {
    const res = await fetch(`https://api.github.com/users/${encodeURIComponent(GITHUB_USERNAME)}/repos?sort=updated&per_page=6`);
    if (!res.ok) throw new Error(`GitHub responded with ${res.status}`);
    const repos = (await res.json()).filter((r) => !r.fork);
    if (!repos.length) { status.textContent = 'No public repositories yet.'; return; }
    status.textContent = `My ${repos.length} most recently updated public repositories.`;
    repos.forEach((r) => {
      const card = el('a', 'repo-card');
      card.href = r.html_url;
      card.target = '_blank';
      card.rel = 'noopener';
      const meta = el('div', 'tags');
      meta.append(el('span', 'tag', r.language || 'Code'), el('span', 'tag', `Stars: ${r.stargazers_count}`));
      card.append(el('h3', 'h5', r.name), el('p', 'text-body-secondary small flex-grow-1', r.description || 'No description provided.'), meta);
      const col = el('div', 'col-md-6 col-lg-4');
      col.append(card);
      $('repoGrid').append(col);
    });
  } catch (err) {
    status.textContent = 'Could not load repositories. Check the username and your connection, then refresh.';
  }
}
loadRepos();
$('year').textContent = new Date().getFullYear();
